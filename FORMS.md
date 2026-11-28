# Google Forms to create (organisers)

Create these 4 forms, then paste each **responder link** into `mkdocs.yml` → `extra.forms`.
Until a link is filled in, the site shows a greyed-out button that says "opens soon".

| Key in mkdocs.yml | Form title | Fields |
|---|---|---|
| `team_registration` | Hackathon Team Registration | Team name* · Track* (5 options) · Problem ID* (e.g. P2.1, or "Own idea") · Own idea (Problem · Users · AI technique · Data) · Member 1–4 name + roll no.* · Team lead email* |
| `project_submission` | Hackathon Project Submission | Team name* · Problem ID* · GitHub repo URL* · Live demo link* · Slides link* · Demo video link · "No API keys in repo" checkbox* |
| `daily_feedback` | Bootcamp Daily Feedback | Day* (1–5) · Pace (too slow → too fast, 1–5) · Lab difficulty (1–5) · Most useful topic · What was confusing? · Lab completed? (Yes/Partly/No) |
| `doubts` | Ask a Doubt | Name · Day/Lab* · Step number · Question* · Error message / screenshot |

**Tip:** In each form, open **Responses → Link to Sheets** so mentors can watch submissions live.
Set the submission form to stop accepting responses at **3:45 PM on Sat 5 Dec**.

Also set `extra.community_link` to the WhatsApp/Discord invite link, and edit
`extra.announcement` for daily notices. Every push to `main` redeploys the site in about 1 minute.
