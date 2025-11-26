from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .api_views import TankerViewSet, CompartmentViewSet

router = DefaultRouter()
router.register(r'tankers', TankerViewSet)
router.register(r'compartments', CompartmentViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
