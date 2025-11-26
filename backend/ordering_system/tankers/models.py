#tankers/models
from django.db import models
from django.conf import settings


class Region(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class Tanker(models.Model):
    name = models.CharField(max_length=100)
    compartment_count = models.PositiveIntegerField()
    driver = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        limit_choices_to={'role': 'driver'},
        related_name='assigned_tankers'
    )
    region = models.ForeignKey(
        Region,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="tankers"
    )

    def __str__(self):
        return f"{self.name} ({self.region})" if self.region else self.name


class Compartment(models.Model):
    tanker = models.ForeignKey(Tanker, on_delete=models.CASCADE, related_name='compartments')
    compartment_number = models.IntegerField(default=1)
    is_reserved = models.BooleanField(default=False)
    is_paid = models.BooleanField(default=False)
    is_approved = models.BooleanField(default=False)
    is_delivered = models.BooleanField(default=False)
    is_cancelled = models.BooleanField(default=False)
    is_locked = models.BooleanField(default=False)
    is_full = models.BooleanField(default=False)
    # Capacity-related
    capacity = models.FloatField()
    current_filled = models.FloatField(default=0)
    fuel_type = models.CharField(max_length=50, blank=True, null=True)

    def __str__(self):
        return f"Compartment {self.compartment_number} of {self.tanker.name}"

    def remaining_capacity(self):
        return self.capacity - self.current_filled

    @property
    def is_full(self):
        return self.current_filled >= self.capacity
