---
title: "Day 3: Advanced Generative AI & Explainable AI"
release: "2026-12-02T09:00:00+05:30"
---

# Day 3: Advanced Generative AI & Explainable AI

<span class="md-tag">Wed 2 Dec 2026</span>

!!! abstract "Today's goal"
    Gain practical exposure to advanced models, model explainability and multimodal AI. Learn to open the "black box" and to work with models that generate data.

**Before class:** Keep your Day 1 notebook handy, because you'll explain that churn model today. Use a **T4 GPU** runtime.

[Go to Lab 3 →](lab.md){ .md-button .md-button--primary } [:material-book-open-variant: Theory notes](notes.md){ .md-button } [:material-download: Slides (.pptx)](../assets/slides/Day3-Advanced-GenAI-XAI.pptx){ .md-button }

---

## Concept notes

### Explainable AI (XAI)
Why it matters: **trust, debugging, fairness and regulation**. In banking, healthcare and hiring, "the model said so" is not acceptable.

| | SHAP | LIME |
|---|---|---|
| Idea | Shapley values: each feature's fair share of the prediction | Perturb the input and fit a simple local model |
| Scope | Local **and** global | Local |
| Consistency | Stable | Can vary run to run |
| Key plots | Beeswarm, bar, waterfall | Feature weight bar chart |

### Autoencoders → VAEs → GANs

```mermaid
flowchart LR
  subgraph AE[Autoencoder]
    x1[Input] --> enc[Encoder] --> z[Latent code] --> dec[Decoder] --> xr[Reconstruction]
  end
```

- **Autoencoder:** learns compressed representations. A high **reconstruction error** signals an anomaly, which is useful for fraud and fault detection.
- **VAE:** encodes a *distribution* (μ, σ). The loss is reconstruction + KL divergence. You can **sample** the smooth latent space to generate new data.
- **GAN:** a **generator** creates fakes and a **discriminator** spots them. Both improve until the fakes look real. GANs produce sharp images but are tricky to train (for example, mode collapse).

### Adversarial ML
Tiny, carefully crafted input changes can fool a model. For example, **FGSM** computes `x + ε·sign(∇x loss)`. Defences include adversarial training, input preprocessing and robustness evaluation. This is a key security topic for deployed AI.

### Multimodal AI
Models that combine **text, images and audio**:

- **CLIP:** puts images and text in one embedding space, which enables zero-shot classification and image search.
- **BLIP:** writes captions for images.
- **Whisper:** turns speech into text.
- **Vision-language LLMs:** answer questions about an image.

### Research trends
Diffusion models, multimodal LLMs, small and efficient models, mechanistic interpretability, and AI safety and evaluation.

---

## Learning outcomes
- [ ] Explain a model's global behaviour and individual predictions with SHAP and LIME
- [ ] Build an autoencoder anomaly detector and choose a threshold
- [ ] Compare AE, VAE and GAN
- [ ] Use CLIP, BLIP and Whisper in a mini multimodal app

## :material-trophy: How this feeds the hackathon
**Healthcare AI** and **Document Intelligence** projects score higher when they *explain* their outputs. Multimodal input (photos of documents, voice notes) makes demos stand out.

## Checkpoint quiz

<div class="quiz" data-quiz="day3"></div>

## Further reading
- [SHAP documentation](https://shap.readthedocs.io/)
- [Interpretable Machine Learning (Molnar)](https://christophm.github.io/interpretable-ml-book/)
- [Hugging Face multimodal tasks](https://huggingface.co/tasks)
