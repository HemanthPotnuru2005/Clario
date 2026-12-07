import os
import socket

from flask import Flask, jsonify, render_template, request
from langchain_core.messages import HumanMessage


def _prefer_ipv4() -> None:
    """Prefer IPv4 when DNS returns unroutable IPv6 records before IPv4."""
    if getattr(socket.getaddrinfo, "_clario_ipv4_patched", False):
        return

    orig_getaddrinfo = socket.getaddrinfo

    def ipv4_first_getaddrinfo(host, port, family=0, type=0, proto=0, flags=0):
        if family == 0:
            try:
                return orig_getaddrinfo(host, port, socket.AF_INET, type, proto, flags)
            except socket.gaierror:
                pass
        return orig_getaddrinfo(host, port, family, type, proto, flags)

    ipv4_first_getaddrinfo._clario_ipv4_patched = True
    socket.getaddrinfo = ipv4_first_getaddrinfo


_prefer_ipv4()

import rag  # noqa: E402
from sample import start_keep_alive_thread  # noqa: E402

app = Flask(__name__)
start_keep_alive_thread(interval_seconds=600, initial_delay=60)


def answer_from_rag(question: str) -> dict:
    docs = rag.retriever.invoke(question)
    context = "\n\n".join(doc.page_content for doc in docs)
    formatted_prompt = rag.prompt.format(context=context, question=question)

    result = rag.chat_llm.invoke(
        {"message": [HumanMessage(content=formatted_prompt)]}
    )

    return {
        "answer": result["message"][-1].content,
        "sources": [
            {"index": idx + 1, "content": doc.page_content}
            for idx, doc in enumerate(docs)
        ],
    }


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/status", methods=["GET"])
def status():
    return jsonify(
        {
            "assistant_name": "Clario",
            "handbook_title": "Company Handbook & Policies",
            "ready": True,
        }
    )


@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True) or {}
    question = (data.get("question") or "").strip()

    if not question:
        return jsonify({"error": "Please enter a question."}), 400

    try:
        return jsonify(answer_from_rag(question))
    except Exception:
        return jsonify(
            {
                "error": "Something went wrong while looking that up. Please try again in a moment."
            }
        ), 500


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
