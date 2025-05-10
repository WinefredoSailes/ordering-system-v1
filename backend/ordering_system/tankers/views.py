from rest_framework import viewsets
from .models import Tanker
from .serializers import TankerSerializer

class TankerViewSet(viewsets.ModelViewSet):
    queryset = Tanker.objects.all()
    serializer_class = TankerSerializer
