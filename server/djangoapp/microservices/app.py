from pathlib import Path

import nltk
from flask import Flask, jsonify, request
from nltk.sentiment import SentimentIntensityAnalyzer

app = Flask(__name__)
nltk.data.path.insert(0, str(Path(__file__).parent))
analyzer = SentimentIntensityAnalyzer()


def sentiment(text):
    score = analyzer.polarity_scores(text)["compound"]
    if score >= 0.05:
        return "positive"
    if score <= -0.05:
        return "negative"
    return "neutral"


@app.get("/")
def home():
    return jsonify(service="Sentiment Analyzer")


@app.get("/analyze/<path:text>")
def analyze_text(text):
    return jsonify(sentiment=sentiment(text))


@app.post("/analyze")
def analyze_review():
    data = request.get_json(silent=True)
    text = data.get("text") if isinstance(data, dict) else None
    if not isinstance(text, str) or not text.strip() or len(text) > 2000:
        return jsonify(error="Provide review text between 1 and 2000 characters."), 400
    return jsonify(sentiment=sentiment(text))
