from django.urls import path, include
from accounts.api_views import CustomLoginView, LogoutGetAllowedView
from . import web_views
from orders.web_views import customer_dashboard_view  # for customer dashboard

from rest_framework.routers import DefaultRouter
from .api_views import UserViewSet, current_user_info  

app_name = 'accounts'

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')

urlpatterns = [
    
    path('user/', current_user_info),  # <-- this is what your frontend calls
    path('', include(router.urls)),
    
    path('', include('accounts.api_urls')), 
    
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
