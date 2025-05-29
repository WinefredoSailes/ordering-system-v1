from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import api_views
from . import web_views

router = DefaultRouter()
router.register(r'tankers', api_views.TankerViewSet)

urlpatterns = [
    # API routes
    path('api/', include(router.urls)),

    # Web views
    path('', web_views.tanker_selection_view, name='tanker_selection'),
    path('<int:tanker_id>/compartments/', web_views.tanker_compartment_view, name='tanker_compartment_view'),
]
