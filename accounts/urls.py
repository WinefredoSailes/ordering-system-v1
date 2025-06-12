from django.urls import path
from accounts.api_views import CustomLoginView, LogoutGetAllowedView
from . import web_views
from orders.web_views import customer_dashboard_view  # for customer dashboard

app_name = 'accounts'

urlpatterns = [
    path('login/', CustomLoginView.as_view(), name='login'),
    path('logout/', LogoutGetAllowedView.as_view(), name='logout'),

    path('redirect/', web_views.role_redirect_view, name='role_redirect'),
    path('dashboard/customer/', customer_dashboard_view, name='customer_dashboard'),
    path('dashboard/driver/', web_views.driver_dashboard, name='driver_dashboard'),
    path('dashboard/cashier/', web_views.cashier_dashboard, name='cashier_dashboard'),
    # path('dashboard/maintenance/', web_views.maintenance_dashboard, name='maintenance_dashboard'),
    
    path('dashboard/hauling/', web_views.hauling_dashboard, name='hauling_dashboard'),
    
    path('dashboard/customer/tankers/', web_views.tanker_selection_view, name='tanker_selection'),
    path('dashboard/customer/tankers/<int:tanker_id>/', web_views.tanker_compartment_view, name='tanker_compartment_view'),
]
