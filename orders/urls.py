from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import api_views
from . import web_views

app_name = 'orders'  # <-- add this for namespacing

router = DefaultRouter()
router.register(r'orders', api_views.OrderViewSet)

urlpatterns = [
    # API routes
    path('api/', include(router.urls)),

    # Web form views
     path('', web_views.order_list_view, name='order_list'),
    path('create/<int:tanker_id>/<int:compartment_id>/', web_views.create_order_view, name='create_order'),

]
