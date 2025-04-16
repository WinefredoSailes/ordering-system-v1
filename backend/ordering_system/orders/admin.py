from django.contrib import admin
from .models import Order

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        'id', 'customer', 'tanker', 'created_at',
        'is_paid', 'is_approved', 'locked', 'canceled'
    )
    list_filter = ('is_paid', 'is_approved', 'locked', 'canceled', 'created_at')
    search_fields = ('id', 'customer__username', 'tanker__name')
    readonly_fields = ('created_at',)
