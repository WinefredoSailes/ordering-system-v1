from rest_framework import routers
from django.urls import path, include

from accounts.views import UserViewSet
from deliveries.views import DeliveryViewSet
from disruptions.views import DisruptionViewSet
from orders.api_views import OrderViewSet
from payments.views import PaymentViewSet
from tankers.api_views import TankerViewSet

router = routers.DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'deliveries', DeliveryViewSet)
router.register(r'disruptions', DisruptionViewSet)
router.register(r'orders', OrderViewSet)
router.register(r'payments', PaymentViewSet)
router.register(r'tankers', TankerViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
