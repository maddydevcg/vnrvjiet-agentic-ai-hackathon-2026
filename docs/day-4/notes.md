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

#### Workflows vs agents

| | Workflow (predefined paths) | Agent (model-directed) |
|---|---|---|
| Who decides the steps | Your code | The LLM, at run time |
| Predictability | High; easy to test | Lower; needs guardrails |
| Cost | Lower | Higher (more calls) |
| Example | retrieve → generate → format | "Research this topic and write a brief" |
| Use when | You can draw the steps in advance | You can't |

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

#### Structured output with Pydantic

```python
from pydantic import BaseModel, Field
from typing import Literal

class Route(BaseModel):
    destination: Literal["papers", "web", "general"]
    reason: str = Field(description="one-line justification")

router = llm.with_structured_output(Route)
r = router.invoke("Route: What is multi-head attention?")
r.destination   # 'papers'
```

`Literal` restricts the allowed values, and `Field` descriptions act as mini-prompts. Validation errors surface immediately instead of deep inside your app. Small models fail at structured output more often, so use the 70B model for routing.

#### Runnables: one interface for everything
Prompts, models, parsers, retrievers and whole chains share the same methods: `invoke()` (one input), `batch()` (many inputs in parallel) and `stream()` (token by token). Useful helpers:

| Helper | Purpose |
|---|---|
| `RunnablePassthrough()` | Forward the input unchanged |
| `RunnableLambda(fn)` | Wrap any Python function |
| dict / `RunnableParallel` | Run branches together |
| `.with_retry()`, `.with_fallbacks([...])` | Robustness, e.g. fall back to the 8B model when the 70B is rate-limited |

## 3. Retrieval-Augmented Generation (RAG)

### 3.1 Why RAG?
LLMs have three knowledge problems: they **don't know your private data**, their knowledge has a **cutoff date**, and they **hallucinate** when unsure. RAG fixes all three by **retrieving relevant passages at question time** and instructing the model to answer *only* from them.

Compared with fine-tuning, RAG is cheaper, instantly updatable (just re-index documents), and **citable**: you can show which page an answer came from.

### 3.2 The indexing pipeline (offline, once per document set)
1. **Load:** extract text plus metadata (source file, page number).
2. **Chunk:** split into passages, e.g. 500–1,000 characters with 10–20% overlap. `RecursiveCharacterTextSplitter` tries to split on paragraphs, then sentences, then words.
3. **Embed:** convert each chunk to a vector with an embedding model (e.g. `all-MiniLM-L6-v2`, 384 dimensions).
4. **Store:** save the vectors and metadata in a vector database.

**Chunking strategies:**

| Strategy | How it splits | Pros | Cons |
|---|---|---|---|
| Fixed size | Every N characters / tokens | Simple | Cuts mid-sentence |
| Recursive | Paragraphs → sentences → words until under size | Respects structure; good default | Size still arbitrary |
| By structure | Headings, sections, pages, Markdown/HTML | Semantically coherent | Needs clean documents |
| Semantic | Split where embedding similarity drops | Topic-coherent chunks | Slower, more tuning |

Document **parsing** quality (tables, multi-column PDFs, scanned pages) is often the real bottleneck. Inspect what the loader extracted before tuning anything else.

### 3.3 The query pipeline (online, every question)
1. **Embed the question** with the *same* embedding model.
2. **Retrieve** the top-*k* most similar chunks.
3. **Augment** the prompt by inserting the chunks as context.
4. **Generate:** the LLM answers using only the context, with citations, and says "not found" when the answer isn't there.

#### The RAG chain, line by line

```python
retriever = vectorstore.as_retriever(search_kwargs={"k": 4})

def format_docs(docs):
    return "\n\n".join(
        f"[{d.metadata['source']} p.{d.metadata['page']+1}]\n{d.page_content}" for d in docs)

rag_chain = (
    {"context": retriever | format_docs, "question": RunnablePassthrough()}
    | rag_prompt | llm | StrOutputParser())
```

**Data flow:** the question string goes to the retriever, which returns 4 Documents. These are formatted into a context string with citations, inserted into the prompt alongside the question, sent to the LLM, and parsed back into a string. The dictionary runs retrieval and passes the question through **in parallel**.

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

#### RAG failure modes and fixes

| Symptom | Likely cause | Fix |
|---|---|---|
| Answer exists but bot says "not found" | Retrieval missed the chunk | Better chunking, hybrid search, larger k, query rewriting |
| Answer mixes in invented facts | Weak grounding | Stricter prompt, require citations, lower temperature |
| Answer from the wrong document | Similar text in many docs | Metadata filters, re-ranking |
| Misses info split across pages | Chunk boundaries | More overlap, parent-document retrieval |
| Slow and expensive | Too many / too long chunks | Smaller k, shorter chunks, caching |

!!! tip "Debug RAG in two halves"
    First **print the retrieved chunks**: is the answer in them? If not, fix retrieval. Only then look at the prompt and the LLM. Removing the "answer only from context" rule just invites hallucination.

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

#### Vector index types

| Index | How it searches | Speed | Accuracy | Use |
|---|---|---|---|---|
| Flat | Compare the query with every vector | Slow at scale | Exact | < ~100k vectors, labs |
| IVF | Cluster vectors; search only nearby clusters | Fast | High | Millions |
| HNSW | Navigate a layered proximity graph | Very fast | Very high | Default in most vector DBs |
| PQ | Compress vectors into short codes | Fast, low memory | Lower | Billions |

Approximate nearest-neighbour (ANN) search trades a tiny accuracy loss for huge speed-ups.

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

#### Defining and binding tools

```python
@tool
def search_papers(query: str) -> str:
    """Search the local AI research papers (Transformer, RAG, ReAct) for relevant passages."""
    return format_docs(retriever.invoke(query))

llm_tools = llm.bind_tools([search_papers, web_search, calculator])
msg = llm_tools.invoke("What is 4096*12/8?")
msg.tool_calls   # [{'name': 'calculator', 'args': {'expression': '4096*12/8'}}]
```

The **docstring is the tool's prompt**: a vague description causes wrong tool choices. Type hints become the argument schema.

!!! example "Worked example: an annotated ReAct trace"
    *Question:* How many encoder layers did the original Transformer use, and how does that compare with BERT-base?

    1. **Thought:** I need the Transformer paper → **Action:** `search_papers("number of encoder layers")`
    2. **Observation:** "[attention.pdf p.3] The encoder is composed of a stack of N = 6 identical layers"
    3. **Thought:** now BERT-base → **Action:** `web_search("BERT-base number of layers")`
    4. **Observation:** "BERT-base: 12 layers, 768 hidden, 12 heads…"
    5. **Thought:** I have both → **Final answer:** 6 vs 12 layers, with citations

    Each observation grounds the next thought. Without tools, the model would answer from memory.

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

#### The Lab 4 graph in code

```python
class State(TypedDict):
    question: str
    route: str
    context: str
    answer: str

def router(state: State):
    return {"route": router_llm.invoke(f"Route: {state['question']}").destination}

def retrieve(state: State):
    return {"context": search_papers.invoke(state["question"])}

def human_review(state: State):
    decision = interrupt({"draft": state["answer"]})
    return {} if decision == "yes" else {"answer": decision}
```

```mermaid
flowchart LR
  S([START]) --> R[router]
  R -- papers --> RT[retrieve]
  R -- web --> W[web_search]
  R -- general --> G[generate]
  RT --> G
  W --> G
  G --> H[human_review]
  H --> E([END])
```

Each node is small and returns only the keys it changes. The complexity lives in the visible, testable wiring.

### 6.2 Persistence and human-in-the-loop
- A **checkpointer** (e.g. `MemorySaver` in memory, or SQLite/Postgres in production) saves the state after each step, keyed by a `thread_id`.
- This enables **conversation memory**, **resuming** after failures, and **time travel** (inspecting or replaying past states).
- **`interrupt()`** inside a node pauses execution and surfaces a value (e.g. a draft answer) to a human. The run resumes with `Command(resume=<human input>)`, continuing from the saved state.

#### Short-term vs long-term memory

| | Short-term (thread) | Long-term (cross-thread) |
|---|---|---|
| What | State of one conversation | User preferences, learned facts |
| Where | Checkpointer, keyed by `thread_id` | Database / vector store |
| Example | "And what about the decoder?" works | "Remember I prefer short answers" |

Checkpointers: `MemorySaver` (labs), `SqliteSaver` (single machine), `PostgresSaver` (production), all using the same graph code. Give every user or session its own `thread_id`.

### 6.3 Prebuilt agents
`create_react_agent(llm, tools)` builds a standard tool-calling ReAct loop as a graph in one line. It's useful as a starting point, and you can customise it later.

### 6.4 Choosing a pattern

| Pattern | Use when | Predictability |
|---|---|---|
| Simple chain | Fixed sequence of steps | Highest |
| RAG chain | Answers must come from documents | High |
| ReAct agent | Open-ended tasks with variable tool use | Lower |
| LangGraph workflow | Routing, loops, approvals, long-running state | High, with flexibility |

## Practice problems

??? question "1. Your RAG bot says 'not found' but the answer is on page 12. What do you check first?"
    Print the retrieved chunks for that question. If page 12 isn't in the top-k, fix chunking, k, the embedding model or use hybrid search. Don't remove the grounding rule.

??? question "2. When an LLM 'calls a tool', who executes it?"
    Your application code or the agent framework. The LLM only outputs the name and arguments, which is where validation and approval guardrails live.

??? question "3. Sketch a corrective-RAG graph."
    retrieve → grade (LLM: relevant? yes/no) → [yes] generate / [no] rewrite query → web search → generate. The grading step is a conditional edge.

??? question "4. A 200-page PDF gives ~600 chunks at size 1,000. What happens to the chunk count if you halve chunk size with the same 15 % overlap?"
    Roughly doubles, to about 1,200 chunks: more precise retrieval, but each chunk carries less context. Re-measure hit rate @k.

??? question "5. Workflow or agent: 'Summarise each uploaded invoice into JSON'?"
    A workflow. The steps are known in advance (load → extract → validate), so an agent adds cost and unpredictability for no benefit.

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
