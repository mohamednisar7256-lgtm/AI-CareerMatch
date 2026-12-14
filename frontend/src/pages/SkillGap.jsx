
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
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

  return (
    <div className="skill-gap-page">

      <nav className="skill-gap-nav">
        <h2>Career<span>Match</span></h2>
        <Link to="/dashboard">Back to Dashboard</Link>
      </nav>

      <section className="skill-gap-header">
        <p>AI POWERED CAREER DEVELOPMENT</p>
        <h1>Skill Gap Analysis</h1>
        <span>
          Identify missing skills and improve your career opportunities.
        </span>
      </section>

      <section className="skill-gap-content">

        {loading && <p>Analyzing your skills...</p>}

        {message && (
          <div className="skill-message">
            <p>{message}</p>
            {message.includes('upload') && (
              <Link to="/upload-resume">Upload Resume</Link>
            )}
            {message.includes('Resume not found') && (
              <Link to="/upload-resume">Upload Resume Again</Link>
            )}
          </div>
        )}

        {!loading && !message && jobs.length === 0 && (
          <p>No job skill data available.</p>
        )}

        {jobs.map((job, index) => (
          <div className="skill-job-card" key={job.id || index}>

            <div className="skill-job-heading">
              <div>
                <h2>{job.title}</h2>
                <p>{job.company} • {job.location}</p>
              </div>

              <div className="skill-match">
                {job.match_percentage}%
                <span>Match</span>
              </div>
            </div>

            <div className="skill-section">
              <h3>Matched Skills</h3>

              <div className="skill-tags">
                {job.matched_skills?.length > 0 ? (
                  job.matched_skills.map((skill, i) => (
                    <span className="matched-tag" key={i}>
                      ✓ {skill}
                    </span>
                  ))
                ) : (
                  <p>No matched skills found.</p>
                )}
              </div>
            </div>

            <div className="skill-section">
              <h3>Missing Skills</h3>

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

            <div className="learning-tip">
              <h3>Learning Recommendation</h3>

              {job.missing_skills?.length > 0 ? (
                <p>
                  Focus on learning {job.missing_skills.join(', ')} to
                  improve your eligibility for this role.
                </p>
              ) : (
                <p>
                  Your current skills match all the listed job requirements.
                </p>
              )}
            </div>

            <div className="roadmap-button-section">
              <Link to="/learning-roadmap" className="roadmap-button">
                View Learning Roadmap →
              </Link>
            </div>

          </div>
        ))}

      </section>

    </div>
  )
}

export default SkillGap
