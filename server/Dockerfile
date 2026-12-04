FROM node:22-slim AS frontend
WORKDIR /frontend
COPY frontend/package*.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/public ./public
COPY frontend/src ./src
RUN CI=true npm run build

FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY manage.py ./
COPY djangoapp ./djangoapp
COPY djangoproj ./djangoproj
COPY database/data/car_records.json ./database/data/car_records.json
COPY frontend/static ./frontend/static
COPY --from=frontend /frontend/build ./frontend/build
RUN python manage.py collectstatic --noinput && mkdir /data && chown 10001:10001 /data
COPY start.sh .
USER 10001:10001
EXPOSE 8000
CMD ["sh", "start.sh"]
