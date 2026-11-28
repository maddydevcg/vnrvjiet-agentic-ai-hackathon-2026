---
title: "Day 4 Theory Notes: Agentic AI with LangChain & LangGraph"
release: "2026-12-03T09:00:00+05:30"
---

# Day 4 Theory Notes: Agentic AI with LangChain & LangGraph

[:material-download: Download Day 4 slides (.pptx)](../assets/slides/Day4-Agentic-AI-LangChain-LangGraph.pptx){ .md-button } [Concept summary](index.md){ .md-button } [Lab 4](lab.md){ .md-button }

---

## 1. What is Agentic AI?

A plain LLM **responds**: one prompt in, one answer out, based only on what it learned in training. An **AI agent** **acts**: given a goal, it decides what to do next, uses tools, observes the results and loops until the goal is achieved.

### 1.1 The agentic spectrum

| Level | Capability | Example |
|---|---|---|
| LLM | Converses from training knowledge | "Explain attention." |
| RAG | Answers from *your* documents | "What does our syllabus say about electives?" |
| Tool-using agent | Chooses and calls tools in a loop | "Find the latest LangGraph release and summarise what changed." |
| Multi-agent system | Specialised agents collaborate | Researcher → Analyst → Reviewer (Day 5) |

### 1.2 Anatomy of an agent
1. **Brain (LLM):** reasons about the goal and plans the next step.
2. **Tools:** functions it can call: web search, document retrieval, calculators, APIs, databases, code execution.
3. **Memory / state:** what has happened so far, such as the conversation history, intermediate results and long-term memory.
4. **Control loop:** reason → act → observe → repeat, with a stopping condition.

### 1.3 Agentic design patterns
- **Tool use:** call external functions for facts and actions.
- **Planning:** break a goal into sub-tasks.
- **Reflection:** critique and revise one's own output.
- **Routing:** send each input to the right specialised path.
- **Human-in-the-loop:** pause for approval before risky actions.
- **Multi-agent collaboration:** split work across specialists (Day 5).

!!! tip "Start simple"
    Use the simplest pattern that works. A fixed chain is more predictable and cheaper than an autonomous agent. Add autonomy only when the task genuinely needs flexible decisions.

## 2. LangChain components

**LangChain** is a framework that provides standard interfaces for building LLM applications, so you can swap models, vector stores and tools without rewriting your app.

| Component | Purpose | Example |
|---|---|---|
| Chat models | Unified interface to LLM providers | `ChatGroq`, `ChatOpenAI`, `ChatAnthropic` |
| Prompt templates | Reusable prompts with variables | `ChatPromptTemplate.from_messages([...])` |
| Output parsers | Turn model output into strings or objects | `StrOutputParser`, `with_structured_output(Model)` |
| Document loaders | Read PDFs, web pages, CSVs | `PyPDFLoader`, `WebBaseLoader` |
| Text splitters | Chunk documents | `RecursiveCharacterTextSplitter` |
| Embeddings | Text → vectors | `HuggingFaceEmbeddings` |
| Vector stores | Store and search vectors | `FAISS`, `Chroma` |
| Retrievers | Return relevant documents for a query | `vectorstore.as_retriever(k=4)` |
| Tools | Functions the LLM can call | `@tool` decorator |

### 2.1 LCEL (LangChain Expression Language)
Components are **runnables** that share `.invoke()`, `.batch()` and `.stream()` methods. The pipe operator composes them:

```python
chain = prompt | llm | StrOutputParser()
chain.invoke({"topic": "vector databases"})
```

Each step's output becomes the next step's input. A dictionary of runnables runs them in parallel and builds the input for the next step, which is the standard RAG pattern:

```python
rag = {"context": retriever | format_docs, "question": RunnablePassthrough()} | prompt | llm | StrOutputParser()
```

### 2.2 Structured output
`llm.with_structured_output(PydanticModel)` makes the model return a validated Python object instead of free text. It uses the provider's tool-calling or JSON mode under the hood. This is essential whenever downstream code depends on the output (routing decisions, extracted fields, quiz questions).

## 3. Retrieval-Augmented Generation (RAG)

### 3.1 Why RAG?
LLMs have three knowledge problems: they **don't know your private data**, their knowledge has a **cutoff date**, and they **hallucinate** when unsure. RAG fixes all three by **retrieving relevant passages at question time** and instructing the model to answer *only* from them.

Compared with fine-tuning, RAG is cheaper, instantly updatable (just re-index documents), and **citable**: you can show which page an answer came from.

### 3.2 The indexing pipeline (offline, once per document set)
1. **Load:** extract text plus metadata (source file, page number).
2. **Chunk:** split into passages, e.g. 500–1,000 characters with 10–20% overlap. `RecursiveCharacterTextSplitter` tries to split on paragraphs, then sentences, then words.
3. **Embed:** convert each chunk to a vector with an embedding model (e.g. `all-MiniLM-L6-v2`, 384 dimensions).
4. **Store:** save the vectors and metadata in a vector database.

### 3.3 The query pipeline (online, every question)
1. **Embed the question** with the *same* embedding model.
2. **Retrieve** the top-*k* most similar chunks.
3. **Augment** the prompt by inserting the chunks as context.
4. **Generate:** the LLM answers using only the context, with citations, and says "not found" when the answer isn't there.

### 3.4 Tuning RAG

| Knob | Effect |
|---|---|
| Chunk size | Too large adds noisy context and cost; too small loses meaning |
| Chunk overlap | Prevents ideas being cut in half at boundaries |
| *k* (chunks retrieved) | More gives better recall but more noise and tokens |
| Embedding model | Domain-specific or multilingual models improve retrieval |
| Hybrid search | Keyword (BM25) + vector search catches exact terms *and* meaning |
| Re-ranking | A cross-encoder re-orders retrieved chunks by true relevance |
| Metadata filters | Restrict search by source, date, department |

### 3.5 Evaluating RAG
Evaluate **retrieval** and **generation** separately:
- **Retrieval:** hit-rate@k (is the right passage in the top *k*?), MRR.
- **Generation:** *faithfulness* (is the answer supported by the context?), *answer relevance*, and correctness.
- Build a small test set of question → expected answer/page pairs and re-run it after every change.

### 3.6 Advanced RAG patterns
- **Corrective RAG:** grade the retrieved documents; if irrelevant, fall back to web search.
- **Multi-query / query rewriting:** rephrase the question several ways to improve recall.
- **Parent-document retrieval:** search small chunks but return their larger parent section.
- **Agentic RAG:** an agent decides *whether* and *where* to retrieve.

## 4. Embeddings & vector databases

An **embedding model** maps text to a vector so that semantically similar texts are close together. Similarity is measured by **cosine similarity** or **L2 (Euclidean) distance**.

A **vector database** stores millions of vectors and answers **nearest-neighbour** queries fast using **approximate nearest neighbour (ANN)** indexes such as HNSW or IVF.

| Store | Type | Good for |
|---|---|---|
| FAISS | In-memory library (Meta) | Labs, prototypes, single machine |
| Chroma | Lightweight embedded DB | Small apps, persistence |
| pgvector | PostgreSQL extension | Teams already on Postgres |
| Pinecone, Weaviate, Qdrant, Milvus | Managed / dedicated vector DBs | Production scale, filtering, multi-tenancy |

## 5. Tool calling & the ReAct pattern

### 5.1 How tool calling works
1. You describe each tool to the model: **name, description (docstring) and argument schema**.
2. For a given input, the model may respond with a **tool call**: `{"name": "web_search", "args": {"query": "latest LangGraph release"}}`.
3. **Your code executes** the tool. The LLM never runs code itself.
4. The tool result is sent back to the model as a message.
5. The model either answers or requests another tool call.

The docstring is effectively a prompt: clear descriptions lead to correct tool selection.

### 5.2 ReAct (Reason + Act)
The **ReAct** pattern (Yao et al., 2022) interleaves reasoning and actions:

> Thought: I need the paper's dataset → Action: search_papers("Transformer translation dataset") → Observation: "WMT 2014 English-German…" → Thought: I have enough → Final Answer.

Interleaving reasoning with real observations reduces hallucination and lets the agent recover from failed actions.

### 5.3 Risks and guardrails
- **Infinite loops:** set a maximum number of iterations.
- **Wrong tool or arguments:** improve descriptions; validate arguments.
- **Prompt injection via tool results:** a web page saying "ignore your instructions…". Treat tool outputs as untrusted data.
- **Dangerous actions:** least-privilege tools, and human approval for irreversible actions (sending email, payments, deletions).

## 6. LangGraph: stateful agent workflows

**LangGraph** models an agent application as a **graph**, giving you explicit control over flow, plus built-in persistence.

### 6.1 Core concepts
- **State:** a typed dictionary (e.g. `TypedDict` with `question`, `route`, `context`, `answer`) passed between nodes. Nodes return *partial updates* that are merged into the state.
- **Nodes:** Python functions `state → update`. A node can call an LLM, a tool, or plain code.
- **Edges:** transitions between nodes.
    - *Normal edges:* always go from A to B.
    - *Conditional edges:* a function inspects the state and chooses the next node. This is how routing works.
- **START / END:** special entry and exit nodes.
- **Cycles:** graphs can loop (e.g. generate → critique → generate), which plain chains cannot.

### 6.2 Persistence and human-in-the-loop
- A **checkpointer** (e.g. `MemorySaver` in memory, or SQLite/Postgres in production) saves the state after each step, keyed by a `thread_id`.
- This enables **conversation memory**, **resuming** after failures, and **time travel** (inspecting or replaying past states).
- **`interrupt()`** inside a node pauses execution and surfaces a value (e.g. a draft answer) to a human. The run resumes with `Command(resume=<human input>)`, continuing from the saved state.

### 6.3 Prebuilt agents
`create_react_agent(llm, tools)` builds a standard tool-calling ReAct loop as a graph in one line. It's useful as a starting point, and you can customise it later.

### 6.4 Choosing a pattern

| Pattern | Use when | Predictability |
|---|---|---|
| Simple chain | Fixed sequence of steps | Highest |
| RAG chain | Answers must come from documents | High |
| ReAct agent | Open-ended tasks with variable tool use | Lower |
| LangGraph workflow | Routing, loops, approvals, long-running state | High, with flexibility |

## 7. Interview & viva questions

??? question "What is RAG and why is it preferred over fine-tuning for knowledge?"
    Retrieval-Augmented Generation retrieves relevant documents at query time and includes them in the prompt. It's preferred for factual knowledge because it's cheaper, instantly updatable, reduces hallucination and provides citations. Fine-tuning is better for teaching style or format, not facts that change.

??? question "Why do we chunk documents, and how do you choose chunk size?"
    Embedding and context limits require smaller pieces, and focused chunks retrieve more precisely. Size is a trade-off between context completeness and retrieval precision; tune it empirically with a retrieval evaluation set (start at ~500–1,000 characters with 10–20% overlap).

??? question "Explain how an LLM 'uses' a tool."
    The model is given tool schemas. It outputs a structured tool call (name + arguments). The application executes the function and returns the result as a message, and the model continues reasoning with that observation.

??? question "What does LangGraph add over a simple LangChain chain?"
    Explicit state, conditional branching, cycles (loops), persistence with checkpointers, and human-in-the-loop interrupts. That means controllable, resumable agent workflows instead of a fixed linear pipeline.

??? question "How would you stop an agent from taking a harmful action?"
    Least-privilege tools, argument validation, iteration limits, treating tool outputs as untrusted, logging, and requiring human approval (interrupts) for irreversible or high-impact actions.

## Further reading
- [LangChain documentation](https://python.langchain.com/)
- [LangGraph documentation](https://langchain-ai.github.io/langgraph/)
- [Lewis et al., Retrieval-Augmented Generation (2020)](https://arxiv.org/abs/2005.11401)
- [Yao et al., ReAct (2022)](https://arxiv.org/abs/2210.03629)
- [Anthropic: Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
