
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { User, FileText, Trash2, Calendar, GraduationCap, Briefcase, Upload, RefreshCw } from 'lucide-react'
import './Profile.css'

const API = `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api`

function Profile() {
  const [profile, setProfile] = useState(null)
  const [resumes, setResumes] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const navigate = useNavigate()
  const token = localStorage.getItem('access_token')

  const authHeaders = {
    Authorization: `Bearer ${token}`
  }

  const loadProfile = async () => {
    if (!token) {
      navigate('/login')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      const [profileResponse, historyResponse] = await Promise.all([
        axios.get(`${API}/profile/`, { headers: authHeaders }),
        axios.get(`${API}/resume/history/`, { headers: authHeaders })
      ])

      setProfile(profileResponse.data)
      setResumes(historyResponse.data.resumes || [])
    } catch (error) {
      console.error('PROFILE ERROR:', error.response?.data || error)

      if (error.response?.status === 401) {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('resume_id')
        navigate('/login')
      } else {
        setMessage('Unable to load profile. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProfile()
  }, [])

  const handleDelete = async (resumeId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this resume?'
    )

    if (!confirmDelete) return

    setDeletingId(resumeId)
    setMessage('')

    try {
      await axios.delete(
        `${API}/resume/delete/${resumeId}/`,
        { headers: authHeaders }
      )

      setResumes(previous =>
        previous.filter(resume => resume.id !== resumeId)
      )

      if (Number(localStorage.getItem('resume_id')) === resumeId) {
        localStorage.removeItem('resume_id')
      }

      setProfile(previous => ({
        ...previous,
        total_resumes: Math.max(0, previous.total_resumes - 1)
      }))

      setMessage('Resume deleted successfully.')
    } catch (error) {
      console.error('DELETE ERROR:', error.response?.data || error)
      setMessage('Unable to delete resume. Please try again.')
    } finally {
      setDeletingId(null)
    }
  }

  if (loading) {
    return (
      <div className="profile-loading">
        <RefreshCw size={28} className="profile-spin" />
        <p>Loading your profile...</p>
      </div>
    )
  }

  return (
    <div className="profile-page">
      <header className="profile-header">
        <div>
          <p className="profile-subtitle">ACCOUNT</p>
          <h1>My Profile</h1>
          <p>Manage your account and uploaded resumes.</p>
        </div>

        <Link to="/dashboard" className="profile-back">
          Back to Dashboard
        </Link>
      </header>

      {message && (
        <div className="profile-message">
          {message}
        </div>
      )}

      {profile && (
        <section className="profile-card">
          <div className="profile-avatar">
            <User size={36} />
          </div>

          <div className="profile-details">
            <h2>{profile.username}</h2>
            <p>{profile.email || 'No email available'}</p>
            <span>
              Member since:{' '}
              {profile.date_joined
                ? new Date(profile.date_joined).toLocaleDateString()
                : 'Not available'}
            </span>
          </div>

          <div className="resume-count">
            <FileText size={25} />
            <strong>{profile.total_resumes}</strong>
            <span>Total Resumes</span>
          </div>
        </section>
      )}

      <div className="history-heading">
        <div>
          <h2>Resume History</h2>
          <p>All your previously uploaded resumes.</p>
        </div>

        <Link to="/upload-resume" className="upload-resume-btn">
          <Upload size={17} />
          Upload Resume
        </Link>
      </div>

      {resumes.length === 0 ? (
        <div className="empty-resumes">
          <FileText size={45} />
          <h3>No resumes uploaded yet</h3>
          <p>Upload your resume to get personalized job recommendations.</p>
          <Link to="/upload-resume">Upload Your Resume</Link>
        </div>
      ) : (
        <div className="resume-history-list">
          {resumes.map(resume => (
            <article className="resume-history-card" key={resume.id}>
              <div className="resume-file-icon">
                <FileText size={27} />
              </div>

              <div className="resume-info">
                <h3>{resume.file_name}</h3>

                <p className="resume-date">
                  <Calendar size={15} />
                  {new Date(resume.uploaded_at).toLocaleString()}
                </p>

                <div className="resume-extra">
                  <span>
                    <GraduationCap size={15} />
                    {resume.education || 'Education not detected'}
                  </span>

                  <span>
                    <Briefcase size={15} />
                    {resume.experience ?? 0} years experience
                  </span>
                </div>

                <div className="profile-skills">
                  {resume.skills?.length > 0 ? (
                    resume.skills.map((skill, index) => (
                      <span key={`${resume.id}-${index}`}>
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span>No skills detected</span>
                  )}
                </div>
              </div>

              <button
                className="delete-resume-btn"
                onClick={() => handleDelete(resume.id)}
                disabled={deletingId === resume.id}
                title="Delete resume"
              >
                <Trash2 size={18} />
                {deletingId === resume.id ? 'Deleting...' : 'Delete'}
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default Profile
