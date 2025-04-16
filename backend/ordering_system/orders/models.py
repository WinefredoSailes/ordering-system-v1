from django.db import models
from django.conf import settings

class Order(models.Model):
    COMPARTMENT_CHOICES = [
        ('regular', 'Regular'),
        ('premium', 'Premium'),
        ('diesel', 'Diesel'),
    ]

    tanker = models.ForeignKey('tankers.Tanker', on_delete=models.CASCADE)
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    compartments_ordered = models.JSONField()  # e.g., {"compartment_1": "diesel", "compartment_2": "premium"}
    created_at = models.DateTimeField(auto_now_add=True)
    is_paid = models.BooleanField(default=False)
    is_approved = models.BooleanField(default=False)
    locked = models.BooleanField(default=False)  # becomes True once paid
    canceled = models.BooleanField(default=False)

    def __str__(self):
        return f"Order #{self.id} - {'Paid' if self.is_paid else 'Unpaid'}"
