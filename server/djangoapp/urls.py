from django.urls import re_path

from . import views

app_name = "djangoapp"
urlpatterns = [
    re_path(r"^session/?$", views.session, name="session"),
    re_path(r"^login/?$", views.login_user, name="login"),
    re_path(r"^logout/?$", views.logout_user, name="logout"),
    re_path(r"^register/?$", views.registration, name="register"),
    re_path(r"^get_cars/?$", views.get_cars, name="get_cars"),
    re_path(r"^get_dealers/?$", views.get_dealerships, name="get_dealers"),
    re_path(r"^get_dealers/(?P<state>[^/]+)/?$", views.get_dealerships, name="get_dealers_state"),
    re_path(r"^dealer/(?P<dealer_id>[0-9]+)/?$", views.get_dealer_details, name="dealer"),
    re_path(r"^reviews/dealer/(?P<dealer_id>[0-9]+)/?$", views.get_dealer_reviews, name="reviews"),
    re_path(r"^add_review/?$", views.add_review, name="add_review"),
]
