from django.contrib import admin
from django.urls import path, include
from accounts.api_views import LogoutGetAllowedView, CustomLoginView  # ✅ Updated
from accounts import web_views
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),

    # ✅ Use CustomLoginView for login
    path('login/', CustomLoginView.as_view(), name='login'),

    # ✅ Logout still uses the custom GET-allowed view
    path('logout/', LogoutGetAllowedView.as_view(next_page='login'), name='logout'),

    # Redirect root based on user role
    path('', web_views.role_redirect_view, name='home'),

    # App-specific URLs
    path('accounts/', include('accounts.urls', namespace='accounts')),
    path('dashboard/customer/tankers/', include(('tankers.urls', 'tankers'), namespace='tankers')),
    path('dashboard/customer/orders/', include(('orders.urls', 'orders'), namespace='orders')),
    path('api/', include('ordering_system.api_urls')),
    
    path('api/', include('accounts.urls')),  # make sure this line is present
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
