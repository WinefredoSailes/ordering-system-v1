from django import forms
from .models import Order, Trip
from django.db.models import Sum
from tankers.models import Tanker
from accounts.models import User  #

QUANTITY_CHOICES = [
    (500, '500 liters'),
    (1000, '1000 liters'),
]


class OrderForm(forms.ModelForm):
    class Meta:
        model = Order
        fields = '__all__'
        widgets = {
            'compartments_ordered': forms.Textarea(attrs={'rows': 3}),
        }

class PaymentProofForm(forms.ModelForm):
    class Meta:
        model = Order
        fields = ['payment_proof']
        widgets = {
            'payment_proof': forms.ClearableFileInput(attrs={'class': 'form-control'}),
        }

class OrderCreateForm(forms.Form):
    fuel_type = forms.ChoiceField(choices=Order.FUEL_CHOICES)
    quantity  = forms.ChoiceField(
        choices=QUANTITY_CHOICES,
        widget=forms.HiddenInput()
    )

    def __init__(self, *args, **kwargs):
        self.compartment = kwargs.pop("compartment", None)
        super().__init__(*args, **kwargs)

        if self.compartment:
            # Look for existing undelivered orders in this compartment
            active_orders = Order.objects.filter(
                compartment=self.compartment,
                delivery_status='undelivered',
                status__in=['pending', 'awaiting_verification', 'paid'],
            )

            locked_fuels = active_orders.values_list("fuel_type", flat=True).distinct()

            if locked_fuels.exists():
                locked = locked_fuels[0]
                # Lock fuel_type dropdown to only the locked one
                self.fields["fuel_type"].choices = [(locked, locked.title())]
                self.fields["fuel_type"].initial = locked
                # Optional: Disable the dropdown to make it obvious to the user
                self.fields["fuel_type"].widget.attrs['readonly'] = True
                self.fields["fuel_type"].widget.attrs['style'] = 'pointer-events: none; background-color: #eee;'

                self.locked_fuel = locked
            else:
                self.locked_fuel = None
        else:
            self.locked_fuel = None

    def clean(self):
        cleaned_data = super().clean()
        fuel_type = cleaned_data.get('fuel_type')
        quantity = cleaned_data.get('quantity')

        # Convert quantity string to int
        if quantity is not None:
            try:
                quantity = int(quantity)
            except ValueError:
                raise forms.ValidationError("Invalid quantity selected.")

        if self.compartment and fuel_type and quantity is not None:
            # 🔒 Validate fuel lock
            if hasattr(self, 'locked_fuel') and self.locked_fuel and fuel_type != self.locked_fuel:
                raise forms.ValidationError(
                    f"This compartment is locked to '{self.locked_fuel.title()}' fuel. You selected '{fuel_type.title()}'."
                )

            # 💧 Validate quantity vs capacity
            existing_quantity = Order.objects.filter(
                compartment=self.compartment,
                delivery_status='undelivered',
                status__in=['pending', 'awaiting_verification', 'paid'],
            ).aggregate(total=Sum('quantity'))['total'] or 0

            available_capacity = self.compartment.capacity - existing_quantity

            if quantity > available_capacity:
                raise forms.ValidationError(
                    f"Quantity exceeds available capacity. Max available: {available_capacity} liters."
                )

        return cleaned_data

class DeliveryProofForm(forms.ModelForm):
    class Meta:
        model = Order
        fields = ['delivery_proof']



class TripCreationForm(forms.ModelForm):
    orders = forms.ModelMultipleChoiceField(
        queryset=Order.objects.none(),  # Start empty
        widget=forms.CheckboxSelectMultiple,
        required=True,
        label='Select Orders'
    )

    class Meta:
        model = Trip
        fields = ['tanker', 'driver', 'orders']

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['orders'].queryset = Order.objects.filter(is_delivered=False, trips__isnull=True)
