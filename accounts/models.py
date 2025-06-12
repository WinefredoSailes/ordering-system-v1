from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    ROLE_CUSTOMER = 'customer'
    ROLE_HAULING = 'hauling'
    ROLE_CASHIER = 'cashier'
    ROLE_DRIVER = 'driver'
    ROLE_ADMIN = 'admin'
    ROLE_MAINTENANCE = 'maintenance'

    ROLE_CHOICES = [
        (ROLE_CUSTOMER, 'Customer'),
        (ROLE_HAULING, 'Hauling'),
        (ROLE_CASHIER, 'Cashier'),
        (ROLE_DRIVER, 'Driver'),
        (ROLE_ADMIN, 'Admin'),
        (ROLE_MAINTENANCE, 'Maintenance'),
    ]

    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default=ROLE_CUSTOMER)
    assigned_route = models.CharField(max_length=100, blank=True, null=True)

    def __str__(self):
        return f"{self.username} ({self.role})"

# http://localhost:8000/api/users/
# http://localhost:8000/api/orders/
# http://localhost:8000/api/trips/
# http://localhost:8000/api/tankers/
