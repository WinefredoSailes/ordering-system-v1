from django.urls import path
from .api_views import UserViewSet, current_user_info, update_current_user
from rest_framework.routers import DefaultRouter

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')

urlpatterns = [
    path('user/', current_user_info, name='current_user_info'),  # This is what your frontend calls
    
    path('user/update/', update_current_user, name='update_current_user'),

] + router.urls
