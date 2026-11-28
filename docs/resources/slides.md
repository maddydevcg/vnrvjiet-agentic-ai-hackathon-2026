# Slides & Theory Notes

Every day has a **PowerPoint deck** (with speaker notes for trainers) and a detailed **theory notes** page. The notes include interview and viva questions at the end.

| Day | Topic | Slides | Theory notes |
|---|---|---|---|
| **Day 1** · Mon 30 Nov | Machine Learning & Deep Learning Foundations | [:material-download: Day1-ML-DL-Foundations.pptx](../assets/slides/Day1-ML-DL-Foundations.pptx) | [Read notes](../day-1/notes.md) |
| **Day 2** · Tue 1 Dec | NLP, Transformers & Generative AI | [:material-download: Day2-NLP-Transformers-GenAI.pptx](../assets/slides/Day2-NLP-Transformers-GenAI.pptx) | [Read notes](../day-2/notes.md) |
| **Day 3** · Wed 2 Dec | Advanced Generative AI & Explainable AI | [:material-download: Day3-Advanced-GenAI-XAI.pptx](../assets/slides/Day3-Advanced-GenAI-XAI.pptx) | [Read notes](../day-3/notes.md) |
| **Day 4** · Thu 3 Dec | Agentic AI with LangChain & LangGraph | [:material-download: Day4-Agentic-AI-LangChain-LangGraph.pptx](../assets/slides/Day4-Agentic-AI-LangChain-LangGraph.pptx) | [Read notes](../day-4/notes.md) |
| **Day 5** · Fri 4 Dec | Multi-Agent AI with CrewAI & AutoGen | [:material-download: Day5-Multi-Agent-CrewAI-AutoGen.pptx](../assets/slides/Day5-Multi-Agent-CrewAI-AutoGen.pptx) | [Read notes](../day-5/notes.md) |

!!! tip "Save the notes as a PDF"
    Open any theory notes page and use your browser's **Print → Save as PDF** to keep an offline copy.

??? note "For trainers: editing the slides"
    The decks are generated from `slides/content/dayN.json` by `slides/build_decks.js`. Edit the JSON, then run:

    ```bash
    cd slides && npm install && npm run build
    ```

    You can also edit the `.pptx` files directly in PowerPoint. Just remember that a rebuild will overwrite those edits.
