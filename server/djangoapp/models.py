from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class CarMake(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)

    def __str__(self):
        return self.name


class CarModel(models.Model):
    class BodyType(models.TextChoices):
        SEDAN = "Sedan", "Sedan"
        SUV = "SUV", "SUV"
        WAGON = "Wagon", "Wagon"
        COUPE = "Coupe", "Coupe"
        PICKUP = "Pickup", "Pickup"
        HATCHBACK = "Hatchback", "Hatchback"
        CONVERTIBLE = "Convertible", "Convertible"
        MINIVAN = "Minivan", "Minivan"
        OTHER = "Other", "Other"

    make = models.ForeignKey(CarMake, on_delete=models.CASCADE, related_name="models")
    name = models.CharField(max_length=100)
    type = models.CharField(max_length=20, choices=BodyType.choices)
    year = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(2015), MaxValueValidator(2023)]
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["make", "name", "year"], name="unique_car_model_year")
        ]

    def __str__(self):
        return f"{self.make} {self.name} ({self.year})"
