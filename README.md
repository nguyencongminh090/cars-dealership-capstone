# Best Cars Dealership

Best Cars Dealership is the IBM Full Stack Application Development Capstone Project. Visitors can browse U.S. dealerships, filter by state, and read customer reviews. Registered customers can sign in and post reviews. Django Admin manages the vehicle catalog.

| Component | Technology | Source |
| --- | --- | --- |
| Web UI | React and responsive HTML/CSS | `server/frontend/` |
| Accounts, sessions, and catalog | Django and SQLite | `server/djangoapp/` |
| Dealerships and reviews | Express, Mongoose, and MongoDB | `server/database/` |
| Review sentiment | Flask and NLTK VADER | `server/djangoapp/microservices/` |

The starter code, dealership data, sample reviews, and vehicle catalog come from [IBM Skills Network](https://github.com/ibm-developer-skills-network/xrwvm-fullstack_developer_capstone). The About page uses illustrative portraits from [Random User](https://randomuser.me/). Staff and contact details are fictional.

## Run with Docker Compose

From the repository root, run these commands with Docker and the Compose plugin installed.

```sh
export DJANGO_SECRET_KEY="$(openssl rand -hex 48)"
docker compose up --build -d --wait
docker compose exec web python manage.py createsuperuser --username root
```

Open <http://localhost:8000/>. The dealership list is at `/dealers`, and Django Admin is at `/admin/`. Both databases have named volumes. Restart the containers to keep accounts and posted reviews. Keep the same `DJANGO_SECRET_KEY` when restarting to preserve sessions.

```sh
curl -fsS http://localhost:8000/djangoapp/get_dealers/Kansas
curl -fsS http://localhost:8000/djangoapp/dealer/8
curl -fsS http://localhost:8000/djangoapp/reviews/dealer/15
curl -fsS http://localhost:8000/djangoapp/get_cars
docker compose down
```

## Run the development servers

Use Python 3.12, Node.js 22, npm, and Docker. From the repository root, build React and set up Django.

```sh
python3 -m venv .venv
. .venv/bin/activate
pip install -r server/requirements.txt -r server/djangoapp/microservices/requirements.txt
npm --prefix server/frontend ci
npm --prefix server/frontend run build
python server/manage.py migrate
python server/manage.py seed_catalog
docker compose -f server/database/docker-compose.yml up --build -d
```

Start Flask and Django in separate terminals with the environment activated.

```sh
gunicorn --chdir server/djangoapp/microservices --bind 127.0.0.1:5050 app:app
python server/manage.py runserver 127.0.0.1:8000
```

Run `python server/manage.py check`, `python server/manage.py makemigrations --check --dry-run`, and `npm --prefix server/database test` for the local checks. GitHub Actions runs these checks, builds the containers, and verifies the stack over HTTP.

## Deploy to Kubernetes

Use a cluster with a default storage class and `kubectl` access. The MongoDB and SQLite workloads use persistent volume claims and single replicas. The commands below target a local kind cluster. For a remote cluster, push the three application images to a registry it can access and update the image references in `k8s/cars.yaml`.

```sh
docker build -t cars-capstone/web:1 server
docker build -t cars-capstone/dealers:1 server/database
docker build -t cars-capstone/sentiment:1 server/djangoapp/microservices
kind load docker-image cars-capstone/web:1 cars-capstone/dealers:1 cars-capstone/sentiment:1
kubectl create namespace cars-capstone
kubectl -n cars-capstone create secret generic django-secret --from-literal=DJANGO_SECRET_KEY="$(openssl rand -hex 48)"
kubectl -n cars-capstone apply -f k8s/cars.yaml
kubectl -n cars-capstone rollout status deployment/web
kubectl -n cars-capstone port-forward svc/web 8010:8000
```

The forwarded site is available at <http://localhost:8010/>. For HTTPS ingress, set `DJANGO_ALLOWED_HOSTS` to include its hostname and set `DJANGO_HTTPS_PROXY=true` when the trusted proxy sets `X-Forwarded-Proto`. The deployment can use Flask on IBM Cloud Code Engine by setting `SENTIMENT_ANALYZER_URL` to that application's HTTPS URL.

From an authenticated IBM Cloud CLI with a selected Code Engine project, deploy the Flask service from `server/djangoapp/microservices`.

```sh
ibmcloud ce app create --name dealership-sentiment --build-source . --port 5050 --visibility public
ibmcloud ce app get --name dealership-sentiment
```

See the [IBM Cloud Code Engine source deployment guide](https://cloud.ibm.com/docs/codeengine?topic=codeengine-app-local-source-code).
