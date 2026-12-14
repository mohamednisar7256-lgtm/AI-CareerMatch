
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
  Download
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

  // PAGINATION
  const indexOfLastUser = currentPage * usersPerPage
  const indexOfFirstUser = indexOfLastUser - usersPerPage

  const currentUsers = users.slice(
    indexOfFirstUser,
    indexOfLastUser
  )

  const totalPages = Math.ceil(users.length / usersPerPage)

  const getConfig = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem('access_token')}`
    }
  })

  // LOAD ADMIN DASHBOARD DATA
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

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('username')
    localStorage.removeItem('user_email')
    localStorage.removeItem('resume_id')
    localStorage.removeItem('is_staff')

    navigate('/login')
  }

  // JOB FORM INPUT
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

  // ADD OR UPDATE JOB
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
      setMessage(
        error.response?.data?.error ||
        error.response?.data?.detail ||
        'Unable to save job. Please check the details.'
      )
    } finally {
      setSaving(false)
    }
  }

  // DELETE JOB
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
      setMessage(
        error.response?.data?.detail ||
        'Unable to delete job.'
      )
    }
  }

  // VIEW USER DETAILS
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
      setMessage(
        error.response?.data?.detail ||
        'Unable to load user details.'
      )
      setShowUserModal(false)
    } finally {
      setUserModalLoading(false)
    }
  }

  // VIEW USER RESUME HISTORY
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
      setMessage(
        error.response?.data?.detail ||
        'Unable to load resume history.'
      )
      setShowUserModal(false)
    } finally {
      setUserModalLoading(false)
    }
  }

  // DOWNLOAD USER RESUME PDF
  const handleDownloadResume = async (resumeId, fileName) => {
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

      const blob = new Blob(
        [response.data],
        { type: 'application/pdf' }
      )

      const downloadUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = downloadUrl
      link.download = fileName || `resume_${resumeId}.pdf`

      document.body.appendChild(link)
      link.click()
      link.remove()

      window.URL.revokeObjectURL(downloadUrl)

      setMessage('Resume downloaded successfully!')

    } catch (error) {
      setMessage('Unable to download resume PDF.')
    } finally {
      setDownloadingId(null)
    }
  }

  // PREVIEW USER RESUME PDF
  const handlePreviewResume = async (resumeId) => {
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

      const blob = new Blob(
        [response.data],
        { type: 'application/pdf' }
      )

      const previewUrl = window.URL.createObjectURL(blob)

      previewWindow.location.href = previewUrl

      setMessage('Resume preview opened successfully!')

    } catch (error) {
      previewWindow.close()
      setMessage('Unable to preview resume PDF.')
    } finally {
      setPreviewingId(null)
    }
  }

  // DELETE USER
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
      setMessage(
        error.response?.data?.error ||
        error.response?.data?.detail ||
        'Unable to delete user.'
      )
    }
  }

  const closeUserModal = () => {
    setShowUserModal(false)
    setSelectedUser(null)
    setUserResumes([])
  }

  if (loading) {
    return (
      <div className="admin-loading">
        <h2>Loading Admin Dashboard...</h2>
      </div>
    )
  }

  return (
    <div className="admin-dashboard">

      {/* HEADER */}
      <header className="admin-header">
        <div>
          <h1>CareerMatch Admin</h1>
          <p>Manage users, resumes and job opportunities.</p>
        </div>

        <div className="admin-header-actions">
          <button onClick={fetchAdminData}>
            <RefreshCw size={17} />
            Refresh
          </button>

          <button onClick={handleLogout} className="admin-logout">
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      {message && (
        <div className="admin-message">
          {message}
        </div>
      )}

      {/* DASHBOARD STATISTICS */}
      <section className="admin-stats">

        <div className="admin-stat-card">
          <Users size={30} />
          <div>
            <h3>Total Users</h3>
            <h2>{stats.total_users}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <FileText size={30} />
          <div>
            <h3>Total Resumes</h3>
            <h2>{stats.total_resumes}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <Briefcase size={30} />
          <div>
            <h3>Total Jobs</h3>
            <h2>{stats.total_jobs}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <ShieldCheck size={30} />
          <div>
            <h3>Total Admins</h3>
            <h2>{stats.total_admins}</h2>
          </div>
        </div>

      </section>

      {/* REGISTERED USERS */}
      <section className="admin-section">

        <div className="admin-section-header">
          <h2>Registered Users</h2>
        </div>

        {users.length === 0 ? (
          <p>No registered users found.</p>
        ) : (
          <>
            <div className="admin-table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Total Resumes</th>
                    <th>Joined Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {currentUsers.map(user => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>{user.username}</td>
                      <td>{user.email}</td>
                      <td>{user.total_resumes}</td>
                      <td>
                        {new Date(user.date_joined).toLocaleDateString()}
                      </td>

                      <td>
                        <div className="admin-user-actions">

                          <button
                            className="admin-view-button"
                            onClick={() => handleViewUser(user.id)}
                            title="View User Details"
                          >
                            <Eye size={16} />
                            Details
                          </button>

                          <button
                            className="admin-resume-button"
                            onClick={() => handleViewResumes(user.id)}
                            title="View Resume History"
                          >
                            <FileSearch size={16} />
                            Resumes
                          </button>

                          <button
                            className="admin-delete-button"
                            onClick={() => handleDeleteUser(
                              user.id,
                              user.username
                            )}
                            title="Delete User"
                          >
                            <Trash2 size={16} />
                            Delete
                          </button>

                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* PAGINATION BUTTONS */}
            {totalPages > 1 && (
              <div className="admin-pagination">

                <button
                  onClick={() => setCurrentPage(prev => prev - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>

                <span>
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>

              </div>
            )}
          </>
        )}

      </section>

      {/* USER DETAILS / RESUME HISTORY MODAL */}
      {showUserModal && (
        <div className="admin-modal-overlay">

          <div className="admin-user-modal">

            <div className="admin-modal-header">
              <h2>{modalTitle}</h2>

              <button
                type="button"
                onClick={closeUserModal}
                className="admin-close-button"
              >
                <X size={22} />
              </button>
            </div>

            {userModalLoading ? (
              <p>Loading user information...</p>
            ) : (
              <>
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
                      {selectedUser.total_resumes}
                    </p>

                  </div>
                )}

                <h3 className="admin-resume-heading">
                  Uploaded Resumes
                </h3>

                {userResumes.length === 0 ? (
                  <p>No resumes uploaded by this user.</p>
                ) : (
                  <div className="admin-resume-list">

                    {userResumes.map(resume => (
                      <div
                        className="admin-resume-card"
                        key={resume.id}
                      >

                        <h4>
                          <FileText size={17} />
                          {resume.file_name}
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
                          {resume.skills?.length
                            ? resume.skills.join(', ')
                            : 'No skills detected'}
                        </p>

                        <p>
                          <strong>Uploaded:</strong>{' '}
                          {new Date(
                            resume.uploaded_at
                          ).toLocaleString()}
                        </p>

                        <div className="admin-user-actions">

                          <button
                            type="button"
                            className="admin-view-button"
                            onClick={() => handlePreviewResume(resume.id)}
                            disabled={previewingId === resume.id}
                          >
                            <Eye size={16} />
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
                            disabled={downloadingId === resume.id}
                          >
                            <Download size={16} />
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
                className="admin-cancel-button"
                onClick={closeUserModal}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MANAGE JOBS */}
      <section className="admin-section">

        <div className="admin-section-header">
          <h2>Manage Jobs</h2>

          <button
            className="admin-add-button"
            onClick={openAddForm}
          >
            <Plus size={18} />
            Add New Job
          </button>
        </div>

        {showForm && (
          <form
            className="admin-job-form"
            onSubmit={handleJobSubmit}
          >

            <div className="admin-form-heading">
              <h3>{editingJobId ? 'Edit Job' : 'Add New Job'}</h3>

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

        {jobs.length === 0 ? (
          <p>No jobs found.</p>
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
                    <td>{job.location}</td>
                    <td>{job.experience} years</td>
                    <td>{job.required_skills}</td>

                    <td>
                      <div className="admin-job-actions">

                        <button
                          className="admin-edit-button"
                          onClick={() => openEditForm(job)}
                          title="Edit Job"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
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

    </div>
  )
}

export default AdminDashboard
