from django.db import models
from tankers.models import Tanker, Compartment
from accounts.models import User
from datetime import timedelta
from django.utils import timezone

class Order(models.Model):
    FUEL_CHOICES = [
        ('premium', 'Premium'),
        ('regular', 'Regular'),
        ('diesel', 'Diesel'),
    ]

    STATUS_CHOICES = [
        ('pending', 'Pending Payment'),
        ('awaiting_verification', 'Awaiting Verification'),
        ('paid', 'Payment Received'),
        ('rejected', 'Payment Rejected'),
        ('expired', 'Payment Expired'),
    ]

    DELIVERY_STATUS_CHOICES = [
        ('undelivered', 'Undelivered'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]

    customer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='orders')
    tanker = models.ForeignKey(Tanker, on_delete=models.PROTECT)
    compartment = models.ForeignKey(Compartment, on_delete=models.PROTECT, related_name='orders')
    fuel_type = models.CharField(max_length=10, choices=FUEL_CHOICES, default='premium')
    quantity = models.FloatField(default=0)
    order_date = models.DateTimeField(auto_now_add=True)
    delivery_date = models.DateTimeField(null=True, blank=True)
    is_delivered = models.BooleanField(default=False)

    # Payment-related fields
    payment_proof = models.FileField(upload_to='payment_proofs/', blank=True, null=True)
    payment_due = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='pending')
    locked = models.BooleanField(default=True)
    remarks = models.TextField(blank=True, null=True)
    is_paid = models.BooleanField(default=False)

    # Delivery-related fields
    delivery_status = models.CharField(
        max_length=20,
        choices=DELIVERY_STATUS_CHOICES,
        default='undelivered'
    )
    delivery_proof = models.FileField(
        upload_to='delivery_proofs/',
        blank=True,
        null=True
    )

    def __str__(self):
        return f"Order #{self.id} - {self.fuel_type} by {self.customer.username}"

    def save(self, *args, **kwargs):
        is_new = self.pk is None
        super().save(*args, **kwargs)  # Save to set order_date first

        if is_new and not self.payment_due and self.order_date:
            self.payment_due = self.order_date + timedelta(hours=8)
            super().save(update_fields=['payment_due'])

    def is_payment_overdue(self):
        return timezone.now() > self.payment_due if self.payment_due else False
