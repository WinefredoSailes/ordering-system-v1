from django.core.exceptions import PermissionDenied
from django.contrib.auth.decorators import login_required
from functools import wraps

def role_required(required_role):
    def decorator(view_func):
        @wraps(view_func)
        @login_required  # Ensures Django redirects to login page
        def _wrapped_view(request, *args, **kwargs):
            if request.user.role != required_role:
                raise PermissionDenied("You do not have permission to access this page.")
            return view_func(request, *args, **kwargs)
        return _wrapped_view
    return decorator
