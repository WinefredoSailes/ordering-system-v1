from django.db import models
from tankers.models import Tanker, Compartment
from accounts.models import User

class Order(models.Model):
    FUEL_CHOICES = [
        ('premium', 'Premium'),
        ('regular', 'Regular'),
        ('diesel', 'Diesel'),
    ]

    customer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='orders')
    tanker = models.ForeignKey(Tanker, on_delete=models.PROTECT)
    compartment = models.ForeignKey(Compartment, on_delete=models.PROTECT, default=1)
    fuel_type = models.CharField(max_length=10, choices=FUEL_CHOICES, default='premium')
    quantity = models.FloatField(default=0)
    order_date = models.DateTimeField(auto_now_add=True)
    delivery_date = models.DateTimeField(null=True, blank=True)
    is_delivered = models.BooleanField(default=False) 
    def __str__(self):
        return f"Order #{self.id} - {self.fuel_type} by {self.customer.username}"
