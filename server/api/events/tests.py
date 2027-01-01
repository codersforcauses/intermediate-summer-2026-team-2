from datetime import date, time

from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from api.applications.models import Application, ApplicationStatus

from .models import Event


class EventAPITests(APITestCase):

    def setUp(self):
        # Create two test users
        User = get_user_model()

        self.user = User.objects.create_user(
            username="testuser",
        )

        self.other_user = User.objects.create_user(
            username="otheruser",
        )

        # Get the built-in saved status
        self.saved_status = ApplicationStatus.objects.get(
            code="saved",
            user__isnull=True,
        )

        # Create an application belonging to the current user
        self.application = Application.objects.create(
            user=self.user,
            company="Google",
            role="Software Engineer",
            status=self.saved_status,
        )

        # Create an application belonging to another user
        self.other_application = Application.objects.create(
            user=self.other_user,
            company="Microsoft",
            role="Data Analyst",
            status=self.saved_status,
        )

        # Create an existing event
        self.event = Event.objects.create(
            user=self.user,
            title="Google Interview",
            event_type="interview",
            date=date(2027, 1, 15),
            time=time(10, 0),
            all_day=False,
            application=self.application,
        )

        # Create another user's event
        self.other_event = Event.objects.create(
            user=self.other_user,
            title="Microsoft Interview",
            event_type="interview",
            date=date(2027, 1, 16),
            time=time(14, 0),
            all_day=False,
            application=self.other_application,
        )

        # API endpoints
        self.list_url = "/api/events/"

        self.detail_url = f"/api/events/{self.event.id}/"

        self.other_detail_url = f"/api/events/{self.other_event.id}/"

        # Authenticate the current user
        self.client.force_authenticate(user=self.user)

    # 1. Create an event
    def test_create_event(self):
        data = {
            "title": "Technical Interview",
            "event_type": "interview",
            "date": "2027-01-20",
            "time": "11:00:00",
            "all_day": False,
            "application": self.application.id,
        }

        response = self.client.post(
            self.list_url,
            data,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        event = Event.objects.get(id=response.data["id"])

        self.assertEqual(event.title, "Technical Interview")
        self.assertEqual(event.user, self.user)
        self.assertEqual(event.application, self.application)

    # 2. List only the current user's events
    def test_list_events(self):
        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.assertEqual(len(response.data), 1)

        self.assertEqual(response.data[0]["id"], self.event.id)

    # 3. Retrieve a single event
    def test_retrieve_event(self):
        response = self.client.get(self.detail_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.assertEqual(response.data["title"], "Google Interview")

    # 4. Update an event
    def test_update_event(self):
        data = {
            "title": "Updated Interview",
            "date": "2027-01-25",
        }

        response = self.client.patch(
            self.detail_url,
            data,
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.event.refresh_from_db()

        self.assertEqual(self.event.title, "Updated Interview")
        self.assertEqual(self.event.date, date(2027, 1, 25))
        self.assertEqual(self.event.time, time(10, 0))

    # 5. Delete an event
    def test_delete_event(self):
        response = self.client.delete(self.detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT,
        )

        self.assertFalse(
            Event.objects.filter(id=self.event.id).exists()
        )

    # 6. Reject unauthenticated requests
    def test_unauthenticated_access(self):
        self.client.force_authenticate(user=None)

        response = self.client.get(self.list_url)

        self.assertIn(
            response.status_code,
            [
                status.HTTP_401_UNAUTHORIZED,
                status.HTTP_403_FORBIDDEN,
            ],
        )

    # 7. Prevent access to another user's event
    def test_cannot_view_other_user_event(self):
        response = self.client.get(self.other_detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    # 8. Prevent editing another user's event
    def test_cannot_edit_other_user_event(self):
        response = self.client.patch(
            self.other_detail_url,
            {"title": "Changed title"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

        self.other_event.refresh_from_db()

        self.assertEqual(
            self.other_event.title,
            "Microsoft Interview",
        )

    # 9. Prevent deleting another user's event
    def test_cannot_delete_other_user_event(self):
        response = self.client.delete(self.other_detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

        self.assertTrue(
            Event.objects.filter(id=self.other_event.id).exists()
        )

    # 10. Prevent linking another user's application
    def test_cannot_link_other_user_application(self):
        data = {
            "title": "Invalid Application Link",
            "event_type": "interview",
            "date": "2027-01-20",
            "time": "10:00:00",
            "all_day": False,
            "application": self.other_application.id,
        }

        response = self.client.post(
            self.list_url,
            data,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn("application", response.data)

    # 11. Reject timed events without a time
    def test_event_requires_time(self):
        data = {
            "title": "Missing Time",
            "event_type": "interview",
            "date": "2027-01-20",
            "all_day": False,
        }

        response = self.client.post(
            self.list_url,
            data,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn("time", response.data)

    # 12. Create an all-day event without a linked job
    def test_create_all_day_event(self):
        data = {
            "title": "Application Deadline",
            "event_type": "deadline",
            "date": "2027-01-25",
            "all_day": True,
        }

        response = self.client.post(
            self.list_url,
            data,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertIsNone(response.data["time"])
        self.assertIsNone(response.data["application"])

    # 13. Clear time when changing to an all-day event
    def test_change_to_all_day_event(self):
        response = self.client.patch(
            self.detail_url,
            {"all_day": True},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.event.refresh_from_db()

        self.assertTrue(self.event.all_day)
        self.assertIsNone(self.event.time)

    # 14. Keep the event when its application is deleted
    def test_event_remains_after_application_deleted(self):
        self.application.delete()

        self.event.refresh_from_db()

        self.assertIsNone(self.event.application)
