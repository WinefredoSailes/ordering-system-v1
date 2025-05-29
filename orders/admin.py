from django.contrib import admin
from .models import Order

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    readonly_fields = ['order_date']

    list_display = [
        'id',
        'customer',
        'tanker',
        'compartment',
        'fuel_type',
        'quantity',
        'order_date',
    ]

    list_filter = [
        'fuel_type',
        'order_date',
    ]

    search_fields = [
        'customer__username',
        'tanker__name',       # Adjust if you have a name field on Tanker
        'compartment__name',  # Adjust if you have a name field on Compartment
        'fuel_type',
    ]
