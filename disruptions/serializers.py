from rest_framework import serializers
from .models import Disruption

class DisruptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Disruption
        fields = '__all__'
