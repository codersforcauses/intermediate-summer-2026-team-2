from django.conf import settings
from django.db import models


class ApplicationStatus(models.Model):
    class Group(models.TextChoices):
        WISHLIST = "wishlist", "Wishlist"
        APPLICATIONS = "applications", "Applications"
        COMPLETED = "completed", "Completed"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="custom_application_statuses",
    )
    name = models.CharField(max_length=80)
    group = models.CharField(max_length=16, choices=Group.choices)
    code = models.SlugField(max_length=32, unique=True, null=True, blank=True)

    def __str__(self):
        return self.name


class Application(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="applications",
    )
    status = models.ForeignKey(
        ApplicationStatus,
        on_delete=models.RESTRICT,
        related_name="applications",
    )
    company = models.CharField(max_length=200)
    role = models.CharField(max_length=200)
    job_url = models.URLField(blank=True)
    deadline = models.DateField(null=True, blank=True)
    notes = models.TextField(blank=True)
    applied_date = models.DateField(null=True, blank=True)
    completed_date = models.DateField(null=True, blank=True)

    def __str__(self):
        return f"{self.company} — {self.role}"
    