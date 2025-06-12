from rest_framework import viewsets
from .models import Tanker, Compartment
from .serializers import TankerSerializer, CompartmentSerializer

class TankerViewSet(viewsets.ModelViewSet):
    queryset = Tanker.objects.all()
    serializer_class = TankerSerializer

class CompartmentViewSet(viewsets.ModelViewSet):
    queryset = Compartment.objects.all()
    serializer_class = CompartmentSerializer
