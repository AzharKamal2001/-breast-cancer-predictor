from flask import Flask, render_template, request, jsonify
import logging
import numpy as np
from sklearn.tree import DecisionTreeClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
from sklearn import datasets

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)

# ── Train model on startup ──────────────────────────────────────────────────
cancer = datasets.load_breast_cancer()
X = cancer.data[:, :4]
y = cancer.target
feature_names = list(cancer.feature_names[:4])
target_names = list(cancer.target_names)

# Split first to avoid data leakage into the scaler
X_train_raw, X_test_raw, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=42
)

scaler = StandardScaler()
X_train = scaler.fit_transform(X_train_raw)
X_test = scaler.transform(X_test_raw)

model = DecisionTreeClassifier(criterion='gini', max_depth=4, random_state=42)
model.fit(X_train, y_train)

y_pred = model.predict(X_test)
acc = round(accuracy_score(y_test, y_pred) * 100, 2)
cm = confusion_matrix(y_test, y_pred).tolist()
report = classification_report(y_test, y_pred, target_names=target_names,
                                output_dict=True, zero_division=1)

# Feature stats derived from training set only (no leakage)
feat_stats = {
    feature_names[i]: {
        "min": round(float(X_train_raw[:, i].min()), 4),
        "max": round(float(X_train_raw[:, i].max()), 4),
        "mean": round(float(X_train_raw[:, i].mean()), 4),
    }
    for i in range(4)
}

# ── Routes ───────────────────────────────────────────────────────────────────
@app.route("/")
def index():
    return render_template(
        "index.html",
        feature_names=feature_names,
        feat_stats=feat_stats,
        accuracy=acc,
        confusion_matrix=cm,
        report=report,
        target_names=target_names,
    )

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()
        values = [float(data[f]) for f in feature_names]
        scaled = scaler.transform([values])
        pred = model.predict(scaled)[0]
        proba = model.predict_proba(scaled)[0]
        return jsonify({
            "success": True,
            "prediction": target_names[pred],
            "label": int(pred),
            "confidence": round(float(proba[pred]) * 100, 1),
            "probabilities": {
                target_names[i]: round(float(p) * 100, 1)
                for i, p in enumerate(proba)
            }
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})

@app.route("/stats")
def stats():
    return jsonify({
        "accuracy": acc,
        "confusion_matrix": cm,
        "report": report,
        "target_names": target_names,
        "feature_names": feature_names,
        "feat_stats": feat_stats,
        "train_size": len(X_train),
        "test_size": len(X_test),
    })

if __name__ == "__main__":
    app.run(debug=True, port=5000)
