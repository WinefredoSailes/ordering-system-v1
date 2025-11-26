from rest_framework import viewsets, status, serializers
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction
from django.utils import timezone
from .models import Order, Trip
from .serializers import OrderSerializer, TripSerializer


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer

    @transaction.atomic
    def perform_create(self, serializer):
        """
        Reserve capacity in the chosen compartment when creating an order.
        Wrapped in a transaction to avoid race conditions.
        """
        compartment = serializer.validated_data["compartment"]
        quantity = serializer.validated_data["quantity"]

        if quantity > compartment.remaining_capacity():
            raise serializers.ValidationError("Not enough capacity in compartment.")

        # Reserve capacity immediately
        compartment.current_filled += quantity
        compartment.save(update_fields=["current_filled"])

        serializer.save(status="pending")

    @action(detail=True, methods=["post"])
    def approve_payment(self, request, pk=None):
        order = self.get_object()
        if order.status != "pending":
            return Response({"error": "Order is not pending."}, status=400)

        order.status = "paid"
        order.save(update_fields=["status"])
        return Response({"status": "Payment approved"})

    @action(detail=True, methods=["post"])
    def reject_payment(self, request, pk=None):
        order = self.get_object()
        if order.status != "pending":
            return Response({"error": "Order is not pending."}, status=400)

        order.status = "rejected"
        order.save(update_fields=["status"])

        # Free reserved capacity
        compartment = order.compartment
        compartment.current_filled = max(0, compartment.current_filled - order.quantity)
        compartment.save(update_fields=["current_filled"])

        return Response({"status": "Payment rejected"})

    @action(detail=True, methods=["post"])
    def mark_delivered(self, request, pk=None):
        """
        Driver confirms delivery with proof.
        """
        order = self.get_object()
        if order.status != "paid":
            return Response({"error": "Order not paid."}, status=400)
        if order.delivery_status == "delivered":
            return Response({"error": "Order already delivered."}, status=400)

        # Attach proof if provided
        proof = request.FILES.get("delivery_proof")
        if proof:
            order.delivery_proof = proof

        order.delivery_status = "delivered"
        order.is_delivered = True
        order.delivery_date = timezone.now()
        order.save(update_fields=["delivery_status", "is_delivered", "delivery_date", "delivery_proof"])

        return Response({"status": "Order marked as delivered"})


class TripViewSet(viewsets.ModelViewSet):
    queryset = Trip.objects.all()
    serializer_class = TripSerializer

    def perform_create(self, serializer):
        """
        Create a trip: ensure all orders are paid + unlocked,
        then lock them for delivery.
        """
        with transaction.atomic():
            trip = serializer.save()
            orders = trip.orders.all()

            for order in orders:
                if order.status != "paid" or order.locked:
                    raise serializers.ValidationError(
                        "All orders must be paid and unlocked before creating a trip."
                    )

                order.locked = True
                order.save(update_fields=["locked"])

            return trip

    @action(detail=True, methods=["post"])
    def complete_trip(self, request, pk=None):
        trip = self.get_object()
        trip.complete_trip()
        return Response({"status": "Trip completed"})
