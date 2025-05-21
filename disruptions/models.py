from django.db import models

class Disruption(models.Model):
    tanker = models.ForeignKey('tankers.Tanker', on_delete=models.CASCADE)
    issue = models.TextField()
    is_en_route = models.BooleanField(default=False)
    reported_at = models.DateTimeField(auto_now_add=True)
    resolved = models.BooleanField(default=False)

    def __str__(self):
        return f"Disruption - {self.tanker.name} - {'En Route' if self.is_en_route else 'Pre-Dispatch'}"
