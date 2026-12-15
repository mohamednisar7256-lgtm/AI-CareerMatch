
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import './Dashboard.css'

function Dashboard() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const navigate = useNavigate()
  const username = localStorage.getItem('username') || 'Career Explorer'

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
        console.error('JOB ERROR:', error.response?.data || error.message)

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

  const averageMatch = jobs.length
    ? Math.round(
        jobs.reduce((total, job) => total + Number(job.match_percentage || 0), 0) /
        jobs.length
      )
    : 0

  const topMatch = jobs.length
    ? Math.max(...jobs.map(job => Number(job.match_percentage || 0)))
    : 0

  return (
    <div className="dashboard royal-dashboard">

      <div className="royal-background">
        <span className="royal-orb orb-one"></span>
        <span className="royal-orb orb-two"></span>
        <span className="royal-orb orb-three"></span>
      </div>

      <nav className="dashboard-nav">
        <Link to="/dashboard" className="dashboard-brand">
          <span className="brand-crown">♛</span>
          Career<span>Match</span>
        </Link>

        <div className="dashboard-nav-right">
          <span className="welcome-user">
            <span className="user-dot"></span>
            {username}
          </span>

          <button className="logout-btn" onClick={handleLogout}>
            <span>↪</span> Logout
          </button>
        </div>
      </nav>

      <main className="dashboard-main">

        <section className="dashboard-welcome">
          <div className="welcome-content">
            <p className="dashboard-tag">
              <span>✦</span> AI POWERED CAREER PLATFORM
            </p>

            <h1>
              Welcome back,
              <span> {username}!</span>
            </h1>

            <p className="welcome-description">
              Your next career opportunity starts here.
              Discover jobs, analyze your skills and build your future with AI.
            </p>

            <div className="welcome-actions">
              <Link to="/upload-resume" className="royal-primary-btn">
                Upload Resume <span>→</span>
              </Link>

              <a href="#job-results" className="royal-secondary-btn">
                Explore Jobs ↓
              </a>
            </div>
          </div>

          <div className="welcome-emblem">
            <div className="emblem-ring">
              <div className="emblem-inner">
                <span>♛</span>
                <small>YOUR FUTURE</small>
              </div>
            </div>
            <span className="emblem-star star-one">✦</span>
            <span className="emblem-star star-two">✧</span>
            <span className="emblem-star star-three">✦</span>
          </div>
        </section>

        <section className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon">✧</div>
            <div>
              <p>Recommended Jobs</p>
              <h2>{jobs.length}</h2>
              <span>AI matched opportunities</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">◎</div>
            <div>
              <p>Average AI Match</p>
              <h2>{averageMatch}%</h2>
              <span>Across recommended jobs</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">♛</div>
            <div>
              <p>Best Job Match</p>
              <h2>{topMatch}%</h2>
              <span>Your highest matching score</span>
            </div>
          </div>
        </section>

        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <p className="section-eyebrow">YOUR CAREER TOOLS</p>
              <h2>Explore Your <span>Career Hub</span></h2>
              <p>Everything you need to move forward in your career.</p>
            </div>
            <span className="heading-decoration">✦</span>
          </div>

          <div className="dashboard-cards">

            <div className="dashboard-card">
              <div className="card-icon">📄</div>
              <span className="card-number">01</span>
              <h3>Resume Analysis</h3>
              <p>Upload your resume and let AI identify your skills and experience.</p>
              <Link to="/upload-resume" className="card-link">
                Upload Resume <span>→</span>
              </Link>
            </div>

            <div className="dashboard-card">
              <div className="card-icon">💼</div>
              <span className="card-number">02</span>
              <h3>Job Recommendations</h3>
              <p>Discover career opportunities based on your resume and skills.</p>
              <a href="#job-results" className="card-link">
                Explore Jobs <span>→</span>
              </a>
            </div>

            <div className="dashboard-card">
              <div className="card-icon">🎯</div>
              <span className="card-number">03</span>
              <h3>Skill Gap Analysis</h3>
              <p>Identify missing skills and understand what you need to improve.</p>
              <Link to="/skill-gap" className="card-link">
                View Skills <span>→</span>
              </Link>
            </div>

            <div className="dashboard-card">
              <div className="card-icon">🚀</div>
              <span className="card-number">04</span>
              <h3>Learning Roadmap</h3>
              <p>Follow a learning path to develop your skills step by step.</p>
              <Link to="/learning-roadmap" className="card-link">
                Start Learning <span>→</span>
              </Link>
            </div>

            <div className="dashboard-card">
              <div className="card-icon">📊</div>
              <span className="card-number">05</span>
              <h3>Analysis Report</h3>
              <p>View your resume analysis and detailed AI job match summary.</p>
              <Link to="/analysis-report" className="card-link">
                View Report <span>→</span>
              </Link>
            </div>

          </div>
        </section>

        <section className="job-results" id="job-results">

          <div className="section-heading job-heading">
            <div>
              <p className="section-eyebrow">AI POWERED MATCHING</p>
              <h2>Recommended <span>Jobs</span></h2>
              <p>Opportunities selected according to your resume.</p>
            </div>

            <span className="job-heading-icon">✧</span>
          </div>

          {loading && (
            <div className="dashboard-loading">
              <div className="royal-loader"></div>
              <h3>Finding your opportunities...</h3>
              <p>AI is analyzing your resume and matching jobs.</p>
            </div>
          )}

          {message && (
            <div className="empty-message">
              <div className="empty-icon">✧</div>
              <h3>Let's get you started</h3>
              <p>{message}</p>

              {message.toLowerCase().includes('login') ||
              message.toLowerCase().includes('session') ? (
                <Link to="/login" className="royal-primary-btn">
                  Login Now →
                </Link>
              ) : (
                <Link to="/upload-resume" className="royal-primary-btn">
                  Upload Resume →
                </Link>
              )}
            </div>
          )}

          {!loading && !message && jobs.length === 0 && (
            <div className="empty-message">
              <div className="empty-icon">💼</div>
              <h3>No matching jobs found</h3>
              <p>Upload or update your resume to discover new opportunities.</p>
              <Link to="/upload-resume" className="royal-primary-btn">
                Upload Resume →
              </Link>
            </div>
          )}

          {!loading && !message && jobs.length > 0 && (
            <div className="job-list">

              {jobs.map((job, index) => (
                <div className="job-card" key={job.id || index}>

                  <div className="job-card-top">
                    <div className="job-title-area">
                      <div className="job-icon">💼</div>
                      <div>
                        <span className="job-label">CAREER OPPORTUNITY</span>
                        <h3>{job.title}</h3>
                      </div>
                    </div>

                    <div className="overall-match">
                      <span>AI MATCH</span>
                      <strong>{job.match_percentage ?? 0}%</strong>
                    </div>
                  </div>

                  <div className="job-information">
                    <p>
                      <span>▣</span>
                      <strong>Company:</strong> {job.company}
                    </p>

                    <p>
                      <span>⌖</span>
                      <strong>Location:</strong> {job.location}
                    </p>
                  </div>

                  <p className="job-description">{job.description}</p>

                  <div className="ai-match-details">
                    <h4>AI Match Breakdown</h4>

                    <div className="match-score">
                      <div className="score-label">
                        <span>Skill Match</span>
                        <strong>{job.skill_match_percentage ?? 0}%</strong>
                      </div>
                      <div className="royal-progress">
                        <div
                          className="royal-progress-fill"
                          style={{
                            width: `${Math.min(100, Math.max(0, Number(job.skill_match_percentage || 0)))}%`
                          }}
                        ></div>
                      </div>
                    </div>

                    <div className="match-score">
                      <div className="score-label">
                        <span>Text Similarity</span>
                        <strong>{job.text_similarity_percentage ?? 0}%</strong>
                      </div>
                      <div className="royal-progress">
                        <div
                          className="royal-progress-fill"
                          style={{
                            width: `${Math.min(100, Math.max(0, Number(job.text_similarity_percentage || 0)))}%`
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  <div className="skills-container">
                    <div className="skills-group">
                      <h4>✓ Matched Skills</h4>
                      <div className="skill-tags">
                        {job.matched_skills?.length ? (
                          job.matched_skills.map((skill, i) => (
                            <span className="matched-tag" key={i}>{skill}</span>
                          ))
                        ) : (
                          <span className="no-skills">No matched skills</span>
                        )}
                      </div>
                    </div>

                    <div className="skills-group">
                      <h4>＋ Skills to Improve</h4>
                      <div className="skill-tags">
                        {job.missing_skills?.length ? (
                          job.missing_skills.map((skill, i) => (
                            <span className="missing-tag" key={i}>{skill}</span>
                          ))
                        ) : (
                          <span className="no-skills">No missing skills</span>
                        )}
                      </div>
                    </div>
                  </div>

                </div>
              ))}

            </div>
          )}

        </section>

        <footer className="dashboard-footer">
          <div className="footer-brand">
            <span>♛</span> CareerMatch
          </div>
          <p>Empowering your future with Artificial Intelligence.</p>
          <span className="footer-copyright">
            © 2026 CareerMatch. All rights reserved.
          </span>
        </footer>

      </main>
    </div>
  )
}

export default Dashboard
