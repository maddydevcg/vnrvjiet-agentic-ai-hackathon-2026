# Datasets

## Telco-Customer-Churn.csv (Labs 1 & 3)

| | |
|---|---|
| Source | IBM sample data: <https://github.com/IBM/telco-customer-churn-on-icp4d> (`data/Telco-Customer-Churn.csv`) |
| License | Apache License 2.0. See [`IBM-LICENSE.txt`](IBM-LICENSE.txt). Redistributed unmodified |
| Nature | **Fictional** telecom company (California); synthetic, no real customers |
| Size | 7,043 rows × 21 columns, ~970 KB |
| SHA-256 | `16320c9c1ec72448db59aa0a26a0b95401046bef5d02fd3aeb906448e3055e91` |

**Columns:** `customerID`, demographics (`gender`, `SeniorCitizen` 0/1, `Partner`, `Dependents`), account (`tenure` in months, `Contract`, `PaperlessBilling`, `PaymentMethod`, `MonthlyCharges`, `TotalCharges`), services (`PhoneService`, `MultipleLines`, `InternetService`, `OnlineSecurity`, `OnlineBackup`, `DeviceProtection`, `TechSupport`, `StreamingTV`, `StreamingMovies`) and the target `Churn` (Yes/No).

**Known quirks (handled in Lab 1):**

- `TotalCharges` is stored as text; 11 rows are blank, all with `tenure = 0` (never billed).
- Churn rate 26.5% (1,869 Yes / 5,174 No).
- Add-on service columns have a third value, "No internet service"; `MultipleLines` has "No phone service".

The labs load this copy first and fall back to IBM's original URL if it is unreachable.

## Credit card fraud data (Lab 3): not stored here

The ~150 MB `creditcard.csv` exceeds GitHub's 100 MB file limit, so Lab 3 downloads it from TensorFlow's public mirror:
`https://storage.googleapis.com/download.tensorflow.org/data/creditcard.csv`. Keep a copy on a shared Drive for the session in case campus bandwidth is slow.
