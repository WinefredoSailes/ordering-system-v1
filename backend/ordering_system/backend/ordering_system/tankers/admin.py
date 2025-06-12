from django.contrib import admin
from .models import Tanker

@admin.register(Tanker)
class TankerAdmin(admin.ModelAdmin):
    list_display = ('name', 'route_plan', 'compartments', 'status')
    list_filter = ('status', 'compartments')
    search_fields = ('name', 'route_plan')
