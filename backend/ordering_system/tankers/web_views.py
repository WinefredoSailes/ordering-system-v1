# tankers/web_views.py

from django.shortcuts import render, get_object_or_404
from .models import Tanker
from django.db.models import Sum

def tanker_compartment_view(request, tanker_id):
    tanker = get_object_or_404(Tanker, id=tanker_id)
    compartments = tanker.compartments.all().order_by('compartment_number')

    # For each compartment, calculate current_filled & fuel_type from orders
    for compartment in compartments:
        active_orders = compartment.orders.filter(status='pending')  # or however you track active
        total_ordered = active_orders.aggregate(Sum('quantity'))['quantity__sum'] or 0
        compartment.current_filled = total_ordered

        # Determine fuel type from orders (assumes all active orders have same fuel_type or none)
        if active_orders.exists():
            compartment.fuel_type = active_orders.first().fuel_type
        else:
            compartment.fuel_type = None

        compartment.is_full = (compartment.current_filled >= compartment.capacity)

    return render(request, 'tankers/tankers_compartment.html', {
        'tanker': tanker,
        'compartments': compartments,
    })

def tanker_selection_view(request):
    tankers = Tanker.objects.all()
    return render(request, 'tankers/tanker_selection.html', {'tankers': tankers})

