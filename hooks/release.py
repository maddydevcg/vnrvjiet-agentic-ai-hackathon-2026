"""Time-based content release.

Add `release: "2026-12-04T18:00:00+05:30"` to a page's front matter. Until that time,
the page builds as a locked placeholder (its content is NOT in the HTML or the search index).
The GitHub Action rebuilds the site on a schedule, so the page unlocks automatically.

Set PREVIEW_ALL=1 when building locally to see locked pages.
"""
import os
from datetime import datetime, timedelta, timezone

IST = timezone(timedelta(hours=5, minutes=30))


def _parse(value):
    if isinstance(value, datetime):
        return value if value.tzinfo else value.replace(tzinfo=IST)
    t = datetime.fromisoformat(str(value).strip())
    return t if t.tzinfo else t.replace(tzinfo=IST)


def on_page_markdown(markdown, page, config, files):
    rel = page.meta.get("release")
    if not rel or os.environ.get("PREVIEW_ALL") == "1":
        return markdown
    unlock = _parse(rel)
    if datetime.now(IST) >= unlock:
        return markdown
    title = page.meta.get("title") or page.title or "This page"
    when = unlock.astimezone(IST).strftime("%a %d %b %Y, %I:%M %p IST")
    iso = unlock.isoformat()
    return (
        f"# {title}\n\n"
        f'<div class="locked-card" markdown>\n\n'
        f"## :material-lock-clock: Unlocks {when}\n\n"
        f'<p class="locked-countdown" data-unlock="{iso}"></p>\n\n'
        f"This content is released on schedule. Refresh this page after the unlock time.\n\n"
        f"</div>\n"
    )
