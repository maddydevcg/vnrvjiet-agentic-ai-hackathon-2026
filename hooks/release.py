"""Time-based content release.

Pages: add `release: "2026-12-04T18:00:00+05:30"` to a page's front matter. Until that time
the page builds as a locked placeholder (its content is NOT in the HTML or the search index).

Files: slide decks listed in ASSETS are left out of the built site until their release time,
and any link to them is replaced with a "unlocks at…" note.

The GitHub Action rebuilds the site on a schedule, so content unlocks automatically.
Set PREVIEW_ALL=1 when building locally to see everything.
"""
import os
import re
from datetime import datetime, timedelta, timezone

IST = timezone(timedelta(hours=5, minutes=30))

ASSETS = {
    "assets/slides/Day1-ML-DL-Foundations.pptx": "2026-11-30T09:00:00+05:30",
    "assets/slides/Day2-NLP-Transformers-GenAI.pptx": "2026-12-01T09:00:00+05:30",
    "assets/slides/Day3-Advanced-GenAI-XAI.pptx": "2026-12-02T09:00:00+05:30",
    "assets/slides/Day4-Agentic-AI-LangChain-LangGraph.pptx": "2026-12-03T09:00:00+05:30",
    "assets/slides/Day5-Multi-Agent-CrewAI-AutoGen.pptx": "2026-12-04T09:00:00+05:30",
}

ASSET_LINK = re.compile(r"\[([^\]]*)\]\(((?:\.\./)*)(assets/slides/[^)\s]+\.pptx)\)(\{[^}]*\})?")


def _preview():
    return os.environ.get("PREVIEW_ALL") == "1"


def _parse(value):
    if isinstance(value, datetime):
        return value if value.tzinfo else value.replace(tzinfo=IST)
    t = datetime.fromisoformat(str(value).strip())
    return t if t.tzinfo else t.replace(tzinfo=IST)


def _locked(value):
    return not _preview() and datetime.now(IST) < _parse(value)


def _when(value):
    return _parse(value).astimezone(IST).strftime("%a %d %b, %I:%M %p IST")


def on_config(config):
    # Allow CI / local tests to point the site at a different progress endpoint
    if os.environ.get("PROGRESS_SYNC_URL"):
        config.extra["progress_sync_url"] = os.environ["PROGRESS_SYNC_URL"]
    # Admin preview build (see .github/workflows/deploy.yml): everything unlocked,
    # a warning banner, and noindex so search engines skip it.
    if os.environ.get("ADMIN_PREVIEW") == "1":
        config.extra["admin_preview"] = True
        config.extra["progress_sync_url"] = ""   # trainers browsing the admin copy shouldn't create student rows
        config.extra["announcement"] = (
            "🔐 <b>ADMIN PREVIEW</b>: all days, slides and problem statements are unlocked here. "
            "Do not share this link with students."
        )
    return config


def on_files(files, config):
    for src, rel in ASSETS.items():
        if _locked(rel):
            f = files.get_file_from_path(src)
            if f:
                files.remove(f)
    return files


def on_page_markdown(markdown, page, config, files):
    def asset_link(m):
        rel = ASSETS.get(m.group(3))
        if rel and _locked(rel):
            return f'<span class="md-button form-pending">:material-lock-clock: Slides unlock {_when(rel)}</span>'
        return m.group(0)

    markdown = ASSET_LINK.sub(asset_link, markdown)

    rel = page.meta.get("release")
    if not rel or not _locked(rel):
        return markdown
    title = page.meta.get("title") or page.title or "This page"
    iso = _parse(rel).isoformat()
    return (
        f"# {title}\n\n"
        f'<div class="locked-card" markdown>\n\n'
        f"## :material-lock-clock: Unlocks {_when(rel)}\n\n"
        f'<p class="locked-countdown" data-unlock="{iso}"></p>\n\n'
        f"This content is released on schedule. Refresh this page after the unlock time.\n\n"
        f"</div>\n"
    )
