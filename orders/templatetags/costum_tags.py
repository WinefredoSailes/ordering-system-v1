from django import template

register = template.Library()

@register.simple_tag
def back_button(label="Go Back"):
    return f'<a href="javascript:history.back()">{label}</a>'
