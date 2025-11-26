# tankers/serializers.py

from rest_framework import serializers
from .models import Tanker, Compartment
from orders.models import Order

class TankerSerializer(serializers.ModelSerializer):
    compartment_count = serializers.SerializerMethodField()

    class Meta:
        model = Tanker
        fields = ['id', 'name', 'driver', 'compartment_count']

    def get_compartment_count(self, obj):
        return obj.compartments.count()


class CompartmentSerializer(serializers.ModelSerializer):
    is_full = serializers.SerializerMethodField()
    is_locked = serializers.SerializerMethodField()

    class Meta:
        model = Compartment
        fields = [
            'id',
            'tanker',
            'compartment_number',
            'capacity',
            'current_filled',
            'fuel_type',
            'is_reserved',
            'is_paid',
            'is_approved',
            'is_delivered',
            'is_cancelled',
            'is_full',
            'is_locked',
        ]

    def get_is_full(self, obj):
        return obj.current_filled >= obj.capacity

    def get_is_locked(self, obj):
        return Order.objects.filter(
            compartment=obj,
            delivery_status='undelivered',
            locked=True
        ).exists()
