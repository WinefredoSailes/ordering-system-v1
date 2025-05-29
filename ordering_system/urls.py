from django.contrib import admin
from django.urls import path, include
from django.contrib.auth import views as auth_views
from accounts import web_views
from accounts.views import LogoutGetAllowedView

urlpatterns = [
    path('admin/', admin.site.urls),

    # Authentication
    path('login/', auth_views.LoginView.as_view(template_name='registration/login.html'), name='login'),
    path('logout/', auth_views.LogoutView.as_view(next_page='login'), name='logout'),

    # Web views (dashboards, root redirect)
    path('', web_views.role_redirect_view, name='home'),

    #Dashboards
    path('dashboard/', web_views.role_redirect_view, name='role_redirect'),
    path('dashboard/customer/', web_views.customer_dashboard, name='customer_dashboard'),
    path('dashboard/orders/', web_views.customer_orders, name='customer_orders'),
    path('dashboard/payments/', web_views.customer_payments, name='customer_payments'),

    path('dashboard/driver/', web_views.driver_dashboard, name='driver_dashboard'),
    path('dashboard/maintenance/', web_views.maintenance_dashboard, name='maintenance_dashboard'),

    # API routes
    path('api/', include('ordering_system.api_urls')),


    path('logout/', LogoutGetAllowedView.as_view(next_page='login'), name='logout'),

    # Delegate tanker views to tankers app
    path('dashboard/customer/tankers/', include(('tankers.urls', 'tankers'), namespace='tankers')),

    # order views to orders app
    path('dashboard/customer/orders/', include(('orders.urls', 'orders'), namespace='orders')),

    path('', include('accounts.urls', namespace='accounts')),

]


