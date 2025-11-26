from rest_framework import generics, permissions
from .models import DriverLocation
from .serializers import DriverLocationSerializer

class DriverLocationCreateView(generics.CreateAPIView):
    queryset = DriverLocation.objects.all()
    serializer_class = DriverLocationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(driver=self.request.user)

class DriverLocationListView(generics.ListAPIView):
    queryset = DriverLocation.objects.all()
    serializer_class = DriverLocationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        driver_id = self.kwargs.get('driver_id')
        return DriverLocation.objects.filter(driver_id=driver_id).order_by('-timestamp')[:1]
