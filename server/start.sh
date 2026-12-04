#!/bin/sh
set -eu
python manage.py migrate --noinput
python manage.py seed_catalog
exec gunicorn --bind "0.0.0.0:${PORT:-8000}" --threads 4 djangoproj.wsgi:application
