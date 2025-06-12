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

    #proof of payment upload
    path('order/<int:order_id>/upload-payment/', web_views.upload_payment_proof_view, name='upload_payment_proof'),
    
    #verify proof of payment
    path('order/<int:order_id>/verify/', web_views.verify_payment_view, name='verify_payment'),  # assuming verify_payment_view exists in web_views.py

    path('reject/<int:order_id>/', web_views.reject_payment, name='reject_payment'),

    path('driver/', web_views.driver_dashboard_view, name='driver_dashboard'),
    path('driver/confirm-delivery/<int:trip_id>/', web_views.confirm_delivery_view, name='confirm_delivery'),
    
    
    path('hauling/create-trip/', web_views.create_trip_view, name='hauling_create_trip'),
    path('ajax/get-orders-by-tanker/', web_views.get_orders_by_tanker, name='get_orders_by_tanker'),


]
