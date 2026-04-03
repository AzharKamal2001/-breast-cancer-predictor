# BreastGuard AI — Breast Cancer Predictor

A modern web interface for the Breast Cancer Decision Tree classifier.

## Project Structure

```
breast-cancer-predictor/
├── app.py                  # Flask backend (trains model, serves API)
├── requirements.txt        # Python dependencies
├── templates/
│   └── index.html          # Main HTML template (Jinja2)
└── static/
    ├── css/
    │   └── style.css       # Dark, medical-themed UI styles
    └── js/
        └── main.js         # Tab switching, form, prediction display
```

## Setup & Run

### 1. Install dependencies
```bash
pip install -r requirements.txt
```

### 2. Start the server
```bash
python app.py
```

### 3. Open in browser
```
http://localhost:5000
```

## Features

- **Predictor Tab** — Enter 4 diagnostic features and get instant prediction with confidence ring animation
- **Analytics Tab** — Confusion matrix, classification report with visual bars, feature ranges
- **About Tab** — Model explanation and disclaimer

## Model Details

| Setting        | Value               |
|----------------|---------------------|
| Algorithm      | Decision Tree       |
| Criterion      | Gini impurity       |
| Max depth      | 4                   |
| Features used  | First 4 of 30       |
| Train/Test     | 70% / 30%           |
| Scaler         | StandardScaler      |

### Features
1. mean radius
2. mean texture
3. mean perimeter
4. mean area

> **Disclaimer**: This tool is for educational purposes only and is not a substitute for professional medical diagnosis.
