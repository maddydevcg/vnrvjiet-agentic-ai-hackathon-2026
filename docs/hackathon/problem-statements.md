---
title: Problem Statements
release: "2026-12-04T18:00:00+05:30"
---

# Problem Statements

Pick **one** problem from any track, or propose your own within a track (get a mentor's OK by 10:00 AM). Each problem lists a suggested approach. You're free to do better.

!!! tip "How to choose"
    Choose the problem where you can **demo something working by 3 PM**. A small, polished, working prototype beats an ambitious broken one. Technical Implementation (30%) and Demonstration (20%) make up half the score.

---

## :material-robot: Track 1: AI Assistants & Productivity

### P1.1 · Meeting-to-Action Assistant
**Problem:** Long meeting transcripts and notes get lost, and nobody tracks the action items.
**Build:** Upload a transcript or audio file. Get a summary, decisions, and action items with owners and deadlines as a table or JSON, plus a draft follow-up email.
**Suggested stack:** Whisper (audio) → LLM with structured output → Gradio UI. *(Days 2, 3, 4)*
**Stretch:** An agent that creates calendar-style reminders, or exports the items to CSV.

### P1.2 · Smart Email Triage Agent
**Problem:** Department inboxes are flooded with mixed requests.
**Build:** Classify emails (urgent / admin / academic / spam), extract key fields, and draft replies. A human approves each reply before it is "sent".
**Suggested stack:** LangGraph router + human-in-the-loop `interrupt()`. *(Day 4)*

### P1.3 · Personal Research Briefing Bot
**Problem:** Keeping up with AI news takes hours every week.
**Build:** Give it a topic and get a daily briefing with citations from web search, deduplicated and ranked.
**Suggested stack:** CrewAI Researcher → Analyst → Reviewer. *(Day 5)*

---

## :material-file-search: Track 2: Document Intelligence (RAG)

### P2.1 · "Ask the Regulations" Campus Bot
**Problem:** Students can't find answers in long academic regulation or syllabus PDFs.
**Build:** A RAG chatbot over regulation and syllabus PDFs that answers with **page citations** and refuses when the answer isn't in the documents.
**Suggested stack:** PyPDF → chunks → FAISS → LCEL RAG chain → Gradio. *(Day 4)*
**Stretch:** Multi-turn memory, and a "show source passage" button.

### P2.2 · Research Paper Q&A and Comparison
**Problem:** Literature reviews mean reading dozens of papers.
**Build:** Upload 3–5 papers. Ask questions across them and generate a comparison table (method, dataset, results, limitations).
**Suggested stack:** RAG with metadata filtering per paper + structured output. *(Day 4)*

### P2.3 · Invoice / Form Data Extractor
**Problem:** Manual data entry from scanned invoices and forms is slow and error-prone.
**Build:** Upload a PDF or image and get validated structured fields (vendor, date, amount, GST…) as JSON or CSV, with a confidence flag for human review.
**Suggested stack:** PDF text / OCR → LLM structured output (Pydantic) → validation rules. *(Days 3, 4)*

---

## :material-school: Track 3: Education & Learning with AI

### P3.1 · AI Quiz Generator from Notes
**Problem:** Creating good practice questions takes faculty a lot of time.
**Build:** Upload lecture notes or a PDF and get MCQs with answers and explanations at a chosen difficulty level, plus an interactive quiz UI.
**Suggested stack:** RAG over the notes + structured output for questions. *(Days 2, 4)*

### P3.2 · Socratic Coding Tutor
**Problem:** Students copy answers instead of learning.
**Build:** A tutor that **never gives the full solution**. It asks guiding questions, gives hints, and explains errors in pasted code.
**Suggested stack:** Prompt engineering + a guardrail agent that checks responses don't leak full solutions. *(Days 2, 5)*

### P3.3 · Personalised Study Planner Agent
**Problem:** Students don't know what to study before exams.
**Build:** Input the syllabus, exam date and self-rated confidence for each topic. Get a day-by-day plan with resources, which is re-planned when the student reports progress.
**Suggested stack:** LangGraph with state + a web-search tool for resources. *(Day 4)*

---

## :material-heart-pulse: Track 4: Healthcare AI Solutions

!!! warning "Responsible AI"
    Healthcare demos must include a clear **"not medical advice"** disclaimer and use **public or synthetic data only**. Explainability and human-review steps earn credit.

### P4.1 · Lab Report Explainer
**Problem:** Patients can't understand their lab reports.
**Build:** Upload a (synthetic) lab report and get a plain-language explanation of each value, flags for out-of-range values, and questions to ask the doctor. Support English and Telugu/Hindi.
**Suggested stack:** PDF extraction → LLM with reference ranges in the prompt (RAG over a reference-range table). *(Days 2, 4)*

### P4.2 · Explainable Disease Risk Predictor
**Problem:** Risk models are black boxes to clinicians.
**Build:** Train a classifier on a public dataset (diabetes or heart disease, e.g. from the UCI repository) and show **SHAP explanations** for each patient, plus an LLM-generated summary for the doctor.
**Suggested stack:** scikit-learn + SHAP + LLM narrative + Streamlit/Gradio. *(Days 1, 3)*

### P4.3 · Symptom Intake & Triage Assistant
**Problem:** Clinic front desks are overloaded.
**Build:** A conversational intake agent that collects symptoms, assigns a triage level (routine / soon / urgent) using rules plus the LLM, and produces a structured summary for the doctor. A nurse approves it before it is filed (human-in-the-loop).
**Suggested stack:** LangGraph + `interrupt()`. *(Day 4)*

---

## :material-cog: Track 5: Domain-Specific AI Agents (Research, IT, etc.)

### P5.1 · IT Helpdesk Multi-Agent System
**Problem:** Campus IT gets repetitive tickets.
**Build:** Agents for classification, KB lookup (RAG over IT how-to docs) and solution drafting. Escalate to a human when confidence is low.
**Suggested stack:** CrewAI or LangGraph + RAG tool. *(Days 4, 5)*

### P5.2 · Placement Prep Agent Team
**Problem:** Students struggle to prepare for specific companies.
**Build:** Input a company and role. A Researcher finds the company profile and interview patterns, a Planner builds a prep plan, and an Interviewer runs a mock interview and scores the answers.
**Suggested stack:** CrewAI (research + plan) + AutoGen-style interviewer/critic loop. *(Day 5)*

### P5.3 · Literature Review Crew
**Problem:** Writing a related-work section for an M.Tech thesis takes weeks.
**Build:** Give it a research topic. Agents search arXiv/web, summarise papers, find gaps and draft a related-work section with references.
**Suggested stack:** CrewAI with web + paper search tools + a Reviewer agent. *(Days 4, 5)*

### P5.4 · Log Anomaly Detective
**Problem:** Server logs are too big to read.
**Build:** Detect anomalous log windows (autoencoder or isolation forest on log features), then have an LLM agent explain the likely root cause and suggest fixes.
**Suggested stack:** Day 3 anomaly detection + Day 4 agent. *(Days 3, 4)*

---

## Own idea?

Propose it on the registration form in the format **Problem · Users · AI technique · Data source**. A mentor will approve it during Team Formation (9:30–10:00 AM).
