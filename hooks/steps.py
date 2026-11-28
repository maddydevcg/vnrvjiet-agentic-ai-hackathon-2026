"""Publishes assets/steps.json: every tracked page's "Step N" headings (id + title).

The progress Google Sheet reads this to build its per-step report, so steps that
nobody has ticked yet still appear. IDs are computed exactly the way the toc
extension slugifies headings, which is what the browser sends as the step id.
Runs before the release hook, so locked labs are included too.
"""
import json
import os
import re

from markdown.extensions.toc import slugify

STEP = re.compile(r"^(#{2,3})\s+(Step\s+\d+.*?)\s*#*\s*$", re.M)
FENCE = re.compile(r"^```.*?^```", re.M | re.S)
INLINE_MD = re.compile(r"[*_`]|\[([^\]]*)\]\([^)]*\)")
STEPS = {}


def _slug_key(page):
    path = page.file.src_uri[:-3]                     # "day-1/lab.md" -> "day-1/lab"
    return path[:-6] if path.endswith("/index") else path


def on_page_markdown(markdown, page, config, files):
    text = FENCE.sub("", markdown)
    found, seen = [], {}
    for m in STEP.finditer(text):
        title = INLINE_MD.sub(lambda g: g.group(1) or "", m.group(2)).strip()
        sid = slugify(title, "-")
        if sid in seen:                                # toc de-duplicates repeated ids as id_1, id_2…
            seen[sid] += 1
            sid = f"{sid}_{seen[sid]}"
        else:
            seen[sid] = 0
        found.append({"id": sid, "title": title})
    if len(found) >= 3:                                # same threshold as progress.js
        STEPS[_slug_key(page)] = found
    return markdown


def on_post_build(config):
    out = os.path.join(config["site_dir"], "assets", "steps.json")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        json.dump(STEPS, f, ensure_ascii=False, indent=1)
