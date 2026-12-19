from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.decorators import action
from rest_framework.response import Response

from django.db.models import Q
from rest_framework import mixins

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .models import Application, ApplicationStatus
from .serializers import ApplicationSerializer, ApplicationStatusSerializer, SetApplicationStatusSerializer


class ApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = ApplicationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            Application.objects.filter(user=self.request.user)
            .select_related("status")
            .order_by("-id")
        )

    def perform_create(self, serializer):
        saved_status = ApplicationStatus.objects.get(code="saved", user__isnull=True)
        serializer.save(user=self.request.user, status=saved_status)

    @action(
        detail=True,
        methods=["post"],
        url_path="set-status",
        serializer_class=SetApplicationStatusSerializer,
    )
    def set_status(self, request, pk=None):
        application = self.get_object()

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        available_statuses = ApplicationStatus.objects.filter(
            Q(user__isnull=True, code__isnull=False) | Q(user=request.user)
        )
        status = get_object_or_404(
            available_statuses,
            pk=serializer.validated_data["status_id"],
        )

        application.status = status
        today = timezone.localdate()

        if status.group == ApplicationStatus.Group.APPLICATIONS:
            if application.applied_date is None:
                application.applied_date = today

        if status.group == ApplicationStatus.Group.COMPLETED:
            if application.completed_date is None:
                application.completed_date = today
        else:
            application.completed_date = None

        application.save(update_fields=["status", "applied_date", "completed_date"])
        return Response(ApplicationSerializer(application).data)


class ApplicationStatusViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = ApplicationStatusSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ApplicationStatus.objects.filter(
            Q(user__isnull=True, code__isnull=False) | Q(user=self.request.user)
        ).order_by("id")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
        