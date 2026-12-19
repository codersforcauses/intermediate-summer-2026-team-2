from rest_framework import serializers

from .models import Application, ApplicationStatus


class ApplicationStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = ApplicationStatus
        fields = ("id", "name", "group", "code")
        read_only_fields = ("id", "code")


class ApplicationSerializer(serializers.ModelSerializer):
    status = ApplicationStatusSerializer(read_only=True)

    class Meta:
        model = Application
        fields = (
            "id",
            "company",
            "role",
            "job_url",
            "deadline",
            "notes",
            "status",
            "applied_date",
            "completed_date",
        )
        read_only_fields = ("id", "applied_date", "completed_date")


class SetApplicationStatusSerializer(serializers.Serializer):
    status_id = serializers.IntegerField(min_value=1)
    