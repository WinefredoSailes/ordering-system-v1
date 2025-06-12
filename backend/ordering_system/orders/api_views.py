from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import Order, Trip
from .serializers import OrderSerializer, TripSerializer

class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]   # <-- add this

class TripViewSet(viewsets.ModelViewSet):
    queryset = Trip.objects.all()
    serializer_class = TripSerializer
    permission_classes = [IsAuthenticated]   # <-- add this
