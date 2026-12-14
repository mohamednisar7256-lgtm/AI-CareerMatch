
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import './Dashboard.css'

function Dashboard() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const navigate = useNavigate()

  useEffect(() => {
    const resumeId = localStorage.getItem('resume_id')
    const token = localStorage.getItem('access_token')

    if (!token) {
      setMessage('Please login to continue.')
      return
    }

    if (!resumeId) {
      setMessage('Please upload your resume to see job recommendations.')
      return
    }

    const fetchJobs = async () => {
      setLoading(true)
      setMessage('')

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
          'JOB ERROR:',
          error.response?.data || error.message
        )

        if (error.response?.status === 401) {
          setMessage('Session expired. Please login again.')

          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          localStorage.removeItem('resume_id')

          navigate('/login')
        } else if (error.response?.status === 404) {
          setMessage('Resume not found. Please upload your resume again.')
          localStorage.removeItem('resume_id')
        } else {
          setMessage('Unable to load job recommendations.')
        }

      } finally {
        setLoading(false)
      }
    }

    fetchJobs()
  }, [navigate])

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('resume_id')
    localStorage.removeItem('username')
    localStorage.removeItem('user_email')

    setJobs([])
    navigate('/login')
  }

  return (
    <div className="dashboard">

      <nav className="dashboard-nav">
        <h2>Career<span>Match</span></h2>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </nav>

      <section className="dashboard-welcome">
        <p className="dashboard-tag">AI POWERED CAREER PLATFORM</p>
        <h1>Welcome to CareerMatch!</h1>
        <p>Discover jobs that match your skills and build your career.</p>
      </section>

      <section className="dashboard-cards">

        <div className="dashboard-card">
          <h3>Resume Analysis</h3>
          <p>Upload your resume and analyze your skills.</p>
          <Link to="/upload-resume">
            <button>Upload Resume</button>
          </Link>
        </div>

        <div className="dashboard-card">
          <h3>Job Recommendations</h3>
          <p>Find jobs that match your resume skills.</p>
          <a href="#job-results">
            <button>Explore Jobs</button>
          </a>
        </div>

        <div className="dashboard-card">
          <h3>Skill Gap Analysis</h3>
          <p>Identify missing skills and improve your career.</p>
          <Link to="/skill-gap">
            <button>View Skills</button>
          </Link>
        </div>

        <div className="dashboard-card">
          <h3>Learning Roadmap</h3>
          <p>Follow a learning path to develop your missing skills.</p>
          <Link to="/learning-roadmap">
            <button>Start Learning</button>
          </Link>
        </div>

        <div className="dashboard-card">
          <h3>Analysis Report</h3>
          <p>View your resume analysis and job match summary.</p>
          <Link to="/analysis-report">
            <button>View Report</button>
          </Link>
        </div>

      </section>

      <section className="job-results" id="job-results">

        <h2>Recommended Jobs</h2>

        {loading && <p>Finding matching jobs...</p>}

        {message && (
          <div className="empty-message">
            <p>{message}</p>

            {message.toLowerCase().includes('login') ? (
              <Link to="/login">Login</Link>
            ) : (
              <Link to="/upload-resume">Upload Resume</Link>
            )}
          </div>
        )}

        {!loading && !message && jobs.length === 0 && (
          <p>No matching jobs found. Please try another resume.</p>
        )}

        <div className="job-list">

          {jobs.map((job, index) => (
            <div className="job-card" key={job.id || index}>

              <h3>{job.title}</h3>

              <p>
                <strong>Company:</strong> {job.company}
              </p>

              <p>
                <strong>Location:</strong> {job.location}
              </p>

              <p>{job.description}</p>

              <div className="ai-match-details">
                <h3>Overall AI Match: {job.match_percentage}%</h3>

                <div className="match-score">
                  <p>
                    <strong>Skill Match:</strong>{' '}
                    {job.skill_match_percentage ?? 0}%
                  </p>

                  <progress
                    value={job.skill_match_percentage ?? 0}
                    max="100"
                  />
                </div>

                <div className="match-score">
                  <p>
                    <strong>Text Similarity:</strong>{' '}
                    {job.text_similarity_percentage ?? 0}%
                  </p>

                  <progress
                    value={job.text_similarity_percentage ?? 0}
                    max="100"
                  />
                </div>
              </div>

              <p>
                <strong>Matched Skills:</strong>{' '}
                {job.matched_skills?.join(', ') || 'None'}
              </p>

              <p>
                <strong>Missing Skills:</strong>{' '}
                {job.missing_skills?.join(', ') || 'None'}
              </p>

            </div>
          ))}

        </div>

      </section>

    </div>
  )
}

export default Dashboard
