---
title: "Day 3 Lab: Explainability, Anomaly Detection & Multimodal AI (Lab 3)"
release: "2026-12-02T09:00:00+05:30"
---

# Day 3 Lab: Explainability, Anomaly Detection & Multimodal AI (Lab 3)

**Theme:** Advanced Generative AI & Explainable AI
**Goal:** (A) Explain the Day 1 churn model with SHAP and LIME. (B) Build an autoencoder that detects credit-card fraud. (C) Use pretrained multimodal models across text, images and audio.
**Time:** ~3 hours · **Runtime:** ⚠️ **T4 GPU** (Part C); CPU works for A and B


!!! tip "Run this lab in Colab"
    Open the ready-made notebook, then work through the steps below and tick each one off as you finish it.

    {{ colab: notebooks/day3_xai_autoencoder_multimodal.ipynb }}

---

## Part A: Model explainability with SHAP & LIME (60 min)

### Step 1: Install the libraries and rebuild the Day 1 model

```python
!pip install -q shap lime
```

If you saved `churn_rf_pipeline.joblib` on Day 1, upload it and load it with `joblib.load`. Otherwise, run this cell to rebuild the model in about 30 seconds:

```python
import pandas as pd, numpy as np, matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestClassifier

try:
    df = pd.read_csv("https://raw.githubusercontent.com/maddydevcg/vnrvjiet-agentic-ai-hackathon-2026/main/data/Telco-Customer-Churn.csv")
except Exception:
    df = pd.read_csv("https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/master/data/Telco-Customer-Churn.csv")
df["TotalCharges"] = pd.to_numeric(df["TotalCharges"], errors="coerce")
df = df.dropna(subset=["TotalCharges"]).drop(columns=["customerID"])
df["Churn"] = (df["Churn"] == "Yes").astype(int)

X, y = df.drop(columns=["Churn"]), df["Churn"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
num_cols = X.select_dtypes("number").columns.tolist()
cat_cols = X.select_dtypes(exclude="number").columns.tolist()

prep = ColumnTransformer([("num", StandardScaler(), num_cols),
                          ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), cat_cols)])
rf_pipe = Pipeline([("prep", prep),
                    ("model", RandomForestClassifier(n_estimators=300, max_depth=10, class_weight="balanced",
                                                     random_state=42, n_jobs=-1))]).fit(X_train, y_train)
print("Test accuracy:", rf_pipe.score(X_test, y_test))
```

### Step 2: Get the transformed features and their names

```python
feat_names = rf_pipe.named_steps["prep"].get_feature_names_out()
X_train_t = pd.DataFrame(rf_pipe.named_steps["prep"].transform(X_train), columns=feat_names)
X_test_t = pd.DataFrame(rf_pipe.named_steps["prep"].transform(X_test), columns=feat_names)
rf = rf_pipe.named_steps["model"]
```

### Step 3: SHAP global explanation (which features matter overall?)

```python
import shap

explainer = shap.TreeExplainer(rf)
sample = X_test_t.sample(300, random_state=42)
sv = explainer(sample)          # shape: (300, n_features, 2 classes)
sv_churn = sv[:, :, 1]          # explanations for the "Churn" class

shap.plots.bar(sv_churn, max_display=12)
shap.plots.beeswarm(sv_churn, max_display=12)
```

✅ **Checkpoint:** The top features include `Contract_Month-to-month`, `tenure`, `InternetService_Fiber optic`, `TotalCharges` and `TechSupport_No`.

**Read the beeswarm:** Each dot is one customer. Red means a high feature value and blue means low. Dots to the right push the prediction towards churn. Write 3 sentences such as: *"Low tenure (blue) pushes predictions strongly towards churn."*

### Step 4: SHAP local explanation (why did *this* customer get flagged?)

```python
proba = rf.predict_proba(sample)[:, 1]
i = int(np.argmax(proba))                     # the customer the model is most sure will churn
print("Churn probability:", proba[i])
shap.plots.waterfall(sv_churn[i], max_display=10)
```

Write the explanation as you would give it to a **non-technical retention manager**: "This customer is flagged mainly because ..."

### Step 5: LIME explanation for the same customer

```python
from lime.lime_tabular import LimeTabularExplainer

lime_exp = LimeTabularExplainer(X_train_t.values, feature_names=list(feat_names),
                                class_names=["Stay", "Churn"], mode="classification",
                                random_state=42)
exp = lime_exp.explain_instance(sample.iloc[i].values, rf.predict_proba, num_features=10)
exp.as_pyplot_figure(); plt.tight_layout(); plt.show()
```

### Step 6: Compare SHAP and LIME

| | SHAP | LIME |
|---|---|---|
| How it works | Game-theory (Shapley values), exact for trees | Fits a simple local model on perturbed samples |
| Global view? | Yes (beeswarm / bar) | No, local only |
| Stable across runs? | Yes | Can vary, because it uses random sampling |
| Top 3 features for this customer | | |

Do they agree on the top reasons? Fill in the last row.

---

## Part B: Autoencoder anomaly detector (fraud detection) (50 min)

> **Idea:** Train an autoencoder **only on normal transactions** so it learns to compress and reconstruct them. Fraud looks different, so its **reconstruction error** is high. That error becomes our anomaly score.

### Step 7: Load the credit card fraud dataset

```python
cc = pd.read_csv("https://storage.googleapis.com/download.tensorflow.org/data/creditcard.csv")
print(cc.shape)
print(cc["Class"].value_counts())
```

✅ **Checkpoint:** `(284807, 31)`, with only **492 frauds** (0.17%). The data is extremely imbalanced.

### Step 8: Prepare the data

```python
from sklearn.preprocessing import StandardScaler

cc = cc.drop(columns=["Time"])
Xc, yc = cc.drop(columns=["Class"]).values, cc["Class"].values
Xc_train, Xc_test, yc_train, yc_test = train_test_split(Xc, yc, test_size=0.2, stratify=yc, random_state=42)

scaler = StandardScaler().fit(Xc_train[yc_train == 0])     # fit on NORMAL data only
X_norm = scaler.transform(Xc_train[yc_train == 0])
Xc_test_s = scaler.transform(Xc_test)
print(X_norm.shape, Xc_test_s.shape)
```

### Step 9: Build the autoencoder

```python
import tensorflow as tf
from tensorflow import keras
tf.random.set_seed(42)

n = X_norm.shape[1]   # 29 features
autoencoder = keras.Sequential([
    keras.Input(shape=(n,)),
    keras.layers.Dense(16, activation="relu"),
    keras.layers.Dense(8, activation="relu"),        # bottleneck = latent representation
    keras.layers.Dense(16, activation="relu"),
    keras.layers.Dense(n, activation="linear"),
])
autoencoder.compile(optimizer="adam", loss="mse")
autoencoder.summary()
```

### Step 10: Train on normal transactions only

```python
history = autoencoder.fit(X_norm, X_norm, epochs=20, batch_size=512, validation_split=0.1,
                          callbacks=[keras.callbacks.EarlyStopping(patience=3, restore_best_weights=True)])
```

> Note that the input **and** the target are both `X_norm`. The network is learning to copy its input through an 8-number bottleneck.

### Step 11: Score the test set by reconstruction error

```python
recon = autoencoder.predict(Xc_test_s, batch_size=2048)
err = np.mean((Xc_test_s - recon) ** 2, axis=1)

plt.hist(np.log10(err[yc_test == 0]), bins=100, alpha=0.6, label="Normal", density=True)
plt.hist(np.log10(err[yc_test == 1]), bins=50, alpha=0.6, label="Fraud", density=True)
plt.xlabel("log10(reconstruction error)"); plt.legend(); plt.show()
```

✅ **Checkpoint:** The fraud distribution sits clearly to the **right** of the normal one.

### Step 12: Pick a threshold and evaluate

```python
from sklearn.metrics import classification_report, roc_auc_score

print("ROC-AUC:", roc_auc_score(yc_test, err))
for pct in [95, 99, 99.5]:
    thr = np.percentile(err[yc_test == 0], pct)
    pred = (err > thr).astype(int)
    print(f"\n--- threshold at {pct}th percentile of normal errors ---")
    print(classification_report(yc_test, pred, target_names=["Normal", "Fraud"], digits=3))
```

✅ **Checkpoint:** ROC-AUC is about **0.94–0.96**, and the model never saw a single fraud label during training.

**Discuss:** Why is this useful when fraud labels are rare or brand-new fraud patterns appear?

### Step 13 (concept, 10 min): AE → VAE → GAN

Fill in this table in a markdown cell, using the trainer's slides:

| Model | Learns | Can generate new data? | Key idea |
|---|---|---|---|
| Autoencoder | Compressed code | Not reliably | Minimise reconstruction error |
| VAE | A *distribution* over the latent space | Yes | Reconstruction + KL divergence |
| GAN | Generator vs discriminator game | Yes | Adversarial training |

---

## Part C: Multimodal AI (text + image + audio) (40 min)

### Step 14: Zero-shot image classification with CLIP

```python
from transformers import pipeline
from PIL import Image
import requests

clip = pipeline("zero-shot-image-classification", model="openai/clip-vit-base-patch32")

url = "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=640"   # laptop with code
img = Image.open(requests.get(url, stream=True).raw).convert("RGB")
display(img.resize((320, 213)))
clip(img, candidate_labels=["a laptop with code", "a plate of food", "a cricket match", "a hospital"])
```

✅ **Checkpoint:** "a laptop with code" gets the highest score. CLIP was **never trained on these labels**. It matches image embeddings to text embeddings in a shared space.

**Try it:** Upload your own photo (`from google.colab import files; files.upload()`) and write your own labels.

### Step 15: Image captioning (image → text)

```python
from transformers import BlipProcessor, BlipForConditionalGeneration
import torch

device = "cuda" if torch.cuda.is_available() else "cpu"
proc = BlipProcessor.from_pretrained("Salesforce/blip-image-captioning-base")
blip = BlipForConditionalGeneration.from_pretrained("Salesforce/blip-image-captioning-base").to(device)

inputs = proc(images=img, return_tensors="pt").to(device)
out = blip.generate(**inputs, max_new_tokens=30)
print(proc.decode(out[0], skip_special_tokens=True))
```

### Step 16: Speech-to-text with Whisper (audio → text)

```python
asr = pipeline("automatic-speech-recognition", model="openai/whisper-tiny", device=0 if device == "cuda" else -1)
!wget -q -O sample.flac https://huggingface.co/datasets/Narsil/asr_dummy/resolve/main/1.flac
print(asr("sample.flac")["text"])
```

**Try it:** Record a 5-second voice note on your phone, upload it, and transcribe it.

### Step 17: Mini multimodal app

Combine the three models into one Gradio app: **upload an image → show a caption and the CLIP label scores**.

```python
import gradio as gr

def describe(image, labels):
    labels = [l.strip() for l in labels.split(",") if l.strip()]
    inp = proc(images=image, return_tensors="pt").to(device)
    caption = proc.decode(blip.generate(**inp, max_new_tokens=30)[0], skip_special_tokens=True)
    scores = {r["label"]: r["score"] for r in clip(image, candidate_labels=labels)} if labels else {}
    return caption, scores

gr.Interface(describe,
             [gr.Image(type="pil"), gr.Textbox(value="classroom, lab, food, sports, nature", label="Labels")],
             [gr.Textbox(label="Caption"), gr.Label(label="CLIP scores")],
             title="Multimodal Image Describer").launch(share=True)
```

---

## 📦 Deliverable (push to `day-3/`)

- `day3_xai_autoencoder_multimodal.ipynb`
- README containing:
  - SHAP beeswarm screenshot and 3 global insights
  - One customer explained in plain English (SHAP vs LIME)
  - Autoencoder ROC-AUC and your chosen threshold with justification
  - Screenshot of the multimodal app

## 🚀 Stretch challenges

1. **Adversarial ML (FGSM):** Train a small CNN on MNIST. Create adversarial images with `x_adv = x + ε · sign(∇x loss)` using `tf.GradientTape`. Plot accuracy against ε for ε in 0, 0.05, 0.1 and 0.2.
2. **VAE:** Build a VAE on MNIST with a 2-D latent space. Plot the latent space coloured by digit, and decode a grid of latent points to generate new digits.
3. **Tiny GAN:** Train a DCGAN on Fashion-MNIST for 10 epochs and display the generated samples after each epoch.
4. **Apply SHAP to the fraud model:** Train an `XGBClassifier` on the fraud data and compare its top SHAP features with the features that have the largest autoencoder reconstruction errors.

## 🛠 Troubleshooting

| Error | Fix |
|---|---|
| SHAP is very slow | Use `sample(200)` and keep `max_depth=10` on the RF. |
| `sv[:, :, 1]` IndexError | Older SHAP versions return a list. Use `explainer.shap_values(sample)[1]` together with `shap.summary_plot`. |
| Credit card CSV download is slow | It's about 150 MB. Wait for it, or ask a mentor for the shared Drive copy. |
| Image URL 403/timeout | Use any other image URL, or upload a local image. |
