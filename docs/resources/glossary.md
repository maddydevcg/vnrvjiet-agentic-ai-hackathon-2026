# Glossary

| Term | Meaning |
|---|---|
| **Accuracy / Precision / Recall / F1** | Classification metrics. See the [Day 1 notes](../day-1/index.md#evaluation-metrics). |
| **Agent** | An LLM that decides which actions or tools to use, in a loop, to reach a goal. |
| **Attention** | A mechanism that lets each token weigh every other token when building its representation. |
| **Autoencoder** | A network that compresses its input to a latent code and reconstructs it. Used for anomaly detection. |
| **Backpropagation** | Computing loss gradients for every weight using the chain rule. |
| **BERT** | An encoder transformer for understanding tasks (classification, NER, embeddings). |
| **Checkpointer** | LangGraph's state persistence. Enables memory and human-in-the-loop. |
| **Chunking** | Splitting documents into small passages for retrieval. |
| **CLIP** | A model that embeds images and text in one shared space. Enables zero-shot image classification. |
| **CNN** | Convolutional neural network, used for images. |
| **Context window** | The maximum number of tokens an LLM can read at once. |
| **Crew** | CrewAI's team of agents plus tasks plus a process. |
| **Embedding** | A vector that represents meaning. Similar meanings give nearby vectors. |
| **Few-shot prompting** | Including worked examples in the prompt. |
| **Fine-tuning** | Further training a pretrained model on your own labelled data. |
| **GAN** | Generator vs discriminator networks trained adversarially. |
| **GPT** | A decoder transformer that generates text one token at a time. |
| **Grounding** | Making LLM answers rely on provided sources (e.g. via RAG). |
| **Hallucination** | Confident but false LLM output. |
| **Human-in-the-loop** | A person approves or edits an AI step before it continues. |
| **LCEL** | LangChain Expression Language: `prompt \| llm \| parser`. |
| **LIME** | A local explanation method that fits a simple model around one prediction. |
| **LSTM** | A gated recurrent network for sequences. |
| **Multi-agent system** | Several specialised agents that collaborate on a task. |
| **Multimodal** | Combines text, images, audio and more. |
| **Prompt injection** | Malicious input that tries to override an LLM's instructions. |
| **RAG** | Retrieval-Augmented Generation: retrieve, augment the prompt, then generate. |
| **ReAct** | The Reason → Act → Observe agent loop. |
| **SHAP** | Game-theory-based feature attributions (local and global). |
| **Structured output** | Forcing an LLM to return JSON or a typed object. |
| **Temperature** | Sampling randomness: low is focused, high is creative. |
| **Token** | A sub-word unit that the model reads and writes. |
| **Tool calling** | The LLM outputs a function name and arguments, and your code executes the function. |
| **Transformer** | An architecture of stacked attention and feed-forward layers. |
| **VAE** | Variational autoencoder: an autoencoder with a probabilistic latent space, so it can generate data. |
| **Vector database** | Stores embeddings and finds the nearest neighbours fast (FAISS, Chroma). |
| **Vibe coding** | Building software by describing it in natural language to AI coding tools. |
| **Zero-shot** | Doing a task without any task-specific examples or training. |
