
import os

from django.db import migrations


def promote_admin(apps, schema_editor):
    User = apps.get_model("auth", "User")

    email = os.environ.get("DJANGO_ADMIN_EMAIL", "").strip()

    if not email:
        raise RuntimeError("DJANGO_ADMIN_EMAIL is missing.")

    user = User.objects.get(email__iexact=email)
    user.is_staff = True
    user.is_superuser = True
    user.save(update_fields=["is_staff", "is_superuser"])


class Migration(migrations.Migration):

    dependencies = [
        ("jobs", "0003_resume_user"),
    ]

    operations = [
        migrations.RunPython(promote_admin, migrations.RunPython.noop),
    ]
