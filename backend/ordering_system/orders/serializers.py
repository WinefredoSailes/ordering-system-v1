# orders/serializers.py

from rest_framework import serializers
from .models import Order, Trip
from tankers.models import Tanker, Compartment
from tankers.serializers import TankerSerializer, CompartmentSerializer
from accounts.serializers import UserSerializer
from accounts.models import User

class OrderSerializer(serializers.ModelSerializer):
    tanker = TankerSerializer(read_only=True)
    compartment = CompartmentSerializer(read_only=True)
    customer = UserSerializer(read_only=True)

    # Write-only helpers
    tanker_id = serializers.PrimaryKeyRelatedField(
        queryset=Tanker.objects.all(), write_only=True, source="tanker"
    )
    compartment_id = serializers.PrimaryKeyRelatedField(
        queryset=Compartment.objects.all(), write_only=True, source="compartment"
    )

    # Derived fields
    is_payment_approved = serializers.SerializerMethodField()
    is_payment_rejected = serializers.SerializerMethodField()
    is_delivery_approved = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            "id",
            "customer",
            "tanker",
            "compartment",
            "fuel_type",
            "quantity",
            "status",
            "delivery_status",
            "payment_proof",
            "delivery_proof",  
            "locked",
            "order_date",
            "delivery_date",
            "tanker_id",       # for POST
            "compartment_id",  # for POST
            "is_payment_approved",
            "is_payment_rejected",
            "is_delivery_approved",
            "rejection_reason",  # ✅ expose rejection reason to API
        ]
        read_only_fields = [
            "customer",
            "locked",
            "status",
            "order_date",
            "delivery_date",
            "delivery_status",
            "is_payment_approved",
            "is_payment_rejected",
            "is_delivery_approved",
            "rejection_reason", 
        ]

    # --- Derived fields logic ---
    def get_is_payment_approved(self, obj):
        return obj.status == "paid"

    def get_is_payment_rejected(self, obj):
        return obj.status == "rejected"

    def get_is_delivery_approved(self, obj):
        # means cashier approved (locked=False) but delivery not yet completed
        return not obj.locked and obj.delivery_status == "undelivered"


class TripSerializer(serializers.ModelSerializer):
    # Write: use IDs
    driver_id = serializers.PrimaryKeyRelatedField(
        source="driver",
        queryset=User.objects.filter(role="driver"),
        write_only=True,
        allow_null=True
    )
    tanker_id = serializers.PrimaryKeyRelatedField(
        source="tanker", queryset=Tanker.objects.all(), write_only=True
    )
    order_ids = serializers.PrimaryKeyRelatedField(
        source="orders", queryset=Order.objects.all(), many=True, write_only=True
    )

    # Read: nested details
    driver = UserSerializer(read_only=True)
    tanker = TankerSerializer(read_only=True)
    orders = OrderSerializer(many=True, read_only=True)

    class Meta:
        model = Trip
        fields = [
            "id",
            "driver",
            "driver_id",    # write-only
            "tanker",
            "tanker_id",    # write-only
            "orders",
            "order_ids",    # write-only
            "status",
            "remarks",
            "is_completed",
            "assigned_at",
            "start_time",
            "end_time",
            "round_number",
        ]
