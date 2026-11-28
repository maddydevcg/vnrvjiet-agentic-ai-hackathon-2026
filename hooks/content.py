"""Markdown helpers so lab guides stay plain Markdown.

* `✅ **Checkpoint:** text`        -> green "Checkpoint" admonition
* `{{ colab: notebooks/x.ipynb }}` -> "Open in Colab" badge + GitHub link
* `{{ form: key | Button label }}` -> button to the Google Form in mkdocs.yml extra.forms
                                      (shows "opens soon" when the URL is empty)
* `{{ community }}`                -> button to the WhatsApp/Discord link in extra.community_link
"""
import re

REPO = "maddydevcg/vnrvjiet-agentic-ai-hackathon-2026"

CHECKPOINT = re.compile(r"^✅ \*\*Checkpoint:\*\*\s*(.+)$", re.M)
COLAB = re.compile(r"\{\{\s*colab:\s*([^}\s]+)\s*\}\}")
FORM = re.compile(r"\{\{\s*form:\s*(\w+)\s*(?:\|\s*([^}]+?))?\s*\}\}")
COMMUNITY = re.compile(r"\{\{\s*community\s*\}\}")


def on_page_markdown(markdown, page, config, files):
    extra = config.get("extra", {})
    forms = extra.get("forms", {}) or {}

    markdown = CHECKPOINT.sub(lambda m: f'!!! success "Checkpoint"\n\n    {m.group(1)}\n', markdown)

    def colab(m):
        path = m.group(1)
        return (
            f"[![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)]"
            f"(https://colab.research.google.com/github/{REPO}/blob/main/{path}){{ .colab-badge }} "
            f"[:material-github: View notebook on GitHub](https://github.com/{REPO}/blob/main/{path})"
        )

    def form(m):
        key, label = m.group(1), (m.group(2) or "Open form").strip()
        url = (forms.get(key) or "").strip()
        if url:
            return f"[{label} :material-open-in-new:]({url}){{ .md-button .md-button--primary target=_blank }}"
        return f'<span class="md-button form-pending">{label}: opens soon</span>'

    def community(_m):
        url = (extra.get("community_link") or "").strip()
        if url:
            return f"[:fontawesome-brands-whatsapp: Join the class WhatsApp group]({url}){{ .md-button .md-button--primary target=_blank }}"
        return '<span class="md-button form-pending">Class group link: shared in class</span>'

    markdown = COLAB.sub(colab, markdown)
    markdown = FORM.sub(form, markdown)
    markdown = COMMUNITY.sub(community, markdown)
    return markdown
