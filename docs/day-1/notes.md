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

### 2.1 Generalisation: the real goal
A model is only useful if it performs well on data it has **never seen**. Memorising the training set is easy; generalising is hard. We estimate generalisation by holding data back:

| Split | Used for | Touched |
|---|---|---|
| Training set | Fitting the model's parameters | Every epoch |
| Validation set (or cross-validation) | Choosing models and hyper-parameters | Many times |
| Test set | Final, unbiased performance estimate | **Once**, at the end |

The **generalisation gap** (training score − test score) tells you whether a model is overfitting. ML also assumes future data looks like past data (the *i.i.d.* assumption). When customer behaviour changes, *data drift* breaks that assumption, which is why deployed models must be monitored.

## 3. Data preprocessing & feature engineering

### 3.1 Cleaning
- **Wrong data types:** In the Telco churn dataset, `TotalCharges` is stored as text because some rows contain a blank space. Convert with `pd.to_numeric(errors="coerce")`.
- **Missing values:** drop rows (if few), or *impute*: mean/median for numbers, most-frequent for categories, or a model-based imputer.
- **Duplicates and identifiers:** IDs like `customerID` carry no signal and can cause overfitting, so drop them.
- **Outliers:** investigate before removing. Sometimes the outliers are exactly what you want to detect (fraud).

!!! example "Worked example: cleaning the Telco churn dataset"
    **Setup:** 7,043 customers × 21 columns; target `Churn` (Yes/No).

    1. `df.info()` shows `TotalCharges` as `object` (text), not float.
    2. `pd.to_numeric(df["TotalCharges"], errors="coerce")` turns 11 blank strings into `NaN`.
    3. All 11 rows have `tenure = 0`. They are brand-new customers who were never billed, so we drop them.
    4. Drop `customerID`: it's unique per row and carries no predictive signal.
    5. Map `Churn` Yes/No → 1/0 and check the balance: **26.6 % churn**.
    6. Split the columns into numeric (4) and categorical (15) for the pipeline.

    **Result:** 7,032 clean rows, 19 features, 1 binary target.
    **Lesson:** always ask *why* values are missing. Here "missing" means "never billed yet", which is information, not noise.

#### Handling missing values

| Approach | What it does | Good for | Risk |
|---|---|---|---|
| Drop rows | Remove rows with missing values | Very few missing (< 1–2 %) | Bias if missingness isn't random |
| Mean / median | Fill with the column statistic | Numeric, roughly random gaps | Shrinks variance |
| Most frequent | Fill with the mode | Categorical columns | Over-represents the mode |
| Indicator + fill | Add a `was_missing` flag column | Missingness carries signal | Extra columns |
| Model-based | KNN / iterative imputer | Correlated features | Slower; leaks if fitted on all data |

Put `SimpleImputer` **inside** the pipeline so it's fitted on training data only.

### 3.2 Encoding categorical variables
Most algorithms need numbers.

- **One-hot encoding** creates one binary column per category (`Contract_Month-to-month`, `Contract_One year` …). Use it for nominal categories with no order.
- **Ordinal encoding** maps ordered categories to integers (Low=0, Medium=1, High=2).
- **Target encoding** replaces a category with the average target value. It's powerful for high-cardinality columns but leaks easily, so use cross-fitting.

| Strategy | How it works | Use when | Watch out |
|---|---|---|---|
| One-hot | One 0/1 column per category | Nominal, few categories (Contract, PaymentMethod) | Many categories → many columns |
| Ordinal | Ordered categories → integers | Natural order (Low < Medium < High) | Never for unordered categories |
| Target encoding | Category → mean target value | High cardinality (city, product ID) | Leaks unless cross-fitted |
| Frequency | Category → its count | High cardinality, tree models | Different categories can collide |

!!! warning "Why label-encoding nominal data breaks linear models"
    Encoding *PaymentMethod* as 0, 1, 2, 3 tells logistic regression that "credit card" (3) is three times "bank transfer" (1). The model then learns a meaningless ordering. Use one-hot encoding for linear models and neural nets.

### 3.3 Scaling
`StandardScaler` transforms each feature to mean 0 and standard deviation 1: `z = (x − μ) / σ`. It is essential for distance-based models (k-NN, K-Means, SVM) and gradient-trained models (logistic regression, neural networks), because features with large ranges would otherwise dominate. Tree-based models (Decision Tree, Random Forest, XGBoost) are scale-invariant.

!!! example "Worked example: standardising tenure"
    Training mean μ = 32.4 months, σ = 24.6. A customer with tenure 6:

    `z = (6 − 32.4) / 24.6 = −1.07`, about one standard deviation below average.

    **Min-max scaling** `(x − min) / (max − min)` maps values to [0, 1] but is sensitive to outliers. Standardisation is the usual default.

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

#### Linear regression in detail
**Model:** `ŷ = w₀ + w₁x₁ + w₂x₂ + … + wₙxₙ`
**Loss:** `MSE = (1/n) Σ (yᵢ − ŷᵢ)²`

Training finds the weights that minimise MSE, either in closed form (the normal equation) or by gradient descent. Weights are directly interpretable. For example, if the weight for *Fiber optic* is +22.5, fibre customers pay about 22.5 more per month than DSL customers, *holding the other features fixed*.

#### Logistic regression in detail
**Score:** `z = w·x + b` (the log-odds, any real number)
**Probability:** `p = σ(z) = 1 / (1 + e^(−z))`
**Loss (log loss):** `−[y·log p + (1−y)·log(1−p)]`. It heavily penalises confident wrong predictions.

| z | p = σ(z) |
|---|---|
| −2 | 0.12 |
| 0 | 0.50 |
| +2 | 0.88 |

!!! example "Worked example: scoring one customer"
    Simplified model (illustrative weights): `z = −1.2 + 0.9·(month-to-month) − 0.04·tenure + 0.6·(fibre)`

    Customer: month-to-month = 1, tenure = 6, fibre = 1

    - Contract term: 0.9 × 1 = +0.90
    - Tenure term: −0.04 × 6 = −0.24
    - Fibre term: 0.6 × 1 = +0.60
    - `z = −1.2 + 0.90 − 0.24 + 0.60 = 0.06` → `p = 1/(1 + e^−0.06) = 0.515`

    **p ≥ 0.5 → predict churn.** A customer with tenure 48 gets z = −1.62, so p = 0.17, which predicts *stay*.

#### Decision trees: how splits are chosen
At each node the tree tries every feature and threshold and keeps the split that makes the children **purest**.

- **Gini impurity:** `Gini = 1 − Σ pₖ²` (0 means pure; 0.5 is the maximum for two classes)
- **Information gain:** `Gain = Gini(parent) − Σ (nⱼ/n) · Gini(childⱼ)`
- **Entropy** (`−Σ p log₂ p`) is an alternative criterion; the results are usually similar.

Trees are **greedy**: they pick the best split now, with no look-ahead. Deep trees overfit, so limit `max_depth` or use ensembles.

!!! example "Worked example: Gini gain for a contract split"
    Node: 100 customers, 26 churn. Candidate split: *Contract = month-to-month?*

    | Node | Customers | Churn | p(churn) | Gini |
    |---|---|---|---|---|
    | Parent | 100 | 26 | 0.26 | 1 − (0.26² + 0.74²) = **0.385** |
    | Left (month-to-month) | 55 | 23 | 0.418 | 1 − (0.418² + 0.582²) = **0.487** |
    | Right (1–2 year) | 45 | 3 | 0.067 | 1 − (0.067² + 0.933²) = **0.125** |

    Weighted child Gini = 0.55 × 0.487 + 0.45 × 0.125 = 0.324
    **Gain = 0.385 − 0.324 = 0.061.** The right child is almost pure (93 % stay), so contract type is a strong first split.

#### Ensembles: bagging vs boosting

| | Bagging (Random Forest) | Boosting (XGBoost, LightGBM) |
|---|---|---|
| Trees | Many deep trees, trained in parallel | Shallow trees, trained sequentially |
| Data per tree | Bootstrap sample + random feature subsets | All data, re-weighted toward previous errors |
| Combines by | Averaging / majority vote | Weighted sum (scaled by learning rate) |
| Reduces | Variance | Bias |
| Tuning | Little; robust default | More (learning rate, depth, n_estimators) |

Start with Random Forest as a baseline, and try gradient boosting when you need the last few points of accuracy.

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

!!! example "Worked example: reading a confusion matrix"
    Test set of 1,407 customers (374 churners), from a Random Forest like the one in Lab 1:

    | | Predicted churn | Predicted stay |
    |---|---|---|
    | **Actual churn** | TP = 280 | FN = 94 |
    | **Actual stay** | FP = 210 | TN = 823 |

    - Accuracy = (280 + 823) / 1,407 = **0.784**
    - Precision = 280 / (280 + 210) = **0.571**
    - Recall = 280 / (280 + 94) = **0.749**
    - F1 = 2 × 0.571 × 0.749 / (0.571 + 0.749) = **0.648**

    **Business view:** if a missed churner costs ₹5,000 and a retention call costs ₹200, the 94 false negatives (₹4.7 lakh) cost far more than the 210 false positives (₹42,000). Lower the threshold to raise recall.

#### ROC curve and AUC
Every threshold gives a (False Positive Rate, True Positive Rate) pair, where `TPR = TP/(TP+FN)` and `FPR = FP/(FP+TN)`. The **ROC curve** plots them all. A perfect model hugs the top-left corner; a random one follows the diagonal. **AUC** is the probability that a random positive is scored higher than a random negative:

| AUC | Interpretation |
|---|---|
| 1.0 | Perfect ranking |
| 0.9+ | Excellent |
| 0.8–0.9 | Good (the churn model ≈ 0.84) |
| 0.5 | Random |

For heavily imbalanced problems, also inspect the **precision–recall curve**.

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

!!! example "Worked example: one neuron, forward pass"
    Inputs x = [0.5, −1.0], weights w = [0.8, 0.3], bias b = 0.1

    - `z = (0.8 × 0.5) + (0.3 × −1.0) + 0.1 = 0.4 − 0.3 + 0.1 = 0.2`
    - ReLU(z) = max(0, 0.2) = **0.2**
    - Sigmoid(z) = 1 / (1 + e^−0.2) = **0.55**

    A whole layer is many neurons computing this in parallel, which amounts to one matrix multiplication followed by an activation.

!!! example "Worked example: one gradient-descent update"
    Update rule: `w ← w − η · ∂L/∂w`

    With w = 0.80, gradient ∂L/∂w = +0.50, learning rate η = 0.1: `w ← 0.80 − 0.1 × 0.50 = 0.75`

    If η is too large the updates overshoot and diverge; if it is too small, training crawls.

#### Backpropagation: the chain rule at scale
The loss depends on the output, the output depends on the last layer, which depends on the layer before, and so on. The chain rule multiplies these local derivatives:

`∂L/∂w₁ = ∂L/∂ŷ · ∂ŷ/∂h · ∂h/∂w₁`

Backprop computes these gradients from the output backwards, reusing intermediate results, so all gradients cost about one extra forward pass. Frameworks do this automatically (**autograd**).

**Vanishing gradients:** multiplying many small derivatives (e.g. sigmoid's maximum slope is 0.25) drives early-layer gradients towards 0, and those layers stop learning. **Exploding gradients** are the opposite problem. Fixes include ReLU activations, careful initialisation (He/Xavier), batch normalisation, residual connections and gradient clipping.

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

!!! example "Worked example: CNN shapes and parameters"
    Input: a Fashion-MNIST image 28×28×1 → `Conv2D(32 filters, 3×3, stride 1, no padding)` → `MaxPool 2×2`

    - Output size = (W − F + 2P) / S + 1 = (28 − 3 + 0) / 1 + 1 = **26** → 26×26 per filter
    - 32 filters → feature maps of **26×26×32**
    - Parameters = (3×3×1) × 32 weights + 32 biases = **320**
    - Max-pooling 2×2 → **13×13×32**

    For comparison, a dense layer of 32 units on 784 pixels needs 784 × 32 + 32 = **25,120** parameters. Weight sharing is why CNNs scale to large images.
    *Try it:* a second `Conv2D(64, 3×3)` gives 11×11×64 with 3×3×32×64 + 64 = **18,496** parameters.

## 8. RNNs and LSTMs for sequences

A **Recurrent Neural Network** processes a sequence one step at a time, maintaining a **hidden state** `h_t = f(W·x_t + U·h_(t−1) + b)` that carries information forward.

- **Problem:** training over long sequences suffers from **vanishing (or exploding) gradients**, so plain RNNs forget long-range context.
- **LSTM (Long Short-Term Memory)** adds a **cell state** and three **gates**:
    - *Forget gate:* what to erase from memory
    - *Input gate:* what new information to store
    - *Output gate:* what to expose as the hidden state
- **GRU** is a simpler variant with two gates.

**Applications:** sentiment analysis, time-series forecasting, speech, handwriting. For most language tasks, **Transformers** (Day 2) have replaced RNNs because attention handles long context better and trains in parallel.

## Practice problems

??? question "1. Compute precision, recall and F1 for TP = 50, FP = 30, FN = 20, TN = 900."
    Precision = 50/80 = 0.625 · Recall = 50/70 = 0.714 · F1 = 2·0.625·0.714/(0.625+0.714) = 0.667 · Accuracy = 950/1000 = 0.95. The high accuracy hides mediocre precision.

??? question "2. A node has 40 positives and 60 negatives. What is its Gini impurity?"
    1 − (0.4² + 0.6²) = 1 − (0.16 + 0.36) = **0.48**, close to the 0.5 maximum.

??? question "3. A fraud model has 99.8 % accuracy where 0.2 % of transactions are fraud. What do you check first?"
    Recall (and precision) on the fraud class. Predicting "not fraud" for everything also scores 99.8 %.

??? question "4. Training accuracy 99 %, validation 71 %. Diagnose and fix."
    Overfitting. Add regularisation (dropout, L2), reduce model complexity or tree depth, use early stopping, collect more data, and use cross-validation.

??? question "5. Output shape of Conv2D(16, 5×5, stride 1, padding 0) on a 32×32×3 image? Parameters?"
    (32 − 5)/1 + 1 = 28 → **28×28×16**. Parameters = 5×5×3×16 + 16 = **1,216**.

??? question "6. Standardise x = 80 when μ = 64.8 and σ = 30.1."
    z = (80 − 64.8) / 30.1 = **0.50**.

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
