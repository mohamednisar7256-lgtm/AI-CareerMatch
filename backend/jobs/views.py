
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser

from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.shortcuts import get_object_or_404
from django.http import FileResponse

from rest_framework_simplejwt.tokens import RefreshToken
from pypdf import PdfReader

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from .serializers import RegisterSerializer, ResumeSerializer
from .models import Resume, Job


# =====================================
# AI JOB MATCHING FUNCTION
# =====================================

def calculate_job_match(resume_text, resume_skills, job):

    required_skills = [
        skill.strip().lower()
        for skill in job.required_skills.split(',')
        if skill.strip()
    ]

    matched_skills = [
        skill for skill in required_skills
        if skill in resume_skills
    ]

    missing_skills = [
        skill for skill in required_skills
        if skill not in resume_skills
    ]

    skill_score = (
        len(matched_skills) / len(required_skills) * 100
        if required_skills else 0
    )

    job_text = (
        job.title + ' ' +
        job.description + ' ' +
        job.required_skills
    )

    similarity_score = 0

    if resume_text.strip() and job_text.strip():
        try:
            vectorizer = TfidfVectorizer(
                stop_words='english',
                ngram_range=(1, 2)
            )

            tfidf_matrix = vectorizer.fit_transform([
                resume_text,
                job_text
            ])

            similarity_score = (
                cosine_similarity(
                    tfidf_matrix[0:1],
                    tfidf_matrix[1:2]
                )[0][0] * 100
            )

        except ValueError:
            similarity_score = 0

    final_score = round(
        (skill_score * 0.7) + (similarity_score * 0.3)
    )

    return {
        'required_skills': required_skills,
        'matched_skills': matched_skills,
        'missing_skills': missing_skills,
        'match_percentage': min(final_score, 100),
        'skill_match_percentage': round(skill_score),
        'text_similarity_percentage': round(similarity_score)
    }


# =====================================
# USER REGISTRATION
# =====================================

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


# =====================================
# USER LOGIN WITH JWT
# =====================================

class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):

        email = request.data.get('email')
        password = request.data.get('password')

        if not email or not password:
            return Response(
                {'error': 'Email and password are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        users = User.objects.filter(
            email__iexact=email.strip()
        )

        for user in users:

            authenticated_user = authenticate(
                username=user.username,
                password=password
            )

            if authenticated_user is not None:

                refresh = RefreshToken.for_user(
                    authenticated_user
                )

                return Response({
                    'message': 'Login successful',
                    'username': user.username,
                    'email': user.email,
                    'is_staff': user.is_staff,
                    'access': str(refresh.access_token),
                    'refresh': str(refresh)
                }, status=status.HTTP_200_OK)

        return Response(
            {'error': 'Invalid email or password'},
            status=status.HTTP_401_UNAUTHORIZED
        )


# =====================================
# RESUME UPLOAD
# =====================================

class ResumeUploadView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):

        serializer = ResumeSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                {'error': serializer.errors},
                status=status.HTTP_400_BAD_REQUEST
            )

        resume_file = serializer.validated_data['resume']

        try:

            reader = PdfReader(resume_file)

            if reader.is_encrypted:
                return Response(
                    {
                        'error':
                        'Password-protected PDFs are not supported.'
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            extracted_text = ''

            for page in reader.pages:
                extracted_text += page.extract_text() or ''

            if not extracted_text.strip():
                return Response(
                    {
                        'error':
                        'No readable text found in this PDF.'
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            skill_list = [
                'Python', 'SQL', 'Java', 'C', 'C++',
                'JavaScript', 'HTML', 'CSS', 'React',
                'Django', 'Machine Learning', 'Deep Learning',
                'Data Science', 'NumPy', 'Pandas', 'Power BI',
                'Excel', 'AWS', 'Git', 'Linux',
                'Scikit-learn', 'Data Visualization'
            ]

            found_skills = []

            resume_text_lower = extracted_text.lower()

            for skill in skill_list:
                if skill.lower() in resume_text_lower:
                    found_skills.append(skill)

            resume_file.seek(0)

            resume = Resume.objects.create(
                user=request.user,
                resume=resume_file,
                extracted_text=extracted_text,
                skills=', '.join(found_skills)
            )

            return Response({
                'message': 'Resume analyzed successfully!',
                'resume_id': resume.id,
                'skills': found_skills,
                'total_skills': len(found_skills),
                'extracted_text_length': len(extracted_text)
            }, status=status.HTTP_201_CREATED)

        except Exception as error:
            return Response(
                {
                    'error':
                    f'PDF analysis failed: {str(error)}'
                },
                status=status.HTTP_400_BAD_REQUEST
            )


# =====================================
# AI JOB RECOMMENDATIONS
# =====================================

class JobRecommendationView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        resume_id = request.query_params.get('resume_id')

        if not resume_id:
            return Response(
                {'error': 'Resume ID is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            resume = Resume.objects.get(
                id=resume_id,
                user=request.user
            )

        except Resume.DoesNotExist:
            return Response(
                {'error': 'Resume not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        resume_skills = [
            skill.strip().lower()
            for skill in resume.skills.split(',')
            if skill.strip()
        ]

        jobs = Job.objects.all()

        recommendations = []

        for job in jobs:

            result = calculate_job_match(
                resume.extracted_text,
                resume_skills,
                job
            )

            recommendations.append({
                'id': job.id,
                'title': job.title,
                'company': job.company,
                'location': job.location,
                'description': job.description,
                'required_skills': result['required_skills'],
                'matched_skills': result['matched_skills'],
                'missing_skills': result['missing_skills'],
                'match_percentage': result['match_percentage'],
                'skill_match_percentage': result['skill_match_percentage'],
                'text_similarity_percentage': result['text_similarity_percentage']
            })

        recommendations.sort(
            key=lambda item: item['match_percentage'],
            reverse=True
        )

        return Response({
            'resume_id': resume.id,
            'resume_skills': resume_skills,
            'total_jobs': len(recommendations),
            'matching_method': 'TF-IDF + Cosine Similarity',
            'recommendations': recommendations
        }, status=status.HTTP_200_OK)


# =====================================
# USER PROFILE
# =====================================

class UserProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        user = request.user

        total_resumes = Resume.objects.filter(
            user=user
        ).count()

        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'date_joined': user.date_joined,
            'total_resumes': total_resumes
        }, status=status.HTTP_200_OK)


# =====================================
# USER RESUME HISTORY
# =====================================

class ResumeHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        resumes = Resume.objects.filter(
            user=request.user
        ).order_by('-uploaded_at')

        resume_list = []

        for resume in resumes:

            resume_list.append({
                'id': resume.id,
                'file_name': resume.resume.name.split('/')[-1],
                'skills': [
                    skill.strip()
                    for skill in resume.skills.split(',')
                    if skill.strip()
                ],
                'education': resume.education,
                'experience': resume.experience,
                'uploaded_at': resume.uploaded_at
            })

        return Response({
            'total_resumes': len(resume_list),
            'resumes': resume_list
        }, status=status.HTTP_200_OK)


# =====================================
# DELETE USER RESUME
# =====================================

class ResumeDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, resume_id):

        resume = get_object_or_404(
            Resume,
            id=resume_id,
            user=request.user
        )

        if resume.resume:
            resume.resume.delete(save=False)

        resume.delete()

        return Response({
            'message': 'Resume deleted successfully!'
        }, status=status.HTTP_200_OK)


# =====================================
# ADMIN DASHBOARD STATISTICS
# =====================================

class AdminDashboardStatsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):

        return Response({
            'total_users': User.objects.filter(
                is_staff=False,
                is_superuser=False
            ).count(),

            'total_resumes': Resume.objects.count(),

            'total_jobs': Job.objects.count(),

            'total_admins': User.objects.filter(
                is_staff=True
            ).count()

        }, status=status.HTTP_200_OK)


# =====================================
# ADMIN - REGISTERED USERS
# =====================================

class AdminUserListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):

        users = User.objects.filter(
            is_staff=False,
            is_superuser=False
        ).order_by('-date_joined')

        user_list = []

        for user in users:

            user_list.append({
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'date_joined': user.date_joined,
                'total_resumes': Resume.objects.filter(
                    user=user
                ).count()
            })

        return Response({
            'total_users': len(user_list),
            'users': user_list
        }, status=status.HTTP_200_OK)


# =====================================
# ADMIN - VIEW AND ADD JOBS
# =====================================

class AdminJobListCreateView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):

        jobs = Job.objects.all().order_by('-created_at')

        job_list = []

        for job in jobs:

            job_list.append({
                'id': job.id,
                'title': job.title,
                'company': job.company,
                'location': job.location,
                'description': job.description,
                'required_skills': job.required_skills,
                'experience': job.experience,
                'created_at': job.created_at
            })

        return Response({
            'total_jobs': len(job_list),
            'jobs': job_list
        }, status=status.HTTP_200_OK)

    def post(self, request):

        required_fields = [
            'title',
            'company',
            'location',
            'description',
            'required_skills'
        ]

        for field in required_fields:

            if not request.data.get(field):
                return Response(
                    {'error': f'{field} is required'},
                    status=status.HTTP_400_BAD_REQUEST
                )

        job = Job.objects.create(
            title=request.data['title'],
            company=request.data['company'],
            location=request.data['location'],
            description=request.data['description'],
            required_skills=request.data['required_skills'],
            experience=request.data.get('experience', 0)
        )

        return Response({
            'message': 'Job added successfully!',
            'job_id': job.id
        }, status=status.HTTP_201_CREATED)


# =====================================
# ADMIN - UPDATE AND DELETE JOBS
# =====================================

class AdminJobDetailView(APIView):
    permission_classes = [IsAdminUser]

    def put(self, request, job_id):
        return self.update_job(request, job_id)

    def patch(self, request, job_id):
        return self.update_job(request, job_id)

    def update_job(self, request, job_id):

        job = get_object_or_404(
            Job,
            id=job_id
        )

        allowed_fields = [
            'title',
            'company',
            'location',
            'description',
            'required_skills',
            'experience'
        ]

        for field in allowed_fields:

            if field in request.data:
                setattr(job, field, request.data[field])

        job.save()

        return Response({
            'message': 'Job updated successfully!'
        }, status=status.HTTP_200_OK)

    def delete(self, request, job_id):

        job = get_object_or_404(
            Job,
            id=job_id
        )

        job.delete()

        return Response({
            'message': 'Job deleted successfully!'
        }, status=status.HTTP_200_OK)


# =====================================
# ADMIN - USER DETAILS AND DELETE
# =====================================

class AdminUserDetailView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request, user_id):

        user = get_object_or_404(
            User,
            id=user_id,
            is_staff=False,
            is_superuser=False
        )

        resumes = Resume.objects.filter(
            user=user
        ).order_by('-uploaded_at')

        resume_list = []

        for resume in resumes:

            resume_list.append({
                'id': resume.id,
                'file_name': resume.resume.name.split('/')[-1],
                'skills': [
                    skill.strip()
                    for skill in resume.skills.split(',')
                    if skill.strip()
                ],
                'education': resume.education,
                'experience': resume.experience,
                'uploaded_at': resume.uploaded_at
            })

        return Response({
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'date_joined': user.date_joined,
                'total_resumes': len(resume_list)
            },
            'resumes': resume_list
        }, status=status.HTTP_200_OK)

    def delete(self, request, user_id):

        user = get_object_or_404(
            User,
            id=user_id,
            is_staff=False,
            is_superuser=False
        )

        resumes = Resume.objects.filter(
            user=user
        )

        for resume in resumes:
            if resume.resume:
                resume.resume.delete(save=False)

        username = user.username
        user.delete()

        return Response({
            'message':
            f'User {username} and their resumes deleted successfully.'
        }, status=status.HTTP_200_OK)


# =====================================
# ADMIN - USER RESUME HISTORY
# =====================================

class AdminUserResumeListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request, user_id):

        user = get_object_or_404(
            User,
            id=user_id,
            is_staff=False,
            is_superuser=False
        )

        resumes = Resume.objects.filter(
            user=user
        ).order_by('-uploaded_at')

        resume_list = []

        for resume in resumes:

            resume_list.append({
                'id': resume.id,
                'file_name': resume.resume.name.split('/')[-1],
                'skills': [
                    skill.strip()
                    for skill in resume.skills.split(',')
                    if skill.strip()
                ],
                'education': resume.education,
                'experience': resume.experience,
                'uploaded_at': resume.uploaded_at
            })

        return Response({
            'username': user.username,
            'total_resumes': len(resume_list),
            'resumes': resume_list
        }, status=status.HTTP_200_OK)


# =====================================
# ADMIN - DOWNLOAD USER RESUME PDF
# =====================================

class AdminResumeDownloadView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request, resume_id):

        resume = get_object_or_404(
            Resume,
            id=resume_id,
            user__is_staff=False,
            user__is_superuser=False
        )

        if not resume.resume:
            return Response(
                {'error': 'Resume file not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        try:
            file = resume.resume.open('rb')

            file_name = resume.resume.name.split('/')[-1]

            return FileResponse(
                file,
                as_attachment=True,
                filename=file_name,
                content_type='application/pdf'
            )

        except FileNotFoundError:
            return Response(
                {'error': 'Resume file does not exist.'},
                status=status.HTTP_404_NOT_FOUND
            )


# =====================================
# ADMIN - PREVIEW USER RESUME PDF
# =====================================

class AdminResumePreviewView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request, resume_id):

        resume = get_object_or_404(
            Resume,
            id=resume_id,
            user__is_staff=False,
            user__is_superuser=False
        )

        if not resume.resume:
            return Response(
                {'error': 'Resume file not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        try:
            file = resume.resume.open('rb')

            file_name = resume.resume.name.split('/')[-1]

            return FileResponse(
                file,
                as_attachment=False,
                filename=file_name,
                content_type='application/pdf'
            )

        except FileNotFoundError:
            return Response(
                {'error': 'Resume file does not exist.'},
                status=status.HTTP_404_NOT_FOUND
            )
