# Advanced AI, Generative AI & Agentic AI Bootcamp · VNR VJIET

Learning microsite for the **Codegnan × VNR VJIET** bootcamp:
5 days of training (30 Nov – 4 Dec 2026) and a 1-day AI Innovation Hackathon (5 Dec 2026).

🌐 **Site:** https://maddydevcg.github.io/vnrvjiet-agentic-ai-hackathon-2026/

## What's inside

| Path | What |
|---|---|
| `docs/` | Site pages: home, schedule, setup, day concept notes + quizzes, labs, hackathon hub, resources |
| `notebooks/` | Colab notebooks for Labs 1–5 (generated from `docs/day-N/lab.md`) |
| `hackathon-starter/` | One-file RAG + agent + Gradio starter app for hackathon teams |
| `hooks/` | MkDocs hooks: timed page release, checkpoint boxes, Colab badges, form buttons |
| `docs/assets/js/` | Countdown, today card, lab progress tracker, quizzes, live hackathon timer |
| `FORMS.md` | Google Forms to create, and where to paste their links |
| `apps-script/` | Google Sheet + Apps Script that stores every student's lab progress and quiz scores (setup guide inside) |

## Organiser quick edits

| Task | Where |
|---|---|
| Daily announcement banner | `mkdocs.yml` → `extra.announcement` |
| Student progress Google Sheet | `mkdocs.yml` → `extra.progress_sync_url` (see `apps-script/README.md`) |
| Google Form links / class group link | `mkdocs.yml` → `extra.forms`, `extra.community_link` (see `FORMS.md`) |
| Dates, hackathon agenda (used by the countdown and timer) | `docs/assets/js/config.js` |
| Daily timetable | `docs/schedule.md` |
| Quiz questions | `docs/assets/js/quizzes.js` |
| Lock a page until a time | Front matter `release: "2026-12-04T18:00:00+05:30"` |
| Winners showcase | `docs/hackathon/index.md` → "Winners showcase" |

After editing a lab guide, regenerate its notebook:

```bash
python scripts/build_notebooks.py
```

## Run locally

```bash
pip install -r requirements.txt
mkdocs serve                     # http://127.0.0.1:8000
PREVIEW_ALL=1 mkdocs serve       # also shows time-locked pages
```

Add `?now=2026-12-05T11:30` to any URL to preview the countdown, today card and live timer at that moment.

## Admin preview (everything unlocked)

Every deploy also builds a fully unlocked copy of the site, including all days, slides and problem statements, at a **secret path**:

```
https://maddydevcg.github.io/vnrvjiet-agentic-ai-hackathon-2026/<ADMIN_PATH>/
```

- The path comes from the repository secret `ADMIN_PATH` (Settings → Secrets and variables → Actions). It must be 12–64 characters of letters, digits, `-` or `_`.
- Anyone with the link can open the admin copy. Share it only with trainers and mentors.
- To change the link (e.g. if it leaks), update the secret and re-run **Actions → Deploy site → Run workflow**.
- The admin copy shows an "ADMIN PREVIEW" banner and carries `noindex` so search engines skip it.

## Deployment

The `.github/workflows/deploy.yml` workflow builds and deploys to GitHub Pages on every push to `main`. It also runs on a schedule so that time-locked pages unlock automatically.

One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

> Note: the repo is public, so time-locked content is hidden on the *site* only. Its Markdown source is readable on GitHub.

Contact: labs@codegnan.com · +91 81212 89993
