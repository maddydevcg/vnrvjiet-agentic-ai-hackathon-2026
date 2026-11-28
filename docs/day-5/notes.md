---
title: "Day 5 Theory Notes: Multi-Agent AI with CrewAI & AutoGen"
release: "2026-12-04T09:00:00+05:30"
---

# Day 5 Theory Notes: Multi-Agent AI with CrewAI & AutoGen

[:material-download: Download Day 5 slides (.pptx)](../assets/slides/Day5-Multi-Agent-CrewAI-AutoGen.pptx){ .md-button } [Concept summary](index.md){ .md-button } [Lab 5](lab.md){ .md-button }

---

## 1. Single-agent vs multi-agent systems

A **single agent** is one LLM with a set of tools and a control loop (Day 4). A **multi-agent system (MAS)** is a group of agents, each with its own **role, instructions and tools**, that collaborate to complete a task.

### 1.1 Why use multiple agents?
- **Specialisation:** focused prompts outperform one huge prompt that tries to do everything.
- **Separation of concerns:** each agent has a narrow toolset, which is easier to test, debug and secure.
- **Quality control:** a reviewer or critic agent catches errors and unsupported claims.
- **Parallelism:** independent sub-tasks can run concurrently.
- **Modularity:** swap or upgrade one agent without touching the others.

### 1.2 The costs
- **More LLM calls:** higher latency and cost, and on free tiers, more rate-limit errors.
- **Coordination overhead:** agents can misunderstand each other, repeat work or loop.
- **Harder debugging:** failures can come from the hand-offs, not just individual agents.

!!! tip "Rule of thumb"
    Start with one agent and good tools. Move to multiple agents when the task naturally splits into distinct roles **and** a single agent visibly struggles.

## 2. Core multi-agent concepts

### 2.1 Roles and specialisation
Each agent is defined by:

- **Role:** who it is ("Senior AI Researcher").
- **Goal:** what it's trying to achieve.
- **Backstory / system message:** persona, expertise and working style ("meticulous, always cites sources").
- **Tools:** only what that role needs.
- **Model:** a large model for hard reasoning, or a small fast model for simple roles.

### 2.2 Task delegation
- **Static assignment:** tasks are pre-assigned to agents (a sequential pipeline).
- **Hierarchical delegation:** a **manager agent** plans the work, assigns sub-tasks to specialists, and integrates their results.
- **Dynamic selection:** an LLM chooses which agent should act next based on the conversation.

### 2.3 Communication and information sharing
- **Output passing (blackboard / context):** one task's output becomes another's input (CrewAI `context`).
- **Message passing (conversation):** agents exchange chat messages in a shared thread (AutoGen teams).
- **Shared state:** a common state object that all nodes read and update (LangGraph).

### 2.4 Planning, execution and evaluation
A robust multi-agent workflow usually contains:

1. **Planning:** decompose the goal into tasks.
2. **Execution:** specialists complete the tasks with tools.
3. **Evaluation:** a reviewer or critic checks the result against criteria and requests revisions, up to a limit.
4. **Termination:** a clear stopping condition (approval keyword, max turns, max cost).

### 2.5 Common architectures

| Architecture | Description | Example |
|---|---|---|
| Sequential pipeline | A → B → C | Research → analyse → review |
| Hierarchical | Manager delegates to workers | Project manager + specialists |
| Round-robin / group chat | Agents take turns in a conversation | Writer ↔ critic |
| Debate | Agents argue positions; a judge decides | Fact verification |
| Router | One agent routes each request to a specialist | Support triage |

## 3. CrewAI

**CrewAI** organises agents as a **crew** of role-playing team members working on **tasks**. It is the quickest way to build role-based pipelines.

### 3.1 Building blocks
- **Agent:** `role`, `goal`, `backstory`, `tools`, `llm`, `allow_delegation`, `max_iter`, `verbose`.
- **Task:** `description` (supports `{placeholders}`), **`expected_output`** (defines "done"), `agent`, `context` (other tasks whose outputs it receives), `output_file`, `output_pydantic` (structured output), `human_input`.
- **Tool:** a function decorated with `@tool("Name")`. Its docstring tells the agent when and how to use it.
- **Crew:** `agents`, `tasks`, `process`, `max_rpm`, `verbose`. Run it with `crew.kickoff(inputs={...})`.

### 3.2 Processes
- **`Process.sequential`:** tasks run in order; each can receive earlier outputs via `context`.
- **`Process.hierarchical`:** a manager LLM (`manager_llm`) plans, delegates and validates. It's more flexible but uses more calls.

### 3.3 LLM configuration
CrewAI uses LiteLLM under the hood, so model strings carry a provider prefix, e.g. `LLM(model="groq/llama-3.3-70b-versatile")`. Use `max_rpm` on the crew to stay inside provider rate limits.

### 3.4 Lab 5 crew design

| Agent | Tools | Output |
|---|---|---|
| Researcher | Web search, Day 4 paper-search (RAG) | 10–15 cited findings |
| Analyst | None (reasoning only) | Trends, comparison table, project ideas |
| Reviewer | None | Final fact-checked `report.md` with reviewer notes |

This crew reuses the Day 4 RAG retriever **as a tool**, showing how agent capabilities compose.

#### Tasks, context and output in code

```python
analysis = Task(
    description=("Analyse the research on {topic}. Identify 3 trends, "
                 "compare main tools in a table, suggest 3 student projects."),
    expected_output="Sections: Key Trends, Comparison Table, Project Ideas.",
    agent=analyst,
    context=[research])                 # receives the researcher's output

review = Task(
    description="Verify citations, fix structure.",
    expected_output="Final markdown report with References and Reviewer notes.",
    agent=reviewer,
    context=[research, analysis],       # sees raw research AND analysis to fact-check
    output_file="report.md")
```

Inspect `result.tasks_output` for each agent's contribution and `result.token_usage` for cost.

#### Your Day 4 RAG as a CrewAI tool

```python
@tool("Research Paper Search")
def paper_search(query: str) -> str:
    """Search foundational AI research papers (Transformer, RAG, ReAct) for relevant passages."""
    docs = retriever.invoke(query)
    return "\n\n".join(f"[{d.metadata['source']} p.{d.metadata['page']+1}] {d.page_content}" for d in docs)

researcher = Agent(..., tools=[web_search, paper_search])
```

Capabilities stack across the week: the Day 4 retriever is reused unchanged, and its citations flow through the researcher into the final report.

#### Hierarchical process
With `Process.hierarchical, manager_llm=llm`, a manager **plans** from the goal and available agents, **delegates** sub-tasks, **reviews** each result (it may ask for rework), and **integrates** the final answer. This is more flexible than sequential for open-ended goals, but it uses more calls and is less predictable.

### 3.5 Writing good tasks
- Make `expected_output` specific: format, length, sections, citation style.
- Give each agent only the tools its role needs.
- Use `context` deliberately; passing everything to everyone wastes tokens.
- Add a reviewer task with explicit acceptance criteria.

## 4. AutoGen

**AutoGen** (Microsoft Research) models multi-agent systems as **conversations between agents**. The current **AgentChat** API (v0.4+) is asynchronous and event-driven.

### 4.1 Building blocks
- **`AssistantAgent`:** an LLM-backed agent with a `system_message`, optional `tools`, and `reflect_on_tool_use` (summarise tool results in natural language).
- **`UserProxyAgent`:** represents a human in the conversation (for approvals and input).
- **Teams:**
    - `RoundRobinGroupChat`: agents speak in a fixed rotation.
    - `SelectorGroupChat`: an LLM selects the next speaker based on context.
    - `Swarm`: agents hand off control explicitly.
- **Termination conditions:** `TextMentionTermination("APPROVE")`, `MaxMessageTermination(n)`, timeouts. Combine them with `|` (or) and `&` (and).
- **Model clients:** e.g. `OpenAIChatCompletionClient`, which works with any OpenAI-compatible endpoint (such as Groq) via `base_url` and a `model_info` description.

#### An AutoGen team on Groq

```python
client = OpenAIChatCompletionClient(
    model="llama-3.3-70b-versatile",
    base_url="https://api.groq.com/openai/v1",
    api_key=os.environ["GROQ_API_KEY"],
    model_info={"vision": False, "function_calling": True, "json_output": False,
                "family": "unknown", "structured_output": False})

writer = AssistantAgent("writer", model_client=client, system_message="Write concise posts...")
critic = AssistantAgent("critic", model_client=client, system_message="...reply APPROVE when done")

team = RoundRobinGroupChat([writer, critic],
    termination_condition=TextMentionTermination("APPROVE") | MaxMessageTermination(8))
await Console(team.run_stream(task="..."))
```

`model_info` tells AutoGen what a non-OpenAI model can do. `|` combines termination conditions with OR (`&` means AND).

**Termination and safety nets:**

| Condition | Purpose |
|---|---|
| `TextMentionTermination("APPROVE")` | Success: stop when the critic approves |
| `MaxMessageTermination(8)` | Safety: hard stop even if they never agree |
| Timeout / token budget | Cost control |
| `UserProxyAgent` / external cancellation | Human oversight |

Always pair a **success** condition with a **safety** condition.

**Team types:**

| Team | Who speaks next | Good for |
|---|---|---|
| RoundRobinGroupChat | Fixed rotation | Writer–critic, review loops |
| SelectorGroupChat | An LLM picks the next speaker | Mixed-expertise, dynamic work |
| Swarm | Explicit hand-off to a named agent | Support flows: triage → billing → tech |
| MagenticOne | An orchestrator plans and tracks progress | Complex web/file/code tasks |

### 4.2 The writer–critic pattern
1. Writer drafts.
2. Critic gives specific feedback.
3. Writer revises.
4. Repeat until the critic says **APPROVE**, or the message cap is reached.

This **reflection** loop reliably improves quality. Always include a max-message safety net.

### 4.3 Note on the ecosystem
Microsoft has since introduced the **Microsoft Agent Framework** as the successor to AutoGen and Semantic Kernel. The concepts you learn here (agents, teams, termination, tools) carry over directly.

## 5. Comparing LangGraph, CrewAI and AutoGen

| Dimension | LangGraph | CrewAI | AutoGen |
|---|---|---|---|
| Mental model | Graph / state machine | Role-playing team with tasks | Conversation between agents |
| Flow control | Explicit nodes and edges; highest control | Process type (sequential / hierarchical) | Turn-taking + termination conditions |
| State | Typed shared state + checkpointer | Task outputs via context | Message history |
| Human-in-the-loop | `interrupt()` + resume | `human_input=True` on tasks | `UserProxyAgent` |
| Learning curve | Steeper | Easiest | Moderate |
| Best for | Production workflows with branching, loops, approvals | Fast role-based pipelines (research, content) | Debate/critique loops, code-writing and execution |

**How to choose:**

- Need precise control, auditing and approvals? **LangGraph.**
- Need a role-based pipeline running in an hour? **CrewAI.**
- Need agents iterating through dialogue (critique, debate, coding)? **AutoGen.**
- Many real systems **combine** them, e.g. a LangGraph workflow where one node runs a CrewAI crew.

## 6. Real-world applications of multi-agent systems

| Domain | Agents | Human role |
|---|---|---|
| Research & reporting | Researcher, analyst, editor | Approves final report |
| Customer support | Triage, knowledge-base retriever, responder | Approves sensitive replies |
| Software engineering | Planner, coder, tester, reviewer | Merges pull requests |
| IT operations | Log analyser, root-cause investigator, runbook advisor | Executes fixes |
| Healthcare | Intake, summariser, guideline checker | Clinician signs off |
| Education | Tutor, quiz generator, grader | Teacher reviews grades |

## 6a. Cost and failure modes

!!! example "Worked example: estimating the cost of one crew run"
    Planning estimate (not a measurement): 3 agents × ~4 LLM calls each = **12 calls**; × ~3,000 tokens per call ≈ **36,000 tokens per run**. A single agent needs ~4 calls ≈ 12,000 tokens, so the crew uses **about 3× as much**. Thirty test runs during a hackathon add up to over 1M tokens.

    On free tiers, **rate limits bite before cost does**. Use the 8B model for light roles, set `max_rpm`, and cache results while developing. Compare with your own `result.token_usage`.

| Failure mode | What it looks like | Fix |
|---|---|---|
| Infinite loops | Agents keep revising or delegating | Iteration caps, termination conditions |
| Error propagation | A wrong fact from the researcher reaches the final report | Reviewer with citation checks |
| Role drift | The analyst starts researching; the reviewer rewrites everything | Sharper role, goal, expected_output |
| Context bloat | Everything passed to everyone | Pass only the needed context |
| Tool misuse | Wrong tool or bad arguments | Clear docstrings, validation |
| Injection via tools | A web page instructs the agent | Treat tool output as untrusted data |

## 7. Evaluating and operating multi-agent systems

- **Task success:** did the final output meet the acceptance criteria?
- **Quality:** factuality, citation accuracy, completeness. Use rubric-based LLM-as-judge plus human spot checks.
- **Efficiency:** number of LLM calls, tokens, latency and cost per run.
- **Robustness:** behaviour on edge cases, tool failures and adversarial inputs.
- **Observability:** log every agent step, tool call and hand-off (e.g. LangSmith, OpenTelemetry tracing).
- **Safety:** least-privilege tools, iteration and cost limits, human approval for irreversible actions.

## 8. Vibe coding (AI-assisted development)

**Vibe coding** means building software by describing what you want in natural language and iterating with AI coding tools (Claude, Gemini, Cursor, Replit, Bolt.new, Lovable), with GitHub for version control.

**Effective workflow:**

1. Write a short **PRD** (problem, users, MVP features, screens, data).
2. Generate a first version with an AI app builder.
3. **Iterate one change at a time** and test after each change.
4. Paste exact error messages back to the assistant; roll back when it goes in circles.
5. Keep secrets server-side: **never** put API keys in frontend code.
6. Understand what you ship. You must be able to explain your code in the hackathon Q&A.

### 8.1 Map your hackathon work to the rubric

| Criterion | Weight | What earns full marks |
|---|---|---|
| Problem & approach | 20 % | Named user, real pain point, architecture diagram |
| Technical implementation | 30 % | Working RAG / agents / models from this week, plus a small evaluation |
| Innovation | 20 % | One clever twist: multimodal input, explainability, Indian-language support |
| Demo & applicability | 20 % | Live demo first, backup video, one failure handled well |
| Team & presentation | 10 % | Everyone speaks, crisp 5 minutes, solid Q&A |

## Practice problems

??? question "1. Writer and critic revise forever and exhaust your rate limit. Best fix?"
    Add `MaxMessageTermination` alongside the APPROVE keyword. Removing the critic loses the quality gain; a bigger model doesn't guarantee agreement.

??? question "2. Branching, a retry loop and mandatory approval before sending email: which framework?"
    LangGraph: explicit conditional edges, cycles, a checkpointer and `interrupt()`.

??? question "3. A 4-agent crew averages 5 calls per agent at 2,500 tokens per call. Tokens per run?"
    4 × 5 × 2,500 = **50,000 tokens**.

??? question "4. Rewrite the weak expected_output 'A report' into a checkable one."
    For example: "Markdown report with sections Summary (5 lines), Trends (3), Comparison table (3 tools × 4 criteria), References (each claim cited with a URL)."

??? question "5. Your reviewer agent keeps rewriting the analyst's whole report. Which failure mode is this, and how do you fix it?"
    Role drift. Narrow the reviewer's goal ("verify citations and fix structure only"), make expected_output specific, and ask it to list changes in 'Reviewer notes'.

## 9. Interview & viva questions

??? question "When would you choose a multi-agent system over a single agent?"
    When the task decomposes into distinct roles that benefit from specialised prompts and tools, needs a quality gate (reviewer/critic), or has parallelisable sub-tasks, and a single agent demonstrably struggles. Otherwise a single agent is cheaper and simpler.

??? question "What is the role of expected_output in CrewAI?"
    It defines what a completed task looks like (format, length, content). This guides the agent and determines when it can stop. Vague expected outputs lead to vague results.

??? question "How does AutoGen decide when a conversation ends?"
    Through termination conditions, such as a keyword (e.g. APPROVE), a maximum number of messages, or a timeout. They can be combined with logical operators.

??? question "Compare LangGraph, CrewAI and AutoGen."
    LangGraph is an explicit state graph with the highest control, persistence and interrupts. CrewAI is a role/task abstraction that's fastest for pipelines. AutoGen is conversation-based, good for critique, debate and code loops. Choose based on how much control over flow you need.

??? question "What are the main risks of multi-agent systems and how do you mitigate them?"
    Cost and latency blow-ups, infinite loops, error propagation between agents, and prompt injection through tools. Mitigate with iteration and cost limits, reviewer agents, structured outputs, least-privilege tools, tracing, and human approval for high-impact actions.

## Further reading
- [CrewAI documentation](https://docs.crewai.com/)
- [AutoGen AgentChat documentation](https://microsoft.github.io/autogen/stable/)
- [LangGraph multi-agent concepts](https://langchain-ai.github.io/langgraph/concepts/multi_agent/)
- [Anthropic: Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
