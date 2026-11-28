---
title: "Day 5 Lab: Multi-Agent Research & Reporting System (Lab 5)"
release: "2026-12-04T09:00:00+05:30"
---

# Day 5 Lab: Multi-Agent Research & Reporting System (Lab 5)

**Theme:** Multi-Agent AI with CrewAI & AutoGen
**Goal:** Build a team of AI agents that research a topic, analyse the findings and review the result, then deliver a polished report:

```
 Topic ──► 🔎 Researcher ──► 📊 Analyst ──► ✅ Reviewer ──► report.md
           (web + papers)    (insights)     (quality gate)
```

Then rebuild a collaboration pattern in **AutoGen** and compare the frameworks: LangGraph vs CrewAI vs AutoGen.

**Time:** ~3.5 hours · **Runtime:** CPU · **LLM:** Groq


!!! tip "Run this lab in Colab"
    Open the ready-made notebook, then work through the steps below and tick each one off as you finish it.

    {{ colab: notebooks/day5_multi_agent.ipynb }}

---

## Part A: Single agent vs. multi-agent (15 min, concept)

Before you write any code, fill in this table in a markdown cell:

| | Single agent (Day 4) | Multi-agent (today) |
|---|---|---|
| Who does the work? | One LLM with many tools | Several specialised agents |
| Prompt size | One large prompt | Focused prompts per role |
| Failure mode | Gets confused on long tasks | Coordination overhead, more LLM calls |
| Best for | Q&A, single-skill tasks | Multi-step workflows such as research → analysis → review |

---

## Part B: CrewAI basics (45 min)

### Step 1: Install the libraries and set up the LLM

```python
!pip install -q -U crewai ddgs

import os
from google.colab import userdata
os.environ["GROQ_API_KEY"] = userdata.get("GROQ_API_KEY")

from crewai import Agent, Task, Crew, Process, LLM

llm = LLM(model="groq/llama-3.3-70b-versatile", temperature=0.3)
fast_llm = LLM(model="groq/llama-3.1-8b-instant", temperature=0.3)   # cheaper, for light roles
```

### Step 2: Create a web search tool

```python
from crewai.tools import tool
from ddgs import DDGS

@tool("Web Search")
def web_search(query: str) -> str:
    """Search the web and return the top 5 results with title, URL and snippet."""
    results = DDGS().text(query, max_results=5)
    return "\n\n".join(f"{r['title']}\n{r['href']}\n{r['body']}" for r in results)

print(web_search.run("CrewAI multi-agent framework"))
```

### Step 3: Your first agent and task

```python
researcher = Agent(
    role="Senior AI Researcher",
    goal="Find accurate, recent and well-sourced information about {topic}",
    backstory="You are a meticulous researcher who always cites sources and never invents facts.",
    tools=[web_search],
    llm=llm,
    verbose=True,
    allow_delegation=False,
)

research_task = Task(
    description="Research the topic: {topic}. Find key developments, real-world use cases, "
                "major players/tools and open challenges.",
    expected_output="A bullet list of 8-12 findings, each with a source URL.",
    agent=researcher,
)

crew = Crew(agents=[researcher], tasks=[research_task], verbose=True)
result = crew.kickoff(inputs={"topic": "AI agents in healthcare"})
print(result.raw)
```

✅ **Checkpoint:** In the verbose log you see the agent **Thought → Action: Web Search → Observation → Final Answer**, and every finding has a URL.

> **The 4 CrewAI building blocks:** **Agent** (role + goal + backstory + tools), **Task** (description + expected_output + agent), **Tool** (a function the agent can call) and **Crew** (the team plus the process that coordinates it).

---

## Part C: The full Research & Reporting crew (60 min)

### Step 4: Add the Day 4 papers as a second tool

Upload the `faiss_papers` folder from Day 4, or rebuild it quickly (about 1 minute):

```python
!pip install -q langchain-community langchain-huggingface langchain-text-splitters faiss-cpu pypdf sentence-transformers
!mkdir -p docs && wget -q -O docs/attention.pdf https://arxiv.org/pdf/1706.03762 \
  && wget -q -O docs/rag.pdf https://arxiv.org/pdf/2005.11401 && wget -q -O docs/react.pdf https://arxiv.org/pdf/2210.03629

from langchain_community.document_loaders import PyPDFDirectoryLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS

chunks = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=150).split_documents(
    PyPDFDirectoryLoader("docs").load())
retriever = FAISS.from_documents(chunks, HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2")).as_retriever(search_kwargs={"k": 4})

@tool("Research Paper Search")
def paper_search(query: str) -> str:
    """Search foundational AI research papers (Transformer, RAG, ReAct) for passages relevant to the query."""
    docs = retriever.invoke(query)
    return "\n\n".join(f"[{os.path.basename(d.metadata['source'])} p.{d.metadata['page']+1}] {d.page_content}"
                       for d in docs)
```

> Your Day 4 RAG system has now become a **tool** that a Day 5 agent can use.

### Step 5: Define the three agents

```python
researcher = Agent(
    role="Senior AI Researcher",
    goal="Gather accurate, well-sourced information about {topic} from the web and research papers",
    backstory="A meticulous researcher. You combine recent web sources with foundational papers and always cite.",
    tools=[web_search, paper_search], llm=llm, verbose=True, allow_delegation=False,
)

analyst = Agent(
    role="AI Industry Analyst",
    goal="Turn raw research on {topic} into clear insights, trends and recommendations for students",
    backstory="You have advised universities and startups on AI adoption. You spot patterns and explain them simply.",
    llm=llm, verbose=True, allow_delegation=False,
)

reviewer = Agent(
    role="Editor & Fact-Checker",
    goal="Ensure the final report on {topic} is accurate, well-structured, cited and free of unsupported claims",
    backstory="A strict technical editor. You remove anything without a source and improve clarity.",
    llm=llm, verbose=True, allow_delegation=False,
)
```

### Step 6: Define the tasks and how they connect

```python
research_task = Task(
    description="Research {topic}. Use Web Search for recent developments and real-world deployments, "
                "and Research Paper Search for the underlying technical foundations. "
                "Cover: what it is, how it works, tools/frameworks, use cases, challenges.",
    expected_output="10-15 bullet findings grouped by theme, each ending with a source (URL or [paper p.N]).",
    agent=researcher,
)

analysis_task = Task(
    description="Analyse the research findings on {topic}. Identify the 3 most important trends, "
                "compare the main tools/approaches in a table, and give 3 project ideas M.Tech/MCA students "
                "could build in one day.",
    expected_output="Sections: Key Trends, Comparison Table (markdown), Student Project Ideas. Keep citations.",
    agent=analyst,
    context=[research_task],          # receives the researcher's output
)

review_task = Task(
    description="Review and finalise the report on {topic}. Verify every claim has a citation, remove "
                "unsupported claims, fix structure and produce a polished markdown report.",
    expected_output="A final markdown report: Title, Executive Summary (5 lines), Background, Key Trends, "
                    "Comparison Table, Project Ideas, Challenges, References. End with a 'Reviewer notes' "
                    "section listing what you changed.",
    agent=reviewer,
    context=[research_task, analysis_task],
    output_file="report.md",
)
```

### Step 7: Assemble and run the crew

```python
crew = Crew(
    agents=[researcher, analyst, reviewer],
    tasks=[research_task, analysis_task, review_task],
    process=Process.sequential,
    verbose=True,
    max_rpm=20,          # stay inside Groq free-tier rate limits
)

result = crew.kickoff(inputs={"topic": "Retrieval-Augmented Generation in enterprise applications"})
```

### Step 8: Inspect the output

```python
from IPython.display import Markdown, display
display(Markdown(open("report.md").read()))

for t in result.tasks_output:
    print(f"--- {t.agent} ---\n{t.raw[:400]}...\n")
print(result.token_usage)
```

✅ **Checkpoint:** `report.md` exists, is well structured, has a References section and ends with **Reviewer notes**. Check the token usage: multi-agent systems cost several times more LLM calls than a single agent.

### Step 9: Experiment

Run the crew again with your own topic, and try **one** of these changes, noting the effect in your README:

- Swap the analyst's `llm` to `fast_llm`. Is the quality noticeably different?
- Set `allow_delegation=True` on the reviewer so it can send work back to the researcher.
- Change to `process=Process.hierarchical, manager_llm=llm`. A manager agent now decides who does what.

---

## Part D: The same idea in AutoGen (45 min)

AutoGen models agents as **participants in a conversation**: they talk to each other until a stopping condition is met.

### Step 10: Install AutoGen and connect it to Groq

```python
!pip install -q -U "autogen-agentchat" "autogen-ext[openai]"

from autogen_agentchat.agents import AssistantAgent
from autogen_agentchat.teams import RoundRobinGroupChat
from autogen_agentchat.conditions import TextMentionTermination, MaxMessageTermination
from autogen_agentchat.ui import Console
from autogen_ext.models.openai import OpenAIChatCompletionClient

client = OpenAIChatCompletionClient(
    model="llama-3.3-70b-versatile",
    base_url="https://api.groq.com/openai/v1",
    api_key=os.environ["GROQ_API_KEY"],
    model_info={"vision": False, "function_calling": True, "json_output": False,
                "family": "unknown", "structured_output": False},
)
```

### Step 11: A writer–critic team

```python
writer = AssistantAgent(
    "writer", model_client=client,
    system_message="You write concise, accurate LinkedIn posts (max 120 words) about AI topics. "
                   "Revise your draft based on the critic's feedback.")

critic = AssistantAgent(
    "critic", model_client=client,
    system_message="You are a strict reviewer. Give 2-3 specific improvements on clarity, accuracy and hook. "
                   "When the post is excellent, reply with exactly: APPROVE")

termination = TextMentionTermination("APPROVE") | MaxMessageTermination(8)
team = RoundRobinGroupChat([writer, critic], termination_condition=termination)

await Console(team.run_stream(task="Write a LinkedIn post about what I learned building a multi-agent system at the VNR VJIET AI bootcamp."))
```

✅ **Checkpoint:** The agents take turns (writer → critic → writer → ...) until the critic says **APPROVE** or 8 messages have been sent.

### Step 12: Give an AutoGen agent a tool

```python
from ddgs import DDGS

async def search(query: str) -> str:
    """Search the web for information."""
    return "\n".join(f"{r['title']}: {r['body']}" for r in DDGS().text(query, max_results=4))

researcher_ag = AssistantAgent("researcher", model_client=client, tools=[search],
                               system_message="Research facts with the search tool and summarise them with sources.",
                               reflect_on_tool_use=True)

team2 = RoundRobinGroupChat([researcher_ag, writer, critic],
                            termination_condition=TextMentionTermination("APPROVE") | MaxMessageTermination(10))
await Console(team2.run_stream(task="Create a LinkedIn post about the latest open-source LLM releases."))
```

---

## Part E: Compare the frameworks (20 min)

Fill this table in based on **what you experienced** on Days 4 and 5:

| | LangGraph | CrewAI | AutoGen |
|---|---|---|---|
| Mental model | Graph / state machine | Team of role-playing agents with tasks | Agents in a conversation |
| Control over flow | Very high (explicit edges) | Medium (sequential / hierarchical) | Medium (turn-taking, termination) |
| Lines of code for today's task | | | |
| Human-in-the-loop | Built-in `interrupt` | `human_input=True` on tasks | `UserProxyAgent` |
| Best suited for | | | |
| What I liked / disliked | | | |

**Real-world applications discussion:** Choose one domain (healthcare, education, customer support, IT operations) and sketch a multi-agent design for it: list the agents, their tools, and which framework you'd use and why. This is good preparation for tomorrow's hackathon.

---

## 📦 Deliverable (push to `day-5/`)

- `day5_multi_agent.ipynb`
- `report.md`, the final report generated by your crew
- README containing: agent diagram, the experiment you tried in Step 9, the AutoGen transcript and the completed framework comparison table

## 🚀 Stretch challenges

1. **Add a 4th agent, a "Summarizer"**, that turns the report into a 5-slide outline for a presentation.
2. **Structured outputs:** Use `output_pydantic=` on the analysis task so the trends come back as a typed object.
3. **Crew → Gradio app:** Add a topic textbox and a "Generate report" button, and render the markdown report.
4. **Build the crew in LangGraph:** Recreate the Researcher → Analyst → Reviewer flow as a LangGraph graph, with a conditional edge that loops back to the analyst if the reviewer rejects the draft.

## 🛠 Troubleshooting

| Error | Fix |
|---|---|
| `RateLimitError` (429) | Lower `max_rpm` to 10, or use `fast_llm` for the analyst and reviewer. Wait 60 seconds between runs. |
| `litellm.BadRequestError: LLM Provider NOT provided` | The model string needs the `groq/` prefix in CrewAI. |
| Agent loops "I need to use a tool" endlessly | Make the tool docstring clearer, or set `max_iter=5` on the agent. |
| AutoGen `model_info is required` | Pass the `model_info` dict exactly as shown in Step 10. |
| `SyntaxError: 'await' outside function` | Run it in a Colab/Jupyter cell, where top-level `await` is supported. In a `.py` script, use `asyncio.run(...)`. |
| CrewAI install conflicts in Colab | Use **Runtime → Restart session** after the pip install, then re-run from Step 1. |
