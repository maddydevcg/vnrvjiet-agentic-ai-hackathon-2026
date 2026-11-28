---
title: "Bonus Lab: Vibe Coding: Build & Ship an AI-Powered App"
release: "2026-12-04T09:00:00+05:30"
---

# Bonus Lab: Vibe Coding: Build & Ship an AI-Powered App

**Goal:** Go from idea to a **deployed, working web app** in about 90 minutes by describing what you want in plain English and co-creating the code with AI tools.
**Tools:** Claude · Gemini · Cursor · Replit · Bolt.new · Lovable · GitHub
**Time:** ~1.5 hours · **Best timing:** right before the hackathon, since it's your fastest way to build a UI for your prototype

---

## Step 1: Pick an idea (10 min)

Choose one, or bring your own:

| Category | Example |
|---|---|
| AI productivity tool | Lecture-notes summarizer: paste notes, get key points and quiz questions |
| Campus / student utility | Lab-slot booking app, lost & found board, placement-prep tracker |
| AI agent for a real task | Resume reviewer that scores a resume against a job description |
| Your own AI-powered app | A UI for your Day 4 RAG assistant or your Day 5 crew |

## Step 2: Write a mini-PRD with an AI assistant (10 min)

Open **Claude** or **Gemini** and paste:

```
I want to build a web app: <one-line idea>.
Users: <who>. Core problem: <what>.
Act as a product manager. Write a one-page PRD with:
1. 3-5 core features (MVP only, buildable in 1 hour)
2. Screens/pages and what each shows
3. Data it stores
4. A tech-stack suggestion that deploys for free
Then write a single, detailed prompt I can paste into an AI app builder to generate it.
```

✅ **Checkpoint:** You have a PRD and a **build prompt**. Save both in `vibe-coding/PRD.md`.

## Step 3: Generate the first version (15 min)

Paste the build prompt into **one** builder:

- **Bolt.new** or **Lovable**: full-stack apps in the browser, with one-click deploy
- **Replit Agent**: an app plus hosting, good for Python/Flask/Streamlit
- **Cursor**: an AI code editor, if you prefer to work locally and want full control

✅ **Checkpoint:** A running preview of your app with at least one working feature.

## Step 4: Iterate in small, specific prompts (25 min)

Good vibe coding is **one change per prompt**. Examples:

- ❌ "Make it better"
- ✅ "Add a search bar above the list that filters items by title as I type."
- ✅ "The submit button does nothing on mobile. Fix it and show a success toast."
- ✅ "Use a navy (#0B1F4B) and yellow (#FFC629) colour theme with rounded cards."

Rules of thumb:

1. **Test after every change.** Click through the app yourself.
2. When something breaks, paste the **exact error message** back to the AI.
3. When the AI goes in circles, **roll back** to the last working version (all of these tools keep a history), then rephrase your request.
4. Ask the AI to **explain** any code you don't understand. You need to be able to present it.

## Step 5: Add a real AI feature (15 min)

Connect an LLM so the app is *AI-powered*, not just AI-built:

```
Add a feature: when the user clicks "Summarize", send the text to the Groq API
(OpenAI-compatible endpoint https://api.groq.com/openai/v1/chat/completions,
model llama-3.3-70b-versatile) and display the response.
Read the API key from an environment variable / secret named GROQ_API_KEY —
never hard-code it in the frontend.
```

> ⚠️ **Security:** An API key in browser JavaScript is visible to anyone. Ask the builder to route the call through a **server/edge function** (Bolt, Lovable and Replit all support this), and store the key in the tool's **Secrets** settings.

## Step 6: Push to GitHub & deploy (10 min)

1. Connect the builder to GitHub (Bolt, Lovable and Replit have **Connect GitHub**; in Cursor, run `git push`).
2. Push into `ai-bootcamp-vnrvjiet/vibe-coding/`, or into a new repo linked from your portfolio README.
3. Deploy using the builder's **Deploy/Publish** button. Copy the live URL.

✅ **Checkpoint:** The live URL works on your phone.

## Step 7: Reflect (5 min)

Add to your README:

- Live URL and screenshot
- Your PRD and the 3 most useful prompts you wrote
- One thing the AI got wrong and how you fixed it

---

## 📦 Deliverable

A deployed app, a GitHub repo with the PRD, and a README with your prompts and reflections.

## 💡 Using this in the hackathon

Build the AI logic in a notebook or Python script (RAG, agents) and expose it with **Gradio** or **Streamlit**. Or describe your backend to Bolt/Lovable and let it build a polished frontend that calls your endpoint. Either way, budget your time: the **AI logic earns 30% of the score** (Technical Implementation), while the UI mainly helps with **Demonstration (20%)**.
