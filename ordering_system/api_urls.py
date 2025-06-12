from rest_framework import routers
from django.urls import path, include
from rest_framework.authtoken.views import obtain_auth_token
from accounts.api_views import UserViewSet
from orders.api_views import OrderViewSet, TripViewSet  
from tankers.api_views import TankerViewSet, CompartmentViewSet  
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)


router = routers.DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'trips', TripViewSet)  
router.register(r'orders', OrderViewSet)
router.register(r'tankers', TankerViewSet)
router.register(r'compartments', CompartmentViewSet) 


urlpatterns = [
    path('', include(router.urls)),
     # JWT auth endpoints
     
    # JWT login endpoints
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
