from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from .models import Order, Trip
from tankers.models import Tanker, Compartment
from django.db.models import Sum
from django.contrib import messages
from django import forms
from django.utils import timezone
from .forms import PaymentProofForm, OrderCreateForm, DeliveryProofForm, TripCreationForm
from django.views.decorators.http import require_POST
from accounts.utils import role_required
from django.contrib.auth import get_user_model
from django.http import JsonResponse
from django.forms.models import model_to_dict


class OrderCreateForm(forms.Form):
    fuel_type = forms.ChoiceField(choices=Order.FUEL_CHOICES)
    quantity = forms.FloatField(min_value=0.01, label="Quantity (liters)")

    def __init__(self, *args, **kwargs):
        self.compartment = kwargs.pop('compartment', None)
        super().__init__(*args, **kwargs)

    def clean_quantity(self):
        quantity = self.cleaned_data['quantity']
        if self.compartment:
            # Calculate available capacity
            existing_quantity = Order.objects.filter(
                compartment=self.compartment,
                is_delivered=False
            ).aggregate(total=Sum('quantity'))['total'] or 0
            available_capacity = self.compartment.capacity - existing_quantity
            if quantity > available_capacity:
                raise forms.ValidationError(
                    f"Quantity exceeds available capacity. Max available: {available_capacity} liters."
                )
        return quantity

def create_order_view(request, tanker_id, compartment_id):
    tanker = get_object_or_404(Tanker, id=tanker_id)
    compartment = get_object_or_404(Compartment, id=compartment_id, tanker=tanker)

    # Get active/undelivered orders for this compartment
    active_orders = compartment.orders.filter(is_delivered=False)
    total_ordered = active_orders.aggregate(Sum('quantity'))['quantity__sum'] or 0
    first_order = active_orders.first()

    if request.method == 'POST':
        form = OrderCreateForm(request.POST, compartment=compartment)
        if form.is_valid():
            fuel_type = form.cleaned_data['fuel_type']
            quantity = form.cleaned_data['quantity']

            Order.objects.create(
                customer=request.user,
                tanker=tanker,
                compartment=compartment,
                fuel_type=fuel_type,
                quantity=quantity,
                is_delivered=False,
            )

            existing_quantity = Order.objects.filter(
                compartment=compartment,
                is_delivered=False
            ).aggregate(total=Sum('quantity'))['total'] or 0

            compartment.is_full = existing_quantity >= compartment.capacity
            compartment.save()

            messages.success(request, "Order placed successfully!")
            return redirect('orders:order_list')
        else:
            messages.error(request, "Please correct the errors below.")
    else:
        form = OrderCreateForm(compartment=compartment)

    return render(request, 'orders/customer/create_order.html', {
        'tanker': tanker,
        'compartment': compartment,
        'form': form,
        'total_ordered': total_ordered,
        'first_order': first_order,
    })

@login_required
def order_list_view(request):
    orders = Order.objects.filter(customer=request.user).order_by('-order_date')
    context = {
        'orders': orders,
        'now': timezone.now(),
    }
    return render(request, 'orders/customer/order_list.html', context)

@login_required
def upload_payment_proof_view(request, order_id):
    order = get_object_or_404(Order, id=order_id, customer=request.user)

    # Check if order is locked and within payment_due
    if not order.locked or timezone.now() > order.payment_due:
        messages.error(request, "Payment upload window has expired or order is not locked.")
        return redirect('orders:order_list')  # Assuming your namespace is 'orders'

    if order.status == 'paid':
        messages.info(request, "Payment already confirmed for this order.")
        return redirect('orders:order_list')

    if request.method == 'POST':
        form = PaymentProofForm(request.POST, request.FILES, instance=order)
        if form.is_valid():
            order = form.save(commit=False)
            order.status = 'awaiting_verification'  # Update status on upload
            order.locked = True  # Keep locked until admin verifies
            order.save()
            messages.success(request, "Proof of payment uploaded successfully. Awaiting verification.")
            return redirect('orders:order_list')
    else:
        form = PaymentProofForm(instance=order)

    return render(request, 'orders/customer/upload_payment.html', {
        'form': form,
        'order': order,
    })

@login_required
def verify_payment_view(request, order_id):
    order = get_object_or_404(Order, id=order_id)

    if request.method == 'POST':
        # Example logic: mark payment as verified
        order.status = 'paid'
        order.locked = False
        order.save()
        messages.success(request, "Payment verified successfully.")
        return redirect('orders:order_list')

    return render(request, 'orders/cashier/verify_payment.html', {'order': order})

@login_required
def customer_dashboard_view(request):
    latest_order = Order.objects.filter(customer=request.user).order_by('-order_date').first()
    context = {
        'current_order': latest_order,
        'now': timezone.now(),
        
    }
    return render(request, 'orders/customer/customer_dashboard.html', context)



@role_required('cashier')
def verify_payment(request, order_id):
    order = get_object_or_404(Order, id=order_id)
    order.status = 'paid'
    order.is_paid = True
    order.save()
    messages.success(request, f"Payment for Order #{order.id} approved.")
    return redirect('accounts:cashier_dashboard')  # or wherever your dashboard is named

@role_required('cashier')
def reject_payment(request, order_id):
    order = get_object_or_404(Order, id=order_id)
    order.status = 'rejected'
    order.is_paid = False
    order.save()
    messages.warning(request, f"Payment for Order #{order.id} rejected.")
    return redirect('accounts:cashier_dashboard')


@role_required('driver')
def driver_dashboard_view(request):
    trips = Trip.objects.filter(driver=request.user).order_by('-assigned_at')
    return render(request, 'orders/drivers/driver_dashboard.html', {
        'trips': trips,
    })

@role_required('driver')
def confirm_delivery_view(request, trip_id):
    trip = get_object_or_404(Trip, id=trip_id, driver=request.user)

    order_id = request.GET.get('order_id')
    if not order_id:
        messages.error(request, "Order ID is missing.")
        return redirect('accounts:driver_dashboard')

    try:
        order = trip.orders.get(id=order_id)
    except Order.DoesNotExist:
        messages.error(request, "Order not found in this trip.")
        return redirect('accounts:driver_dashboard')

    if order.delivery_status == 'delivered':
        messages.info(request, "This order has already been marked as delivered.")
        return redirect('accounts:driver_dashboard')

    if request.method == 'POST':
        form = DeliveryProofForm(request.POST, request.FILES, instance=order)
        if form.is_valid():
            order = form.save(commit=False)
            order.delivery_status = 'delivered'
            order.delivery_date = timezone.now()
            order.is_delivered = True
            order.save()

            # Optional: auto-complete trip if all orders delivered
            if trip.all_deliveries_completed():
                trip.status = 'completed'
                trip.end_time = timezone.now()
                trip.is_completed = True
                trip.save()

            messages.success(request, "Delivery confirmed and proof uploaded.")
            return redirect('accounts:driver_dashboard')
    else:
        form = DeliveryProofForm(instance=order)

    return render(request, 'orders/drivers/confirm_delivery.html', {
        'form': form,
        'trip': trip,
        'order': order,
    })

User = get_user_model()
@role_required('hauling')
def create_trip_view(request):
    if request.method == 'POST':
        form = TripCreationForm(request.POST)
        if form.is_valid():
            trip = form.save(commit=False)
            trip.assigned_by = request.user  # Optional: track who created the trip
            trip.assigned_at = timezone.now()
            trip.status = 'active'
            trip.save()
            form.save_m2m()  # Save the many-to-many orders

            # Lock all included orders
            for order in form.cleaned_data['orders']:
                order.trips.add(trip)
                order.locked = True
                order.save()

            messages.success(request, "Trip created and orders assigned successfully.")
            return redirect('accounts:hauling_dashboard')
        else:
            messages.error(request, "Please correct the errors below.")
    else:
        form = TripCreationForm()

    tankers = Tanker.objects.all()
    pending_orders = Order.objects.filter(is_delivered=False, trips__isnull=True)

    # Build tanker data
    tanker_data = []
    for tanker in tankers:
        compartments = range(1, tanker.compartments.count() + 1)
        filled = [
            order.compartment.compartment_number
            for order in pending_orders.filter(tanker=tanker)
        ]
        status = {
            'tanker': tanker,
            'filled_compartments': filled,
            'is_full': len(filled) == tanker.compartments,
            'empty_compartments': [c for c in compartments if c not in filled],
        }
        tanker_data.append(status)

    return render(request, 'orders/hauling/create_trip.html', {
        'form': form,
        'tanker_data': tanker_data,
        'pending_orders': pending_orders,
    })

@login_required
def get_orders_by_tanker(request):
    tanker_id = request.GET.get('tanker_id')
    if not tanker_id:
        return JsonResponse({'error': 'No tanker ID provided.'}, status=400)

    orders = Order.objects.filter(
        is_delivered=False,
        trips__isnull=True,
        tanker_id=tanker_id
    )

    data = [
        {
            'id': order.id,
            'label': f"{order.customer.username} - Compartment {order.compartment.compartment_number} - {order.fuel_type} - {order.quantity}L"
        }
        for order in orders
    ]
    return JsonResponse({'orders': data})