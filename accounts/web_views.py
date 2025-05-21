from django.http import HttpResponseForbidden
from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from .utils import role_required

# === ROLE REDIRECT ===
@login_required
def role_redirect_view(request):
    role_redirect_map = {
        'customer': 'customer_dashboard',
        'driver': 'driver_dashboard',
        'cashier': 'cashier_dashboard',
        'admin': 'admin_dashboard',
        'maintenance': 'maintenance_dashboard',
        'hauling': 'hauling_dashboard',
    }
    return redirect(role_redirect_map.get(request.user.role, 'home'))


# === CUSTOMER VIEWS ===
@role_required('customer')
def customer_dashboard(request):
    # Alias for tanker selection
    return redirect('tanker_selection')

@role_required('customer')
def tanker_selection_view(request):
    # Eventually pass tankers list here
    return render(request, 'customer/tanker_selection.html')

@role_required('customer')
def tanker_compartment_view(request, tanker_id):
    # Static/dummy for now
    return render(request, 'customer/compartment_view.html', {'tanker_id': tanker_id})

@role_required('customer')
def customer_orders(request):
    return render(request, 'customer/orders.html')

@role_required('customer')
def customer_payments(request):
    return render(request, 'customer/payments.html')


# === DRIVER VIEW ===
@role_required('driver')
def driver_dashboard(request):
    return render(request, 'driver/driver.html')


# === MAINTENANCE VIEW ===
@role_required('maintenance')
def maintenance_dashboard(request):
    return render(request, 'dashboard/maintenance.html')


# === TODO: CASHIER / ADMIN / HAULING VIEWS ===
