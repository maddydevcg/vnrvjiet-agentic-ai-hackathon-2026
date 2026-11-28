---
title: "Day 2 Theory Notes: NLP, Transformers & Generative AI"
release: "2026-12-01T09:00:00+05:30"
---

# Day 2 Theory Notes: NLP, Transformers & Generative AI

[:material-download: Download Day 2 slides (.pptx)](../assets/slides/Day2-NLP-Transformers-GenAI.pptx){ .md-button } [Concept summary](index.md){ .md-button } [Lab 2](lab.md){ .md-button }

---

## 1. NLP fundamentals

**Natural Language Processing (NLP)** enables computers to understand, interpret and generate human language. Language is hard for machines because it is:
- **Ambiguous:** "I saw the man with the telescope."
- **Context-dependent:** "bank" means a river bank or a money bank.
- **Creative and noisy:** slang, typos, sarcasm, code-mixing ("Hinglish", "Tenglish").

### 1.1 Core NLP tasks

| Task | Input → Output | Example |
|---|---|---|
| Text classification | Text → label | Sentiment, spam, intent |
| Named Entity Recognition (NER) | Text → spans + types | "Codegnan" → ORG, "Hyderabad" → LOC |
| Question answering | Question + context → answer | "When is the hackathon?" |
| Summarisation | Long text → short text | News → headline |
| Translation | Language A → B | English → Telugu |
| Text generation | Prompt → continuation | Email drafting, chat |

### 1.2 Text preprocessing (classic pipeline)
1. **Cleaning:** lower-casing; removing HTML, URLs and punctuation.
2. **Tokenisation:** splitting text into units (words or sub-words).
3. **Stop-word removal:** dropping very common words (the, is, and).
4. **Stemming / lemmatisation:** reducing words to a root ("running" → "run").

Transformers need much less of this: their tokenizers handle raw text, and removing words can destroy context the model relies on.

### 1.3 Classic text representations
- **Bag-of-Words (BoW):** a vector of word counts. Ignores order.
- **TF-IDF:** term frequency × inverse document frequency. Up-weights words that are distinctive for a document. Still a strong, fast baseline for classification.
- **Limitations:** huge sparse vectors, no notion of meaning ("good" and "great" are unrelated), and no word order.

## 2. Tokenization

Modern models use **sub-word tokenization** with a fixed vocabulary (≈30k–200k tokens):
- **WordPiece** (BERT): continuation pieces are marked with `##` ("un", "##bel", "##iev", "##able").
- **Byte-Pair Encoding (BPE)** (GPT family): repeatedly merges the most frequent character pairs; a leading space is shown as `Ġ`.
- **SentencePiece** (T5, Llama, multilingual models): treats text as raw bytes and spaces as symbols, so it works for any language.

**Why sub-words?** Any word, even an unseen one, can be built from known pieces. There are no "unknown word" failures, and the vocabulary stays manageable.

**Practical implications:** context limits and API pricing are measured in **tokens**. In English, 1 token ≈ ¾ of a word. Indian-language text often uses more tokens per word, which increases cost and reduces the effective context.

Tokenizers also add **special tokens**, e.g. `[CLS]` and `[SEP]` in BERT, or chat-template markers in instruction-tuned LLMs, and produce an **attention mask** that marks real tokens vs padding.

## 3. Embeddings

An **embedding** is a dense vector (e.g. 384 or 768 numbers) representing a token, sentence or document so that **similar meanings have nearby vectors**.

- **Static embeddings** (Word2Vec, GloVe) give one vector per word, regardless of context. They capture analogies ("king − man + woman ≈ queen") but can't separate senses of "bank".
- **Contextual embeddings** (BERT and later): the vector for a word depends on the whole sentence, so "bank" in "river bank" and "bank loan" gets different vectors.
- **Sentence embeddings** (Sentence-Transformers such as `all-MiniLM-L6-v2`) produce one vector per sentence, trained so that paraphrases are close together. These power **semantic search** and **RAG** (Day 4).

**Cosine similarity** measures the angle between vectors: `cos(a, b) = a·b / (|a||b|)`. A value of 1 means the same direction (similar meaning) and 0 means unrelated.

## 4. The Transformer architecture

Introduced in *"Attention Is All You Need"* (Vaswani et al., 2017), the Transformer replaced recurrence with **attention**.

### 4.1 Self-attention
For each token, the model computes three vectors by multiplying its embedding with learned matrices:
- **Query (Q):** what this token is looking for
- **Key (K):** what this token offers
- **Value (V):** the information it carries

Attention output = `softmax(Q·Kᵀ / √d_k) · V`
1. Scores: dot product of each query with every key (how relevant is token *j* to token *i*?).
2. Scale by √d_k to keep gradients stable.
3. Softmax turns the scores into weights that sum to 1.
4. Weighted sum of the values gives a new, context-aware representation.

**Example:** in "The student submitted the project because *she* was confident", attention lets "she" draw information from "student".

### 4.2 Multi-head attention
Several attention "heads" run in parallel with different learned projections. Each can specialise in a different relation (syntax, coreference, position). Their outputs are concatenated and projected.

### 4.3 The full block
Each Transformer layer contains: multi-head attention → add & layer-norm → position-wise feed-forward network → add & layer-norm. **Residual connections** help gradients flow through dozens of layers.

### 4.4 Positional encoding
Attention is order-agnostic, so the model adds **positional information** (sinusoidal encodings, learned position embeddings, or rotary embeddings, RoPE) so it knows word order.

### 4.5 Why Transformers won
- **Parallelism:** all tokens are processed at once, which suits GPUs (RNNs are sequential).
- **Long-range context:** any token attends directly to any other.
- **Scalability:** performance improves predictably with more data, parameters and compute (*scaling laws*).
- **Generality:** the same architecture works for text, images (ViT), audio (Whisper) and code.

## 5. Encoder, decoder and encoder–decoder models

| Family | Attention | Pre-training objective | Best at | Examples |
|---|---|---|---|---|
| Encoder-only | Bidirectional | Masked language modelling (predict hidden words) | Understanding: classification, NER, embeddings | BERT, RoBERTa, DistilBERT |
| Decoder-only | Causal (left-to-right) | Next-token prediction | Generation: chat, writing, code | GPT, Llama, Qwen, Gemma, Mistral |
| Encoder–decoder | Encoder bidirectional + decoder causal | Span corruption / denoising | Translation, summarisation | T5, BART |

**BERT** adds a small classification head on top of the `[CLS]` token's representation and is **fine-tuned** on labelled data. **DistilBERT** is a smaller, faster distilled version that keeps ~97% of BERT's performance.

## 6. Large Language Models (LLMs)

### 6.1 How an LLM is built
1. **Pre-training:** next-token prediction on trillions of tokens of web text, books and code. The model learns grammar, facts, reasoning patterns and coding.
2. **Instruction tuning (SFT):** fine-tuning on (instruction, ideal response) pairs so it follows requests.
3. **Preference tuning (RLHF / DPO):** aligning outputs with human preferences for helpfulness and safety.

### 6.2 How an LLM generates text
At each step the model outputs a probability distribution over the vocabulary. A **decoding strategy** picks the next token, appends it, and repeats:
- **Greedy:** always pick the most likely token (deterministic, can be repetitive).
- **Temperature:** divides the logits before softmax. Low (0–0.3) gives focused, factual output; high (0.8+) gives creative, varied output.
- **Top-k / top-p (nucleus) sampling:** sample only from the most likely tokens.

### 6.3 Chat templates and context window
Chat models expect messages with roles (`system`, `user`, `assistant`) formatted with special tokens. The **context window** is the maximum number of tokens (prompt + response) the model can attend to at once.

## 7. The Hugging Face ecosystem

- **Hub:** hosts models, datasets and Spaces (demo apps). Always read the **model card**: license, intended use, limitations, biases.
- **`transformers`:**
    - `pipeline()` gives one-line inference for many tasks.
    - `AutoTokenizer` / `AutoModel*` load any architecture by name.
    - `Trainer` + `TrainingArguments` handle fine-tuning with evaluation, mixed precision and checkpointing.
- **`datasets`:** load and process datasets efficiently (`load_dataset("imdb")`, `.map()`).
- **`sentence-transformers`:** embeddings for semantic similarity and search.
- **`evaluate`:** standard metrics (accuracy, F1, BLEU, ROUGE).

### 7.1 Transfer learning and fine-tuning
A pretrained model already "knows" language. **Fine-tuning** continues training on a small labelled dataset (even a few thousand examples) for your specific task. It's far cheaper and better than training from scratch. Typical settings: learning rate 2e-5 to 5e-5, 2–4 epochs, batch size 16–32.

**Parameter-efficient fine-tuning (PEFT)**, such as **LoRA**, trains small adapter matrices instead of all the weights. This makes fine-tuning large LLMs feasible on a single GPU.

## 8. Prompt engineering

Prompt engineering is the practice of designing inputs to get reliable outputs from an LLM, without changing its weights.

| Technique | Description | Tip |
|---|---|---|
| Clear role & task | "You are a placement mentor. List three…" | Be specific about audience and goal |
| Zero-shot | Just ask | Good for simple, common tasks |
| Few-shot | Include 2–5 solved examples | Shows format and edge cases |
| Chain-of-thought | "Think step by step" | Improves multi-step reasoning |
| Output format | "Reply only as JSON with keys…" | Makes outputs machine-readable |
| Constraints | Length, tone, what *not* to do | Reduces rambling and drift |
| Delimiters | Wrap input in `"""` or XML tags | Separates instructions from data (and resists injection) |
| Temperature | Low for facts, high for ideas | Combine with the instructions above |

Good prompts are **versioned and tested** like code: keep a small set of test inputs and check outputs whenever you change a prompt.

## 9. LLM limitations and responsible use

| Limitation | Description | Mitigation |
|---|---|---|
| Hallucination | Fluent but false statements | Grounding with RAG, citations, "say I don't know", verification |
| Bias | Reflects stereotypes in training data | Diverse testing, guidelines, human review |
| Knowledge cutoff | Unaware of recent events | Retrieval, web search tools |
| Prompt injection | Inputs that override instructions | Delimiters, input validation, least-privilege tools |
| Privacy | Leaking personal or confidential data | Don't send sensitive data to public APIs; anonymise |
| Cost & latency | Many tokens, slow responses | Smaller models, caching, shorter prompts |

**Responsible AI principles:** fairness, transparency (tell users they are talking to AI), accountability (a human owns decisions), privacy, and safety.

## 10. Interview & viva questions

??? question "What is the difference between BERT and GPT?"
    BERT is an encoder trained with masked language modelling. It reads text bidirectionally and is best for understanding tasks. GPT is a decoder trained with next-token prediction. It reads left-to-right and is best for generation.

??? question "Explain self-attention in simple terms."
    Each word asks "which other words are relevant to me?" (query vs keys), turns the relevance scores into weights with softmax, and builds its new representation as a weighted mix of the other words' information (values).

??? question "Why do we divide by √d_k in attention?"
    Dot products grow with vector dimension. Large values push the softmax into regions with tiny gradients. Scaling keeps training stable.

??? question "What is the difference between fine-tuning and prompting?"
    Prompting changes only the input and leaves the weights untouched, so it's instant and cheap. Fine-tuning updates the model's weights on labelled data, which makes it better for consistent, specialised behaviour but costs training time and data.

??? question "What is temperature in LLM generation?"
    A parameter that scales logits before softmax. Low temperature makes output more deterministic; high temperature makes it more random and creative.

??? question "How would you reduce hallucinations in an LLM application?"
    Ground answers in retrieved documents (RAG), require citations, instruct the model to say "I don't know", lower the temperature, verify with tools or a second model, and keep a human in the loop for high-stakes outputs.

## Further reading
- [The Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/), Jay Alammar
- [Attention Is All You Need](https://arxiv.org/abs/1706.03762)
- [Hugging Face LLM Course](https://huggingface.co/learn/llm-course)
- [Prompt Engineering Guide](https://www.promptingguide.ai/)
