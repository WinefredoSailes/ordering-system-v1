from rest_framework import viewsets
from .models import User
from .serializers import UserSerializer

# accounts/views.py or similar
from django.contrib.auth.views import LogoutView

class LogoutGetAllowedView(LogoutView):
    # Allow logout via GET request
    http_method_names = ['get', 'post']


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
