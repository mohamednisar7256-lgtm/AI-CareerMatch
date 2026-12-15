
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  GraduationCap,
  Sparkles,
  Target
} from 'lucide-react'
import './LearningRoadmap.css'

function LearningRoadmap() {
  const [jobs, setJobs] = useState([])
  const [selectedJob, setSelectedJob] = useState('')
  const [completed, setCompleted] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const navigate = useNavigate()

  const token = localStorage.getItem('access_token')
  const resumeId = localStorage.getItem('resume_id')

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }

    if (!resumeId) {
      setMessage('Please upload your resume first.')
      setLoading(false)
      return
    }

    const fetchJobs = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/jobs/recommend/?resume_id=${resumeId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const recommendations = response.data.recommendations || []

        setJobs(recommendations)

        if (recommendations.length > 0) {
          const firstJobId = recommendations[0].id ?? 0
          setSelectedJob(String(firstJobId))
        }

      } catch (error) {
        console.error(
          'ROADMAP ERROR:',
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

        setMessage('Unable to load learning roadmap.')

      } finally {
        setLoading(false)
      }
    }

    fetchJobs()
  }, [token, resumeId, navigate])

  const currentJob = jobs.find(
    (job, index) =>
      String(job.id ?? index) === selectedJob
  )

  const learningOrder = [
    'python',
    'sql',
    'excel',
    'html',
    'css',
    'javascript',
    'react',
    'django',
    'pandas',
    'numpy',
    'data visualization',
    'power bi',
    'machine learning',
    'scikit-learn',
    'deep learning',
    'git'
  ]

  const missingSkills = currentJob?.missing_skills || []

  const roadmapSkills = [...missingSkills].sort((a, b) => {
    const first = learningOrder.indexOf(a.toLowerCase())
    const second = learningOrder.indexOf(b.toLowerCase())

    return (first === -1 ? 999 : first) -
      (second === -1 ? 999 : second)
  })

  const storageKey = `roadmap_progress_${resumeId}_${selectedJob}`

  useEffect(() => {
    if (!selectedJob || !jobs.length) return

    try {
      const savedProgress = localStorage.getItem(storageKey)
      const parsedProgress = savedProgress
        ? JSON.parse(savedProgress)
        : []

      setCompleted(
        Array.isArray(parsedProgress) ? parsedProgress : []
      )

    } catch (error) {
      console.error('PROGRESS LOAD ERROR:', error)
      setCompleted([])
    }
  }, [selectedJob, jobs, storageKey])

  const toggleSkill = (skill) => {
    const updatedCompleted = completed.includes(skill)
      ? completed.filter(item => item !== skill)
      : [...completed, skill]

    setCompleted(updatedCompleted)

    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(updatedCompleted)
      )
    } catch (error) {
      console.error('PROGRESS SAVE ERROR:', error)
    }
  }

  const completedCount = roadmapSkills.filter(
    skill => completed.includes(skill)
  ).length

  const progress = roadmapSkills.length
    ? Math.round(
        (completedCount / roadmapSkills.length) * 100
      )
    : 100

  const resources = {
    excel: 'https://support.microsoft.com/excel',
    'power bi': 'https://learn.microsoft.com/power-bi/',
    pandas: 'https://pandas.pydata.org/docs/',
    numpy: 'https://numpy.org/learn/',
    'data visualization': 'https://matplotlib.org/stable/tutorials/',
    'machine learning': 'https://scikit-learn.org/stable/tutorial/index.html',
    'scikit-learn': 'https://scikit-learn.org/stable/',
    'deep learning': 'https://www.deeplearning.ai/courses/',
    python: 'https://docs.python.org/3/tutorial/',
    sql: 'https://www.w3schools.com/sql/',
    django: 'https://docs.djangoproject.com/',
    react: 'https://react.dev/learn',
    git: 'https://git-scm.com/doc',
    html: 'https://developer.mozilla.org/en-US/docs/Web/HTML',
    css: 'https://developer.mozilla.org/en-US/docs/Web/CSS',
    javascript: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript'
  }

  return (
    <div className="roadmap-page">

      <nav className="roadmap-nav">
        <h2>
          Career<span>Match</span>
        </h2>

        <Link to="/dashboard">
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
      </nav>

      <section className="roadmap-header">
        <p>
          <Sparkles size={15} />
          AI POWERED LEARNING PLATFORM
        </p>

        <h1>Your Learning Roadmap</h1>

        <span>
          Learn missing skills and move closer to your dream job.
        </span>
      </section>

      <section className="roadmap-content">

        {loading && (
          <div className="roadmap-empty">
            <BookOpen size={30} />
            <p>Preparing your learning roadmap...</p>
          </div>
        )}

        {message && (
          <div className="roadmap-empty">
            <p>{message}</p>
            <Link to="/upload-resume">Upload Resume</Link>
          </div>
        )}

        {!loading && !message && jobs.length === 0 && (
          <div className="roadmap-empty">
            <p>No job recommendations available.</p>
          </div>
        )}

        {!loading && !message && jobs.length > 0 && (
          <>
            <div className="roadmap-selector">
              <label>Select Job Role</label>

              <select
                value={selectedJob}
                onChange={(e) => setSelectedJob(e.target.value)}
              >
                {jobs.map((job, index) => (
                  <option
                    key={job.id ?? index}
                    value={String(job.id ?? index)}
                  >
                    {job.title} - {job.company}
                  </option>
                ))}
              </select>
            </div>

            {currentJob && (
              <>
                <div className="roadmap-progress">
                  <div className="progress-info">
                    <h2>
                      <Target size={20} />
                      Learning Progress
                    </h2>

                    <strong>{progress}%</strong>
                  </div>

                  <span>
                    {completedCount} of {roadmapSkills.length} skills completed
                  </span>

                  <div className="progress-bar">
                    <div style={{ width: `${progress}%` }} />
                  </div>
                </div>

                <div className="roadmap-list">
                  <h2>
                    <GraduationCap size={22} />
                    Recommended Learning Path
                  </h2>

                  {roadmapSkills.length > 0 ? (
                    roadmapSkills.map((skill, index) => {
                      const isCompleted = completed.includes(skill)

                      return (
                        <div
                          className={`roadmap-card ${isCompleted ? 'completed' : ''}`}
                          key={skill}
                        >
                          <div className="roadmap-number">
                            {index + 1}
                          </div>

                          <div className="roadmap-details">
                            <h3>{skill}</h3>

                            <p>
                              Learn {skill} fundamentals and practice
                              with small projects.
                            </p>

                            {resources[skill.toLowerCase()] && (
                              <a
                                href={resources[skill.toLowerCase()]}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Start Learning →
                              </a>
                            )}
                          </div>

                          <label className="roadmap-check">
                            <input
                              type="checkbox"
                              checked={isCompleted}
                              onChange={() => toggleSkill(skill)}
                            />

                            {isCompleted ? (
                              <CheckCircle2 size={18} />
                            ) : (
                              <Circle size={18} />
                            )}

                            Done
                          </label>
                        </div>
                      )
                    })
                  ) : (
                    <div className="roadmap-empty">
                      <CheckCircle2 size={35} />

                      <h3>Excellent!</h3>

                      <p>
                        You have all the required skills for this job.
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}

      </section>
    </div>
  )
}

export default LearningRoadmap
