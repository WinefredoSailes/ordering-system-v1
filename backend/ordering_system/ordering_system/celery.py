# ordering_system/celery.py
import os
from celery import Celery

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ordering_system.settings')

app = Celery('ordering_system')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()
