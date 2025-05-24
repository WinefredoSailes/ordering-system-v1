from django.urls import path
from . import views

urlpatterns = [
    path('', views.tanker_selection_view, name='tanker_selection'),
    path('<int:tanker_id>/compartments/', views.tanker_compartment_view, name='tanker_compartment_view'),
]
