# Django and DRF imports
from rest_framework import viewsets
from django.contrib.auth.views import LogoutView, LoginView
from django.urls import reverse_lazy
from .models import User
from .serializers import UserSerializer

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user_info(request):
    user = request.user
    return Response({
        'username': user.username,
        'role': user.role,
    })


# === DRF User ViewSet ===
class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

# === Custom Logout View (GET + POST allowed) ===
class LogoutGetAllowedView(LogoutView):
    http_method_names = ['get', 'post']

# === Custom Login View (Role-based redirect) ===
class CustomLoginView(LoginView):
    template_name = 'accounts/login.html'

    def get_success_url(self):
        role = self.request.user.role
        if role == 'customer':
            return reverse_lazy('accounts:customer_dashboard')
        elif role == 'driver':
            return reverse_lazy('accounts:driver_dashboard')
        elif role == 'cashier':
            return reverse_lazy('accounts:cashier_dashboard')
        elif role == 'maintenance':
            return reverse_lazy('accounts:maintenance_dashboard')
        elif role == 'hauling':
            return reverse_lazy('accounts:hauling_dashboard')
        else:
            return reverse_lazy('accounts:role_redirect')  # fallback
