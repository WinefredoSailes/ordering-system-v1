# orders/tasks.py
from celery import shared_task
from django.utils import timezone
from .models import Order

@shared_task
def expire_unpaid_order(order_id):
    try:
        order = Order.objects.get(pk=order_id)

        # Already paid or has proof?
        if order.payment_proof or order.status != 'pending':
            return

        # Expire the order
        order.status = 'expired'
        order.locked = False
        order.save(update_fields=['status', 'locked'])

        # Reset compartment availability
        compartment = order.compartment
        compartment.current_filled -= order.quantity
        if compartment.current_filled < 0:
            compartment.current_filled = 0
        compartment.is_locked = False
        compartment.save(update_fields=['current_filled', 'is_locked'])

    except Order.DoesNotExist:
        pass
