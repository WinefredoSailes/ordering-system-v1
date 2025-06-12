from django.db import models
from django.conf import settings
from tankers.models import Tanker
from orders.models import Order

class Delivery(models.Model):
    STATUS_CHOICES = [
        ('unconfirmed', 'Unconfirmed'),
        ('driver_only', 'Driver Only'),
        ('customer_only', 'Customer Only'),
        ('both_confirmed', 'Both Confirmed'),
        ('in_transit', 'In Transit'),
        ('delivered', 'Delivered'),
        ('disrupted', 'Disrupted'),
        ('cancelled', 'Cancelled'),
    ]

    order = models.ForeignKey(Order, on_delete=models.CASCADE)
    tanker = models.ForeignKey(Tanker, on_delete=models.CASCADE, null=True, blank=True)
    delivered_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='delivered_orders'
    )

    scheduled_for = models.DateTimeField(null=True, blank=True)
    departure_time = models.DateTimeField(null=True, blank=True)
    arrival_time = models.DateTimeField(null=True, blank=True)

    driver_receipt = models.FileField(upload_to='deliveries/driver/', null=True, blank=True)
    customer_receipt = models.FileField(upload_to='deliveries/customer/', null=True, blank=True)

    delivery_status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='unconfirmed')
    completed = models.BooleanField(default=False)

    def __str__(self):
        return f"Delivery #{self.id} - Order #{self.order.id} - {self.delivery_status}"


class DeliveryCompartment(models.Model):
    FUEL_CHOICES = [
        ('regular', 'Regular'),
        ('premium', 'Premium'),
        ('diesel', 'Diesel'),
    ]

    delivery = models.ForeignKey(Delivery, on_delete=models.CASCADE, related_name='compartments')
    related_order = models.ForeignKey(Order, on_delete=models.SET_NULL, null=True, blank=True)
    compartment_number = models.PositiveIntegerField()
    fuel_type = models.CharField(max_length=20, choices=FUEL_CHOICES)
    volume_liters = models.PositiveIntegerField()
    destination = models.CharField(max_length=100)

    class Meta:
        unique_together = ('delivery', 'compartment_number')

    def __str__(self):
        return f"Compartment {self.compartment_number} ({self.fuel_type}, {self.volume_liters}L → {self.destination})"
