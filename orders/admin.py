from django.contrib import admin
from .models import Order, Trip

@admin.register(Trip)
class TripAdmin(admin.ModelAdmin):
    list_display = ['id', 'driver', 'tanker', 'status', 'is_completed']
    filter_horizontal = ['orders']  # ✅ This enables selecting multiple orders easily
    list_filter = ['tanker']  # ✅ This adds a filter sidebar for tanker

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
        'tanker__name',       # Adjust if your Tanker model has a name field
        'compartment__name',  # Adjust if your Compartment model has a name field
        'fuel_type',
    ]
