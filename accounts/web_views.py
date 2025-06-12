from django.http import HttpResponseForbidden
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from .utils import role_required
from tankers.models import Tanker
from orders.models import Order, Trip

# === ROLE REDIRECT ===
@login_required
def role_redirect_view(request):
    role_redirect_map = {
        'customer': 'orders:customer_dashboard',
        'driver': 'orders:driver_dashboard',
        'cashier': 'accounts:cashier_dashboard',
        'hauling': 'accounts:hauling_dashboard',
    }
    return redirect(role_redirect_map.get(request.user.role, 'home'))


# === CUSTOMER VIEWS ===
@role_required('customer')
def customer_dashboard(request):
    active_order = Order.objects.filter(customer=request.user, is_delivered=False).order_by('-order_date').first()
    recent_order = Order.objects.filter(customer=request.user).order_by('-order_date').first()
    
    return render(request, 'customer/customer_dashboard.html', {
        'current_order': active_order or recent_order  # fallback to most recent if no active order
    })

@role_required('customer')
def tanker_selection_view(request):
    tankers = Tanker.objects.all()
    return render(request, 'customer/tanker_selection.html', {'tankers': tankers})

@role_required('customer')
def tanker_compartment_view(request, tanker_id):
    tanker = get_object_or_404(Tanker, id=tanker_id)
    compartments = range(1, tanker.compartments + 1)  # 1-based index
    return render(request, 'customer/compartment_view.html', {
        'tanker': tanker,
        'compartments': compartments,
    })

# @role_required('customer')
# def customer_orders(request):
#     return render(request, 'customer/orders.html')

# @role_required('customer')
# def customer_payments(request):
#     return render(request, 'customer/payments.html')


# === DRIVER VIEW ===
@role_required('driver')
def driver_dashboard(request):
    trips = Trip.objects.filter(driver=request.user).prefetch_related('orders')
    return render(request, 'orders/drivers/driver_dashboard.html', {
        'trips': trips,
        'user_id': request.user.id,
        'username': request.user.username,
    })



# # === MAINTENANCE VIEW ===
# @role_required('maintenance')
# def maintenance_dashboard(request):
#     return render(request, 'dashboard/maintenance.html')


@role_required('cashier')
def cashier_dashboard(request):
    status_filter = request.GET.get('status')

    if status_filter == 'delivered':
        orders = Order.objects.filter(is_delivered=True)
    elif status_filter == 'undelivered':
        orders = Order.objects.filter(is_delivered=False)
    else:
        orders = Order.objects.all()

    context = {
        'orders': orders.order_by('-order_date'),
        'status_filter': status_filter,
    }
    return render(request, 'orders/cashier/cashier_dashboard.html', context)


@role_required('hauling')
def hauling_dashboard(request):
    return render(request, 'orders/hauling/hauling_dashboard.html')
