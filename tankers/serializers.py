from rest_framework import serializers
from .models import Tanker, Compartment

class TankerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tanker
        fields = '__all__'

class CompartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Compartment
        fields = '__all__'
