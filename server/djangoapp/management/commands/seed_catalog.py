import json

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import transaction

from djangoapp.models import CarMake, CarModel


class Command(BaseCommand):
    help = "Load car makes and models from the starter catalog."

    @transaction.atomic
    def handle(self, *args, **options):
        source = settings.BASE_DIR / "database/data/car_records.json"
        records = json.loads(source.read_text(encoding="utf-8"))["cars"]
        body_types = {choice.casefold(): choice for choice in CarModel.BodyType.values}
        for record in records:
            make, _ = CarMake.objects.get_or_create(name=record["make"])
            CarModel.objects.get_or_create(
                make=make,
                name=record["model"],
                year=record["year"],
                defaults={"type": body_types.get(record["bodyType"].casefold(), CarModel.BodyType.OTHER)},
            )
        self.stdout.write(f"Catalog ready: {CarMake.objects.count()} makes and {CarModel.objects.count()} models.")
