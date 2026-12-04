FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app.py .
COPY sentiment/vader_lexicon.zip sentiment/
RUN chmod go-w /app /app/sentiment /app/sentiment/vader_lexicon.zip
EXPOSE 5050
CMD ["gunicorn", "--bind", "0.0.0.0:5050", "app:app"]
