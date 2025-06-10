# tankers/models.py

from django.db import models

# tankers/models.py
from django.conf import settings

class Tanker(models.Model):
    name = models.CharField(max_length=100)
    compartments = models.PositiveIntegerField()
    driver = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        limit_choices_to={'role': 'driver'},
        related_name='assigned_tankers'
    )

    def __str__(self):
        return self.name  # <== This line tells Django how to label Tanker instances


class Compartment(models.Model):
    tanker = models.ForeignKey(Tanker, on_delete=models.CASCADE, related_name='compartment_set')
    compartment_number = models.IntegerField(default=1)
    capacity = models.FloatField()
    current_filled = models.FloatField(default=0)  # track how much is already ordered
    is_full = models.BooleanField(default=False)
    fuel_type = models.CharField(max_length=50, blank=True, null=True)  # optional cached fuel type

    def __str__(self):
        return f"Compartment {self.compartment_number} of {self.tanker.name}"

    def remaining_capacity(self):
        return self.capacity - self.current_filled
    
    