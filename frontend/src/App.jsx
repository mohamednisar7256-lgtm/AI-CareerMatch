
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
    <div className="royal-home">

      <style>{`
        * {
          box-sizing: border-box;
        }

        .royal-home {
          min-height: 100vh;
          background: #080d19;
          color: #f8f4e9;
          font-family: 'Segoe UI', Arial, sans-serif;
        }

        .royal-home a {
          text-decoration: none;
        }

        .royal-nav {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 22px 8%;
          border-bottom: 1px solid rgba(212,175,55,.18);
          background: #080d19;
        }

        .royal-logo {
          font-size: 27px;
          font-weight: 800;
          color: #e6c875;
          letter-spacing: 1px;
        }

        .royal-logo span {
          color: white;
        }

        .royal-nav-links {
          display: flex;
          gap: 14px;
          align-items: center;
        }

        .royal-login,
        .royal-register {
          padding: 11px 23px;
          border-radius: 7px;
          font-weight: 700;
          transition: .3s;
        }

        .royal-login {
          color: #e6c875;
          border: 1px solid #b99a4b;
        }

        .royal-register {
          color: #111827;
          background: linear-gradient(135deg,#f5df9b,#c9a64d);
        }

        .royal-login:hover,
        .royal-register:hover {
          transform: translateY(-3px);
          box-shadow: 0 5px 20px rgba(212,175,55,.25);
        }

        .royal-hero {
          text-align: center;
          padding: 110px 20px 105px;
          background:
            radial-gradient(ellipse at 50% 30%,rgba(160,120,35,.20),transparent 55%),
            linear-gradient(180deg,#101a30,#080d19);
        }

        .royal-label {
          color: #e5c56d;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 4px;
          border: 1px solid rgba(212,175,55,.35);
          border-radius: 30px;
          padding: 11px 20px;
          display: inline-block;
        }

        .royal-hero h1 {
          max-width: 950px;
          margin: 30px auto 20px;
          font-size: clamp(40px,6vw,72px);
          line-height: 1.12;
          letter-spacing: -2px;
        }

        .royal-hero h1 span {
          color: #e6c875;
        }

        .royal-hero p {
          color: #b6c0d1;
          max-width: 690px;
          margin: 0 auto;
          font-size: 17px;
          line-height: 1.8;
        }

        .royal-actions {
          display: flex;
          justify-content: center;
          gap: 18px;
          margin-top: 35px;
          flex-wrap: wrap;
        }

        .royal-main-btn,
        .royal-outline-btn {
          display: inline-block;
          padding: 15px 29px;
          border-radius: 7px;
          font-weight: 800;
          transition: .3s;
        }

        .royal-main-btn {
          background: linear-gradient(135deg,#f5df9b,#c9a64d);
          color: #111827;
        }

        .royal-outline-btn {
          border: 1px solid #b99a4b;
          color: #e6c875;
        }

        .royal-main-btn:hover,
        .royal-outline-btn:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(212,175,55,.18);
        }

        .royal-features {
          padding: 75px 8%;
          background: #0a1020;
        }

        .royal-heading {
          text-align: center;
          margin-bottom: 45px;
        }

        .royal-heading small {
          color: #d8b75d;
          letter-spacing: 3px;
          font-weight: 700;
        }

        .royal-heading h2 {
          font-size: 36px;
          margin: 13px 0;
        }

        .royal-heading p {
          color: #98a5b8;
        }

        .royal-grid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 22px;
        }

        .royal-card {
          padding: 32px 27px;
          background: linear-gradient(145deg,#17233a,#101827);
          border: 1px solid rgba(212,175,55,.20);
          border-radius: 13px;
          transition: .3s;
        }

        .royal-card:hover {
          transform: translateY(-8px);
          border-color: #d8b75d;
          box-shadow: 0 15px 35px rgba(0,0,0,.3);
        }

        .royal-icon {
          font-size: 36px;
          margin-bottom: 20px;
        }

        .royal-card h3 {
          color: #f0d58a;
          font-size: 21px;
        }

        .royal-card p {
          color: #aab5c6;
          line-height: 1.7;
          min-height: 75px;
        }

        .royal-card a {
          color: #e6c875;
          font-weight: 700;
          display: inline-block;
          margin-top: 12px;
        }

        .royal-cta {
          margin: 65px 8%;
          padding: 55px 20px;
          text-align: center;
          border: 1px solid rgba(212,175,55,.35);
          border-radius: 15px;
          background: radial-gradient(ellipse at center,#26314a,#111827);
        }

        .royal-cta h2 {
          font-size: 32px;
          color: #f0d58a;
        }

        .royal-cta p {
          color: #bac4d3;
          margin-bottom: 28px;
        }

        .royal-footer {
          padding: 27px;
          text-align: center;
          background: #050914;
          border-top: 1px solid rgba(212,175,55,.18);
          color: #8995a8;
        }

        @media(max-width:800px) {
          .royal-grid {
            grid-template-columns: 1fr;
          }

          .royal-nav {
            padding: 18px 5%;
          }

          .royal-features {
            padding: 55px 6%;
          }

          .royal-hero {
            padding: 80px 18px;
          }

          .royal-hero h1 {
            letter-spacing: -1px;
          }
        }

        @media(max-width:430px) {
          .royal-logo {
            font-size: 21px;
          }

          .royal-login,
          .royal-register {
            padding: 9px 13px;
            font-size: 13px;
          }
        }
      `}</style>

      <nav className="royal-nav">
        <Link to="/" className="royal-logo">
          ✦ Career<span>Match</span>
        </Link>

        <div className="royal-nav-links">
          <Link to="/login" className="royal-login">
            Login
          </Link>

          <Link to="/register" className="royal-register">
            Register
          </Link>
        </div>
      </nav>

      <section className="royal-hero">
        <div className="royal-label">
          ✦ INTELLIGENT CAREER PLATFORM ✦
        </div>

        <h1>
          Discover Your Potential.
          <br />
          <span>Define Your Future.</span>
        </h1>

        <p>
          Your career deserves more than guesswork.
          Let Artificial Intelligence analyze your skills,
          discover opportunities and guide your professional journey.
        </p>

        <div className="royal-actions">
          <Link to="/register" className="royal-main-btn">
            Begin Your Journey →
          </Link>

          <Link to="/login" className="royal-outline-btn">
            Explore Your Account
          </Link>
        </div>
      </section>

      <section className="royal-features">
        <div className="royal-heading">
          <small>THE CAREERMATCH EXPERIENCE</small>

          <h2>Powerful Tools. Smarter Careers.</h2>

          <p>
            Everything you need to move closer to your dream career.
          </p>
        </div>

        <div className="royal-grid">

          <div className="royal-card">
            <div className="royal-icon">📄</div>
            <h3>Resume Intelligence</h3>
            <p>
              Analyze your resume and discover the skills hidden in your experience.
            </p>
            <Link to="/upload-resume">Analyze Resume →</Link>
          </div>

          <div className="royal-card">
            <div className="royal-icon">💼</div>
            <h3>Smart Job Matching</h3>
            <p>
              Discover career opportunities that match your skills and professional profile.
            </p>
            <Link to="/dashboard">Discover Jobs →</Link>
          </div>

          <div className="royal-card">
            <div className="royal-icon">📊</div>
            <h3>Skill Gap Intelligence</h3>
            <p>
              Identify missing skills and understand what employers are looking for.
            </p>
            <Link to="/skill-gap">Explore Skill Gaps →</Link>
          </div>

          <div className="royal-card">
            <div className="royal-icon">🎯</div>
            <h3>Learning Roadmap</h3>
            <p>
              Follow a structured roadmap and develop the skills your career needs.
            </p>
            <Link to="/learning-roadmap">Start Learning →</Link>
          </div>

          <div className="royal-card">
            <div className="royal-icon">📈</div>
            <h3>AI Analysis Report</h3>
            <p>
              Review your resume analysis and understand your job matching results.
            </p>
            <Link to="/analysis-report">View Report →</Link>
          </div>

          <div className="royal-card">
            <div className="royal-icon">👤</div>
            <h3>Personal Profile</h3>
            <p>
              Manage your profile and access your uploaded resume history.
            </p>
            <Link to="/profile">View Profile →</Link>
          </div>

        </div>
      </section>

      <section className="royal-cta">
        <h2>Your Future Starts Here.</h2>

        <p>
          Take the first step towards a smarter career journey.
        </p>

        <Link to="/register" className="royal-main-btn">
          Create Your Free Account →
        </Link>
      </section>

      <footer className="royal-footer">
        © 2026 CareerMatch | AI-Powered Career Platform
      </footer>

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
