from django.db import migrations


def seed_builtin_statuses(apps, schema_editor):
    ApplicationStatus = apps.get_model("applications", "ApplicationStatus")
    statuses = [
        ("saved", "Saved", "wishlist"),
        ("awaiting_response", "Awaiting Response", "applications"),
        ("interview_scheduled", "Interview Scheduled", "applications"),
        ("first_interview", "First Interview", "applications"),
        ("second_interview", "Second Interview", "applications"),
        ("awaiting_result", "Awaiting Result", "applications"),
        ("offer_received", "Offer Received", "completed"),
        ("rejected", "Rejected", "completed"),
    ]

    for code, name, group in statuses:
        ApplicationStatus.objects.using(schema_editor.connection.alias).get_or_create(
            code=code,
            defaults={"name": name, "group": group, "user_id": None},
        )


class Migration(migrations.Migration):
    dependencies = [("applications", "0001_initial")]

    operations = [
        migrations.RunPython(seed_builtin_statuses, migrations.RunPython.noop),
    ]
    