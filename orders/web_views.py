from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from .models import Order
from tankers.models import Tanker, Compartment
from django.db.models import Sum

@login_required
def create_order_view(request, tanker_id, compartment_id):
    tanker = get_object_or_404(Tanker, id=tanker_id)
    compartment = get_object_or_404(Compartment, id=compartment_id, tanker=tanker)

    # Defaults for rendering the form
    fuel_type = ''
    quantity = ''
    error = None

    if request.method == 'POST':
        fuel_type = request.POST.get('fuel_type', '')
        quantity = request.POST.get('quantity', '')

        if not fuel_type or fuel_type not in dict(Order.FUEL_CHOICES):
            error = "Please select a valid fuel type."

        try:
            quantity_float = float(quantity)
            if quantity_float <= 0:
                error = "Quantity must be positive."
        except (TypeError, ValueError):
            error = "Please enter a valid quantity."

        if not error:
            # Calculate current undelivered quantity in this compartment
            existing_quantity = Order.objects.filter(
                compartment=compartment,
                is_delivered=False
            ).aggregate(total=Sum('quantity'))['total'] or 0

            available_capacity = compartment.capacity - existing_quantity

            if quantity_float > available_capacity:
                error = f"Quantity exceeds available capacity. Max available: {available_capacity} liters."

        if not error:
            # Save the order
            Order.objects.create(
                customer=request.user,
                tanker=tanker,
                compartment=compartment,
                fuel_type=fuel_type,
                quantity=quantity_float,
                is_delivered=False,  # Remember to add this field to your model
            )

            # Update compartment if full
            if available_capacity - quantity_float <= 0:
                compartment.is_full = True
                compartment.save()

            return redirect('orders:order_list')

    # Render form on GET or if there's an error on POST
    return render(request, 'orders/create_order.html', {
        'tanker': tanker,
        'compartment': compartment,
        'fuel_choices': Order.FUEL_CHOICES,
        'selected_fuel_type': fuel_type,
        'quantity': quantity,
        'error': error,
    })

@login_required
def order_list_view(request):
    orders = Order.objects.filter(customer=request.user).order_by('-order_date')
    return render(request, 'orders/order_list.html', {'orders': orders})