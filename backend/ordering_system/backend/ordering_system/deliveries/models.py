from django.db import models
from django.conf import settings

class Delivery(models.Model):
    STATUS_CHOICES = [
        ('unconfirmed', 'Unconfirmed'),
        ('driver_only', 'Driver Only'),
        ('customer_only', 'Customer Only'),
        ('both_confirmed', 'Both Confirmed'),
    ]

    order = models.OneToOneField('orders.Order', on_delete=models.CASCADE)
    delivered_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='delivered_orders')
    driver_receipt = models.FileField(upload_to='deliveries/driver/', null=True, blank=True)
    customer_receipt = models.FileField(upload_to='deliveries/customer/', null=True, blank=True)
    delivery_status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='unconfirmed')
    completed = models.BooleanField(default=False)

    def __str__(self):
        return f"Delivery #{self.order.id} - {self.delivery_status}"
