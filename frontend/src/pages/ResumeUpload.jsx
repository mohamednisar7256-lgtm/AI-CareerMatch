
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import './ResumeUpload.css'

function ResumeUpload() {
  const [file, setFile] = useState(null)
  const [message, setMessage] = useState('')
  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleFile = (e) => {
    const selectedFile = e.target.files[0]

    setMessage('')
    setSkills([])

    if (!selectedFile) {
      setFile(null)
      return
    }

    if (selectedFile.type !== 'application/pdf') {
      setMessage('Please select a PDF file only.')
      setFile(null)
      e.target.value = ''
      return
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setMessage('File size must be below 5 MB.')
      setFile(null)
      e.target.value = ''
      return
    }

    setFile(selectedFile)
    setMessage('PDF selected successfully!')
  }

  const handleUpload = async (e) => {
    e.preventDefault()

    const token = localStorage.getItem('access_token')

    if (!token) {
      setMessage('Please login before uploading your resume.')
      navigate('/login')
      return
    }

    if (!file) {
      setMessage('Please select your resume first.')
      return
    }

    const formData = new FormData()
    formData.append('resume', file)

    setLoading(true)
    setMessage('')
    setSkills([])

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/resume/upload/`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      localStorage.setItem(
        'resume_id',
        response.data.resume_id
      )

      setMessage(response.data.message)
      setSkills(response.data.skills || [])
      setFile(null)
      e.target.reset()

    } catch (error) {
      console.error(
        'UPLOAD ERROR:',
        error.response?.data || error.message
      )

      if (error.response?.status === 401) {
        setMessage('Session expired. Please login again.')
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('resume_id')
        navigate('/login')
      } else {
        const errorData = error.response?.data?.error

        if (typeof errorData === 'string') {
          setMessage(errorData)
        } else if (errorData) {
          setMessage(JSON.stringify(errorData))
        } else {
          setMessage('Upload failed. Please check Django backend.')
        }
      }

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="resume-page">

      <nav className="resume-nav">
        <h2>Career<span>Match</span></h2>
        <Link to="/dashboard">Back to Dashboard</Link>
      </nav>

      <section className="resume-content">

        <p className="resume-tag">AI POWERED RESUME ANALYSIS</p>

        <h1>Upload Your Resume</h1>

        <p className="resume-description">
          Upload your resume and let AI analyze your skills,
          education and experience.
        </p>

        <form className="upload-box" onSubmit={handleUpload}>

          <div className="upload-icon">📄</div>

          <h2>Select Your Resume</h2>

          <p>Upload your resume in PDF format.</p>

          <label className="file-label">
            Choose PDF File

            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFile}
            />
          </label>

          {file && (
            <div className="selected-file">
              <span>📎</span>
              <p>{file.name}</p>
            </div>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Analyzing Resume...' : 'Upload & Analyze Resume'}
          </button>

          {message && (
            <p className="upload-message">{message}</p>
          )}

        </form>

        {skills.length > 0 && (
          <div className="skills-result">
            <h2>Resume Analysis Results</h2>
            <p>Skills identified from your resume:</p>

            <div className="skills-list">
              {skills.map((skill, index) => (
                <span className="skill-tag" key={index}>
                  {skill}
                </span>
              ))}
            </div>

            <h3>Total Skills Found: {skills.length}</h3>

            <Link to="/dashboard">
              View Job Recommendations
            </Link>
          </div>
        )}

        {message === 'Resume analyzed successfully!' &&
          skills.length === 0 && (
            <div className="skills-result">
              <h2>No Matching Skills Found</h2>
              <p>
                No skills from our current keyword list
                were identified in your PDF.
              </p>
            </div>
          )}

        <p className="resume-note">
          Supported format: PDF | Maximum size: 5 MB
        </p>

      </section>
    </div>
  )
}

export default ResumeUpload
