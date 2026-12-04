import os

import requests
from dotenv import load_dotenv

load_dotenv()

backend_url = os.getenv("BACKEND_URL", "http://127.0.0.1:3030").rstrip("/")
sentiment_analyzer_url = os.getenv("SENTIMENT_ANALYZER_URL", "http://127.0.0.1:5050").rstrip("/")


def get_request(endpoint):
    response = requests.get(f"{backend_url}/{endpoint}", timeout=5)
    response.raise_for_status()
    return response.json()


def analyze_review_sentiments(text):
    response = requests.post(f"{sentiment_analyzer_url}/analyze", json={"text": text}, timeout=5)
    response.raise_for_status()
    return response.json()["sentiment"]


def post_review(data):
    response = requests.post(f"{backend_url}/insert_review", json=data, timeout=5)
    response.raise_for_status()
    return response.json()
