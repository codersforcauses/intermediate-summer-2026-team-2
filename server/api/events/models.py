from django.conf import settings
from django.db import models


class Event(models.Model):

    # Available event types
    class EventType(models.TextChoices):
        INTERVIEW = "interview", "Interview"
        DEADLINE = "deadline", "Deadline"
        FOLLOW_UP = "follow_up", "Follow-up"

    # Event owner
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="events",
    )

    # Event title
    title = models.CharField(max_length=200)

    # Event category
    event_type = models.CharField(
        max_length=20,
        choices=EventType.choices,
    )

    # Event date
    date = models.DateField()

    # Event time
    time = models.TimeField(
        null=True,
        blank=True,
    )

    # Whether the event lasts all day
    all_day = models.BooleanField(default=False)

    # Optional link to a tracked job
    application = models.ForeignKey(
        "applications.Application",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="events",
    )

    # Default sorting order
    class Meta:
        ordering = ["date", "-all_day", "time", "id"]

    def __str__(self):
        return f"{self.title} - {self.date}"
