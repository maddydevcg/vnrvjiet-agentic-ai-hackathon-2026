---
title: "Day 1 Theory Notes: Machine Learning & Deep Learning Foundations"
release: "2026-11-30T09:00:00+05:30"
---

# Day 1 Theory Notes: Machine Learning & Deep Learning Foundations

[:material-download: Download Day 1 slides (.pptx)](../assets/slides/Day1-ML-DL-Foundations.pptx){ .md-button } [Concept summary](index.md){ .md-button } [Lab 1](lab.md){ .md-button }

---

## 1. AI, ML and DL: what's the difference?

**Artificial Intelligence (AI)** is the broad goal of building machines that perform tasks we associate with intelligence: perception, reasoning, planning, language, learning. Early AI was largely *rule-based*: experts wrote if–then rules (e.g. chess engines with hand-crafted evaluation functions, expert systems for diagnosis).

**Machine Learning (ML)** is a subset of AI in which the system **learns rules from data** instead of having them programmed. You give examples (inputs and, often, correct outputs), and an algorithm finds a function that maps inputs to outputs and **generalises** to new, unseen data.

**Deep Learning (DL)** is a subset of ML that uses **neural networks with many layers**. Its key advantage is *representation learning*: instead of a human engineering features ("number of exclamation marks in an email"), the network learns useful features directly from raw data such as pixels, audio or text.

**Generative AI** uses deep models to *create* new content (text, images, code, audio). **Agentic AI** wraps generative models with tools, memory and a control loop so they can *take actions* towards a goal (Days 4–5).

| Layer | Example | How it "knows" |
|---|---|---|
| AI (rules) | Chess engine with hand-written evaluation | Human-written rules + search |
| ML | Spam filter using word counts | Learned from labelled emails |
| DL | Face unlock on a phone | Learned features from millions of images |
| Generative AI | ChatGPT writing an email | Learned to predict the next token |
| Agentic AI | Assistant that books a meeting | LLM + tools + loop |

!!! tip "Remember"
    ML is the right tool when the rules are too complex to write by hand **and** you have data with examples of the behaviour you want.

## 2. The machine learning workflow

1. **Define the problem.** What exactly are we predicting, for whom, and what does a mistake cost?
2. **Collect and explore data (EDA).** Shapes, data types, missing values, distributions, class balance, correlations.
3. **Prepare data.** Clean, encode, scale and engineer features.
4. **Split data.** Train / validation / test. The test set is touched **once**, at the end.
5. **Train models.** Start with a simple baseline, then try stronger models.
6. **Evaluate and tune.** Choose metrics that reflect business cost; tune hyper-parameters on validation data (or with cross-validation).
7. **Deploy, monitor, explain.** Serve predictions, watch for data drift, explain decisions (Day 3).

In practice, most effort goes into steps 2–3 and 6. Better data usually beats a fancier algorithm.

## 3. Data preprocessing & feature engineering

### 3.1 Cleaning
- **Wrong data types:** In the Telco churn dataset, `TotalCharges` is stored as text because some rows contain a blank space. Convert with `pd.to_numeric(errors="coerce")`.
- **Missing values:** drop rows (if few), or *impute*: mean/median for numbers, most-frequent for categories, or a model-based imputer.
- **Duplicates and identifiers:** IDs like `customerID` carry no signal and can cause overfitting, so drop them.
- **Outliers:** investigate before removing. Sometimes the outliers are exactly what you want to detect (fraud).

### 3.2 Encoding categorical variables
Most algorithms need numbers.
- **One-hot encoding** creates one binary column per category (`Contract_Month-to-month`, `Contract_One year` …). Use it for nominal categories with no order.
- **Ordinal encoding** maps ordered categories to integers (Low=0, Medium=1, High=2).
- **Target encoding** replaces a category with the average target value. It's powerful for high-cardinality columns but leaks easily, so use cross-fitting.

### 3.3 Scaling
`StandardScaler` transforms each feature to mean 0 and standard deviation 1: `z = (x − μ) / σ`. It is essential for distance-based models (k-NN, K-Means, SVM) and gradient-trained models (logistic regression, neural networks), because features with large ranges would otherwise dominate. Tree-based models (Decision Tree, Random Forest, XGBoost) are scale-invariant.

### 3.4 Feature engineering
Feature engineering means creating new inputs that make the pattern easier to learn. Examples from churn:
- `AvgMonthlySpend = TotalCharges / tenure`
- `NumServices`: count of subscribed add-on services
- Tenure buckets (0–6 months, 6–12, 1–2 years, 2+ years)

### 3.5 Data leakage
**Leakage** happens when information that would not be available at prediction time influences training. Two common forms:
- **Preprocessing leakage:** fitting a scaler or imputer on the *full* dataset before splitting, so test statistics influence training.
- **Target leakage:** a feature that is a consequence of the label (e.g. `cancellation_date` when predicting churn).

The cure is to **split first**, then fit every transformation on the training data only. A scikit-learn `Pipeline` + `ColumnTransformer` enforces this automatically and lets you save the whole preprocessing + model as one object.

## 4. Supervised and unsupervised learning

### 4.1 Supervised learning
Supervised learning uses training data with **labels** (the correct answer). The model learns a mapping `f(x) → y`.

- **Classification:** `y` is a category. Examples: churn yes/no, spam/ham, disease present/absent.
- **Regression:** `y` is a number. Examples: monthly charges, house price, temperature.

**Common algorithms**

| Algorithm | Idea | Pros | Cons |
|---|---|---|---|
| Linear Regression | Weighted sum of features | Simple, interpretable | Only linear relationships |
| Logistic Regression | Linear score → sigmoid → probability | Fast, interpretable baseline | Linear decision boundary |
| Decision Tree | Series of if–then splits | Interpretable, no scaling | Overfits easily |
| Random Forest | Many trees on random subsets, majority vote | Strong default, robust | Less interpretable, larger |
| Gradient Boosting (XGBoost, LightGBM) | Trees added sequentially to fix errors | Often best on tabular data | More tuning needed |
| k-NN | Vote of nearest training points | No training | Slow at prediction, needs scaling |

**Logistic regression** computes `z = w·x + b` and passes it through the **sigmoid** `σ(z) = 1 / (1 + e^(−z))` to get a probability between 0 and 1. Predict "positive" if the probability is at least the threshold (default 0.5).

**Random Forest** trains many decision trees, each on a bootstrap sample of rows and a random subset of features at each split (*bagging*). Averaging many de-correlated trees reduces variance (overfitting). `class_weight="balanced"` up-weights the minority class.

### 4.2 Unsupervised learning
Unsupervised learning has **no labels**. The goal is to discover structure.

- **Clustering:** group similar points. **K-Means** picks *k* centroids, assigns each point to the nearest one, moves the centroids to the mean of their points, and repeats until stable. Choose *k* with the **elbow method** (plot inertia vs *k*) or the silhouette score. Scale features first.
- **Dimensionality reduction:** **PCA** projects data onto the directions of maximum variance, which is useful for visualisation and noise reduction.

### 4.3 Self-supervised learning
In self-supervised learning the labels come from the data itself. LLMs are trained by hiding the next word and predicting it, which is the bridge to Day 2.

## 5. Model evaluation

### 5.1 Train/test split and cross-validation
Hold out ~20% of data as a test set (`stratify=y` keeps the class ratio). For more reliable estimates, **k-fold cross-validation** trains *k* times on different folds and averages the scores.

### 5.2 Overfitting and underfitting
- **Underfitting** (high bias): the model is too simple and performs badly on both train and test.
- **Overfitting** (high variance): the model memorises the training data. Train is great, test is poor.
- **Remedies for overfitting:** more data, simpler models, regularisation (L1/L2, dropout), early stopping, cross-validation.

### 5.3 The confusion matrix

| | Predicted Positive | Predicted Negative |
|---|---|---|
| **Actual Positive** | True Positive (TP) | False Negative (FN) |
| **Actual Negative** | False Positive (FP) | True Negative (TN) |

### 5.4 Classification metrics
- **Accuracy** = (TP + TN) / total. This is misleading on imbalanced data: with 26% churners, predicting "Stay" for everyone gives 74% accuracy and zero business value.
- **Precision** = TP / (TP + FP): of those we flagged, how many were truly positive? Use it when false alarms are costly (e.g. blocking a genuine card).
- **Recall (sensitivity)** = TP / (TP + FN): of all real positives, how many did we catch? Use it when misses are costly (churn, fraud, disease).
- **F1** = 2·P·R / (P + R): the harmonic mean of precision and recall.
- **ROC-AUC:** the probability that the model ranks a random positive above a random negative. 1.0 is perfect and 0.5 is random. It's independent of the threshold.

### 5.5 Threshold tuning
A classifier outputs probabilities. Lowering the threshold (e.g. 0.5 → 0.3) catches more positives (higher recall) but raises false alarms (lower precision). Choose the threshold from the **business cost** of each error.

### 5.6 Regression metrics
- **MAE:** the average absolute error, in the target's units.
- **RMSE:** penalises large errors more heavily.
- **R²:** the fraction of variance explained (1.0 is perfect; 0 means no better than predicting the mean).

## 6. Neural networks and backpropagation

### 6.1 The artificial neuron
A neuron computes a weighted sum of its inputs plus a bias, then applies a non-linear **activation**: `a = f(w·x + b)`. Without non-linear activations, stacking layers would collapse into one linear model.

| Activation | Formula / shape | Typical use |
|---|---|---|
| ReLU | max(0, z) | Hidden layers (fast, avoids vanishing gradients) |
| Sigmoid | 1 / (1 + e^(−z)) | Binary output probability |
| Softmax | e^(z_i) / Σ e^(z_j) | Multi-class output probabilities |
| Tanh | (e^z − e^(−z)) / (e^z + e^(−z)) | Older RNNs, centred outputs |

### 6.2 Layers and architecture
A **multi-layer perceptron (MLP)** stacks *dense* (fully connected) layers: an input layer, one or more hidden layers, and an output layer. Depth lets the network compose simple features into complex ones.

### 6.3 Loss functions
- **Binary cross-entropy:** `−[y·log(p) + (1−y)·log(1−p)]`, for binary classification.
- **Categorical cross-entropy:** for multi-class classification with softmax outputs.
- **Mean squared error:** for regression.

### 6.4 How learning works
1. **Forward pass:** compute predictions layer by layer.
2. **Loss:** measure how wrong the predictions are.
3. **Backpropagation:** apply the **chain rule** from the output back to the input to compute the gradient ∂Loss/∂w for every weight.
4. **Optimizer step:** update each weight in the direction that reduces loss: `w ← w − η · ∂L/∂w`, where η is the **learning rate**.
5. Repeat for every **mini-batch**. One pass over all training data is an **epoch**.

**Optimizers:** SGD (plain gradient descent on mini-batches), SGD with momentum, and **Adam** (adaptive per-parameter learning rates; a strong default).

### 6.5 Regularisation and training tips
- **Dropout:** randomly zeroes a fraction of neurons during training, so the network can't rely on any single path.
- **Early stopping:** stop when validation loss stops improving, and restore the best weights.
- **Batch normalisation:** normalises layer inputs, which stabilises and speeds up training.
- **Learning curves:** plot training vs validation loss. A widening gap means overfitting.

!!! note "When does deep learning win?"
    On small tabular datasets like churn, a tuned Random Forest or gradient boosting model often matches or beats a neural network. Deep learning shines on **unstructured data** (images, audio, text) and at large scale.

## 7. CNNs for images

A **Convolutional Neural Network** uses small learnable **filters** (kernels, e.g. 3×3) that slide across the image, computing dot products to produce **feature maps**.
- **Local connectivity and weight sharing:** the same filter detects an edge anywhere in the image, which needs far fewer parameters than a dense layer.
- **Hierarchy:** early layers detect edges, middle layers detect textures and shapes, and deep layers detect object parts and whole objects.
- **Pooling** (e.g. max-pooling 2×2) downsamples feature maps, adding some translation invariance.
- **Typical stack:** `Conv → ReLU → Pool → Conv → ReLU → Pool → Flatten → Dense → Softmax`.
- **Transfer learning:** reuse a CNN pretrained on ImageNet (ResNet, EfficientNet) and fine-tune it on your images.

**Applications:** medical imaging, defect detection, face recognition, self-driving perception.

## 8. RNNs and LSTMs for sequences

A **Recurrent Neural Network** processes a sequence one step at a time, maintaining a **hidden state** `h_t = f(W·x_t + U·h_(t−1) + b)` that carries information forward.
- **Problem:** training over long sequences suffers from **vanishing (or exploding) gradients**, so plain RNNs forget long-range context.
- **LSTM (Long Short-Term Memory)** adds a **cell state** and three **gates**:
    - *Forget gate:* what to erase from memory
    - *Input gate:* what new information to store
    - *Output gate:* what to expose as the hidden state
- **GRU** is a simpler variant with two gates.

**Applications:** sentiment analysis, time-series forecasting, speech, handwriting. For most language tasks, **Transformers** (Day 2) have replaced RNNs because attention handles long context better and trains in parallel.

## 9. Interview & viva questions

??? question "Why is accuracy a poor metric for imbalanced datasets?"
    Because a model can achieve high accuracy by always predicting the majority class while never detecting the minority class you actually care about. Use precision, recall, F1 or ROC-AUC, and inspect the confusion matrix.

??? question "What is data leakage and how do you prevent it?"
    Leakage is when information unavailable at prediction time influences training (e.g. scaling on the full dataset, or features derived from the label). Prevent it by splitting first, fitting transformations on training data only (Pipelines), and auditing features for target leakage.

??? question "Explain bias–variance trade-off."
    Bias is error from overly simple assumptions (underfitting); variance is error from sensitivity to training data (overfitting). Increasing model complexity lowers bias but raises variance. The goal is the sweet spot that minimises test error.

??? question "Why do neural networks need non-linear activation functions?"
    Without them, any stack of linear layers is equivalent to a single linear transformation, so the network could only model linear relationships.

??? question "What problem do LSTMs solve compared to vanilla RNNs?"
    Vanishing gradients over long sequences. LSTM gates and the cell state let gradients flow across many time steps, so the network can remember long-range dependencies.

??? question "Random Forest vs Gradient Boosting?"
    Random Forest builds independent trees in parallel on bootstrap samples and averages them (reduces variance). Gradient boosting builds trees sequentially, each correcting the previous ones' errors (reduces bias). Boosting is often more accurate but needs more careful tuning.

## Further reading
- *Hands-On Machine Learning with Scikit-Learn, Keras & TensorFlow*, Aurélien Géron
- [scikit-learn User Guide](https://scikit-learn.org/stable/user_guide.html)
- [3Blue1Brown: Neural Networks series](https://www.3blue1brown.com/topics/neural-networks)
- [Google ML Crash Course](https://developers.google.com/machine-learning/crash-course)
