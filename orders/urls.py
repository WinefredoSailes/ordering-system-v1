from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import OrderViewSet, TankerViewSet

router = DefaultRouter()
router.register(r'orders', OrderViewSet)
router.register(r'tankers', TankerViewSet)

urlpatterns = [
    path('api/', include(router.urls)),  # Prefix all API routes with /api/
]
