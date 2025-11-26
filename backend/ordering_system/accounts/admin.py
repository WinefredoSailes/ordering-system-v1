from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    fieldsets = BaseUserAdmin.fieldsets + (
        ("Custom Fields", {
            "fields": (
                "role", "assigned_route", "full_name", "business_name",
                "business_address", "contact_number", "bio", "profile_picture"
            )
        }),
    )
    list_display = (
        "username", "email", "role", "assigned_route",
        "full_name", "business_name", "contact_number", "is_staff"
    )
    list_filter = ("role", "is_staff", "is_superuser")
    search_fields = ("username", "email", "assigned_route", "full_name", "business_name")
    