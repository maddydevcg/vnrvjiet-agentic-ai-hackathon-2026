/* Single source of truth for dates & agenda used by the site's scripts.
   All times are IST (+05:30). Edit here if the schedule changes. */
window.BOOTCAMP = {
  offset: "+05:30",
  dayStart: "09:30",
  dayEnd: "16:30",
  days: [
    { n: 1, date: "2026-11-30", title: "ML & DL Foundations", href: "day-1/", lab: "day-1/lab/",
      colab: "notebooks/day1_churn_model.ipynb" },
    { n: 2, date: "2026-12-01", title: "NLP, Transformers & Generative AI", href: "day-2/", lab: "day-2/lab/",
      colab: "notebooks/day2_nlp_genai.ipynb" },
    { n: 3, date: "2026-12-02", title: "Advanced GenAI & Explainable AI", href: "day-3/", lab: "day-3/lab/",
      colab: "notebooks/day3_xai_autoencoder_multimodal.ipynb" },
    { n: 4, date: "2026-12-03", title: "Agentic AI with LangChain & LangGraph", href: "day-4/", lab: "day-4/lab/",
      colab: "notebooks/day4_rag_agent.ipynb" },
    { n: 5, date: "2026-12-04", title: "Multi-Agent AI with CrewAI & AutoGen", href: "day-5/", lab: "day-5/lab/",
      colab: "notebooks/day5_multi_agent.ipynb" },
    { n: 6, date: "2026-12-05", title: "AI Innovation Hackathon", href: "hackathon/", lab: null, colab: null }
  ],
  hackathon: {
    date: "2026-12-05",
    agenda: [
      { start: "09:00", end: "09:30", name: "Inauguration & Challenge Briefing" },
      { start: "09:30", end: "10:00", name: "Team Formation & Problem Selection" },
      { start: "10:00", end: "11:00", name: "Solution Design & Architecture" },
      { start: "11:00", end: "15:00", name: "Development & Implementation (with Mentor Support)" },
      { start: "15:00", end: "16:00", name: "Testing, Documentation & Presentation Prep" },
      { start: "16:00", end: "17:30", name: "Team Presentations & Judging" },
      { start: "17:30", end: "18:00", name: "Results, Awards & Closing" }
    ]
  },
  repo: "maddydevcg/vnrvjiet-agentic-ai-hackathon-2026"
};

/* Shared helpers */
window.BC = {
  at(date, time) { return new Date(`${date}T${time}:00${window.BOOTCAMP.offset}`); },
  /* ?now=2026-12-05T11:30 lets trainers preview time-dependent widgets */
  now() {
    const p = new URLSearchParams(location.search).get("now");
    if (p) { const d = new Date(p.length <= 16 ? `${p}:00${window.BOOTCAMP.offset}` : p); if (!isNaN(d)) return d; }
    return new Date();
  },
  istDate(d) { return new Date(d.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10); },
  pad(n) { return String(n).padStart(2, "0"); },
  split(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    return { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
  },
  store: {
    get(k, fallback) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  },
  /* run fn on every page load (works with or without Material instant navigation) */
  onPage(fn) {
    if (window.document$ && window.document$.subscribe) window.document$.subscribe(fn);
    else document.addEventListener("DOMContentLoaded", fn);
  },
  /* "day-1/lab" style key for the current page */
  slug(path) {
    if (path) return path.split("/").filter(Boolean).slice(-2).join("/");
    const root = new URL(this.root()).pathname;
    let p = location.pathname;
    if (p.startsWith(root)) p = p.slice(root.length);
    return p.split("/").filter(Boolean).join("/") || "home";
  },
  /* absolute site root, derived from the logo link in the header */
  root() {
    const a = document.querySelector("a.md-logo");
    return a ? new URL(a.getAttribute("href"), location.href).href : "/";
  }
};
