from rest_framework import serializers
from .models import User

class UserSerializer(serializers.ModelSerializer):
    profile_picture = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'role', 'assigned_route',
            'full_name', 'business_name', 'business_address',
            'contact_number', 'bio', 'profile_picture'
        ]
