from django.contrib import admin
from django.utils.html import format_html
from django.utils.safestring import mark_safe
from .models import Delivery

@admin.register(Delivery)
class DeliveryAdmin(admin.ModelAdmin):
    list_display = (
        'order',
        'tanker',
        'delivered_by',
        'delivery_status',
        'completed',
        'driver_receipt_preview',
        'customer_receipt_preview',
    )
    list_filter = ('delivery_status', 'completed', 'tanker')
    search_fields = ('order__id', 'delivered_by__username', 'tanker_name')
    readonly_fields = ('order', 'driver_receipt_preview', 'customer_receipt_preview', 'tanker')
    actions = ['mark_completed', 'reset_status']

    def driver_receipt_preview(self, obj):
        if obj.driver_receipt and obj.driver_receipt.url.lower().endswith(('.jpg', '.jpeg', '.png', '.gif', '.webp')):
            return format_html(
                '<img src="{}" width="100" height="100" style="object-fit:contain;border:1px solid #ccc;" />',
                obj.driver_receipt.url
            )
        elif obj.driver_receipt:
            return format_html('<a href="{}" target="_blank">View File</a>', obj.driver_receipt.url)
        return "No Receipt"

    def customer_receipt_preview(self, obj):
        if obj.customer_receipt and obj.customer_receipt.url.lower().endswith(('.jpg', '.jpeg', '.png', '.gif', '.webp')):
            return format_html(
                '<img src="{}" width="100" height="100" style="object-fit:contain;border:1px solid #ccc;" />',
                obj.customer_receipt.url
            )
        elif obj.customer_receipt:
            return format_html('<a href="{}" target="_blank">View File</a>', obj.customer_receipt.url)
        return "No Receipt"

    driver_receipt_preview.short_description = "Driver Receipt"
    customer_receipt_preview.short_description = "Customer Receipt"

    def mark_completed(self, request, queryset):
        updated = queryset.update(completed=True, delivery_status='both_confirmed')
        self.message_user(request, f"{updated} deliveries marked as completed.")
    mark_completed.short_description = "✅ Mark selected deliveries as completed"

    def reset_status(self, request, queryset):
        updated = queryset.update(completed=False, delivery_status='unconfirmed')
        self.message_user(request, f"{updated} deliveries reset to 'unconfirmed'.")
    reset_status.short_description = "🔄 Reset selected deliveries to 'unconfirmed'"
