# orders/models.py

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
        # ('awaiting_verification', 'Awaiting Verification'),
        ('paid', 'Payment Received'),
        ('rejected', 'Payment Rejected'),
        ('expired', 'Payment Expired'),
    ]

    DELIVERY_STATUS_CHOICES = [
        ('undelivered', 'Undelivered'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]

    rejection_reason = models.TextField(blank=True, null=True)
    customer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='orders')
    tanker = models.ForeignKey(Tanker, on_delete=models.PROTECT)
    compartment = models.ForeignKey(Compartment, on_delete=models.PROTECT, related_name='orders')
    fuel_type = models.CharField(max_length=10, choices=FUEL_CHOICES, default='premium')
    quantity = models.FloatField(default=0)
    order_date = models.DateTimeField(auto_now_add=True)
    delivery_date = models.DateTimeField(null=True, blank=True)
    is_delivered = models.BooleanField(default=False)

    # Payment-related
    payment_proof = models.FileField(upload_to='payment_proofs/', blank=True, null=True)
    payment_due = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='pending')
    locked = models.BooleanField(default=False)   # 🔑 default unlocked
    remarks = models.TextField(blank=True, null=True)

    # Delivery-related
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

        super().save(*args, **kwargs)

        # Set payment_due only on new order
        if is_new and not self.payment_due and self.order_date:
            self.payment_due = self.order_date + timedelta(hours=8)
            super().save(update_fields=['payment_due'])


class Trip(models.Model):
    TRIP_STATUS_CHOICES = [
        ('scheduled', 'Scheduled'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    driver = models.ForeignKey(
        User, on_delete=models.PROTECT, limit_choices_to={'role': 'driver'}
    )
    tanker = models.ForeignKey(Tanker, on_delete=models.PROTECT)
    orders = models.ManyToManyField(Order, related_name='trips')  # delivery batch
    start_time = models.DateTimeField(null=True, blank=True)
    end_time = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=TRIP_STATUS_CHOICES, default='scheduled')
    remarks = models.TextField(blank=True, null=True)
    is_completed = models.BooleanField(default=False)
    assigned_at = models.DateTimeField(auto_now_add=True)

    # roundtrip tracking
    round_number = models.PositiveIntegerField(default=1)

    def __str__(self):
        return f"Trip #{self.id} - Round {self.round_number} - {self.tanker.name} by {self.driver.username}"

    def save(self, *args, **kwargs):
        if self.pk is None:  # new trip
            last_round = Trip.objects.filter(tanker=self.tanker).order_by('-round_number').first()
            self.round_number = (last_round.round_number + 1) if last_round else 1
        super().save(*args, **kwargs)

    def is_ready_to_start(self):
        return self.orders.filter(status='paid', delivery_status='undelivered').exists()

    def all_deliveries_completed(self):
        return not self.orders.filter(delivery_status='undelivered').exists()

    def complete_trip(self):
        """
        Marks trip completed, updates orders + compartments consistently.
        """
        if self.all_deliveries_completed():
            self.status = 'completed'
            self.is_completed = True
            self.end_time = timezone.now()
            self.save()

            # 🔑 Adjust compartments only here (single source of truth)
            for order in self.orders.all():
                compartment = order.compartment
                compartment.current_filled = max(0, compartment.current_filled - order.quantity)
                compartment.save(update_fields=["current_filled"])
