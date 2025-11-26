# orders/signals.py
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.db import transaction
from .models import Order

@receiver(post_save, sender=Order)
def handle_payment_rejection(sender, instance, created, **kwargs):
    if not created and instance.status == 'rejected':
        def reset_compartment():
            # Reset order lock + payment
            instance.locked = False
            instance.is_paid = False
            instance.save(update_fields=['locked', 'is_paid'])

            # Reset compartment state
            compartment = instance.compartment
            if compartment:
                compartment.current_filled = 0
                compartment.is_reserved = False
                compartment.is_paid = False
                compartment.is_approved = False
                compartment.is_cancelled = True
                compartment.save(
                    update_fields=[
                        'current_filled',
                        'is_reserved',
                        'is_paid',
                        'is_approved',
                        'is_cancelled',
                    ]
                )
        
        # ✅ Ensure reset only runs after transaction is fully committed
        transaction.on_commit(reset_compartment)
