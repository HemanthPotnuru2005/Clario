import os
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_core.prompts import PromptTemplate
from dotenv import load_dotenv
from llm import chat_llm

load_dotenv()


embedding = GoogleGenerativeAIEmbeddings(model="gemini-embedding-001")

def load_file(file_path):
    if file_path.endswith(".pdf"):
        loader = PyPDFLoader(file_path)
    else:
        loader = TextLoader(file_path, encoding="utf-8")

    return loader.load()

transcript_list = load_file(
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "Employee_Rules_Handbook.pdf")
)


transcript = " ".join(chunk.page_content for chunk in transcript_list)


text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000,chunk_overlap=200)

chunks = text_splitter.create_documents([transcript])


vector_store = FAISS.from_documents(
    documents=chunks,
    embedding=embedding
)


retriever = vector_store.as_retriever(search_type="similarity",search_kwargs={"k": 4})

prompt = PromptTemplate.from_template("""
You are a helpful assistant.

Answer ONLY using the provided context.
If the context is insufficient, say you "I couldn't find relevant information about this in the provided PDF. Please ask a question related to the document's content."

Context:
{context}

Question:
{question}

Answer:
""")