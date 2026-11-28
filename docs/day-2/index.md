---
title: "Day 2: NLP, Transformers & Generative AI"
release: "2026-12-01T09:00:00+05:30"
---

# Day 2: NLP, Transformers & Generative AI

<span class="md-tag">Tue 1 Dec 2026</span>

!!! abstract "Today's goal"
    Use pretrained NLP and LLM models from Hugging Face and build Generative AI applications: a text analyzer, a fine-tuned classifier and a chatbot.

**Before class:** Switch your Colab runtime to **T4 GPU**. Optionally read *The Illustrated Transformer* by Jay Alammar.

[Go to Lab 2 →](lab.md){ .md-button .md-button--primary } [:material-book-open-variant: Theory notes](notes.md){ .md-button } [:material-download: Slides (.pptx)](../assets/slides/Day2-NLP-Transformers-GenAI.pptx){ .md-button }

---

## Concept notes

### From text to numbers

```mermaid
flowchart LR
  T["Raw text"] --> K["Tokenizer<br/>sub-word tokens"] --> I["Token IDs"] --> E["Embeddings<br/>vectors"] --> M["Transformer layers<br/>self-attention"] --> O["Output<br/>class / next token"]
```

- **Text preprocessing:** cleaning, lower-casing, and stop-word removal (needed for classical NLP, much less for transformers).
- **Representations:** bag-of-words / TF-IDF → static embeddings (Word2Vec) → **contextual embeddings** (BERT).

### The Transformer & attention
**Self-attention:** each token creates a Query, a Key and a Value. Attention weights are computed as `softmax(Q·Kᵀ / √d)`, and they decide how much each token "looks at" every other token. Multiple **heads** learn different relationships, such as syntax or coreference. Transformers have no recurrence, so they train in parallel and scale well.

### Encoder vs decoder

| | BERT (encoder) | GPT (decoder) |
|---|---|---|
| Reads | Whole sentence, both directions | Left-to-right |
| Trained to | Fill in masked words | Predict the next token |
| Great for | Classification, NER, search embeddings | Generation, chat, code |

### The Hugging Face ecosystem
**Hub** (models, datasets, Spaces) · `pipeline()` gives one-line inference · `AutoTokenizer` / `AutoModel` · `Trainer` for fine-tuning · `datasets` for data loading.

### Prompt engineering

| Technique | Example |
|---|---|
| Clear role + task | "You are a placement mentor. List 3…" |
| Few-shot | Show 2–3 input→output examples |
| Chain-of-thought | "Think step by step." |
| Output format | "Reply only as a markdown table / JSON with keys…" |
| Constraints | Length limits, audience, what NOT to do |
| Temperature | Low = focused/deterministic · High = creative/varied |

### LLM limitations & responsible use
Hallucination · bias · outdated knowledge · prompt injection · privacy leaks · cost and latency. **Mitigations:** grounding with RAG (Day 4), guardrails, human review, evaluation, and clearly telling users they are talking to AI.

---

## Learning outcomes
- [ ] Explain tokenization, embeddings and attention
- [ ] Use HF pipelines for sentiment, NER, zero-shot classification and summarization
- [ ] Fine-tune DistilBERT and compare before/after accuracy
- [ ] Build a chatbot with memory and apply prompt-engineering techniques
- [ ] Identify LLM limitations and their mitigations

## :material-trophy: How this feeds the hackathon
Tracks **AI Assistants & Productivity** and **Education & Learning** start from exactly today's chatbot plus good prompts.

## Checkpoint quiz

<div class="quiz" data-quiz="day2"></div>

## Further reading
- [The Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/)
- [Hugging Face LLM Course](https://huggingface.co/learn/llm-course)
- [Prompt Engineering Guide](https://www.promptingguide.ai/)
