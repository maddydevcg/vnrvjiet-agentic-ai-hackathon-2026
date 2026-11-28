"""Hackathon starter: RAG + tool-using agent + Gradio UI.

Upload PDFs, then chat. The agent decides whether to search your documents,
search the web, or answer directly. Replace the SYSTEM_PROMPT and tools to fit your problem.

Run in Colab:
    !git clone https://github.com/maddydevcg/vnrvjiet-agentic-ai-hackathon-2026.git
    %cd vnrvjiet-agentic-ai-hackathon-2026/hackathon-starter
    !pip install -q -r requirements.txt
    import os; from google.colab import userdata; os.environ["GROQ_API_KEY"] = userdata.get("GROQ_API_KEY")
    !python app.py          # prints a public gradio.live link

Run locally:
    pip install -r requirements.txt
    export GROQ_API_KEY=gsk_...
    python app.py
"""
import os

import gradio as gr
from ddgs import DDGS
from langchain_community.document_loaders import PyPDFLoader
from langchain_community.vectorstores import FAISS
from langchain_core.tools import tool
from langchain_groq import ChatGroq
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langgraph.prebuilt import create_react_agent

# ── 1. Configure ────────────────────────────────────────────────────────────
MODEL = os.environ.get("MODEL", "llama-3.3-70b-versatile")   # Groq model id
SYSTEM_PROMPT = (
    "You are a helpful domain assistant built at the VNR VJIET AI hackathon. "
    "Use search_documents for questions about the uploaded documents and cite [file p.N]. "
    "Use web_search only for recent/general information. "
    "If you cannot find the answer, say so instead of guessing."
)

llm = ChatGroq(model=MODEL, temperature=0)
embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
STATE = {"vectorstore": None}


# ── 2. Tools (add your own!) ────────────────────────────────────────────────
@tool
def search_documents(query: str) -> str:
    """Search the user's uploaded documents for passages relevant to the query."""
    vs = STATE["vectorstore"]
    if vs is None:
        return "No documents uploaded yet."
    docs = vs.similarity_search(query, k=4)
    return "\n\n".join(
        f"[{os.path.basename(d.metadata.get('source', 'doc'))} p.{d.metadata.get('page', 0) + 1}] {d.page_content}"
        for d in docs
    )


@tool
def web_search(query: str) -> str:
    """Search the web for recent or general information."""
    results = DDGS().text(query, max_results=5)
    return "\n\n".join(f"{r['title']} ({r['href']})\n{r['body']}" for r in results)


TOOLS = [search_documents, web_search]
agent = create_react_agent(llm, TOOLS, prompt=SYSTEM_PROMPT)


# ── 3. Indexing ─────────────────────────────────────────────────────────────
def index_files(files):
    if not files:
        return "Upload one or more PDFs first."
    docs = []
    for f in files:
        path = f if isinstance(f, str) else f.name
        docs.extend(PyPDFLoader(path).load())
    chunks = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=150).split_documents(docs)
    STATE["vectorstore"] = FAISS.from_documents(chunks, embeddings)
    return f"✅ Indexed {len(docs)} pages into {len(chunks)} chunks. Ask away!"


# ── 4. Chat ─────────────────────────────────────────────────────────────────
def chat(message, history):
    msgs = [(m["role"], m["content"]) for m in history if isinstance(m.get("content"), str)]
    msgs.append(("user", message))
    result = agent.invoke({"messages": msgs})
    used = [tc["name"] for m in result["messages"] for tc in (getattr(m, "tool_calls", None) or [])]
    answer = result["messages"][-1].content
    return answer + (f"\n\n<sub>🔧 tools used: {', '.join(used)}</sub>" if used else "")


with gr.Blocks(title="Hackathon AI Assistant") as demo:
    gr.Markdown("# 🤖 Hackathon AI Assistant\nUpload documents, then chat. *(Rename me for your project!)*")
    with gr.Row():
        with gr.Column(scale=1):
            files = gr.File(file_count="multiple", file_types=[".pdf"], label="Your PDFs")
            status = gr.Markdown()
            gr.Button("Index documents", variant="primary").click(index_files, files, status)
        with gr.Column(scale=2):
            gr.ChatInterface(chat, type="messages")

if __name__ == "__main__":
    demo.launch(share=True)
