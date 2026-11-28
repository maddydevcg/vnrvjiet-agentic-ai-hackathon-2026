---
title: "Day 4: Agentic AI with LangChain & LangGraph"
release: "2026-12-03T09:00:00+05:30"
---

# Day 4: Agentic AI with LangChain & LangGraph

<span class="md-tag">Thu 3 Dec 2026</span>

!!! abstract "Today's goal"
    Build a working AI agent that can use data, tools and workflows to give grounded, reliable answers.

**Before class:** Confirm that your `GROQ_API_KEY` works (Setup Step 5). CPU runtime is fine today.

[Go to Lab 4 →](lab.md){ .md-button .md-button--primary } [:material-book-open-variant: Theory notes](notes.md){ .md-button } [:material-download: Slides (.pptx)](../assets/slides/Day4-Agentic-AI-LangChain-LangGraph.pptx){ .md-button }

---

## Concept notes

### What is Agentic AI?
An **agent** is an LLM that can **decide what to do next**: pick tools, take actions, observe the results and loop until it finishes the goal.

```mermaid
flowchart LR
  G[Goal] --> R[Reason<br/>LLM] --> A[Act<br/>call a tool] --> O[Observe<br/>tool result] --> R
  R --> F[Final answer]
```

| Level | What it does | Built on |
|---|---|---|
| LLM | Converses | Day 2 |
| RAG | Reads *your* knowledge | Today |
| Agent | Uses tools, decides steps | Today |
| Multi-agent | Specialists collaborate | Day 5 |

### LangChain components
**Models** (chat LLMs, embeddings) · **Prompts** (templates) · **Output parsers** and structured output · **Chains** (LCEL `prompt | llm | parser`) · **Tools** (`@tool`) · **Retrievers**.

### Retrieval-Augmented Generation (RAG)

```mermaid
flowchart TB
  subgraph Indexing [Indexing: once]
    direction LR
    D[PDFs / docs] --> C[Chunk] --> E[Embed] --> V[(Vector DB)]
  end
  subgraph Query [Query: every question]
    direction LR
    Q[Question] --> QE[Embed] --> S[Similarity search] --> P[Prompt = question + top-k chunks] --> L[LLM] --> A[Answer + citations]
  end
  V --> S
```

**Embeddings & vector databases:** text becomes a vector, similar meanings land close together, and the vector DB (FAISS, Chroma, pgvector…) finds the nearest chunks fast.

### LangGraph: stateful workflows
- **State:** a typed dict that flows through the graph
- **Nodes:** Python functions that update the state
- **Edges:** fixed, or **conditional** (routing)
- **Checkpointer:** memory and persistence, which enables **human-in-the-loop** with `interrupt()`

### Tool calling
The LLM outputs `{"name": "web_search", "args": {...}}`. Your code runs the tool and sends the result back. Tools can be web search, document search, APIs, calculators or databases.

---

## Learning outcomes
- [ ] Build LCEL chains and get structured output
- [ ] Build a RAG pipeline with citations that refuses out-of-scope questions
- [ ] Bind tools to an LLM and run a ReAct agent
- [ ] Design a LangGraph workflow with routing and human approval

## :material-trophy: How this feeds the hackathon
The **Document Intelligence (RAG)** and **Domain-Specific AI Agents** tracks are built directly on today's lab. Reuse your Day 4 notebook as your starter.

## Checkpoint quiz

<div class="quiz" data-quiz="day4"></div>

## Further reading
- [LangChain docs](https://python.langchain.com/)
- [LangGraph docs](https://langchain-ai.github.io/langgraph/)
- [ReAct paper](https://arxiv.org/abs/2210.03629) · [RAG paper](https://arxiv.org/abs/2005.11401)
