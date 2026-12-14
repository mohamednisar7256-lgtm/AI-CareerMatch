
import { Routes, Route, Link, Navigate } from 'react-router-dom'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import ResumeUpload from './pages/ResumeUpload'
import SkillGap from './pages/SkillGap'
import LearningRoadmap from './pages/LearningRoadmap'
import AnalysisReport from './pages/AnalysisReport'
import Profile from './pages/Profile'
import AdminDashboard from './pages/AdminDashboard'

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('access_token')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return children
}

function AdminRoute({ children }) {
  const token = localStorage.getItem('access_token')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return children
}

function Home() {
  return (
    <div>
      <h1>Welcome to CareerMatch!</h1>
      <p>Discover jobs that match your skills and build your career.</p>

      <h3>Resume Analysis</h3>
      <p>Upload your resume and analyze your skills.</p>
      <Link to="/upload-resume">Upload Resume</Link>

      <h3>Job Recommendations</h3>
      <p>Find jobs based on your resume skills.</p>
      <Link to="/dashboard">Explore Jobs</Link>

      <h3>Skill Gap Analysis</h3>
      <Link to="/skill-gap">View Skill Gaps</Link>

      <h3>My Profile</h3>
      <Link to="/profile">View Profile</Link>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/upload-resume"
        element={
          <ProtectedRoute>
            <ResumeUpload />
          </ProtectedRoute>
        }
      />

      <Route
        path="/skill-gap"
        element={
          <ProtectedRoute>
            <SkillGap />
          </ProtectedRoute>
        }
      />

      <Route
        path="/learning-roadmap"
        element={
          <ProtectedRoute>
            <LearningRoadmap />
          </ProtectedRoute>
        }
      />

      <Route
        path="/analysis-report"
        element={
          <ProtectedRoute>
            <AnalysisReport />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin-dashboard"
        element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        }
      />
    </Routes>
  )
}

export default App
