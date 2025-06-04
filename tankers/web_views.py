# tankers/web_views.py

from django.shortcuts import render, get_object_or_404
from .models import Tanker

def tanker_selection_view(request):
    tankers = Tanker.objects.all()
    return render(request, 'tankers/tanker_selection.html', {'tankers': tankers})

def tanker_compartment_view(request, tanker_id):
    tanker = get_object_or_404(Tanker, id=tanker_id)
    compartments = tanker.compartments.all().order_by('compartment_number')  # Sorted ascending
    return render(request, 'tankers/tankers_compartment.html', {
        'tanker': tanker,
        'compartments': compartments,
    })
