from rest_framework import routers
from django.urls import path, include

from accounts.api_views import UserViewSet
from orders.api_views import OrderViewSet, TripViewSet  
from tankers.api_views import TankerViewSet, CompartmentViewSet  

router = routers.DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'trips', TripViewSet)  
router.register(r'orders', OrderViewSet)
router.register(r'tankers', TankerViewSet)
router.register(r'compartments', CompartmentViewSet) 


urlpatterns = [
    path('', include(router.urls)),
]
