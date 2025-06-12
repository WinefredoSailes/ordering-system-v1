from rest_framework import viewsets
from .models import Disruption
from .serializers import DisruptionSerializer

class DisruptionViewSet(viewsets.ModelViewSet):
    queryset = Disruption.objects.all()
    serializer_class = DisruptionSerializer
