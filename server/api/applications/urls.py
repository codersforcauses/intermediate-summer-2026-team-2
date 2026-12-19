from rest_framework.routers import SimpleRouter

from .views import ApplicationStatusViewSet, ApplicationViewSet

router = SimpleRouter()
router.register("applications", ApplicationViewSet, basename="application")
router.register("application-statuses", ApplicationStatusViewSet, basename="application-status")
urlpatterns = router.urls
