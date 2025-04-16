from django.contrib import admin
from .models import Order

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['id', 'tanker', 'customer', 'is_paid', 'is_approved', 'locked', 'canceled', 'created_at']
    list_filter = ['is_paid', 'is_approved', 'locked', 'canceled']
    search_fields = ['customer__username', 'tanker__name']
    readonly_fields = ['created_at']
