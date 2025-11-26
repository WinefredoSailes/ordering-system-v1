from django.urls import path
from .api_views import DriverLocationCreateView, DriverLocationListView

urlpatterns = [
    path('location/update/', DriverLocationCreateView.as_view(), name='location-update'),
    path('location/<int:driver_id>/', DriverLocationListView.as_view(), name='location-latest'),
]
