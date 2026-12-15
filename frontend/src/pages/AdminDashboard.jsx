
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  Users,
  FileText,
  Briefcase,
  ShieldCheck,
  LogOut,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  X,
  Eye,
  FileSearch,
  Download,
  Crown,
  Sparkles,
  MapPin,
  GraduationCap,
  Activity,
  Search,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import './AdminDashboard.css'

const API = `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api`

const emptyJob = {
  title: '',
  company: '',
  location: '',
  description: '',
  required_skills: '',
  experience: 0
}

function AdminDashboard() {
  const navigate = useNavigate()

  const [stats, setStats] = useState({
    total_users: 0,
    total_resumes: 0,
    total_jobs: 0,
    total_admins: 0
  })

  const [users, setUsers] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [searchTerm, setSearchTerm] = useState('')
  const usersPerPage = 5

  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const [jobForm, setJobForm] = useState(emptyJob)
  const [editingJobId, setEditingJobId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  const [selectedUser, setSelectedUser] = useState(null)
  const [userResumes, setUserResumes] = useState([])
  const [showUserModal, setShowUserModal] = useState(false)
  const [userModalLoading, setUserModalLoading] = useState(false)
  const [modalTitle, setModalTitle] = useState('')

  const [downloadingId, setDownloadingId] = useState(null)
  const [previewingId, setPreviewingId] = useState(null)

  const getConfig = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem('access_token')}`
    }
  })

  const filteredUsers = users.filter(user =>
    `${user.username || ''} ${user.email || ''}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  )

  const totalPages = Math.ceil(filteredUsers.length / usersPerPage)

  const currentUsers = filteredUsers.slice(
    (currentPage - 1) * usersPerPage,
    currentPage * usersPerPage
  )

  // ==============================
  // LOAD ADMIN DASHBOARD
  // ==============================

  const fetchAdminData = async () => {
    if (!localStorage.getItem('access_token')) {
      navigate('/login')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      const [statsResponse, usersResponse, jobsResponse] =
        await Promise.all([
          axios.get(`${API}/admin/dashboard-stats/`, getConfig()),
          axios.get(`${API}/admin/users/`, getConfig()),
          axios.get(`${API}/admin/jobs/`, getConfig())
        ])

      setStats(statsResponse.data)
      setUsers(usersResponse.data.users || [])
      setJobs(jobsResponse.data.jobs || [])
      setCurrentPage(1)

    } catch (error) {
      console.error('Admin Dashboard Error:', error)

      if (error.response?.status === 401) {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        navigate('/login')
      } else if (error.response?.status === 403) {
        setMessage('Access denied. Admin account required.')
      } else {
        setMessage(
          error.response?.data?.detail ||
          'Unable to load admin dashboard.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAdminData()
  }, [])

  // ==============================
  // LOGOUT
  // ==============================

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('username')
    localStorage.removeItem('user_email')
    localStorage.removeItem('resume_id')
    localStorage.removeItem('is_staff')

    navigate('/login')
  }

  // ==============================
  // JOB FORM
  // ==============================

  const handleInputChange = (e) => {
    const { name, value } = e.target

    setJobForm(previous => ({
      ...previous,
      [name]: name === 'experience' ? Number(value) : value
    }))
  }

  const openAddForm = () => {
    setEditingJobId(null)
    setJobForm(emptyJob)
    setShowForm(true)
    setMessage('')
  }

  const openEditForm = (job) => {
    setEditingJobId(job.id)

    setJobForm({
      title: job.title,
      company: job.company,
      location: job.location,
      description: job.description,
      required_skills: job.required_skills,
      experience: job.experience
    })

    setShowForm(true)
    setMessage('')
  }

  // ==============================
  // ADD / UPDATE JOB
  // ==============================

  const handleJobSubmit = async (e) => {
    e.preventDefault()

    setSaving(true)
    setMessage('')

    try {
      if (editingJobId) {
        await axios.put(
          `${API}/admin/jobs/${editingJobId}/`,
          jobForm,
          getConfig()
        )

        setMessage('Job updated successfully!')
      } else {
        await axios.post(
          `${API}/admin/jobs/`,
          jobForm,
          getConfig()
        )

        setMessage('New job added successfully!')
      }

      setJobForm(emptyJob)
      setEditingJobId(null)
      setShowForm(false)

      await fetchAdminData()

    } catch (error) {
      console.error('Job Save Error:', error)

      setMessage(
        error.response?.data?.error ||
        error.response?.data?.detail ||
        'Unable to save job. Please check the details.'
      )
    } finally {
      setSaving(false)
    }
  }

  // ==============================
  // DELETE JOB
  // ==============================

  const handleDeleteJob = async (jobId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this job?'
    )

    if (!confirmed) return

    try {
      await axios.delete(
        `${API}/admin/jobs/${jobId}/`,
        getConfig()
      )

      setMessage('Job deleted successfully!')
      await fetchAdminData()

    } catch (error) {
      console.error('Delete Job Error:', error)

      setMessage(
        error.response?.data?.detail ||
        'Unable to delete job.'
      )
    }
  }

  // ==============================
  // VIEW USER DETAILS
  // ==============================

  const handleViewUser = async (userId) => {
    setUserModalLoading(true)
    setShowUserModal(true)
    setModalTitle('User Details')
    setSelectedUser(null)
    setUserResumes([])
    setMessage('')

    try {
      const response = await axios.get(
        `${API}/admin/users/${userId}/`,
        getConfig()
      )

      setSelectedUser(response.data.user)
      setUserResumes(response.data.resumes || [])

    } catch (error) {
      console.error('View User Error:', error)

      setMessage(
        error.response?.data?.detail ||
        'Unable to load user details.'
      )

      setShowUserModal(false)

    } finally {
      setUserModalLoading(false)
    }
  }

  // ==============================
  // VIEW RESUME HISTORY
  // ==============================

  const handleViewResumes = async (userId) => {
    setUserModalLoading(true)
    setShowUserModal(true)
    setModalTitle('Resume History')
    setSelectedUser(null)
    setUserResumes([])
    setMessage('')

    try {
      const response = await axios.get(
        `${API}/admin/users/${userId}/resumes/`,
        getConfig()
      )

      setSelectedUser({
        username: response.data.username,
        total_resumes: response.data.total_resumes
      })

      setUserResumes(response.data.resumes || [])

    } catch (error) {
      console.error('Resume History Error:', error)

      setMessage(
        error.response?.data?.detail ||
        'Unable to load resume history.'
      )

      setShowUserModal(false)

    } finally {
      setUserModalLoading(false)
    }
  }

  // ==============================
  // READ API ERROR MESSAGE
  // ==============================

  const getPdfErrorMessage = async (error) => {
    const data = error.response?.data

    if (data instanceof Blob) {
      try {
        const errorText = await data.text()
        const parsed = JSON.parse(errorText)

        return parsed.error || parsed.detail || errorText
      } catch {
        return 'Server returned an invalid PDF response.'
      }
    }

    return (
      data?.error ||
      data?.detail ||
      error.message ||
      'Unknown error'
    )
  }

  // ==============================
  // DOWNLOAD RESUME PDF
  // ==============================

  const handleDownloadResume = async (resumeId, fileName) => {
    console.log('Download clicked:', resumeId)
    console.log('API URL:', API)

    setDownloadingId(resumeId)
    setMessage('')

    try {
      const response = await axios.get(
        `${API}/admin/resumes/${resumeId}/download/`,
        {
          ...getConfig(),
          responseType: 'blob'
        }
      )

      const contentType = response.headers['content-type'] || ''

      if (
        !contentType.includes('application/pdf') &&
        !contentType.includes('application/octet-stream')
      ) {
        throw new Error('Server did not return a PDF file.')
      }

      const blob = new Blob(
        [response.data],
        { type: 'application/pdf' }
      )

      if (blob.size === 0) {
        throw new Error('Downloaded PDF file is empty.')
      }

      const downloadUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')

      let downloadName = fileName || `resume_${resumeId}.pdf`

      if (!downloadName.toLowerCase().endsWith('.pdf')) {
        downloadName += '.pdf'
      }

      link.href = downloadUrl
      link.download = downloadName

      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      setTimeout(() => {
        window.URL.revokeObjectURL(downloadUrl)
      }, 2000)

      setMessage('Resume download started successfully!')

    } catch (error) {
      console.error('PDF Download Error:', error)

      const errorMessage = await getPdfErrorMessage(error)

      console.error('Download Server Error:', errorMessage)

      if (error.response?.status === 401) {
        setMessage('Session expired. Please login again.')
      } else if (error.response?.status === 403) {
        setMessage('Admin permission denied.')
      } else if (error.response?.status === 404) {
        setMessage('Resume file not found.')
      } else {
        setMessage(`Unable to download PDF: ${errorMessage}`)
      }

    } finally {
      setDownloadingId(null)
    }
  }

  // ==============================
  // PREVIEW RESUME PDF
  // ==============================

  const handlePreviewResume = async (resumeId) => {
    console.log('Preview clicked:', resumeId)
    console.log('API URL:', API)

    // Open window immediately to avoid popup blocking.
    const previewWindow = window.open('about:blank', '_blank')

    if (!previewWindow) {
      setMessage('Please allow pop-ups to preview the PDF.')
      return
    }

    setPreviewingId(resumeId)
    setMessage('')

    try {
      const response = await axios.get(
        `${API}/admin/resumes/${resumeId}/preview/`,
        {
          ...getConfig(),
          responseType: 'blob'
        }
      )

      const contentType = response.headers['content-type'] || ''

      if (
        !contentType.includes('application/pdf') &&
        !contentType.includes('application/octet-stream')
      ) {
        throw new Error('Server did not return a PDF file.')
      }

      const blob = new Blob(
        [response.data],
        { type: 'application/pdf' }
      )

      if (blob.size === 0) {
        throw new Error('PDF file is empty.')
      }

      const previewUrl = window.URL.createObjectURL(blob)

      previewWindow.location.href = previewUrl

      // Keep the URL alive while the PDF tab is open.
      setTimeout(() => {
        window.URL.revokeObjectURL(previewUrl)
      }, 60000)

      setMessage('Resume preview opened successfully!')

    } catch (error) {
      console.error('PDF Preview Error:', error)

      const errorMessage = await getPdfErrorMessage(error)

      console.error('Preview Server Error:', errorMessage)

      previewWindow.close()

      if (error.response?.status === 401) {
        setMessage('Session expired. Please login again.')
      } else if (error.response?.status === 403) {
        setMessage('Admin permission denied.')
      } else if (error.response?.status === 404) {
        setMessage('Resume file not found.')
      } else {
        setMessage(`Unable to preview PDF: ${errorMessage}`)
      }

    } finally {
      setPreviewingId(null)
    }
  }

  // ==============================
  // DELETE USER
  // ==============================

  const handleDeleteUser = async (userId, username) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${username} and all their resumes? This action cannot be undone.`
    )

    if (!confirmed) return

    try {
      const response = await axios.delete(
        `${API}/admin/users/${userId}/`,
        getConfig()
      )

      setMessage(
        response.data.message || 'User deleted successfully!'
      )

      setShowUserModal(false)
      await fetchAdminData()

    } catch (error) {
      console.error('Delete User Error:', error)

      setMessage(
        error.response?.data?.error ||
        error.response?.data?.detail ||
        'Unable to delete user.'
      )
    }
  }

  // ==============================
  // CLOSE USER MODAL
  // ==============================

  const closeUserModal = () => {
    setShowUserModal(false)
    setSelectedUser(null)
    setUserResumes([])
  }

  // ==============================
  // LOADING SCREEN
  // ==============================

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-loading-orbit">
          <Crown size={34} />
        </div>

        <h2>Preparing Royal Dashboard</h2>

        <p>Loading your administration workspace...</p>
      </div>
    )
  }

  // ==============================
  // MAIN DASHBOARD
  // ==============================

  return (
    <div className="admin-dashboard">

      <div className="admin-background-glow" />

      {/* HEADER */}

      <header className="admin-header">

        <div className="admin-brand">

          <div className="admin-brand-icon">
            <Crown size={25} />
          </div>

          <div>
            <h1>Career<span>Match</span></h1>
            <p>ROYAL ADMINISTRATION PANEL</p>
          </div>

        </div>

        <div className="admin-header-actions">

          <button
            type="button"
            className="admin-refresh-button"
            onClick={fetchAdminData}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            type="button"
            className="admin-logout"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Logout
          </button>

        </div>

      </header>

      <main className="admin-main">

        {/* WELCOME */}

        <section className="admin-welcome">

          <div>

            <p className="admin-eyebrow">
              <Sparkles size={15} />
              CONTROL CENTER
            </p>

            <h2>
              Welcome to the <span>Royal Panel</span>
            </h2>

            <p>
              Manage your users, resumes and career opportunities
              from one place.
            </p>

          </div>

          <div className="admin-welcome-icon">
            <Crown size={62} />
          </div>

        </section>

        {/* MESSAGE */}

        {message && (
          <div className="admin-message">

            <Activity size={18} />

            {message}

            <button
              type="button"
              onClick={() => setMessage('')}
              aria-label="Dismiss message"
            >
              <X size={17} />
            </button>

          </div>
        )}

        {/* STATISTICS */}

        <section className="admin-stats">

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <Users size={24} />
            </div>

            <div>
              <p>Total Users</p>
              <h2>{stats.total_users}</h2>
              <span>Registered members</span>
            </div>

          </div>

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <FileText size={24} />
            </div>

            <div>
              <p>Total Resumes</p>
              <h2>{stats.total_resumes}</h2>
              <span>Uploaded documents</span>
            </div>

          </div>

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <Briefcase size={24} />
            </div>

            <div>
              <p>Total Jobs</p>
              <h2>{stats.total_jobs}</h2>
              <span>Career opportunities</span>
            </div>

          </div>

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <ShieldCheck size={24} />
            </div>

            <div>
              <p>Total Admins</p>
              <h2>{stats.total_admins}</h2>
              <span>System administrators</span>
            </div>

          </div>

        </section>

        {/* USERS SECTION */}

        <section className="admin-section">

          <div className="admin-section-header">

            <div>
              <p className="admin-eyebrow">MEMBER DIRECTORY</p>
              <h2>Registered Users</h2>
              <span>View and manage registered accounts.</span>
            </div>

            <div className="admin-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  setCurrentPage(1)
                }}
              />
            </div>

          </div>

          {users.length === 0 ? (

            <div className="admin-empty">
              <Users size={35} />
              <p>No registered users found.</p>
            </div>

          ) : filteredUsers.length === 0 ? (

            <div className="admin-empty">
              <Search size={35} />
              <p>No users match your search.</p>
            </div>

          ) : (

            <>

              <div className="admin-table-wrapper">

                <table>

                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Username</th>
                      <th>Email</th>
                      <th>Resumes</th>
                      <th>Joined Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>

                    {currentUsers.map(user => (

                      <tr key={user.id}>

                        <td>#{user.id}</td>

                        <td>
                          <div className="admin-user-name">

                            <div className="admin-avatar">
                              {user.username?.charAt(0).toUpperCase()}
                            </div>

                            {user.username}

                          </div>
                        </td>

                        <td>{user.email}</td>

                        <td>
                          <span className="admin-count-badge">
                            {user.total_resumes}
                          </span>
                        </td>

                        <td>
                          {user.date_joined
                            ? new Date(user.date_joined).toLocaleDateString()
                            : '-'}
                        </td>

                        <td>

                          <div className="admin-user-actions">

                            <button
                              type="button"
                              className="admin-view-button"
                              onClick={() => handleViewUser(user.id)}
                              title="View User Details"
                            >
                              <Eye size={15} />
                              Details
                            </button>

                            <button
                              type="button"
                              className="admin-resume-button"
                              onClick={() => handleViewResumes(user.id)}
                              title="View Resume History"
                            >
                              <FileSearch size={15} />
                              Resumes
                            </button>

                            <button
                              type="button"
                              className="admin-delete-button"
                              onClick={() => handleDeleteUser(
                                user.id,
                                user.username
                              )}
                              title="Delete User"
                            >
                              <Trash2 size={15} />
                              Delete
                            </button>

                          </div>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

              {/* PAGINATION */}

              {totalPages > 1 && (

                <div className="admin-pagination">

                  <button
                    type="button"
                    onClick={() => setCurrentPage(prev => prev - 1)}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft size={17} />
                    Previous
                  </button>

                  <span>
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    type="button"
                    onClick={() => setCurrentPage(prev => prev + 1)}
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <ChevronRight size={17} />
                  </button>

                </div>

              )}

            </>

          )}

        </section>

        {/* USER DETAILS / RESUME MODAL */}

        {showUserModal && (

          <div
            className="admin-modal-overlay"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                closeUserModal()
              }
            }}
          >

            <div className="admin-user-modal">

              <div className="admin-modal-header">

                <div>
                  <p className="admin-eyebrow">ACCOUNT INFORMATION</p>
                  <h2>{modalTitle}</h2>
                </div>

                <button
                  type="button"
                  onClick={closeUserModal}
                  className="admin-close-button"
                  aria-label="Close"
                >
                  <X size={22} />
                </button>

              </div>

              {userModalLoading ? (

                <div className="admin-modal-loading">
                  <RefreshCw size={25} />
                  <p>Loading user information...</p>
                </div>

              ) : (

                <>

                  {/* USER INFORMATION */}

                  {selectedUser && (

                    <div className="admin-user-info">

                      {selectedUser.id && (
                        <p>
                          <strong>User ID:</strong> {selectedUser.id}
                        </p>
                      )}

                      <p>
                        <strong>Username:</strong> {selectedUser.username}
                      </p>

                      {selectedUser.email && (
                        <p>
                          <strong>Email:</strong> {selectedUser.email}
                        </p>
                      )}

                      {selectedUser.date_joined && (
                        <p>
                          <strong>Joined Date:</strong>{' '}
                          {new Date(
                            selectedUser.date_joined
                          ).toLocaleDateString()}
                        </p>
                      )}

                      <p>
                        <strong>Total Resumes:</strong>{' '}
                        {selectedUser.total_resumes ?? userResumes.length}
                      </p>

                    </div>

                  )}

                  {/* RESUME LIST */}

                  <h3 className="admin-resume-heading">
                    Uploaded Resumes
                  </h3>

                  {userResumes.length === 0 ? (

                    <div className="admin-empty">
                      <FileText size={30} />
                      <p>No resumes uploaded by this user.</p>
                    </div>

                  ) : (

                    <div className="admin-resume-list">

                      {userResumes.map(resume => (

                        <div
                          className="admin-resume-card"
                          key={resume.id}
                        >

                          <h4>
                            <FileText size={17} />
                            {resume.file_name || `Resume_${resume.id}.pdf`}
                          </h4>

                          <p>
                            <strong>Resume ID:</strong> {resume.id}
                          </p>

                          <p>
                            <strong>Education:</strong>{' '}
                            {resume.education || 'Not detected'}
                          </p>

                          <p>
                            <strong>Experience:</strong>{' '}
                            {resume.experience ?? 0} years
                          </p>

                          <p>
                            <strong>Skills:</strong>{' '}
                            {Array.isArray(resume.skills)
                              ? resume.skills.join(', ')
                              : resume.skills || 'No skills detected'}
                          </p>

                          <p>
                            <strong>Uploaded:</strong>{' '}
                            {resume.uploaded_at
                              ? new Date(resume.uploaded_at).toLocaleString()
                              : '-'}
                          </p>

                          {/* PDF BUTTONS */}

                          <div className="admin-user-actions">

                            <button
                              type="button"
                              className="admin-view-button"
                              onClick={() => handlePreviewResume(resume.id)}
                              disabled={
                                previewingId === resume.id ||
                                downloadingId === resume.id
                              }
                            >
                              <Eye size={15} />

                              {previewingId === resume.id
                                ? 'Opening...'
                                : 'Preview PDF'}
                            </button>

                            <button
                              type="button"
                              className="admin-resume-button"
                              onClick={() => handleDownloadResume(
                                resume.id,
                                resume.file_name
                              )}
                              disabled={
                                downloadingId === resume.id ||
                                previewingId === resume.id
                              }
                            >
                              <Download size={15} />

                              {downloadingId === resume.id
                                ? 'Downloading...'
                                : 'Download PDF'}
                            </button>

                          </div>

                        </div>

                      ))}

                    </div>

                  )}

                </>

              )}

              <div className="admin-modal-actions">

                <button
                  type="button"
                  className="admin-cancel-button"
                  onClick={closeUserModal}
                >
                  Close
                </button>

              </div>

            </div>

          </div>

        )}

        {/* JOB MANAGEMENT */}

        <section className="admin-section">

          <div className="admin-section-header">

            <div>
              <p className="admin-eyebrow">OPPORTUNITY MANAGEMENT</p>
              <h2>Manage Jobs</h2>
              <span>Create, update and maintain job listings.</span>
            </div>

            <button
              type="button"
              className="admin-add-button"
              onClick={openAddForm}
            >
              <Plus size={18} />
              Add New Job
            </button>

          </div>

          {/* ADD / EDIT FORM */}

          {showForm && (

            <form
              className="admin-job-form"
              onSubmit={handleJobSubmit}
            >

              <div className="admin-form-heading">

                <div>
                  <p className="admin-eyebrow">JOB CONFIGURATION</p>

                  <h3>
                    {editingJobId
                      ? 'Edit Job Details'
                      : 'Create New Job'}
                  </h3>
                </div>

                <button
                  type="button"
                  className="admin-close-button"
                  onClick={() => setShowForm(false)}
                >
                  <X size={20} />
                </button>

              </div>

              <div className="admin-form-grid">

                <div className="admin-form-group">
                  <label>Job Title</label>

                  <input
                    type="text"
                    name="title"
                    value={jobForm.title}
                    onChange={handleInputChange}
                    placeholder="Python Developer"
                    required
                  />
                </div>

                <div className="admin-form-group">
                  <label>Company</label>

                  <input
                    type="text"
                    name="company"
                    value={jobForm.company}
                    onChange={handleInputChange}
                    placeholder="Infosys"
                    required
                  />
                </div>

                <div className="admin-form-group">
                  <label>Location</label>

                  <input
                    type="text"
                    name="location"
                    value={jobForm.location}
                    onChange={handleInputChange}
                    placeholder="Chennai"
                    required
                  />
                </div>

                <div className="admin-form-group">
                  <label>Experience (Years)</label>

                  <input
                    type="number"
                    name="experience"
                    value={jobForm.experience}
                    onChange={handleInputChange}
                    min="0"
                    required
                  />
                </div>

                <div className="admin-form-group admin-full-width">
                  <label>Job Description</label>

                  <textarea
                    name="description"
                    value={jobForm.description}
                    onChange={handleInputChange}
                    placeholder="Enter job description"
                    rows="4"
                    required
                  />
                </div>

                <div className="admin-form-group admin-full-width">
                  <label>Required Skills</label>

                  <textarea
                    name="required_skills"
                    value={jobForm.required_skills}
                    onChange={handleInputChange}
                    placeholder="Python, SQL, Django, HTML"
                    rows="3"
                    required
                  />
                </div>

              </div>

              <div className="admin-form-actions">

                <button
                  type="submit"
                  className="admin-save-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingJobId
                      ? 'Update Job'
                      : 'Save Job'}
                </button>

                <button
                  type="button"
                  className="admin-cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

              </div>

            </form>

          )}

          {/* JOB TABLE */}

          {jobs.length === 0 ? (

            <div className="admin-empty">
              <Briefcase size={35} />
              <p>No jobs found.</p>
            </div>

          ) : (

            <div className="admin-table-wrapper">

              <table>

                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Company</th>
                    <th>Location</th>
                    <th>Experience</th>
                    <th>Required Skills</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {jobs.map(job => (

                    <tr key={job.id}>

                      <td>{job.title}</td>

                      <td>{job.company}</td>

                      <td>
                        <MapPin size={14} />
                        {job.location}
                      </td>

                      <td>
                        <GraduationCap size={15} />
                        {job.experience} years
                      </td>

                      <td>{job.required_skills}</td>

                      <td>

                        <div className="admin-job-actions">

                          <button
                            type="button"
                            className="admin-edit-button"
                            onClick={() => openEditForm(job)}
                            title="Edit Job"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            className="admin-delete-button"
                            onClick={() => handleDeleteJob(job.id)}
                            title="Delete Job"
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </section>

        {/* FOOTER */}

        <footer className="admin-footer">

          <Crown size={17} />

          <span>CareerMatch Royal Administration</span>

          <span>Secure Management Workspace</span>

        </footer>

      </main>

    </div>
  )
}

export default AdminDashboard
