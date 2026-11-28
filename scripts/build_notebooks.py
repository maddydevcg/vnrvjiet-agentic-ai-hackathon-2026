"""Generate Colab notebooks from the lab guides so the site and notebooks never drift apart.

    python scripts/build_notebooks.py

docs/day-N/lab.md  ->  notebooks/<name>.ipynb
* ```python fences become code cells; everything else becomes markdown cells (split per heading)
* "Questions / Try it / Task / Discuss / Write..." prompts get an empty "Your answer" cell after them
"""
import re
from pathlib import Path

import nbformat as nbf

ROOT = Path(__file__).resolve().parent.parent
REPO = "maddydevcg/vnrvjiet-agentic-ai-hackathon-2026"
SITE = "https://maddydevcg.github.io/vnrvjiet-agentic-ai-hackathon-2026"

LABS = {
    "day-1/lab.md": "day1_churn_model.ipynb",
    "day-2/lab.md": "day2_nlp_genai.ipynb",
    "day-3/lab.md": "day3_xai_autoencoder_multimodal.ipynb",
    "day-4/lab.md": "day4_rag_agent.ipynb",
    "day-5/lab.md": "day5_multi_agent.ipynb",
}

FENCE = re.compile(r"^```python\n(.*?)^```\s*$", re.M | re.S)
COLAB_TIP = re.compile(r'^!!! tip "Run this lab in Colab".*?(?=^---)', re.M | re.S)
PROMPTS = re.compile(r"(Questions to answer|\*\*Try it|\*\*Task|\*\*Discuss|Write down|Write \d|Write the explanation|"
                     r"In a markdown cell|Fill in|Fill this|\*\*Concept check|Choose a threshold|Record what|record the results|"
                     r"note the effect)", re.I)
HEADING = re.compile(r"^(?=#{2,3} )", re.M)


def md_cells(text):
    cells = []
    for part in HEADING.split(text):
        part = part.strip()
        if not part or part == "---":
            continue
        cells.append(nbf.v4.new_markdown_cell(part))
        if PROMPTS.search(part):
            cells.append(nbf.v4.new_markdown_cell("✍️ **Your answer:**\n\n_Double-click to write here._"))
    return cells


def build(src: Path, out: Path):
    text = COLAB_TIP.sub("", re.sub(r"\A---\n.*?\n---\n+", "", src.read_text(), flags=re.S))
    nb = nbf.v4.new_notebook()
    page = src.parent.name + "/lab/"
    title = text.splitlines()[0].lstrip("# ").strip()
    nb.cells.append(nbf.v4.new_markdown_cell(
        f"[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)]"
        f"(https://colab.research.google.com/github/{REPO}/blob/main/notebooks/{out.name})\n\n"
        f"> 📘 Full guide with progress tracking: [{SITE}/{page}]({SITE}/{page})\n>\n"
        f"> **Save a copy first:** File → Save a copy in Drive (or GitHub → `ai-bootcamp-vnrvjiet`)."))
    pos = 0
    for m in FENCE.finditer(text):
        nb.cells.extend(md_cells(text[pos:m.start()]))
        nb.cells.append(nbf.v4.new_code_cell(m.group(1).rstrip("\n")))
        pos = m.end()
    nb.cells.extend(md_cells(text[pos:]))
    nb.metadata = {"colab": {"provenance": [], "name": out.name, "toc_visible": True},
                   "kernelspec": {"name": "python3", "display_name": "Python 3"},
                   "language_info": {"name": "python"}, "accelerator": "GPU" if src.parent.name in ("day-2", "day-3") else "None"}
    if nb.metadata["accelerator"] == "GPU":
        nb.metadata["colab"]["gpuType"] = "T4"
    else:
        del nb.metadata["accelerator"]
    nbf.validate(nb)
    nbf.write(nb, out)
    print(f"{out.relative_to(ROOT)}: {len(nb.cells)} cells ({title})")


if __name__ == "__main__":
    (ROOT / "notebooks").mkdir(exist_ok=True)
    for md, name in LABS.items():
        build(ROOT / "docs" / md, ROOT / "notebooks" / name)
