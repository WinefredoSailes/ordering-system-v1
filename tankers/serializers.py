from rest_framework import serializers
from .models import Tanker

class TankerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tanker
        fields = '__all__'
