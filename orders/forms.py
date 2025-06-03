from django import forms
from .models import Order
from django.db.models import Sum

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