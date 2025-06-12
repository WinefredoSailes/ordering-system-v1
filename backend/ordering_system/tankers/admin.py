from django.contrib import admin
from .models import Tanker, Compartment

@admin.register(Tanker)
class TankerAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'compartment_count']

    def compartment_count(self, obj):
        return obj.compartments.count()
    compartment_count.short_description = 'Compartments'

@admin.register(Compartment)
class CompartmentAdmin(admin.ModelAdmin):
    list_display = ['id', 'tanker', 'compartment_number', 'capacity', 'is_full']
    list_filter = ['is_full', 'tanker']
