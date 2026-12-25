
# Clario — AI Employee Knowledge Assistant

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-000000?style=flat-square&logo=flask&logoColor=white)
![LangChain](https://img.shields.io/badge/LangChain-1C3C3C?style=flat-square)
![LangGraph](https://img.shields.io/badge/LangGraph-1C3C3C?style=flat-square)
![Groq](https://img.shields.io/badge/Groq-F55036?style=flat-square)
![FAISS](https://img.shields.io/badge/FAISS-0467DF?style=flat-square)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=flat-square&logo=vercel)

**Less searching, more clarity.**

## Overview

Clario is an AI-powered employee knowledge assistant designed to simplify access to organizational information through Retrieval-Augmented Generation (RAG).

Instead of manually searching through lengthy employee handbooks, policy documents, and rulebooks, employees can ask questions in natural language and receive relevant, context-aware answers grounded in company documentation.

The application integrates large language models, vector embeddings, semantic search, and document retrieval into an interactive web-based chat interface.

## Live Demo

Clario is deployed on Vercel and accessible through a web browser.

**Live Application:** [Launch Clario](YOUR_VERCEL_URL)

## Key Features

- **AI-Powered Question Answering** — Understands natural language queries related to employee policies and organizational rules.
- **Retrieval-Augmented Generation (RAG)** — Retrieves relevant document context before generating responses.
- **PDF Document Processing** — Extracts and processes information from employee handbooks.
- **Semantic Search** — Identifies relevant information based on meaning rather than exact keyword matches.
- **Vector-Based Retrieval** — Uses FAISS for efficient similarity search.
- **Context-Grounded Responses** — Generates answers based on retrieved document content.
- **Source Transparency** — Provides relevant source excerpts alongside generated responses.
- **Interactive Chat Interface** — Offers a user-friendly conversational experience.
- **Cloud Deployment** — Hosted on Vercel for web-based accessibility.

## Technology Stack

| Category | Technology |
| --- | --- |
| Programming Language | Python |
| Backend Framework | Flask |
| AI Framework | LangChain |
| Workflow Orchestration | LangGraph |
| LLM Inference | Groq |
| Language Model | OpenAI GPT-OSS 120B |
| Embedding Model | Google Gemini Embeddings |
| Vector Store | FAISS |
| Document Processing | PyPDF |
| Frontend | HTML, CSS, JavaScript |
| UI Development | Google Antigravity |
| Deployment | Vercel |
| Version Control | Git and GitHub |

## System Architecture

Clario uses a Retrieval-Augmented Generation architecture consisting of two primary pipelines: document indexing and query processing.

### Document Indexing Pipeline

```mermaid
flowchart TD
    A[Employee Handbook PDF] --> B[Document Loading]
    B --> C[Text Extraction]
    C --> D[Text Chunking]
    D --> E[Google Gemini Embeddings]
    E --> F[FAISS Vector Store]
```

### Query Processing Pipeline

```mermaid
flowchart TD
    A[User Question] --> B[Chat Interface]
    B --> C[Flask Backend]
    C --> D[Query Embedding]
    D --> E[FAISS Similarity Search]
    E --> F[Relevant Document Chunks]
    F --> G[Context and User Question]
    G --> H[LangGraph Workflow]
    H --> I[Groq LLM]
    I --> J[Generated Answer and Source Context]
    J --> K[Chat Interface]
```

## How It Works

1. **Document Loading:** The employee handbook is loaded into the application.
2. **Text Extraction:** Text is extracted from the PDF using a document loader.
3. **Text Chunking:** The extracted content is divided into smaller, manageable segments.
4. **Embedding Generation:** Google Gemini converts the text chunks into numerical vector representations.
5. **Vector Indexing:** The generated embeddings are indexed using FAISS.
6. **Query Processing:** The user's question is converted into a vector representation.
7. **Context Retrieval:** FAISS retrieves the four most relevant document chunks through similarity search.
8. **Response Generation:** The retrieved context and user question are passed to the language model through the LangGraph workflow.
9. **Response Delivery:** The generated answer and relevant source context are displayed in the chat interface.

## Project Structure

```text
Clario/
│
├── .github/
│   └── workflows/              # GitHub workflow configurations
│
├── static/                     # Frontend static assets
│   ├── css/                    # Stylesheets
│   └── js/                     # Client-side JavaScript
│
├── templates/
│   └── index.html              # Main chat interface
│
├── Employee_Rules_Handbook.pdf # Knowledge source
├── app.py                      # Flask application
├── llm.py                      # LLM integration and workflow
├── rag.py                      # Document processing and retrieval
├── sample.py                   # Auxiliary script
├── requirements.txt            # Python dependencies
├── .python-version             # Python version configuration
├── .gitignore                  # Git exclusion rules
└── README.md                   # Project documentation
```

## Getting Started

Follow the instructions below to run Clario in your local development environment.

### Prerequisites

- Python
- Git
- Groq API key
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/HemanthPotnuru2005/Clario.git
cd Clario
```

### 2. Create a Virtual Environment

```bash
python -m venv venv
```

Activate the virtual environment.

**Windows (PowerShell):**

```powershell
.\venv\Scripts\Activate.ps1
```

**Windows (Command Prompt):**

```cmd
venv\Scripts\activate.bat
```

**macOS / Linux:**

```bash
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory and add the following environment variables:

```env
GROQ_API_KEY=your_groq_api_key
GOOGLE_API_KEY=your_google_api_key
```

API keys can be obtained from:

- [Groq Console](https://console.groq.com/keys)
- [Google AI Studio](https://aistudio.google.com/apikey)

Never commit API keys or the `.env` file to version control.

### 5. Run the Application

```bash
python app.py
```

Open the following URL in your browser:

```text
http://localhost:5000
```

## Environment Variables

| Variable | Description | Required |
| --- | --- | --- |
| `GROQ_API_KEY` | Authenticates requests to Groq's LLM inference service. | Yes |
| `GOOGLE_API_KEY` | Authenticates requests to Google's embedding service. | Yes |

## Example Queries

Employees can interact with Clario using questions such as:

- What is the company's leave policy?
- What are the standard working hours?
- What are the employee attendance rules?
- What is the company's code of conduct?
- What are the rules regarding workplace behavior?
- How can an employee apply for leave?

Responses depend on the information available in the underlying employee handbook.

## User Interface

The frontend is built using HTML, CSS, and JavaScript, with Google Antigravity used as an AI-assisted development environment for designing and implementing the user interface.

The interface focuses on simplicity, accessibility, and a conversational experience that allows users to interact with organizational knowledge without requiring technical expertise.

## Deployment

Clario is deployed on Vercel.

| Configuration | Details |
| --- | --- |
| Hosting Platform | Vercel |
| Application Framework | Flask |
| Deployment Status | Deployed |
| Environment Configuration | Vercel Environment Variables |

The application requires the Groq and Google API keys to be configured securely within the deployment environment.

## Use Cases

Clario demonstrates how AI-powered knowledge retrieval can support:

- Employee onboarding
- Human resources assistance
- Internal knowledge management
- Company policy discovery
- Employee self-service support
- Organizational document question answering

## Current Limitations

- The knowledge base is currently centered around the provided employee handbook.
- Response quality depends on document content and retrieval accuracy.
- External API availability and rate limits may affect application performance.
- Generated responses should be verified against official company documentation when used for important decisions.

## Roadmap

The following improvements are planned for future development:

- [ ] Support multiple documents and dynamic PDF uploads.
- [ ] Implement conversational memory for follow-up questions.
- [ ] Introduce hybrid search combining keyword and semantic retrieval.
- [ ] Integrate document reranking to improve retrieval relevance.
- [ ] Add page-level source citations.
- [ ] Implement RAG evaluation for answer accuracy and faithfulness.
- [ ] Optimize document indexing and embedding caching.
- [ ] Add employee authentication and role-based access control.
- [ ] Implement automated testing and continuous integration.
- [ ] Introduce response streaming and performance monitoring.

## Learning Objectives

Clario was developed to explore the practical implementation of modern AI engineering concepts, including:

- Retrieval-Augmented Generation architecture
- Large language model integration
- Vector embeddings and semantic similarity
- Document processing and knowledge retrieval
- LangGraph workflow orchestration
- Full-stack AI application development
- AI-assisted frontend development
- Cloud deployment

## Author

**Hemanth Potnuru**

[GitHub Profile](https://github.com/HemanthPotnuru2005)

---

**Clario — Making organizational knowledge more accessible through AI.**
