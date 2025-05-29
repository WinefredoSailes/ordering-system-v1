# tankers/models.py

from django.db import models

class Tanker(models.Model):
    name = models.CharField(max_length=100)
    # other tanker fields

    def __str__(self):
        return self.name

class Compartment(models.Model):
    tanker = models.ForeignKey(Tanker, on_delete=models.CASCADE, related_name='compartments')
    compartment_number = models.IntegerField(default=1)  # or a CharField if you want codes/names
    capacity = models.FloatField()
    is_full = models.BooleanField(default=False)

    def __str__(self):
        return f"Compartment {self.compartment_number} of {self.tanker.name}"
