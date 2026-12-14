
from django.contrib import admin
from .models import Job, CandidateProfile, Resume


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ('title', 'company', 'location', 'experience')


@admin.register(CandidateProfile)
class CandidateProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'education', 'experience')


@admin.register(Resume)
class ResumeAdmin(admin.ModelAdmin):
    list_display = ('resume', 'uploaded_at')
