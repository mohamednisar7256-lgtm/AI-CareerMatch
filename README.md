# AI CareerMatch – AI-Powered Career Recommendation Platform

AI CareerMatch is an intelligent career recommendation platform that analyzes users' resumes, identifies their skills, finds suitable job opportunities, and provides personalized learning roadmaps to improve their career opportunities.

## 🌟 Features

- **User Authentication:** Secure user registration and login using JWT authentication.
- **Resume Upload:** Upload PDF resumes for automated analysis.
- **AI Resume Analysis:** Extract skills and relevant information from uploaded resumes.
- **AI Job Matching:** Match candidate profiles with suitable job opportunities using TF-IDF and Cosine Similarity.
- **Skill Gap Analysis:** Identify missing skills required for selected jobs.
- **Learning Roadmap:** Generate learning recommendations based on identified skill gaps.
- **Analysis Report:** View resume analysis and job matching results.
- **User Profile:** Manage profiles and uploaded resumes.
- **Admin Dashboard:** Manage users, resumes, and job opportunities.

## 🛠️ Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Axios
- React Router
- Lucide React

### Backend
- Python
- Django
- Django REST Framework
- Simple JWT Authentication
- Scikit-learn
- PyPDF

### Database
- PostgreSQL

### Deployment
- Frontend: Vercel
- Backend: Render
- Resume Storage: Cloudinary

## 🧠 AI Methodology

AI CareerMatch uses Natural Language Processing techniques to compare resume content with job requirements.

- TF-IDF Vectorization
- Cosine Similarity
- Skill Matching
- Resume Text Extraction

The matching score combines skill matching and text similarity to recommend suitable job opportunities.

## 🚀 Live Demo

- **Frontend:** https://ai-career-match-mu.vercel.app
- **Backend API:** https://careermatch-backend-t9ou.onrender.com

## 📂 Project Structure

```text
AI-CareerMatch/
│
├── backend/
│   ├── config/
│   ├── jobs/
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/mohamednisar7256-lgtm/AI-CareerMatch.git
cd AI-CareerMatch
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

**Windows:**
```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run migrations:

```bash
python manage.py migrate
```

Start the backend server:

```bash
python manage.py runserver
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## 🎯 Project Objective

The main objective of AI CareerMatch is to simplify the job search process by helping students and job seekers understand their skills, discover suitable career opportunities, identify skill gaps, and follow personalized learning paths.

## 👨‍💻 Developer

**Mohamed Nisar**

AI & Data Science Student

## 📄 License

This project is developed for academic and educational purposes.
