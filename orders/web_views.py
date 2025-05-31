from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from .models import Order
from tankers.models import Tanker, Compartment
from django.db.models import Sum
from django.contrib import messages


@login_required
def create_order_view(request, tanker_id, compartment_id):
    tanker = get_object_or_404(Tanker, id=tanker_id)
    compartment = get_object_or_404(Compartment, id=compartment_id, tanker=tanker)

    fuel_type = ''
    quantity = ''

    if request.method == 'POST':
        fuel_type = request.POST.get('fuel_type', '')
        quantity = request.POST.get('quantity', '')

        error = None  # local error flag for convenience

        if not fuel_type or fuel_type not in dict(Order.FUEL_CHOICES):
            error = "Please select a valid fuel type."
            messages.error(request, error)

        try:
            quantity_float = float(quantity)
            if quantity_float <= 0:
                error = "Quantity must be positive."
                messages.error(request, error)
        except (TypeError, ValueError):
            error = "Please enter a valid quantity."
            messages.error(request, error)

        if not error:
            existing_quantity = Order.objects.filter(
                compartment=compartment,
                is_delivered=False
            ).aggregate(total=Sum('quantity'))['total'] or 0

            available_capacity = compartment.capacity - existing_quantity

            if quantity_float > available_capacity:
                error = f"Quantity exceeds available capacity. Max available: {available_capacity} liters."
                messages.error(request, error)

        if not error:
            Order.objects.create(
                customer=request.user,
                tanker=tanker,
                compartment=compartment,
                fuel_type=fuel_type,
                quantity=quantity_float,
                is_delivered=False,
            )

            if available_capacity - quantity_float <= 0:
                compartment.is_full = True
                compartment.save()

            messages.success(request, "Order placed successfully!")
            return redirect('orders:order_list')

    # Render form on GET or if errors exist (error messages show from messages framework)
    return render(request, 'orders/create_order.html', {
        'tanker': tanker,
        'compartment': compartment,
        'fuel_choices': Order.FUEL_CHOICES,
        'selected_fuel_type': fuel_type,
        'quantity': quantity,
    })

@login_required
def order_list_view(request):
    orders = Order.objects.filter(customer=request.user).order_by('-order_date')
    return render(request, 'orders/order_list.html', {'orders': orders})