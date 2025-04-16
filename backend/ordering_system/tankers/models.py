from django.db import models

class Tanker(models.Model):
    name = models.CharField(max_length=100)
    route_plan = models.CharField(max_length=100)
    compartments = models.IntegerField(choices=[(6, '6'), (8, '8'), (10, '10'), (12, '12'), (15, '15'), (24, '24')])
    status = models.CharField(
        max_length=50,
        choices=[
            ('available', 'Available'),
            ('disrupted', 'Disrupted'),
            ('ready', 'Ready'),
        ],
        default='available'
    )

    def __str__(self):
        return f"{self.name} ({self.compartments} Compartments)"
