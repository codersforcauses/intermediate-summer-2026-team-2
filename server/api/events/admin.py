from django.contrib import admin

from .models import Event


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "event_type",
        "date",
        "time",
        "all_day",
        "user",
    )

    list_filter = (
        "event_type",
        "all_day",
        "date",
    )

    search_fields = (
        "title",
        "user__username",
    )

    ordering = ("date", "time")
