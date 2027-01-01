from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .models import Event
from .serializers import EventSerializer


class EventViewSet(viewsets.ModelViewSet):
    # Use the Event serializer
    serializer_class = EventSerializer

    # Only authenticated users can access events
    permission_classes = [IsAuthenticated]

    # Return only events belonging to the current user
    def get_queryset(self):
        return (
            Event.objects.filter(user=self.request.user)
            .select_related("application")
            .order_by("date", "-all_day", "time", "id")
        )

    # Automatically assign the current user when creating an event
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
