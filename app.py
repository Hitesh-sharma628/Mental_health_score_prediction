import os
from typing import Literal

import joblib
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field


# Keep the model file beside app.py, or set MODEL_PATH to its full path.
MODEL_PATH = os.getenv("MODEL_PATH", "Mental_health_score.pkl")
model = joblib.load(MODEL_PATH)

# These are the country categories used when the model was trained.
TOP_COUNTRIES = {
    "India", "USA", "Canada", "Australia", "UK",
    "Germany", "Mexico", "Turkey", "France",
}

app = FastAPI(
    title="MindTrack Mental Health Score API",
    version="1.0.0",
)

# Set ALLOWED_ORIGINS to comma-separated frontend origins in production.
# Example: https://your-frontend.vercel.app
allowed_origins = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "*").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class StudentData(BaseModel):
    age: int = Field(..., ge=10, le=100)
    gender: Literal["Male", "Female"]
    country: str = Field(..., min_length=1)
    academic_level: Literal["Undergraduate", "Graduate", "High School"]
    most_used_platform: Literal[
        "Facebook", "LinkedIn", "Instagram", "Snapchat", "Twitter",
        "YouTube", "TikTok", "LINE", "KakaoTalk", "VKontakte",
        "WhatsApp", "WeChat",
    ]
    purpose_of_use: Literal["Networking", "Education", "Entertainment", "News"]
    avg_daily_usage_hours: float = Field(..., ge=0, le=24)
    daily_unlocks: int = Field(..., ge=0)
    study_hours: float = Field(..., ge=0, le=24)
    physical_activity_hours: float = Field(..., ge=0, le=24)
    sleep_hours_per_night: float = Field(..., ge=0, le=24)
    stress_level: Literal["Low", "Medium", "High", "Very High"]


class PredictionResponse(BaseModel):
    predicted_mental_health_score: float


def normalize_country(country: str) -> str:
    """Map known countries to the model's training categories."""
    cleaned = country.strip()
    for known_country in TOP_COUNTRIES:
        if cleaned.casefold() == known_country.casefold():
            return known_country
    return "Other"


@app.get("/", include_in_schema=False)
def frontend():
    """Serve the existing browser interface from the same app as the API."""
    return FileResponse("index.html")


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/predict", response_model=PredictionResponse)
def predict(data: StudentData):
    country_group = normalize_country(data.country)

    # Column names and values must match the model's training schema.
    input_row = pd.DataFrame([{
        "Study_Hours": data.study_hours,
        "Age": data.age,
        "Avg_Daily_Usage_Hours": data.avg_daily_usage_hours,
        "Daily_Unlocks": data.daily_unlocks,
        "Physical_Activity_Hours": data.physical_activity_hours,
        "Sleep_Hours_Per_Night": data.sleep_hours_per_night,
        "Stress_Level": data.stress_level,
        "Gender": data.gender,
        "Most_Used_Platform": data.most_used_platform,
        "Grouped_countries": country_group,
        "Academic_Level": data.academic_level,
        "Purpose_Of_Use": data.purpose_of_use,
    }])

    # Preserve the exact feature order recorded by the trained pipeline.
    input_row = input_row.loc[:, model.feature_names_in_]
    prediction = float(model.predict(input_row)[0])

    return PredictionResponse(
        predicted_mental_health_score=round(prediction, 2)
    )
