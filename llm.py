from langgraph.graph import START,END,StateGraph
from typing import Annotated,TypedDict
from langchain_core.messages import BaseMessage, SystemMessage
from langchain_groq import ChatGroq
from dotenv import load_dotenv
from langgraph.graph.message import add_messages

load_dotenv()

llm = ChatGroq(model="openai/gpt-oss-120b",temperature= 0.7, max_tokens= 1000)

class ChatState(TypedDict):
    message : Annotated[list[BaseMessage],add_messages]

chatbot = StateGraph(ChatState)

SYSTEM_MESSAGE = SystemMessage(
    content=(
        "Do not respond in the form of a table or markdown table. "
        "Instead, structure every answer using clear topic headings followed by simple explanations. "
        "Keep every response short, clear, simple, and strictly to the point—skip unnecessary details and answer only what the user asked."
    )
)

def chat_node(state:ChatState):
    message = [SYSTEM_MESSAGE, *state["message"]]
    response = llm.invoke(message)
    return {"message" : [response]}

graph = StateGraph(ChatState)

graph.add_node("chat_node",chat_node)

graph.add_edge(START,"chat_node")
graph.add_edge("chat_node",END)

chat_llm = graph.compile()