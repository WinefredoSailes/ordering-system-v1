# orders/api_urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .api_views import OrderViewSet, TripViewSet

router = DefaultRouter()
router.register(r'orders', OrderViewSet, basename='orders')  # <-- Add basename
router.register(r'trips', TripViewSet, basename='trips')

urlpatterns = [
    path('', include(router.urls)),
]
# This will automatically create the necessary routes for 
# #the Order and Trip viewsets.
# The `basename` argument is used to specify the base 
# name for the viewset, which is useful for reverse URL lookups.