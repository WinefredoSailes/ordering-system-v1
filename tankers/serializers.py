from rest_framework import serializers
from .models import Tanker, Compartment


class TankerSerializer(serializers.ModelSerializer):
    compartment_count = serializers.SerializerMethodField()

    class Meta:
        model = Tanker
        fields = ['id', 'name', 'driver', 'compartment_count']  # Or '__all__' + method field

    def get_compartment_count(self, obj):
        return obj.compartments.count()

class CompartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Compartment
        fields = '__all__'
