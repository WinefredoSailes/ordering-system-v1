from django.contrib import admin
from django.urls import path, include
from django.contrib.auth import views as auth_views
from accounts.views import LogoutGetAllowedView
from accounts import web_views
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),

    # Authentication
    path('login/', auth_views.LoginView.as_view(template_name='registration/login.html'), name='login'),
    path('logout/', LogoutGetAllowedView.as_view(next_page='login'), name='logout'),

    # Root redirects user to correct dashboard
    path('', web_views.role_redirect_view, name='home'),

    # App-specific URLs
    path('accounts/', include('accounts.urls', namespace='accounts')),
    path('dashboard/customer/tankers/', include(('tankers.urls', 'tankers'), namespace='tankers')),
    path('dashboard/customer/orders/', include(('orders.urls', 'orders'), namespace='orders')),
    path('api/', include('ordering_system.api_urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)