
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Target,
  BookOpen,
  BrainCircuit,
  TrendingUp,
  ShieldCheck
} from 'lucide-react'
import './SkillGap.css'

function SkillGap() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    const resumeId = localStorage.getItem('resume_id')

    if (!token) {
      navigate('/login')
      return
    }

    if (!resumeId) {
      setMessage('Please upload your resume first.')
      setLoading(false)
      return
    }

    const fetchSkills = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/jobs/recommend/?resume_id=${resumeId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        setJobs(response.data.recommendations || [])
      } catch (error) {
        console.error(
          'SKILL GAP ERROR:',
          error.response?.data || error.message
        )

        if (error.response?.status === 401) {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          localStorage.removeItem('resume_id')
          navigate('/login')
          return
        }

        if (error.response?.status === 404) {
          setMessage('Resume not found. Please upload your resume again.')
          return
        }

        setMessage('Unable to load skill gap analysis.')
      } finally {
        setLoading(false)
      }
    }

    fetchSkills()
  }, [navigate])

  const totalMatched = jobs.reduce(
    (total, job) => total + (job.matched_skills?.length || 0),
    0
  )

  const totalMissing = jobs.reduce(
    (total, job) => total + (job.missing_skills?.length || 0),
    0
  )

  const averageMatch = jobs.length
    ? Math.round(
        jobs.reduce(
          (total, job) => total + (Number(job.match_percentage) || 0),
          0
        ) / jobs.length
      )
    : 0

  return (
    <div className="skill-gap-page">

      {/* Navigation */}
      <nav className="skill-gap-nav">
        <h2>
          Career<span>Match</span>
        </h2>

        <Link to="/dashboard">
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
      </nav>

      {/* Header */}
      <section className="skill-gap-header">
        <div className="skill-header-icon">
          <BrainCircuit size={30} />
        </div>

        <p>AI POWERED CAREER DEVELOPMENT</p>

        <h1>Skill Gap Analysis</h1>

        <span>
          Discover your strengths, identify missing skills and build
          your future with AI-powered insights.
        </span>
      </section>

      <section className="skill-gap-content">

        {/* Statistics */}
        {!loading && !message && jobs.length > 0 && (
          <div className="skill-overview">

            <div className="skill-stat-card">
              <div className="skill-stat-icon">
                <Target size={22} />
              </div>
              <p>Average Match</p>
              <h2>{averageMatch}%</h2>
              <span>Across recommended jobs</span>
            </div>

            <div className="skill-stat-card">
              <div className="skill-stat-icon green">
                <CheckCircle2 size={22} />
              </div>
              <p>Matched Skills</p>
              <h2>{totalMatched}</h2>
              <span>Your existing strengths</span>
            </div>

            <div className="skill-stat-card">
              <div className="skill-stat-icon gold">
                <TrendingUp size={22} />
              </div>
              <p>Missing Skills</p>
              <h2>{totalMissing}</h2>
              <span>Areas to improve</span>
            </div>

            <div className="skill-stat-card">
              <div className="skill-stat-icon">
                <BookOpen size={22} />
              </div>
              <p>Job Matches</p>
              <h2>{jobs.length}</h2>
              <span>Recommended opportunities</span>
            </div>

          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="skill-loading">
            <div className="skill-loader"></div>
            <h3>Analyzing Your Skills</h3>
            <p>Our AI is checking your resume against job requirements.</p>
          </div>
        )}

        {/* Error Message */}
        {message && (
          <div className="skill-message">
            <Sparkles size={30} />
            <h3>Let's Get Started</h3>
            <p>{message}</p>

            {(message.includes('upload') ||
              message.includes('Resume not found')) && (
              <Link to="/upload-resume">
                Upload Resume <ArrowRight size={16} />
              </Link>
            )}

            {message.includes('login') && (
              <Link to="/login">Login</Link>
            )}
          </div>
        )}

        {/* Empty State */}
        {!loading && !message && jobs.length === 0 && (
          <div className="skill-message">
            <BrainCircuit size={32} />
            <h3>No Job Skill Data Available</h3>
            <p>Please try again after uploading your resume.</p>
            <Link to="/upload-resume">
              Upload Resume <ArrowRight size={16} />
            </Link>
          </div>
        )}

        {/* Job Cards */}
        {!loading && !message && jobs.map((job, index) => (
          <div
            className="skill-job-card"
            key={job.id || index}
            style={{ animationDelay: `${index * 0.12}s` }}
          >

            <div className="skill-job-heading">

              <div className="skill-job-title">
                <span className="skill-job-label">
                  <Sparkles size={13} />
                  AI RECOMMENDED ROLE
                </span>

                <h2>{job.title}</h2>

                <p>
                  {job.company} <span>•</span> {job.location}
                </p>
              </div>

              <div className="skill-match">
                {job.match_percentage ?? 0}%
                <span>AI MATCH</span>
              </div>

            </div>

            {/* Match Progress */}
            <div className="skill-progress-section">
              <div className="skill-progress-heading">
                <span>Overall Career Match</span>
                <strong>{job.match_percentage ?? 0}%</strong>
              </div>

              <div className="skill-progress-track">
                <div
                  className="skill-progress-fill"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, Number(job.match_percentage) || 0)
                    )}%`
                  }}
                ></div>
              </div>
            </div>

            {/* Matched Skills */}
            <div className="skill-section">
              <h3>
                <CheckCircle2 size={19} />
                Your Matched Skills
              </h3>

              <div className="skill-tags">
                {job.matched_skills?.length > 0 ? (
                  job.matched_skills.map((skill, i) => (
                    <span className="matched-tag" key={i}>
                      <CheckCircle2 size={14} />
                      {skill}
                    </span>
                  ))
                ) : (
                  <p>No matched skills found.</p>
                )}
              </div>
            </div>

            {/* Missing Skills */}
            <div className="skill-section">
              <h3>
                <Target size={19} />
                Skills You Need to Learn
              </h3>

              <div className="skill-tags">
                {job.missing_skills?.length > 0 ? (
                  job.missing_skills.map((skill, i) => (
                    <span className="missing-tag" key={i}>
                      + {skill}
                    </span>
                  ))
                ) : (
                  <p>No missing skills. Great job!</p>
                )}
              </div>
            </div>

            {/* Learning Recommendation */}
            <div className="learning-tip">
              <div className="learning-tip-icon">
                <BrainCircuit size={23} />
              </div>

              <div>
                <h3>AI Learning Recommendation</h3>

                {job.missing_skills?.length > 0 ? (
                  <p>
                    Focus on learning {job.missing_skills.join(', ')} to
                    improve your eligibility for this role.
                  </p>
                ) : (
                  <p>
                    Your current skills match all the listed job requirements.
                    Keep improving your knowledge!
                  </p>
                )}
              </div>
            </div>

            {/* Roadmap */}
            <div className="roadmap-button-section">
              <Link to="/learning-roadmap" className="roadmap-button">
                <BookOpen size={17} />
                View Learning Roadmap
                <ArrowRight size={17} />
              </Link>
            </div>

          </div>
        ))}

        {/* Footer */}
        {!loading && !message && jobs.length > 0 && (
          <div className="skill-footer-note">
            <ShieldCheck size={18} />
            <span>
              AI-powered insights based on your uploaded resume and job requirements.
            </span>
          </div>
        )}

      </section>
    </div>
  )
}

export default SkillGap
