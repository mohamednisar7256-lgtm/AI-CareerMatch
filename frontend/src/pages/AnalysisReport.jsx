
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import './AnalysisReport.css'

function AnalysisReport() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    const resumeId = localStorage.getItem('resume_id')

    if (!token) {
      navigate('/login')
      return
    }

    if (!resumeId) {
      setError('Please upload your resume first.')
      setLoading(false)
      return
    }

    const fetchReport = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/jobs/recommend/?resume_id=${resumeId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = response.data

        setJobs(
          Array.isArray(data)
            ? data
            : data.recommendations || data.jobs || []
        )
      } catch (err) {
        console.error(
          'ANALYSIS REPORT ERROR:',
          err.response?.data || err.message
        )

        if (err.response?.status === 401) {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          localStorage.removeItem('resume_id')
          navigate('/login')
          return
        }

        if (err.response?.status === 404) {
          setError('Resume not found. Please upload your resume again.')
          return
        }

        setError('Unable to load analysis report.')
      } finally {
        setLoading(false)
      }
    }

    fetchReport()
  }, [navigate])

  const getMatch = (job) =>
    Number(job.match_percentage ?? job.match ?? job.match_score ?? 0)

  const getMatchedSkills = (job) =>
    job.matched_skills || job.matchedSkills || []

  const getMissingSkills = (job) =>
    job.missing_skills || job.missingSkills || []

  const bestJob = jobs.length
    ? [...jobs].sort((a, b) => getMatch(b) - getMatch(a))[0]
    : null

  const averageMatch = jobs.length
    ? Math.round(
        jobs.reduce((total, job) => total + getMatch(job), 0) / jobs.length
      )
    : 0

  const downloadPDF = () => {
    if (!jobs.length) return

    const doc = new jsPDF()

    doc.setFontSize(20)
    doc.text('AI CareerMatch - Analysis Report', 14, 20)

    doc.setFontSize(11)
    doc.text(`Report Date: ${new Date().toLocaleDateString()}`, 14, 30)
    doc.text(`Jobs Analyzed: ${jobs.length}`, 14, 40)
    doc.text(`Average Job Match: ${averageMatch}%`, 14, 48)

    if (bestJob) {
      doc.text(
        `Best Match: ${bestJob.title} - ${bestJob.company}`,
        14,
        58
      )
      doc.text(`Best Match Score: ${getMatch(bestJob)}%`, 14, 66)

      autoTable(doc, {
        startY: 75,
        head: [['Matched Skills', 'Missing Skills']],
        body: [[
          getMatchedSkills(bestJob).join(', ') || 'None',
          getMissingSkills(bestJob).join(', ') || 'None'
        ]],
        styles: { fontSize: 9, cellPadding: 4 },
        headStyles: { fillColor: [35, 85, 145] }
      })
    }

    const tableData = jobs.map((job) => [
      job.title || 'N/A',
      job.company || 'N/A',
      job.location || 'N/A',
      `${getMatch(job)}%`,
      getMatchedSkills(job).join(', ') || 'None',
      getMissingSkills(job).join(', ') || 'None'
    ])

    autoTable(doc, {
      startY: bestJob ? doc.lastAutoTable.finalY + 12 : 60,
      head: [[
        'Job Role',
        'Company',
        'Location',
        'Match',
        'Matched Skills',
        'Missing Skills'
      ]],
      body: tableData,
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: [35, 85, 145] }
    })

    doc.save('AI-CareerMatch-Analysis-Report.pdf')
  }

  if (loading) {
    return (
      <div className="analysis-report">
        <h2>Loading Report...</h2>
      </div>
    )
  }

  if (error) {
    return (
      <div className="analysis-report">
        <h2>{error}</h2>
        <Link to="/upload-resume">Upload Resume</Link>
        <br />
        <Link to="/dashboard">Back to Dashboard</Link>
      </div>
    )
  }

  return (
    <div className="analysis-report">
      <h1>Analysis Report</h1>
      <p>Your Resume-Based Job Matching Report</p>

      <div className="report-stats">
        <div className="report-card">
          <h3>Jobs Analyzed</h3>
          <h2>{jobs.length}</h2>
        </div>

        <div className="report-card">
          <h3>Average Job Match</h3>
          <h2>{averageMatch}%</h2>
        </div>

        <div className="report-card">
          <h3>Best Job Match</h3>
          <h2>{bestJob ? `${getMatch(bestJob)}%` : '0%'}</h2>
        </div>

        <div className="report-card">
          <h3>Matched Skills</h3>
          <h2>{bestJob ? getMatchedSkills(bestJob).length : 0}</h2>
        </div>
      </div>

      {bestJob && (
        <div className="best-match">
          <h2>Best Matching Job</h2>
          <h3>{bestJob.title}</h3>
          <p>Company: {bestJob.company}</p>
          <p>Location: {bestJob.location}</p>
          <h3>Match: {getMatch(bestJob)}%</h3>

          <h4>Matched Skills</h4>
          <p>{getMatchedSkills(bestJob).join(', ') || 'None'}</p>

          <h4>Missing Skills</h4>
          <p>{getMissingSkills(bestJob).join(', ') || 'None'}</p>
        </div>
      )}

      <div className="all-jobs">
        <h2>All Job Recommendations</h2>

        {jobs.map((job, index) => (
          <div className="job-report-card" key={job.id || index}>
            <h3>{job.title}</h3>
            <p>{job.company} - {job.location}</p>
            <p>Match Percentage: {getMatch(job)}%</p>
          </div>
        ))}
      </div>

      <button
        className="download-button"
        onClick={downloadPDF}
        disabled={jobs.length === 0}
      >
        Download PDF Report
      </button>

      <div className="report-links">
        <Link to="/skill-gap">View Skill Gap</Link>
        <Link to="/learning-roadmap">View Learning Roadmap</Link>
        <Link to="/dashboard">Back to Dashboard</Link>
      </div>
    </div>
  )
}

export default AnalysisReport
