import json
from datetime import date
from urllib.parse import quote

from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import IntegrityError
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_GET, require_POST, require_safe
from requests import RequestException

from .models import CarMake, CarModel
from .restapis import analyze_review_sentiments, get_request, post_review


def error(message, status):
    return JsonResponse({"status": status, "message": message}, status=status)


def body(request):
    try:
        data = json.loads(request.body)
    except (ValueError, UnicodeError):
        return {}
    return data if isinstance(data, dict) else {}


@never_cache
@require_GET
def session(request):
    return JsonResponse({
        "userName": request.user.get_username(),
        "csrfToken": get_token(request),
    })


@require_POST
def login_user(request):
    data = body(request)
    username, password = data.get("userName"), data.get("password")
    if not isinstance(username, str) or not isinstance(password, str):
        return error("Provide a username and password.", 400)
    user = authenticate(request, username=username, password=password)
    if user is None:
        return error("Invalid username or password.", 401)
    login(request, user)
    return JsonResponse({"userName": user.username, "status": "Authenticated"})


@require_POST
def logout_user(request):
    username = request.user.get_username()
    logout(request)
    return JsonResponse({"userName": username, "status": "Logged out"})


@require_POST
def registration(request):
    data = body(request)
    fields = ("userName", "firstName", "lastName", "email", "password")
    if not all(isinstance(data.get(field), str) and data[field].strip() for field in fields):
        return error("Complete all five fields.", 400)
    user = User(
        username=data["userName"].strip(),
        first_name=data["firstName"].strip(),
        last_name=data["lastName"].strip(),
        email=data["email"].strip(),
    )
    try:
        validate_email(user.email)
        user.full_clean(exclude=["password"], validate_unique=False)
        validate_password(data["password"], user)
        user.set_password(data["password"])
        user.save(force_insert=True)
    except ValidationError as exc:
        return error(" ".join(exc.messages), 400)
    except IntegrityError:
        return error("That username is already registered.", 409)
    login(request, user)
    return JsonResponse({"status": "Authenticated", "userName": user.username}, status=201)


@require_safe
def get_cars(request):
    models = CarModel.objects.select_related("make").order_by("make__name", "name", "year")
    return JsonResponse({
        "status": 200,
        "CarMakes": list(CarMake.objects.order_by("name").values("id", "name", "description")),
        "CarModels": [
            {"id": model.pk, "CarMake": model.make.name, "CarModel": model.name,
             "CarYear": model.year, "CarType": model.type}
            for model in models
        ],
    })


@require_safe
def get_dealerships(request, state=""):
    endpoint = "fetchDealers"
    if state and state.casefold() != "all":
        endpoint += f"/{quote(state, safe='')}"
    try:
        return JsonResponse({"status": 200, "dealers": get_request(endpoint)})
    except RequestException:
        return error("Dealership service is unavailable.", 502)


@require_safe
def get_dealer_details(request, dealer_id):
    try:
        dealer = get_request(f"fetchDealer/{dealer_id}")
    except RequestException as exc:
        if exc.response is not None and exc.response.status_code == 404:
            return error("Dealer not found.", 404)
        return error("Dealership service is unavailable.", 502)
    return JsonResponse({"status": 200, "dealer": dealer})


@require_safe
def get_dealer_reviews(request, dealer_id):
    try:
        reviews = get_request(f"fetchReviews/dealer/{dealer_id}")
    except RequestException:
        return error("Review service is unavailable.", 502)

    for review in reviews:
        try:
            review["sentiment"] = analyze_review_sentiments(review["review"])
        except RequestException:
            review["sentiment"] = "unavailable"
    return JsonResponse({"status": 200, "reviews": reviews})


@require_POST
def add_review(request):
    if not request.user.is_authenticated:
        return error("Log in to post a review.", 401)

    data = body(request)
    review = data.get("review")
    if not isinstance(review, str) or not review.strip() or len(review) > 2000:
        return error("Enter a review between 1 and 2000 characters.", 400)
    if type(data.get("dealership")) is not int or data["dealership"] < 1:
        return error("Choose a valid dealership.", 400)
    if type(data.get("car")) is not int:
        return error("Choose a valid car make, model, and year.", 400)
    try:
        purchase_date = date.fromisoformat(data.get("purchase_date", ""))
        car = CarModel.objects.select_related("make").get(pk=data.get("car"))
    except (TypeError, ValueError, CarModel.DoesNotExist):
        return error("Choose a valid car make, model, year, and purchase date.", 400)
    if purchase_date > date.today():
        return error("Purchase date must be today or earlier.", 400)

    try:
        saved = post_review({
            "name": request.user.get_full_name() or request.user.get_username(),
            "dealership": data["dealership"],
            "review": review.strip(),
            "purchase": True,
            "purchase_date": purchase_date.isoformat(),
            "car_make": car.make.name,
            "car_model": car.name,
            "car_year": car.year,
        })
    except RequestException as exc:
        if exc.response is not None and exc.response.status_code == 404:
            return error("Dealer not found.", 404)
        return error("Review service is unavailable.", 502)
    return JsonResponse({"status": 200, "review": saved}, status=201)
