---
title: "Day 1 Lab: ML Classifier & Prediction Model (Lab 1)"
release: "2026-11-30T09:00:00+05:30"
---

# Day 1 Lab: ML Classifier & Prediction Model (Lab 1)

**Theme:** Machine Learning & Deep Learning Foundations
**Goal:** Predict which telecom customers will churn (leave), using classical ML and then a neural network, and judge the models with the right metrics.
**Time:** ~3 hours · **Runtime:** CPU is fine
**Dataset:** IBM Telco Customer Churn (7,043 customers, 21 columns)

> On Day 3 you'll **explain** the model you build today with SHAP and LIME, so save your work.


!!! tip "Run this lab in Colab"
    Open the ready-made notebook, then work through the steps below and tick each one off as you finish it.

    {{ colab: notebooks/day1_churn_model.ipynb }}

---

## Part A: Load and understand the data (20 min)

### Step 1: Create the notebook

Create a new Colab notebook named `day1_churn_model.ipynb`.

### Step 2: Load the data

```python
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

# Bootcamp copy first; IBM's original as a backup
SOURCES = [
    "https://raw.githubusercontent.com/maddydevcg/vnrvjiet-agentic-ai-hackathon-2026/main/data/Telco-Customer-Churn.csv",
    "https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/master/data/Telco-Customer-Churn.csv",
]
for url in SOURCES:
    try:
        df = pd.read_csv(url)
        break
    except Exception as e:
        print("Source failed, trying the backup:", e)

print(df.shape)
df.head()
```

> **Offline / slow network?** Download `Telco-Customer-Churn.csv` from the repo's [`data/`](https://github.com/maddydevcg/vnrvjiet-agentic-ai-hackathon-2026/tree/main/data) folder, upload it with the 📁 Files panel in Colab, and use `df = pd.read_csv("Telco-Customer-Churn.csv")`.

✅ **Checkpoint:** `(7043, 21)`

### Step 3: Explore the data

```python
df.info()
df["Churn"].value_counts(normalize=True)
```

**Questions to answer in a markdown cell:**

- What percentage of customers churn? (about 26.5%) Why does this imbalance matter for accuracy?
- Which columns are numeric and which are categorical?
- `TotalCharges` is shown as `object` instead of a number. Why?

### Step 4: Visual EDA

```python
fig, axes = plt.subplots(1, 3, figsize=(15, 4))
df.boxplot(column="tenure", by="Churn", ax=axes[0])
df.boxplot(column="MonthlyCharges", by="Churn", ax=axes[1])
pd.crosstab(df["Contract"], df["Churn"], normalize="index").plot(kind="bar", ax=axes[2])
plt.tight_layout(); plt.show()
```

Write down two insights. For example: month-to-month customers churn far more often.

---

## Part B: Preprocessing and feature engineering (25 min)

### Step 5: Clean the data

```python
df["TotalCharges"] = pd.to_numeric(df["TotalCharges"], errors="coerce")
print("Missing TotalCharges:", df["TotalCharges"].isna().sum())   # 11 rows, all with tenure 0
df = df.dropna(subset=["TotalCharges"]).drop(columns=["customerID"])
df["Churn"] = (df["Churn"] == "Yes").astype(int)
```

### Step 6: Engineer new features

```python
df["AvgMonthlySpend"] = df["TotalCharges"] / df["tenure"].clip(lower=1)
df["NumServices"] = (df[["PhoneService", "OnlineSecurity", "OnlineBackup",
                         "DeviceProtection", "TechSupport", "StreamingTV",
                         "StreamingMovies"]] == "Yes").sum(axis=1)
```

### Step 7: Split into train and test sets

```python
from sklearn.model_selection import train_test_split

X = df.drop(columns=["Churn"])
y = df["Churn"]
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42)

num_cols = X.select_dtypes(include="number").columns.tolist()
cat_cols = X.select_dtypes(exclude="number").columns.tolist()
print(len(num_cols), "numeric |", len(cat_cols), "categorical")
```

> **Why `stratify=y`?** It keeps the same churn ratio in both the train and test sets.

### Step 8: Build a preprocessing pipeline

```python
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder

preprocessor = ColumnTransformer([
    ("num", StandardScaler(), num_cols),
    ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), cat_cols),
])
```

> **Why a pipeline?** The scaler learns its mean and standard deviation from **training data only**, so no test information leaks into training.

---

## Part C: Supervised learning: classification (40 min)

### Step 9: Baseline model: Logistic Regression

```python
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, roc_auc_score, ConfusionMatrixDisplay

lr_pipe = Pipeline([("prep", preprocessor),
                    ("model", LogisticRegression(max_iter=1000))])
lr_pipe.fit(X_train, y_train)

y_pred = lr_pipe.predict(X_test)
print(classification_report(y_test, y_pred, target_names=["Stay", "Churn"]))
print("ROC-AUC:", roc_auc_score(y_test, lr_pipe.predict_proba(X_test)[:, 1]))
ConfusionMatrixDisplay.from_estimator(lr_pipe, X_test, y_test, display_labels=["Stay", "Churn"]);
```

✅ **Checkpoint:** Accuracy is about 0.80 and ROC-AUC is about 0.84.

### Step 10: Understand the metrics

In a markdown cell, explain each of these in your own words, using **this** problem:

| Metric | Meaning for churn |
|---|---|
| Accuracy | % of all customers classified correctly |
| Precision (Churn) | Of the customers we flagged as churners, how many really churned? |
| Recall (Churn) | Of the real churners, how many did we catch? |
| F1 | Balance of precision and recall |

> **Discussion:** For a retention team, which costs more: a missed churner (false negative) or a false alarm (false positive)? Which metric would you optimise for?

### Step 11: Random Forest with class balancing

```python
from sklearn.ensemble import RandomForestClassifier

rf_pipe = Pipeline([("prep", preprocessor),
                    ("model", RandomForestClassifier(n_estimators=300, max_depth=10,
                                                     class_weight="balanced",
                                                     random_state=42, n_jobs=-1))])
rf_pipe.fit(X_train, y_train)
y_pred_rf = rf_pipe.predict(X_test)
print(classification_report(y_test, y_pred_rf, target_names=["Stay", "Churn"]))
print("ROC-AUC:", roc_auc_score(y_test, rf_pipe.predict_proba(X_test)[:, 1]))
```

✅ **Checkpoint:** Churn recall goes up noticeably (to about 0.70–0.78), while precision drops. That's the trade-off.

### Step 12: Compare the models

```python
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score

def scores(name, model):
    p = model.predict(X_test)
    return {"model": name,
            "accuracy": accuracy_score(y_test, p),
            "precision": precision_score(y_test, p),
            "recall": recall_score(y_test, p),
            "f1": f1_score(y_test, p),
            "roc_auc": roc_auc_score(y_test, model.predict_proba(X_test)[:, 1])}

results = pd.DataFrame([scores("LogReg", lr_pipe), scores("RandomForest", rf_pipe)])
results.round(3)
```

### Step 13: Regression mini-task (10 min)

Predict `MonthlyCharges` from the customer's services. This is a regression problem, not classification.

```python
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score

Xr = df.drop(columns=["MonthlyCharges", "TotalCharges", "AvgMonthlySpend", "Churn"])
yr = df["MonthlyCharges"]
Xr_tr, Xr_te, yr_tr, yr_te = train_test_split(Xr, yr, test_size=0.2, random_state=42)

reg_prep = ColumnTransformer([
    ("num", StandardScaler(), Xr.select_dtypes("number").columns.tolist()),
    ("cat", OneHotEncoder(handle_unknown="ignore"), Xr.select_dtypes(exclude="number").columns.tolist())])
reg = Pipeline([("prep", reg_prep), ("model", LinearRegression())]).fit(Xr_tr, yr_tr)
pred = reg.predict(Xr_te)
print("MAE:", mean_absolute_error(yr_te, pred), "| R²:", r2_score(yr_te, pred))
```

✅ **Checkpoint:** R² is close to 0.99. The monthly charge is almost fully determined by the services a customer has.

---

## Part D: Unsupervised learning: customer segments (20 min)

### Step 14: K-Means clustering

```python
from sklearn.cluster import KMeans

seg = df[["tenure", "MonthlyCharges", "TotalCharges"]]
seg_scaled = StandardScaler().fit_transform(seg)

inertia = [KMeans(n_clusters=k, n_init=10, random_state=42).fit(seg_scaled).inertia_ for k in range(2, 9)]
plt.plot(range(2, 9), inertia, marker="o"); plt.xlabel("k"); plt.ylabel("Inertia"); plt.title("Elbow"); plt.show()
```

### Step 15: Profile the segments

```python
km = KMeans(n_clusters=4, n_init=10, random_state=42).fit(seg_scaled)
df["Segment"] = km.labels_
df.groupby("Segment")[["tenure", "MonthlyCharges", "TotalCharges", "Churn"]].mean().round(2)
```

**Task:** Give each segment a business name, such as "New high-spenders – at risk" or "Loyal low-spenders". Note that the model never saw the `Churn` column, yet the churn rates are very different across segments.

---

## Part E: Deep learning: neural network with Keras (40 min)

### Step 16: Prepare the arrays

```python
X_train_t = preprocessor.fit_transform(X_train)
X_test_t = preprocessor.transform(X_test)
print(X_train_t.shape)
```

### Step 17: Build the network

```python
import tensorflow as tf
from tensorflow import keras
tf.random.set_seed(42)

nn = keras.Sequential([
    keras.Input(shape=(X_train_t.shape[1],)),
    keras.layers.Dense(32, activation="relu"),
    keras.layers.Dropout(0.2),
    keras.layers.Dense(16, activation="relu"),
    keras.layers.Dense(1, activation="sigmoid"),
])
nn.compile(optimizer="adam", loss="binary_crossentropy",
           metrics=["accuracy", keras.metrics.Recall(name="recall"), keras.metrics.AUC(name="auc")])
nn.summary()
```

> **Concept check:** In a markdown cell, write what each piece does: `Dense`, `relu`, `Dropout`, `sigmoid`, `binary_crossentropy`, and `adam`. Backpropagation computes the gradient of the loss with respect to each weight, and Adam uses those gradients to update the weights.

### Step 18: Train with early stopping

```python
early = keras.callbacks.EarlyStopping(monitor="val_loss", patience=5, restore_best_weights=True)
history = nn.fit(X_train_t, y_train, validation_split=0.2, epochs=50, batch_size=64,
                 callbacks=[early], verbose=1)

pd.DataFrame(history.history)[["loss", "val_loss"]].plot(title="Learning curves"); plt.show()
```

✅ **Checkpoint:** Validation loss flattens out and training stops before epoch 50.

### Step 19: Evaluate and add the NN to the comparison

```python
nn_proba = nn.predict(X_test_t).ravel()
nn_pred = (nn_proba >= 0.5).astype(int)
nn_row = {"model": "Keras NN", "accuracy": accuracy_score(y_test, nn_pred),
          "precision": precision_score(y_test, nn_pred), "recall": recall_score(y_test, nn_pred),
          "f1": f1_score(y_test, nn_pred), "roc_auc": roc_auc_score(y_test, nn_proba)}
results = pd.concat([results, pd.DataFrame([nn_row])]).round(3)
results
```

### Step 20: Threshold tuning

```python
for t in [0.3, 0.4, 0.5, 0.6]:
    p = (nn_proba >= t).astype(int)
    print(f"threshold={t}: precision={precision_score(y_test, p):.2f} recall={recall_score(y_test, p):.2f} f1={f1_score(y_test, p):.2f}")
```

Choose a threshold for the retention team and justify your choice.

---

## Part F: Save your work (10 min)

### Step 21: Save the models

```python
import joblib
joblib.dump(rf_pipe, "churn_rf_pipeline.joblib")
nn.save("churn_nn.keras")
```

### Step 22: Push to GitHub

Use **File → Save a copy in GitHub** and save to `ai-bootcamp-vnrvjiet/day-1/day1_churn_model.ipynb`. Also add a short `day-1/README.md` that includes the final comparison table and your 3 key insights.

---

## 📦 Deliverable

- A notebook with EDA, 3 models (LogReg, RF, NN), a comparison table, customer segments and a chosen threshold
- A README with the results table and insights

## 🚀 Stretch challenges

1. **CNN for images:** Train a CNN on Fashion-MNIST (`keras.datasets.fashion_mnist`) with `Conv2D → MaxPooling2D → Conv2D → MaxPooling2D → Flatten → Dense`. Aim for test accuracy above 90%.
2. **LSTM for sequences:** Classify IMDB reviews with `keras.datasets.imdb` (num_words=10000) using `Embedding → LSTM(64) → Dense(1)`.
3. **GridSearchCV:** Tune `n_estimators` and `max_depth` for the Random Forest, optimising for `f1`.

## 🛠 Troubleshooting

| Error | Fix |
|---|---|
| `TypeError: OneHotEncoder got unexpected keyword 'sparse_output'` | You have an old scikit-learn. Run `pip install -U scikit-learn`, or use `sparse=False`. |
| `could not convert string to float` | You skipped Step 5. Re-run the cleaning cell. |
| NN accuracy stuck at 0.73 | The model is predicting "Stay" for everyone. Check that you passed the **scaled** arrays (`X_train_t`), not the raw `X_train`. |
