from django import forms
from .models import Order

class OrderForm(forms.ModelForm):
    class Meta:
        model = Order
        fields = '__all__'
        widgets = {
            'compartments_ordered': forms.Textarea(attrs={'rows': 3}),
        }
