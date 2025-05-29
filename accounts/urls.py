# accounts/urls.py
from django.urls import path
from . import web_views

app_name = 'accounts'

urlpatterns = [
    path('redirect/', web_views.role_redirect_view, name='role_redirect'),
    path('dashboard/customer/', web_views.customer_dashboard, name='customer_dashboard'),
    path('dashboard/customer/tankers/', web_views.tanker_selection_view, name='tanker_selection'),
    path('dashboard/customer/tankers/<int:tanker_id>/', web_views.tanker_compartment_view, name='tanker_compartment_view'),
    path('dashboard/customer/orders/', web_views.customer_orders, name='customer_orders'),
    path('dashboard/customer/payments/', web_views.customer_payments, name='customer_payments'),
    path('dashboard/driver/', web_views.driver_dashboard, name='driver_dashboard'),
    path('dashboard/maintenance/', web_views.maintenance_dashboard, name='maintenance_dashboard'),
]
