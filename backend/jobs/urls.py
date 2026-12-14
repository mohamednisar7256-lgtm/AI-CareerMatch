
from django.urls import path

from .views import (
    RegisterView,
    LoginView,
    ResumeUploadView,
    JobRecommendationView,
    UserProfileView,
    ResumeHistoryView,
    ResumeDeleteView,
    AdminDashboardStatsView,
    AdminUserListView,
    AdminJobListCreateView,
    AdminJobDetailView,
    AdminUserDetailView,
    AdminUserResumeListView,
    AdminResumeDownloadView,
    AdminResumePreviewView
)

urlpatterns = [

    # Authentication
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),

    # Resume
    path('resume/upload/', ResumeUploadView.as_view(), name='resume-upload'),
    path('resume/history/', ResumeHistoryView.as_view(), name='resume-history'),
    path('resume/delete/<int:resume_id>/', ResumeDeleteView.as_view(), name='resume-delete'),

    # Jobs
    path('jobs/recommend/', JobRecommendationView.as_view(), name='job-recommend'),

    # User Profile
    path('profile/', UserProfileView.as_view(), name='user-profile'),

    # Admin Dashboard
    path('admin/dashboard-stats/', AdminDashboardStatsView.as_view(), name='admin-dashboard-stats'),
    path('admin/users/', AdminUserListView.as_view(), name='admin-users'),

    # Admin Job Management
    path('admin/jobs/', AdminJobListCreateView.as_view(), name='admin-jobs'),
    path('admin/jobs/<int:job_id>/', AdminJobDetailView.as_view(), name='admin-job-detail'),

    # Admin User Management
    path('admin/users/<int:user_id>/', AdminUserDetailView.as_view(), name='admin-user-detail'),
    path('admin/users/<int:user_id>/resumes/', AdminUserResumeListView.as_view(), name='admin-user-resumes'),

    # Admin Resume Download
    path('admin/resumes/<int:resume_id>/download/', AdminResumeDownloadView.as_view(), name='admin-resume-download'),

    # Admin Resume Preview
    path('admin/resumes/<int:resume_id>/preview/', AdminResumePreviewView.as_view(), name='admin-resume-preview'),
]
