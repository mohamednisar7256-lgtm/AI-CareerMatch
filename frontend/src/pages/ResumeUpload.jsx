
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  FileUp,
  GraduationCap,
  Sparkles,
  Upload,
  XCircle,
  LoaderCircle
} from 'lucide-react'
import './ResumeUpload.css'

const API = `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api`

function ResumeUpload() {
  const [file, setFile] = useState(null)
  const [message, setMessage] = useState('')
  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)

  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const handleFile = (selectedFile) => {
    setMessage('')
    setSkills([])
    setUploadSuccess(false)

    if (!selectedFile) {
      setFile(null)
      return
    }

    if (
      selectedFile.type !== 'application/pdf' &&
      !selectedFile.name.toLowerCase().endsWith('.pdf')
    ) {
      setMessage('Please select a PDF file only.')
      setFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setMessage('File size must be below 5 MB.')
      setFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    setFile(selectedFile)
    setMessage('PDF selected successfully!')
  }

  const handleFileChange = (e) => {
    handleFile(e.target.files[0])
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragActive(false)
    handleFile(e.dataTransfer.files[0])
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
    setUploadSuccess(false)

    try {
      const response = await axios.post(
        `${API}/resume/upload/`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      localStorage.setItem('resume_id', response.data.resume_id)

      setMessage(response.data.message)
      setSkills(response.data.skills || [])
      setUploadSuccess(true)
      setFile(null)

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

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
        <Link to="/dashboard" className="resume-brand">
          <span className="resume-brand-icon">
            <Sparkles size={19} />
          </span>
          <h2>Career<span>Match</span></h2>
        </Link>

        <Link to="/dashboard" className="resume-back-link">
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
      </nav>

      <main className="resume-content">

        <div className="resume-heading">
          <span className="resume-tag">
            <Sparkles size={14} />
            AI POWERED RESUME ANALYSIS
          </span>

          <h1>Unlock Your <span>Career Potential</span></h1>

          <p className="resume-description">
            Upload your resume and let our AI analyze your skills,
            education and experience to discover your career opportunities.
          </p>
        </div>

        <form className="upload-box" onSubmit={handleUpload}>

          <div
            className={`upload-dropzone ${dragActive ? 'drag-active' : ''} ${file ? 'file-selected' : ''}`}
            onDragOver={(e) => {
              e.preventDefault()
              setDragActive(true)
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
          >
            <div className="upload-icon">
              {file ? (
                <FileText size={38} />
              ) : (
                <FileUp size={38} />
              )}
            </div>

            <h2>{file ? 'Your Resume is Ready!' : 'Drop Your Resume Here'}</h2>

            <p>
              {file
                ? 'Your PDF is ready for AI analysis.'
                : 'Drag and drop your PDF file here, or browse your device.'}
            </p>

            <label className="file-label">
              <Upload size={17} />
              Browse PDF File

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
              />
            </label>

            <span className="upload-format">
              PDF FORMAT ONLY · MAXIMUM 5 MB
            </span>
          </div>

          {file && (
            <div className="selected-file">
              <div className="selected-file-icon">
                <FileText size={22} />
              </div>

              <div className="selected-file-info">
                <strong>{file.name}</strong>
                <span>{(file.size / (1024 * 1024)).toFixed(2)} MB · PDF Document</span>
              </div>

              <CheckCircle2 className="file-check" size={22} />
            </div>
          )}

          <button
            type="submit"
            className="resume-upload-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle className="upload-spinner" size={19} />
                Analyzing Your Resume...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Upload & Analyze Resume
                <ArrowRight size={18} />
              </>
            )}
          </button>

          {message && (
            <div className={`upload-message ${uploadSuccess ? 'message-success' : 'message-info'}`}>
              {uploadSuccess ? (
                <CheckCircle2 size={18} />
              ) : (
                <XCircle size={18} />
              )}
              <span>{message}</span>
            </div>
          )}

        </form>

        {skills.length > 0 && (
          <section className="skills-result">
            <div className="result-heading">
              <div className="result-icon">
                <GraduationCap size={25} />
              </div>

              <div>
                <span className="result-label">AI ANALYSIS COMPLETE</span>
                <h2>Your Resume Skills</h2>
              </div>
            </div>

            <p>Skills identified from your resume:</p>

            <div className="skills-list">
              {skills.map((skill, index) => (
                <span className="skill-tag" key={index}>
                  <CheckCircle2 size={14} />
                  {skill}
                </span>
              ))}
            </div>

            <div className="skills-total">
              <strong>{skills.length}</strong>
              <span>Total Skills Found</span>
            </div>

            <Link to="/dashboard" className="recommendation-link">
              View Job Recommendations
              <ArrowRight size={17} />
            </Link>
          </section>
        )}

        {uploadSuccess && skills.length === 0 && (
          <section className="skills-result">
            <div className="result-heading">
              <div className="result-icon">
                <FileText size={25} />
              </div>

              <div>
                <span className="result-label">ANALYSIS COMPLETE</span>
                <h2>No Matching Skills Found</h2>
              </div>
            </div>

            <p>
              No skills from our current keyword list were identified
              in your PDF. You can still explore your dashboard.
            </p>

            <Link to="/dashboard" className="recommendation-link">
              Go to Dashboard
              <ArrowRight size={17} />
            </Link>
          </section>
        )}

        <div className="resume-security-note">
          <CheckCircle2 size={16} />
          <span>Your resume is securely processed for career analysis.</span>
        </div>

        <p className="resume-note">
          Supported format: PDF | Maximum size: 5 MB
        </p>

      </main>
    </div>
  )
}

export default ResumeUpload
