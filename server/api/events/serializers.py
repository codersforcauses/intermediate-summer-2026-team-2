from rest_framework import serializers

from api.applications.models import Application

from .models import Event


class EventSerializer(serializers.ModelSerializer):

    class Meta:
        model = Event

        fields = (
            "id",
            "title",
            "event_type",
            "date",
            "time",
            "all_day",
            "application",
        )

        read_only_fields = ("id",)

    # Only allow users to link their own job applications
    def get_fields(self):
        fields = super().get_fields()

        request = self.context.get("request")

        if request and request.user.is_authenticated:
            fields["application"].queryset = Application.objects.filter(
                user=request.user
            )
        else:
            fields["application"].queryset = Application.objects.none()

        return fields

    # Validate event date and time information
    def validate(self, attrs):
        all_day = attrs.get(
            "all_day",
            getattr(self.instance, "all_day", False),
        )

        event_time = attrs.get(
            "time",
            getattr(self.instance, "time", None),
        )

        # All-day events do not require a specific time
        if all_day:
            attrs["time"] = None

        # Non-all-day events must have a time
        elif event_time is None:
            raise serializers.ValidationError(
                {
                    "time": "Please select a time for this event."
                }
            )

        return attrs
