from django.db import models

class Payment(models.Model):
    STATUS_CHOICES = [
        ('awaiting', 'Awaiting Cashier Confirmation'),
        ('cashier_only', 'Verified by Cashier Only'),
        ('both_confirmed', 'Verified by Both'),
        ('unconfirmed', 'Unconfirmed'),
    ]

    order = models.OneToOneField('orders.Order', on_delete=models.CASCADE)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    uploaded_by_customer = models.FileField(upload_to='payments/customer/', null=True, blank=True)
    uploaded_by_cashier = models.FileField(upload_to='payments/cashier/', null=True, blank=True)
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='unconfirmed')
    marked_paid = models.BooleanField(default=False)
    payment_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Payment for Order #{self.order.id} - {self.status}"
