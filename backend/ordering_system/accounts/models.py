from django.contrib.auth.models import AbstractUser
from django.db import models
from tankers.models import Region

def user_profile_upload_path(instance, filename):
    return f'profile_pics/user_{instance.id}/{filename}'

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
    assigned_route = models.ForeignKey(
        Region,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="users"
    )
    full_name = models.CharField(max_length=150, blank=True, null=True)
    business_name = models.CharField(max_length=150, blank=True, null=True)
    business_address = models.CharField(max_length=255, blank=True, null=True)
    contact_number = models.CharField(max_length=30, blank=True, null=True)
    bio = models.TextField(blank=True, null=True)
    profile_picture = models.ImageField(upload_to=user_profile_upload_path, blank=True, null=True)

    def __str__(self):
        return f"{self.username} ({self.role})"
