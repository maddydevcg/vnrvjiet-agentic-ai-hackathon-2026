---
title: "Day 3 Theory Notes: Advanced Generative AI & Explainable AI"
release: "2026-12-02T09:00:00+05:30"
---

# Day 3 Theory Notes: Advanced Generative AI & Explainable AI

[:material-download: Download Day 3 slides (.pptx)](../assets/slides/Day3-Advanced-GenAI-XAI.pptx){ .md-button } [Concept summary](index.md){ .md-button } [Lab 3](lab.md){ .md-button }

---

## 1. Explainable AI (XAI)

### 1.1 Why explainability matters
Modern models, such as ensembles of hundreds of trees or neural networks with millions of parameters, are effectively **black boxes**. Explainability answers *why* a model made a prediction.

- **Trust & adoption:** doctors, credit officers and managers act on predictions they understand.
- **Debugging:** reveals data leakage and spurious correlations. A famous case is an X-ray model that learned to detect the *hospital's watermark* rather than disease.
- **Fairness:** detects decisions driven by sensitive attributes (gender, caste, religion) or proxies for them (pin code).
- **Regulation & accountability:** lending, insurance and hiring increasingly require that individuals can get an explanation of automated decisions.

### 1.2 Types of explanation
- **Global:** how does the model behave overall? (Which features matter most across all predictions?)
- **Local:** why did the model make *this* prediction for *this* customer?
- **Model-specific vs model-agnostic:** some methods use model internals (e.g. tree structure); others only need inputs and outputs.
- **Intrinsically interpretable models** (linear models, small decision trees) vs **post-hoc explanations** for complex models.

### 1.3 SHAP (SHapley Additive exPlanations)
SHAP is grounded in **Shapley values** from cooperative game theory, which give a fair way to split a payout among players according to their contributions. In ML, the **features are the players** and the **prediction is the payout**.

For a single prediction:

> prediction = base value + Σ (SHAP value of each feature)

- **Base value:** the average model output over the background data.
- **SHAP value:** how much that feature pushed this prediction above or below the base value.

**Properties:** local accuracy (the contributions add up exactly), consistency (if a feature's contribution increases, its SHAP value never decreases), and missingness.

**Explainers:**

- `TreeExplainer`: fast and exact for tree ensembles (Random Forest, XGBoost, LightGBM)
- `LinearExplainer`: for linear models
- `DeepExplainer` / `GradientExplainer`: for neural networks
- `KernelExplainer`: model-agnostic but slow

**Key plots:**

- **Bar plot:** mean |SHAP| per feature, a global importance ranking.
- **Beeswarm:** every point is one prediction; x-position = SHAP value, colour = feature value. Shows both importance *and* direction (e.g. low tenure → higher churn).
- **Waterfall:** one prediction, showing how each feature moves it from the base value to the final output.
- **Dependence plot:** a feature's value vs its SHAP value, revealing non-linear effects and interactions.

#### The fair-share intuition
Imagine three friends sharing a cab. Shapley's answer to "who pays what" is to average each person's *extra* cost over every possible order in which they could have joined. SHAP does the same for features: a feature's SHAP value is its **average marginal contribution** over all orders in which features could be added.

!!! example "Worked example: Shapley values with two features"
    Model output with these features present: f(∅) = 0.20, f(A) = 0.50, f(B) = 0.40, f(A, B) = 0.90

    | Order | A's contribution | B's contribution |
    |---|---|---|
    | A then B | 0.50 − 0.20 = 0.30 | 0.90 − 0.50 = 0.40 |
    | B then A | 0.90 − 0.40 = 0.50 | 0.40 − 0.20 = 0.20 |
    | **Average (Shapley value)** | **0.40** | **0.30** |

    Check: 0.20 + 0.40 + 0.30 = 0.90 ✓ (local accuracy). With *n* features there are *n!* orders; TreeSHAP computes the exact answer in polynomial time for tree models. "Feature absent" is simulated by averaging over **background data**, so that choice affects the values.

!!! example "Worked example: reading a churn waterfall plot"
    Base value (average predicted churn) = 0.27. Customer #412 (illustrative):

    | Feature value | SHAP |
    |---|---|
    | Contract = month-to-month | +0.18 |
    | Tenure = 2 months | +0.12 |
    | Internet = fibre optic | +0.08 |
    | TechSupport = No | +0.05 |
    | MonthlyCharges = 49 (below average) | −0.03 |
    | **Prediction** | 0.27 + 0.40 = **0.67** |

    *For the manager:* "High risk mainly because they're new and on a monthly contract. Offer a 1-year plan with free tech support." An explanation becomes an action.

### 1.4 LIME (Local Interpretable Model-agnostic Explanations)
To explain one prediction, LIME:

1. Generates many **perturbed samples** around the instance.
2. Gets the black-box model's predictions for them.
3. Weights the samples by proximity to the original instance.
4. Fits a **simple interpretable model** (e.g. sparse linear regression) to this local neighbourhood.
5. Reports the simple model's weights as the explanation.

**Strengths:** model-agnostic; works for tabular data, text (which words mattered) and images (which superpixels mattered).
**Weaknesses:** results can vary between runs because of random sampling; the definition of "neighbourhood" affects results; local only.

**LIME, step by step:** pick one prediction → create ~5,000 perturbed variations → get the black-box model's predictions for them → weight the variations by closeness to the original → fit a weighted linear model; its coefficients are the explanation. For text LIME removes words; for images it hides super-pixels. Set `random_state` for reproducibility.

### 1.5 SHAP vs LIME summary

| | SHAP | LIME |
|---|---|---|
| Foundation | Game theory (Shapley values) | Local surrogate model |
| Scope | Local + global | Local |
| Stability | Consistent | Can vary run to run |
| Speed | Fast for trees; slow model-agnostic | Moderate |
| Best for | Tabular models in production, audits | Quick checks; text and image explanations |

!!! warning "Explanations explain the model, not the world"
    SHAP tells you what the *model* relies on, which is not necessarily causal truth. A feature with high SHAP importance is correlated with the prediction; it does not prove that changing it would change the real-world outcome.

### 1.6 More XAI tools

| Method | Answers | Scope | Notes |
|---|---|---|---|
| Permutation importance | How much does the score drop if this feature is shuffled? | Global | Model-agnostic, simple |
| Partial dependence (PDP) | How does the prediction change as one feature varies? | Global | Hides heterogeneity |
| ICE curves | PDP with one line per instance | Local | Reveals interactions |
| Counterfactuals | What minimal change flips the decision? | Local | Most actionable for users |
| Grad-CAM | Which image regions drove a CNN's decision? | Local | Vision models |

### 1.7 XAI pitfalls
- **Correlation ≠ causation:** SHAP explains the model, not the world.
- **Correlated features share credit:** `TotalCharges ≈ tenure × MonthlyCharges`, so tenure may look less important than it really is.
- **Background data matters:** the reference "average customer" changes the values.
- **Plausible explanations can hide bias:** audit fairness separately (e.g. compare error rates across groups).

## 2. Autoencoders and representation learning

### 2.1 Architecture
An **autoencoder (AE)** is a neural network trained to reproduce its input:

- **Encoder:** compresses input *x* into a low-dimensional **latent code** *z* (the bottleneck).
- **Decoder:** reconstructs *x̂* from *z*.
- **Loss:** reconstruction error, e.g. mean squared error `‖x − x̂‖²`.

Because the bottleneck is small, the network must learn the **most important structure** of the data. This is **representation learning**, and it needs no labels.

### 2.2 Anomaly detection
Train the autoencoder **only on normal data**. It learns to reconstruct normal patterns well. Anomalies (fraud, faults, intrusions) don't match the learned patterns, so their **reconstruction error is high**.

1. Train on normal samples.
2. Compute reconstruction error for new samples.
3. Choose a **threshold**, e.g. the 95th–99.5th percentile of errors on normal validation data.
4. Error above the threshold means anomaly.

In Lab 3, this detects credit-card fraud with ROC-AUC ≈ 0.95 **without ever training on fraud labels**. That's valuable when labels are rare or fraud patterns keep evolving.

**Lab 3 network:** 29 → 16 → 8 → 16 → 29, trained with input = target = normal transactions. If the bottleneck were as wide as the input, the network could simply learn the identity function and would detect nothing.

**Choosing the threshold** (illustrative trade-off; your lab numbers will differ):

| Threshold (percentile of normal errors) | Frauds caught (recall) | Alerts that are fraud (precision) | Use when |
|---|---|---|---|
| 95th | High (~0.9) | Very low (~0.03) | Missing fraud is catastrophic; humans review alerts |
| 99th | Medium (~0.85) | Low (~0.13) | Balanced starting point |
| 99.5th | Lower (~0.8) | Higher (~0.2) | Review capacity is limited |

Fewer alerts always means more missed fraud. In practice the AE score feeds a review queue, often combined with a supervised model once fraud labels accumulate.

### 2.3 Other autoencoder variants
- **Denoising AE:** input is corrupted with noise and the target is the clean version. Learns robust features and is used for image denoising.
- **Sparse AE:** adds a sparsity penalty on activations.
- **Convolutional AE:** uses conv layers for images.

## 3. Variational Autoencoders (VAEs)

A plain autoencoder's latent space can be irregular: decoding a random point may produce garbage. A **VAE** makes the latent space smooth and continuous so it can **generate** new data.

- The encoder outputs the parameters of a distribution, a **mean μ and variance σ²**, rather than a single point.
- A latent vector is **sampled**: `z = μ + σ · ε`, with `ε ~ N(0, 1)`. This is the *reparameterisation trick*, which keeps the sampling differentiable.
- **Loss = reconstruction loss + KL divergence.** The KL term pushes each encoded distribution towards a standard normal, which organises the latent space.

**Consequences:**

- **Generation:** sample `z ~ N(0, 1)` and decode to get a new, plausible sample.
- **Interpolation:** moving smoothly between two points in latent space morphs one sample into another (e.g. digit 3 → 8).
- VAE samples are often slightly **blurry** compared with GANs or diffusion models.

**The VAE loss in one line:**

`L = ‖x − x̂‖² + β · KL( N(μ, σ²) ‖ N(0, 1) )` with sampling `z = μ + σ · ε`, `ε ~ N(0, 1)`

| Symbol | Meaning |
|---|---|
| μ, σ | Mean and standard deviation output by the encoder |
| KL term | Pulls each code distribution towards a standard normal, giving a smooth latent space |
| β | Weight of the KL term (β-VAE: larger β → more disentangled factors) |
| ε | Random noise; moving the randomness here makes sampling differentiable |

Without the KL term, codes scatter into isolated islands and decoding a random point produces garbage.

## 4. Generative Adversarial Networks (GANs)

Proposed by Ian Goodfellow (2014), a GAN trains **two networks in competition**:

- **Generator G:** maps random noise *z* to a fake sample `G(z)`.
- **Discriminator D:** outputs the probability that a sample is real.

Training alternates between:

1. Updating **D** to better distinguish real from fake.
2. Updating **G** to produce samples that **fool D**.

This is a **minimax game**. At equilibrium, the generator's samples are indistinguishable from real data.

**Analogy:** a counterfeiter (G) and a police officer (D) who both improve every round.

**Challenges:**

- **Mode collapse:** G produces only a few kinds of outputs.
- **Training instability:** losses oscillate; sensitive to hyper-parameters.
- **Evaluation:** hard to measure quality (FID score is commonly used).

**Variants and applications:** DCGAN (convolutional), conditional GANs (generate a specified class), CycleGAN (unpaired image-to-image translation, e.g. horse ↔ zebra), StyleGAN (photorealistic faces), and super-resolution. **Deepfakes** raise serious ethical concerns.

**The GAN objective:**

`min_G max_D  E[log D(x)] + E[log(1 − D(G(z)))]`

D wants D(real) → 1 and D(fake) → 0; G wants D(G(z)) → 1. In practice the two are updated alternately, one step each, and G usually maximises `log D(G(z))` instead because it gives stronger gradients early on. At the theoretical optimum, D outputs 0.5 everywhere.

| GAN problem | Fix / practice |
|---|---|
| Mode collapse | Minibatch discrimination, WGAN loss, unrolled updates |
| Non-convergence, oscillating losses | DCGAN guidelines (batch norm, LeakyReLU), balanced D/G updates |
| Vanishing gradients when D is too strong | Wasserstein loss with gradient penalty (WGAN-GP), label smoothing |
| No single loss shows quality | FID score + visual inspection |

### 4.1 Diffusion models (context)
Today's leading image generators (Stable Diffusion, DALL·E, Imagen) are **diffusion models**. They learn to reverse a gradual noising process, starting from pure noise and iteratively denoising it into an image, guided by a text prompt. They train more stably than GANs and give higher diversity, but sampling is slower.

**Diffusion, step by step:**

1. **Forward:** add a little Gaussian noise, step by step, until the image is pure noise.
2. **Learn:** train a network (usually a U-Net or transformer) to predict the noise added at each step.
3. **Reverse:** start from pure noise and repeatedly remove the predicted noise.
4. **Condition:** guide every step with a text embedding (e.g. from CLIP's text encoder).

Stable Diffusion runs this in a compressed **latent space** produced by a VAE, which brings VAEs, CLIP and denoising together in one system.

### 4.2 The generative model family

| Model | Learns | Generation quality | Training | Typical use |
|---|---|---|---|---|
| Autoencoder | Compressed code | Not a true generator | Stable | Anomaly detection, denoising |
| VAE | Latent distribution | Smooth but blurry | Stable | Latent exploration, data augmentation |
| GAN | Adversarial game | Sharp, realistic | Unstable | Faces, image translation |
| Diffusion | Reverse noising | State of the art | Stable, compute-heavy | Text-to-image, video |
| LLM | Next-token prediction | Fluent text and code | Massive scale | Chat, writing, reasoning |

## 5. Adversarial machine learning

Adversarial ML studies how models can be **attacked** and **defended**.

### 5.1 Evasion attacks
Small, often imperceptible input changes that flip a model's prediction. The classic **Fast Gradient Sign Method (FGSM)**:

> x_adv = x + ε · sign(∇ₓ Loss(model(x), y))

It nudges every pixel slightly in the direction that increases the loss. A panda image becomes "gibbon" with 99% confidence, or a stop sign with stickers is read as a speed-limit sign. Stronger iterative attacks include PGD.

### 5.2 Other attacks
- **Data poisoning:** inject malicious training data or **backdoor triggers**.
- **Model extraction:** steal a model by querying its API.
- **Membership inference:** determine whether a record was in the training data (a privacy risk).
- **LLM-specific:** prompt injection, jailbreaks, and data exfiltration through tools. These are critical for the agents you build on Days 4–5.

### 5.3 Defences
- **Adversarial training:** include adversarial examples in the training data.
- Input preprocessing and validation, anomaly detection on inputs.
- **Robustness evaluation** as part of testing.
- For LLM agents: least-privilege tools, human approval for risky actions, separating instructions from untrusted data, and output filtering.

## 6. Multimodal AI

**Multimodal models** process and connect multiple data types: text, images, audio and video.

### 6.1 CLIP (Contrastive Language–Image Pre-training)
- Trained on ~400M image–caption pairs with a **contrastive** objective: matching image and text embeddings are pulled together, and non-matching ones pushed apart.
- Result: images and text live in a **shared embedding space**.
- **Zero-shot classification:** embed the image and candidate labels ("a photo of a laptop", "a photo of food") and pick the most similar label. No task-specific training is needed.
- Also powers image search and serves as a component of text-to-image models.

**How CLIP is trained:** take a batch of *N* image–caption pairs and embed all images and captions. Compute the *N × N* cosine-similarity matrix, then train so the *N* matching pairs (the diagonal) score high and the *N² − N* mismatches score low. This is **contrastive learning**, the same idea behind modern sentence-embedding models used for RAG.

!!! example "Worked example: zero-shot classification"
    Image: a laptop showing code. Prompts: "a photo of {label}".

    | Label | Cosine similarity | After ×100 scaling + softmax |
    |---|---|---|
    | a laptop with code | 0.31 | ≈ 1.00 |
    | food | 0.12 | ≈ 0.00 |
    | a cricket match | 0.10 | ≈ 0.00 |

    Raw CLIP similarities look small (0.2–0.35), but CLIP's learned temperature scaling makes the softmax decisive (illustrative values). Prompt wording matters: "a photo of a …" beats a bare label.

### 6.2 Other key models
- **BLIP / BLIP-2:** image captioning and visual question answering.
- **Whisper:** robust speech recognition and translation in ~100 languages, including Hindi and Telugu.
- **Vision-language LLMs** (GPT-4o, Gemini, Claude, Llama-Vision, Qwen-VL): reason over images, charts, screenshots and documents in conversation.

### 6.3 Applications
Document understanding (invoices, lab reports), accessibility (describing images for visually impaired users), voice assistants, medical imaging + reports, retail visual search, and video analytics.

## 7. Real-world applications & research trends

- **Diffusion for video and 3D**
- **Small language models** that run on laptops and phones
- **Mechanistic interpretability:** understanding the circuits inside neural networks
- **AI safety and evaluation:** red-teaming and benchmark design
- **Agentic systems:** models that use tools and act autonomously (Days 4–5)
- **Responsible AI:** fairness, privacy-preserving ML (federated learning, differential privacy)

## Practice problems

??? question "1. f(∅)=0.1, f(A)=0.4, f(B)=0.3, f(A,B)=0.8. Compute both Shapley values."
    A: orders give 0.3 (A first) and 0.5 (A second) → **0.40**. B: 0.4 and 0.2 → **0.30**. Check: 0.1 + 0.4 + 0.3 = 0.8 ✓.

??? question "2. Why must an autoencoder's bottleneck be smaller than its input for anomaly detection?"
    Otherwise it can learn the identity function and reconstruct everything well, anomalies included, so the error no longer separates them.

??? question "3. What does the KL term in a VAE prevent?"
    Codes collapsing into isolated points. It keeps the latent space smooth and centred, so sampled points decode to plausible data.

??? question "4. SHAP gives tenure less credit than expected. Likely reason?"
    It's correlated with TotalCharges, so the two share credit. Explanations describe the model, not causal reality.

??? question "5. FGSM with ε = 0.1 on pixel values in [0, 1]: what is the maximum change to any pixel?"
    Exactly **0.1**, since sign(·) is ±1 for every pixel. Clip the results back into [0, 1].

## 8. Interview & viva questions

??? question "What is the difference between global and local explanations?"
    Global explanations describe overall model behaviour (which features matter most across all predictions). Local explanations describe why a specific prediction was made for one instance.

??? question "How does an autoencoder detect anomalies?"
    It's trained on normal data only, so it reconstructs normal samples well. Anomalous samples reconstruct poorly, giving high reconstruction error. A threshold on that error flags anomalies.

??? question "How is a VAE different from a regular autoencoder?"
    A VAE encodes each input as a probability distribution (mean and variance) and adds a KL-divergence loss, producing a smooth latent space you can sample from to generate new data. A regular AE encodes to a single point and isn't designed for generation.

??? question "What is mode collapse in GANs?"
    When the generator produces only a limited variety of outputs (e.g. the same face) because those reliably fool the discriminator, failing to capture the full data distribution.

??? question "Explain FGSM."
    The Fast Gradient Sign Method creates an adversarial example by adding a small perturbation ε in the direction of the sign of the loss gradient with respect to the input, which maximally increases the loss for a given perturbation size.

??? question "How does CLIP do zero-shot classification?"
    It embeds the image and a text prompt for each candidate label into the same space, then picks the label whose text embedding is most similar (cosine similarity) to the image embedding.

## Further reading
- [Interpretable Machine Learning](https://christophm.github.io/interpretable-ml-book/), Christoph Molnar
- [SHAP documentation](https://shap.readthedocs.io/)
- [Goodfellow et al., Generative Adversarial Nets (2014)](https://arxiv.org/abs/1406.2661)
- [Radford et al., CLIP (2021)](https://arxiv.org/abs/2103.00020)
- [Goodfellow et al., Explaining and Harnessing Adversarial Examples (2014)](https://arxiv.org/abs/1412.6572)
