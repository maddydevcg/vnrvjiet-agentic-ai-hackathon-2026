---
title: "Day 5: Multi-Agent AI with CrewAI & AutoGen"
release: "2026-12-04T09:00:00+05:30"
---

# Day 5: Multi-Agent AI with CrewAI & AutoGen

<span class="md-tag">Fri 4 Dec 2026</span>

!!! abstract "Today's goal"
    Build a collaborative multi-agent application that completes a real-world task end-to-end, then get ready for tomorrow's hackathon with Vibe Coding.

[Go to Lab 5 →](lab.md){ .md-button .md-button--primary } [:material-book-open-variant: Theory notes](notes.md){ .md-button } [:material-download: Slides (.pptx)](../assets/slides/Day5-Multi-Agent-CrewAI-AutoGen.pptx){ .md-button } [Vibe Coding lab →](vibe-coding.md){ .md-button }

---

## Concept notes

### Single agent vs multi-agent

```mermaid
flowchart LR
  T[Topic] --> R[🔎 Researcher<br/>web + papers] --> A[📊 Analyst<br/>insights] --> V[✅ Reviewer<br/>quality gate] --> Rep[report.md]
```

A single agent with many tools can get confused on long tasks. **Specialists with focused prompts** do better on multi-step work, at the cost of more LLM calls.

### Core ideas
- **Roles & delegation:** each agent has a role, goal, backstory and its own tools.
- **Communication:** agents share outputs (task context) or exchange messages (conversation).
- **Planning → execution → evaluation:** a reviewer or critic agent acts as a quality gate.
- **Processes:** *sequential* (a pipeline) or *hierarchical* (a manager delegates).

### CrewAI
**Agent** (role, goal, backstory, tools, llm) · **Task** (description, expected_output, context) · **Tool** · **Crew** (agents + tasks + process).

### AutoGen
Agents are **conversation participants**. Teams such as `RoundRobinGroupChat` take turns until a **termination condition** is met, for example when the critic says `APPROVE` or after N messages.

!!! note "Framework landscape"
    Microsoft has since introduced the *Microsoft Agent Framework* as the successor to AutoGen. The concepts you learn today (agents, teams and termination) carry over directly.

### Framework comparison

| | LangGraph | CrewAI | AutoGen |
|---|---|---|---|
| Mental model | Graph / state machine | Role-playing team with tasks | Conversation between agents |
| Control | Highest | Medium | Medium |
| Learning curve | Steeper | Easiest | Moderate |
| Shines at | Production workflows, loops, human approval | Quick role-based pipelines | Debate, critique and code-execution loops |

### Real-world applications
Research and report generation · customer support triage · code review bots · IT incident response · clinical document summarisation with a doctor-review step.

---

## Learning outcomes
- [ ] Build a 3-agent CrewAI pipeline that uses web search **and** your Day 4 RAG tool
- [ ] Build a writer–critic AutoGen team
- [ ] Compare LangGraph, CrewAI and AutoGen from hands-on experience
- [ ] Build and deploy an app with AI coding tools (Vibe Coding)

## :material-trophy: How this feeds the hackathon
A multi-agent design plus a vibe-coded UI is a strong hackathon combination. Read the [Hackathon hub](../hackathon/index.md) tonight. **The problem statements unlock at 6 PM today.**

## Checkpoint quiz

<div class="quiz" data-quiz="day5"></div>

## Further reading
- [CrewAI docs](https://docs.crewai.com/)
- [AutoGen AgentChat docs](https://microsoft.github.io/autogen/stable/)
- [Anthropic: Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
