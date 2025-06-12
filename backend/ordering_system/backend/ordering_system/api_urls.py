from rest_framework import routers
from accounts.views import UserViewSet
from deliveries.views import DeliveryViewSet
from disruptions.views import DisruptionViewSet
from orders.views import OrderViewSet
from payments.views import PaymentViewSet
from tankers.views import TankerViewSet

from django.urls import path, include

router = routers.DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'deliveries', DeliveryViewSet)
router.register(r'disruptions', DisruptionViewSet)
router.register(r'orders', OrderViewSet)
router.register(r'payments', PaymentViewSet)
router.register(r'tankers', TankerViewSet)

urlpatterns = [
    path('api/', include(router.urls)),
]
