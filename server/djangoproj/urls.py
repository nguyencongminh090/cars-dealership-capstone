from django.contrib import admin
from django.urls import include, path, re_path
from django.views.generic import TemplateView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("djangoapp/", include("djangoapp.urls")),
    path("", TemplateView.as_view(template_name="Home.html"), name="home"),
    re_path(r"^about/?$", TemplateView.as_view(template_name="About.html"), name="about"),
    re_path(r"^contact/?$", TemplateView.as_view(template_name="Contact.html"), name="contact"),
    re_path(
        r"^(?:login|register|dealers(?:/[^/]+)?|dealer/[0-9]+|postreview/[0-9]+)/?$",
        TemplateView.as_view(template_name="index.html"),
        name="frontend",
    ),
]
