from django.shortcuts import render, get_object_or_404
from rest_framework import viewsets
from .models import Tanker
from .serializers import TankerSerializer

# ---- API ViewSet (keep as is) ----
class TankerViewSet(viewsets.ModelViewSet):
    queryset = Tanker.objects.all()
    serializer_class = TankerSerializer

# ---- HTML Views for Customers ----
def tanker_selection_view(request):
    tankers = Tanker.objects.all()
    return render(request, 'tankers/tanker_selection.html', {'tankers': tankers})

def tanker_compartment_view(request, tanker_id):
    tanker = get_object_or_404(Tanker, id=tanker_id)
    compartments = range(1, tanker.compartments + 1)
    return render(request, 'tankers/compartment_view.html', {
        'tanker': tanker,
        'compartments': compartments,
    })
