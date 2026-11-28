---
title: "Day 1: Machine Learning & Deep Learning Foundations"
release: "2026-11-30T09:00:00+05:30"
---

# Day 1: Machine Learning & Deep Learning Foundations

<span class="md-tag">Mon 30 Nov 2026</span>

!!! abstract "Today's goal"
    Understand how ML and DL models **learn and make predictions**. Train a classifier with scikit-learn and a neural network with TensorFlow/Keras.

**Before class (10 min):** Complete [Setup (Lab 0)](../setup.md). Optionally watch *3Blue1Brown – But what is a neural network?* on YouTube.

[Go to Lab 1 →](lab.md){ .md-button .md-button--primary } [:material-book-open-variant: Theory notes](notes.md){ .md-button } [:material-download: Slides (.pptx)](../assets/slides/Day1-ML-DL-Foundations.pptx){ .md-button }

---

## Concept notes

### AI ⊃ ML ⊃ DL

```mermaid
flowchart LR
  A[Artificial Intelligence<br/>machines doing 'smart' tasks] --> B[Machine Learning<br/>learn patterns from data]
  B --> C[Deep Learning<br/>multi-layer neural networks]
  C --> D[Generative AI<br/>models that create content]
```

### The ML workflow

```mermaid
flowchart LR
  D[Data] --> P[Preprocess &<br/>feature engineering] --> S[Train / test split] --> T[Train model] --> E[Evaluate] --> R[Deploy / explain]
  E -. tune .-> T
```

### Supervised vs unsupervised

| | Supervised | Unsupervised |
|---|---|---|
| Data | Features **+ labels** | Features only |
| Tasks | **Classification** (churn yes/no), **Regression** (predict price) | **Clustering** (customer segments), dimensionality reduction |
| Algorithms | Logistic Regression, Random Forest, XGBoost, neural nets | K-Means, DBSCAN, PCA |

### Preprocessing & feature engineering
- **Clean:** fix data types and handle missing values.
- **Encode** categorical columns (one-hot encoding) and **scale** numeric columns (StandardScaler).
- **Engineer** new signals from existing columns, for example average monthly spend or number of services.
- **Avoid leakage:** fit preprocessing on the **training set only**. A `Pipeline` does this for you.

### Evaluation metrics

| Metric | Formula | Use when… |
|---|---|---|
| Accuracy | (TP+TN) / all | Classes are balanced |
| Precision | TP / (TP+FP) | False alarms are expensive |
| Recall | TP / (TP+FN) | Missing a positive is expensive |
| F1 | 2·P·R / (P+R) | You need a balance of P and R on imbalanced data |
| ROC-AUC | Area under ROC | You want threshold-independent ranking quality |

### Neural networks & backpropagation
A neuron computes `activation(w·x + b)`. Stack neurons into layers. **Training loop:** forward pass → loss → **backpropagation** (chain rule gives gradients) → optimizer step (Adam) → repeat for each epoch.

### CNN vs RNN / LSTM

| | CNN | RNN / LSTM |
|---|---|---|
| Best for | Images, spatial data | Sequences: text, time series, audio |
| Key idea | Convolution filters detect local patterns (edges → shapes → objects) | A hidden state carries memory across time steps. LSTM gates fight vanishing gradients |

---

## Learning outcomes
- [ ] Explain supervised vs unsupervised learning with examples
- [ ] Build a preprocessing + model **pipeline** in scikit-learn
- [ ] Choose the right metric for a business problem
- [ ] Train and evaluate a Keras neural network
- [ ] Know when to use a CNN vs an LSTM

## :material-trophy: How this feeds the hackathon
Every AI product needs evaluation. In the hackathon, the **Technical Implementation (30%)** score rewards teams that measure how well their solution works.

## Checkpoint quiz

<div class="quiz" data-quiz="day1"></div>

## Further reading
- [scikit-learn User Guide](https://scikit-learn.org/stable/user_guide.html)
- [Keras: Getting started](https://keras.io/getting_started/)
- [Google ML Crash Course](https://developers.google.com/machine-learning/crash-course)
