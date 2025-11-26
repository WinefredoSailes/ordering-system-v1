from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import Tanker, Compartment
from .serializers import TankerSerializer, CompartmentSerializer
from django_filters.rest_framework import DjangoFilterBackend

class TankerViewSet(viewsets.ModelViewSet):
    queryset = Tanker.objects.all()
    serializer_class = TankerSerializer
    permission_classes = [IsAuthenticated]

class CompartmentViewSet(viewsets.ModelViewSet):
    queryset = Compartment.objects.all().order_by('compartment_number')  # or 'id'
    serializer_class = CompartmentSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['tanker']
