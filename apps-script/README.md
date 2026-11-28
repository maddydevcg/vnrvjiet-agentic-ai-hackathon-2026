# Student progress tracker (Google Sheet)

Saves every student's **lab-step progress** and **quiz scores** from the microsite into one Google Sheet that trainers can watch live.

## One-time setup (about 10 minutes)

1. **Create the sheet.** Go to <https://sheets.new> (signed in with the organiser's Google account) and name it `VNR VJIET Bootcamp Progress`.
2. **Add the script.** In the sheet, open **Extensions → Apps Script**. Delete the sample code, paste the entire contents of [`Code.gs`](Code.gs), and click 💾 **Save**.
3. **Create the tabs.** In the toolbar's function dropdown, choose **`setup`** and click **▶ Run**.
   - Google asks for permission the first time: **Review permissions → choose your account → Advanced → Go to (project) → Allow**. This lets the script edit *this* sheet only.
   - The sheet now has **Summary**, **Students**, **Progress** and **Quizzes** tabs.
4. **Deploy it as a web app.** Click **Deploy → New deployment → ⚙ Select type → Web app**, then set:
   - Description: `progress v1`
   - Execute as: **Me**
   - Who has access: **Anyone** *(students don't sign in; the site posts to this URL)*

   Click **Deploy** and **copy the Web app URL** (it ends in `/exec`).
5. **Connect the site.** Paste the URL into `mkdocs.yml`:
   ```yaml
   extra:
     progress_sync_url: "https://script.google.com/macros/s/XXXXXXXX/exec"
   ```
   Commit and push. The site redeploys in about a minute.
6. **Check it.** Open the URL in a browser; it should show `{"ok":true,"service":"bootcamp-progress"}`. Then open a lab page on the site, enter a test roll number, tick a step, and the **Progress** tab gets a row within a few seconds. Delete the test rows afterwards.

> **Updating the script later:** after editing the code, use **Deploy → Manage deployments → ✏ Edit → Version: New version → Deploy**. This keeps the same URL. (A *new deployment* would create a new URL.)

### Created the script at script.google.com instead (standalone)?
That works too. Paste `Code.gs`, run **`setup`** once, and it creates a sheet named **VNR VJIET Bootcamp Progress** in your Drive and links to it automatically. The sheet's URL is printed under **Execution log**. Then deploy as in step 4.

## Maintenance functions (run from the editor; no redeploy needed)

| Function | What it does |
|---|---|
| `buildStepReport` | Creates the **Steps** tab: every step of every lab with *Students completed*, *% of students who started this lab*, and a bar. Counts update live. Re-run it only if lab steps change. |
| `deleteTestRows` | Deletes all rows whose roll number starts with `ZZTEST` from Students, Progress and Quizzes. |

To run one: paste the latest `Code.gs`, **Save**, choose the function in the dropdown next to **▶ Run**, and click Run. Pasting new code does **not** change the live web app until you deploy a new version, and these functions don't need that.

## What students see

- On their first lab or quiz page, a dialog asks for **roll number** (5–15 letters/digits) and **full name**. It's remembered in their browser.
- A small chip, `👤 24071A0501 · change · ✓ Saved for trainers`, sits in the lab progress bar and under each quiz.
- **Skip for now** keeps progress in the browser only. The dialog returns next session, and anything ticked meanwhile is sent once they enter a roll number.
- **New laptop or lab PC:** entering the same roll number restores their ticks and best quiz scores.
- **No internet:** changes are queued in the browser and sent when the connection returns.

## What trainers see

| Tab | One row per | Columns |
|---|---|---|
| **Steps** | Lab step | Students who completed each step, % of those who started the lab, bar chart |
| **Summary** | Lab / quiz | Students started, completed (100%), average % done; quiz attempts, average best score, perfect scores |
| **Students** | Student | Roll, name, first seen, last seen |
| **Progress** | Student × lab page | Roll, name, day, page, steps done, total, percent, step IDs, updated |
| **Quizzes** | Student × quiz | Roll, name, quiz, latest score, best score, total, attempts, updated |

**During a lab:** open **Progress**, use **Data → Create a filter**, filter *Page = day-1/lab*, and sort *Percent* ascending to see who is stuck. The *Done step IDs* column shows exactly which steps they've ticked.

## Limits (by design)

- **It's a roll-number system, not a login.** A student could type someone else's roll number. That's fine for progress tracking, but don't use it for grading.
- Apps Script handles about 30 simultaneous requests. The site batches rapid ticks into one request every 1.5 s, which comfortably covers 120 students.
- Data is stored in **your** Google Sheet only. The site's admin preview copy never sends data.
