# MindTrack — Mental Health Score Prediction

Live Link -: https://mental-health-score-prediction-1-c3et.onrender.com

MindTrack is a machine-learning web application that estimates a student's mental health score from social-media habits, academic routine, activity, sleep, and self-reported stress.

> The score is an analytical model output only. It is not a medical diagnosis or a replacement for professional mental-health advice.

## Features

- FastAPI prediction API
- Interactive browser form with validation
- Animated 3D-inspired frontend: particles, floating colour orbs, and tilt cards
- Automatic country grouping for model compatibility
- Score comparison with the model reference average and personalized, practical wellness suggestions for below-average estimates
- Interactive API documentation

## Project structure

```text
app.py                         FastAPI app and model prediction logic
Mental_health_score.pkl         Trained ML pipeline
index.html                      Frontend page
styles.css                      Base frontend styles
script.js                       Form logic, API call, and 3D effects
requirements.txt                Python dependencies
mental_health_prediction.ipynb  Model notebook
```

## Setup

Python 3.10+ is recommended. In Windows PowerShell, run:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

If PowerShell blocks activation, run this once in the current terminal:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

## Run the project

```powershell
.\.venv\Scripts\python.exe -m uvicorn app:app --reload
```

Open:

| URL | Purpose |
| --- | --- |
| [http://127.0.0.1:8000](http://127.0.0.1:8000) | MindTrack frontend |
| [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) | Interactive API documentation |
| [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health) | Health check |

The frontend is served by FastAPI, so you only need to start one server.

## API

### `POST /predict`

Required fields:

| Field | Type | Valid values / range |
| --- | --- | --- |
| `age` | integer | 10–100 |
| `gender` | string | `Male`, `Female` |
| `country` | string | Any non-empty country name |
| `academic_level` | string | `Undergraduate`, `Graduate`, `High School` |
| `most_used_platform` | string | Facebook, LinkedIn, Instagram, Snapchat, Twitter, YouTube, TikTok, LINE, KakaoTalk, VKontakte, WhatsApp, WeChat |
| `purpose_of_use` | string | `Networking`, `Education`, `Entertainment`, `News` |
| `avg_daily_usage_hours` | number | 0–24 |
| `daily_unlocks` | integer | 0 or greater |
| `study_hours` | number | 0–24 |
| `physical_activity_hours` | number | 0–24 |
| `sleep_hours_per_night` | number | 0–24 |
| `stress_level` | string | `Low`, `Medium`, `High`, `Very High` |

Example request:

```json
{
  "age": 24,
  "gender": "Female",
  "country": "India",
  "academic_level": "Undergraduate",
  "most_used_platform": "Instagram",
  "purpose_of_use": "Education",
  "avg_daily_usage_hours": 4.5,
  "daily_unlocks": 62,
  "study_hours": 3,
  "physical_activity_hours": 1,
  "sleep_hours_per_night": 8,
  "stress_level": "Medium"
}
```

Example response:

```json
{
  "predicted_mental_health_score": 7.55,
  "reference_average_score": 6.22
}
```

When an estimate is below the model reference average, the results page also offers up to three small suggestions based on the submitted sleep, activity, stress, and screen-use answers. These suggestions are general wellness prompts, not medical advice.

## Troubleshooting

**Port 8000 is already in use**

```powershell
.\.venv\Scripts\python.exe -m uvicorn app:app --reload --port 8001
```

Then open `http://127.0.0.1:8001`.

**Model file cannot be found**

Keep `Mental_health_score.pkl` beside `app.py`, or set the `MODEL_PATH` environment variable to the model's full path.

## Technology

Python, FastAPI, Uvicorn, pandas, joblib, scikit-learn, HTML, CSS, and vanilla JavaScript.
