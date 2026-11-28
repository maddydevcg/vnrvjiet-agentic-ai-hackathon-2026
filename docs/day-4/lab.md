---
title: "Day 4 Lab: RAG-Powered AI Research Assistant (Lab 4)"
release: "2026-12-03T09:00:00+05:30"
---

# Day 4 Lab: RAG-Powered AI Research Assistant (Lab 4)

**Theme:** Agentic AI with LangChain & LangGraph
**Goal:** Build an AI Research Assistant that:

1. Answers questions from **your own documents** with page citations (RAG)
2. Decides on its own whether to search your documents, search the web, or answer directly (an agent with **tool calling** and **conditional routing**)
3. Pauses so a **human can approve** answers before they're finalised (human-in-the-loop)

**Time:** ~3.5 hours · **Runtime:** CPU is fine · **LLM:** Groq (free key from Lab 0)

```
         ┌──────────┐
 question│  Router  │── papers ──► Retrieve ─┐
 ───────►│  (LLM)   │── web ─────► WebSearch ─┼──► Generate ──► Human review ──► Answer
         └──────────┘── general ──────────────┘
```


!!! tip "Run this lab in Colab"
    Open the ready-made notebook, then work through the steps below and tick each one off as you finish it.

    {{ colab: notebooks/day4_rag_agent.ipynb }}

---

## Part A: LangChain building blocks (30 min)

### Step 1: Install the libraries and set your key

```python
!pip install -q -U langchain langchain-core langchain-community langchain-text-splitters \
    langchain-groq langchain-huggingface langgraph faiss-cpu pypdf sentence-transformers ddgs numexpr gradio

import os
from google.colab import userdata
os.environ["GROQ_API_KEY"] = userdata.get("GROQ_API_KEY")

MODEL = "llama-3.3-70b-versatile"   # change here if Groq renames or retires the model
```

### Step 2: Call the model

```python
from langchain_groq import ChatGroq

llm = ChatGroq(model=MODEL, temperature=0)
resp = llm.invoke("In one sentence, what is Retrieval-Augmented Generation?")
print(resp.content)
```

### Step 3: Prompt templates and chains (LCEL)

```python
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

prompt = ChatPromptTemplate.from_messages([
    ("system", "You are an AI tutor. Explain to a {level} student in under 80 words."),
    ("human", "{topic}"),
])
chain = prompt | llm | StrOutputParser()      # the | operator pipes each output into the next step

print(chain.invoke({"level": "first-year", "topic": "vector databases"}))
print(chain.invoke({"level": "M.Tech", "topic": "vector databases"}))
```

✅ **Checkpoint:** The two explanations differ in depth. You built a reusable chain: **prompt → model → parser**.

### Step 4: Structured output

```python
from pydantic import BaseModel, Field

class PaperIdea(BaseModel):
    title: str = Field(description="Catchy project title")
    problem: str
    tech_stack: list[str]

idea = llm.with_structured_output(PaperIdea).invoke("Suggest a RAG project for a college library.")
print(idea)
print(idea.tech_stack)
```

> This returns a **Python object** instead of free text, which is essential when other code depends on the LLM's output.

---

## Part B: Build the RAG pipeline (60 min)

### Step 5: Get documents

We'll use three famous AI papers. You can also **upload your own PDFs**, such as syllabus PDFs, regulations or research papers.

```python
!mkdir -p docs
!wget -q -O docs/attention.pdf https://arxiv.org/pdf/1706.03762
!wget -q -O docs/rag.pdf       https://arxiv.org/pdf/2005.11401
!wget -q -O docs/react.pdf     https://arxiv.org/pdf/2210.03629
!ls -lh docs
```

### Step 6: Load the PDFs

```python
from langchain_community.document_loaders import PyPDFLoader
import glob

docs = []
for path in glob.glob("docs/*.pdf"):
    docs.extend(PyPDFLoader(path).load())
print(len(docs), "pages")
print(docs[0].metadata)
print(docs[0].page_content[:300])
```

### Step 7: Chunk the text

```python
from langchain_text_splitters import RecursiveCharacterTextSplitter

splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=150)
chunks = splitter.split_documents(docs)
print(len(chunks), "chunks")
```

> **Why chunk?** LLMs have limited context, and a small focused chunk retrieves more precisely than a whole page. Overlap prevents sentences from being cut off at chunk boundaries.

### Step 8: Embed the chunks and store them in a vector database (FAISS)

```python
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS

emb = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
vectorstore = FAISS.from_documents(chunks, emb)
vectorstore.save_local("faiss_papers")          # reused on Day 5

for d, score in vectorstore.similarity_search_with_score("What is multi-head attention?", k=3):
    print(round(score, 3), d.metadata["source"], "p.", d.metadata["page"] + 1, "|", d.page_content[:100])
```

✅ **Checkpoint:** The top hits come from `attention.pdf`. Lower score means closer, because FAISS uses L2 distance here.

### Step 9: The RAG chain with citations

```python
from langchain_core.runnables import RunnablePassthrough

retriever = vectorstore.as_retriever(search_kwargs={"k": 4})

def format_docs(docs):
    return "\n\n".join(
        f"[{os.path.basename(d.metadata['source'])} p.{d.metadata['page'] + 1}]\n{d.page_content}" for d in docs)

rag_prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a research assistant. Answer ONLY from the context below. "
               "Cite sources like [file p.N] after each claim. "
               "If the answer is not in the context, say \"I couldn't find this in the documents.\"\n\n"
               "Context:\n{context}"),
    ("human", "{question}"),
])

rag_chain = ({"context": retriever | format_docs, "question": RunnablePassthrough()}
             | rag_prompt | llm | StrOutputParser())

print(rag_chain.invoke("Why did the Transformer authors use scaled dot-product attention?"))
```

### Step 10: Test grounding

Run each question below and check the behaviour:

| Question | Expected behaviour |
|---|---|
| "What are the two RAG variants proposed in the RAG paper?" | Answers RAG-Sequence / RAG-Token with a citation |
| "How does ReAct combine reasoning and acting?" | Answers from react.pdf |
| "Who won the IPL in 2024?" | **"I couldn't find this in the documents."** |

✅ **Checkpoint:** The bot refuses out-of-scope questions instead of making up an answer. That's what grounding means.

---

## Part C: Tools & tool calling (30 min)

### Step 11: Define tools

```python
from langchain_core.tools import tool
from ddgs import DDGS

@tool
def search_papers(query: str) -> str:
    """Search the local AI research papers (Transformer, RAG, ReAct) for relevant passages."""
    return format_docs(retriever.invoke(query))

@tool
def web_search(query: str) -> str:
    """Search the web for recent or general information not in the papers."""
    results = DDGS().text(query, max_results=5)
    return "\n\n".join(f"{r['title']} ({r['href']})\n{r['body']}" for r in results)

@tool
def calculator(expression: str) -> str:
    """Evaluate a basic arithmetic expression like '12*(3+4)'."""
    import numexpr
    return str(numexpr.evaluate(expression))

tools = [search_papers, web_search, calculator]
```

### Step 12: Let the LLM choose a tool

```python
llm_tools = llm.bind_tools(tools)
for q in ["What dataset did the Transformer paper use for translation?",
          "What is the latest version of LangGraph?",
          "What is 4096 * 12 / 8?"]:
    msg = llm_tools.invoke(q)
    print(q, "\n  →", [(c["name"], c["args"]) for c in msg.tool_calls])
```

✅ **Checkpoint:** Each question is routed to the right tool. The LLM **doesn't run** the tool itself. It only outputs *which* tool to call and with *what arguments*.

### Step 13: A ready-made ReAct agent (Reason → Act → Observe loop)

```python
from langgraph.prebuilt import create_react_agent

agent = create_react_agent(llm, tools)
result = agent.invoke({"messages": [("user",
    "Compare the number of layers in the Transformer encoder with what the web says GPT-3 has. Cite sources.")]})
for m in result["messages"]:
    m.pretty_print()
```

Follow the trace and notice the cycle: **AI → tool call → tool result → AI → ... → final answer**.

---

## Part D: Custom LangGraph workflow with routing & human-in-the-loop (60 min)

### Step 14: Define the state and the router

```python
from typing import TypedDict, Literal
from pydantic import BaseModel

class State(TypedDict):
    question: str
    route: str
    context: str
    answer: str

class Route(BaseModel):
    destination: Literal["papers", "web", "general"]

router_llm = llm.with_structured_output(Route)

def router(state: State):
    r = router_llm.invoke(
        "Route the question. 'papers' = about Transformers, attention, RAG or ReAct research papers; "
        "'web' = needs current/real-world info; 'general' = simple general knowledge.\n"
        f"Question: {state['question']}")
    print("🔀 route:", r.destination)
    return {"route": r.destination}
```

### Step 15: Define the worker nodes

```python
def retrieve(state: State):
    return {"context": search_papers.invoke(state["question"])}

def web(state: State):
    return {"context": web_search.invoke(state["question"])}

def generate(state: State):
    ctx = state.get("context") or "No context (answer from general knowledge)."
    ans = (rag_prompt | llm | StrOutputParser()).invoke({"context": ctx, "question": state["question"]}) \
        if state["route"] != "general" else llm.invoke(state["question"]).content
    return {"answer": ans}
```

### Step 16: Add a human-in-the-loop review node

```python
from langgraph.types import interrupt, Command

def human_review(state: State):
    decision = interrupt({"draft_answer": state["answer"],
                          "instructions": "Type 'yes' to approve, or type a corrected answer."})
    if decision.strip().lower() in ("yes", "y", "approve"):
        return {}
    return {"answer": f"{decision}\n\n(edited by human reviewer)"}
```

### Step 17: Wire up the graph

```python
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import MemorySaver

g = StateGraph(State)
g.add_node("router", router)
g.add_node("retrieve", retrieve)
g.add_node("web_search", web)
g.add_node("generate", generate)
g.add_node("human_review", human_review)

g.add_edge(START, "router")
g.add_conditional_edges("router", lambda s: s["route"],
                        {"papers": "retrieve", "web": "web_search", "general": "generate"})
g.add_edge("retrieve", "generate")
g.add_edge("web_search", "generate")
g.add_edge("generate", "human_review")
g.add_edge("human_review", END)

app = g.compile(checkpointer=MemorySaver())     # a checkpointer is required for interrupts
print(app.get_graph().draw_mermaid())
```

Paste the Mermaid output into <https://mermaid.live> to see your graph. Screenshot it for your README.

### Step 18: Run it, pause, approve

```python
config = {"configurable": {"thread_id": "student-1"}}

out = app.invoke({"question": "Explain positional encoding in the Transformer."}, config)
print("⏸ Paused for review:\n", out["__interrupt__"][0].value["draft_answer"])
```

```python
final = app.invoke(Command(resume="yes"), config)     # or Command(resume="<your corrected answer>")
print(final["answer"])
```

✅ **Checkpoint:** The graph **stops** at `human_review`, keeps its state, and continues only after you resume it.

Now try one question per route:

- `"What is the ReAct prompting format?"` → papers
- `"What are the top AI news stories this week?"` → web
- `"What is the capital of Telangana?"` → general

### Step 19: Gradio UI for your assistant

For the demo, skip human review by compiling a version without that node:

```python
import gradio as gr

g2 = StateGraph(State)
for name, fn in [("router", router), ("retrieve", retrieve), ("web_search", web), ("generate", generate)]:
    g2.add_node(name, fn)
g2.add_edge(START, "router")
g2.add_conditional_edges("router", lambda s: s["route"],
                         {"papers": "retrieve", "web": "web_search", "general": "generate"})
g2.add_edge("retrieve", "generate"); g2.add_edge("web_search", "generate"); g2.add_edge("generate", END)
demo_app = g2.compile()

def chat(message, history):
    s = demo_app.invoke({"question": message})
    return f"**Route:** `{s['route']}`\n\n{s['answer']}"

gr.ChatInterface(chat, type="messages", title="📚 AI Research Assistant").launch(share=True)
```

---

## 📦 Deliverable (push to `day-4/`)

- `day4_rag_agent.ipynb`
- README with: the graph diagram, 3 example Q&As (one per route) with citations, and a screenshot of the human-in-the-loop pause

## 🚀 Stretch challenges

1. **Bring your own docs:** Replace the papers with your department's syllabus or regulations PDFs to build a "Ask the Regulations" bot.
2. **Retrieval grader node:** Add a node that asks the LLM *"Is this context relevant to the question? yes/no"*. If the answer is no, fall back to web search. This pattern is called Corrective RAG.
3. **Conversation memory:** Add `chat_history` to the state so follow-up questions like "and what about the decoder?" work.
4. **Evaluate RAG:** Write 10 question/answer pairs and measure how often the correct page is in the top-4 retrieved chunks (hit-rate@4).

## 🛠 Troubleshooting

| Error | Fix |
|---|---|
| `RateLimitError` / 429 from Groq | You've hit the free-tier tokens-per-minute limit. Wait 60 seconds, reduce `k` to 3, or set `MODEL = "llama-3.1-8b-instant"`. |
| `ModuleNotFoundError: ddgs` | Run `pip install ddgs`. On older setups, use `from duckduckgo_search import DDGS`. |
| DuckDuckGo `RatelimitException` | Wait and retry. Many students share the lab's IP address, so space out web queries. |
| `KeyError: '__interrupt__'` | The graph wasn't compiled with a checkpointer, or you passed a different `thread_id` when resuming. |
| Router returns validation error | Use the 70B model. Small models sometimes fail at structured output. |
