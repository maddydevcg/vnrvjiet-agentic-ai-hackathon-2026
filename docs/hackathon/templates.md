# Templates & Starter Kit

## :material-rocket-launch: Starter kit: RAG + agent + UI in one file

[`hackathon-starter/app.py`](https://github.com/maddydevcg/vnrvjiet-agentic-ai-hackathon-2026/tree/main/hackathon-starter) gives you a working app in about 2 minutes:

- Upload PDFs, which are chunked and indexed into FAISS
- A LangGraph ReAct agent with `search_documents` and `web_search` tools, running on a Groq LLM
- A Gradio chat UI with a public share link

**Run it in Colab:**

```python
!git clone https://github.com/maddydevcg/vnrvjiet-agentic-ai-hackathon-2026.git
%cd vnrvjiet-agentic-ai-hackathon-2026/hackathon-starter
!pip install -q -r requirements.txt
import os; from google.colab import userdata
os.environ["GROQ_API_KEY"] = userdata.get("GROQ_API_KEY")
!python app.py
```

**Make it yours:**

1. Change `SYSTEM_PROMPT` to fit your problem.
2. Add your own `@tool` functions, such as a calculator, a CSV lookup, an API call, or a SHAP explainer.
3. For multi-agent flows, swap in your Day 5 CrewAI crew and call `crew.kickoff()` inside `chat()`.
4. Rename the UI title, then push to your team repo.

!!! tip "Which lab to reuse for each track"
    | Track | Start from |
    |---|---|
    | AI Assistants & Productivity | Starter kit, or Day 2 chatbot + Day 4 tools |
    | Document Intelligence (RAG) | Starter kit, or Day 4 lab |
    | Education & Learning | Day 4 RAG + Day 2 prompt engineering |
    | Healthcare AI | Day 1 model + Day 3 SHAP, or the Day 4 human-in-the-loop graph |
    | Domain-Specific Agents | Day 5 CrewAI crew |

---

## README template

Copy this into your team repo's `README.md`:

```markdown
# <Project Name>
> One-line pitch: <who> can <do what> using <AI technique>.

**Team:** <names + roll numbers> · **Track:** <track> · **Problem:** <P-ID or own idea>

## 🎯 Problem
<2–3 lines: the user, their pain point, and why it matters>

## 💡 Solution
<What it does, with a screenshot or GIF>

## 🏗 Architecture
<Diagram (Mermaid or image): data → models/agents → tools → UI>

## 🧰 Tech stack
Python · <LLM via Groq> · <LangChain/LangGraph/CrewAI> · <FAISS> · <Gradio/Streamlit>

## 🚀 Run it
1. `pip install -r requirements.txt`
2. `export GROQ_API_KEY=...`
3. `python app.py`
Live demo: <link> · Slides: <link> · Video: <link>

## 🤖 How we used AI
<Models, prompts, RAG settings (chunk size, k), agents and their tools>

## 📏 Evaluation
<How you tested: sample Q&A, accuracy, failure cases>

## ⚠️ Limitations & responsible AI
<Hallucination handling, data privacy, bias, human review>

## 🔮 Next steps
<What you'd build with one more week>
```

---

## Pitch deck outline

Use **5–6 slides** for a **5-minute** presentation:

| # | Slide | Content | Time |
|---|---|---|---|
| 1 | **Problem** | User, pain point, one striking number or story | 30 s |
| 2 | **Solution** | What it does in one sentence, plus a screenshot | 30 s |
| 3 | **Live demo** | The happy path, then one edge case | 2 min |
| 4 | **How it works** | Architecture diagram: models, agents, tools, data | 1 min |
| 5 | **Impact & limits** | Who benefits, responsible-AI notes, what's next | 45 s |
| 6 | **Team** | Names, who did what, repo QR code | 15 s |

---

## Day-of checklist

- [ ] 09:30 · Team registered, problem chosen
- [ ] 10:00 · Architecture sketched (paper or Mermaid), tasks split among members
- [ ] 11:00 · Repo created, starter running, first end-to-end call works
- [ ] 13:00 · Core feature works on real data
- [ ] 15:00 · **Feature freeze.** Only fixes from here
- [ ] 15:30 · README done, slides done, backup video recorded
- [ ] 15:45 · **Submitted**
