
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BriefcaseBusiness,
  CheckCircle2,
  Download,
  FileText,
  MapPin,
  Sparkles,
  Target,
  TrendingUp,
  XCircle
} from 'lucide-react'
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
        headStyles: { fillColor: [185, 145, 63] }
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
      headStyles: { fillColor: [185, 145, 63] }
    })

    doc.save('AI-CareerMatch-Analysis-Report.pdf')
  }

  if (loading) {
    return (
      <div className="analysis-report report-loading">
        <div className="report-loader">
          <Sparkles size={35} />
        </div>
        <h2>Preparing Your Report</h2>
        <p>Analyzing your career opportunities...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="analysis-report report-error">
        <FileText size={45} />
        <h2>{error}</h2>
        <Link to="/upload-resume">Upload Resume</Link>
        <Link to="/dashboard">Back to Dashboard</Link>
      </div>
    )
  }

  return (
    <div className="analysis-report">

      <nav className="report-nav">
        <Link to="/dashboard" className="report-brand">
          Career<span>Match</span>
        </Link>

        <Link to="/dashboard" className="report-back">
          <ArrowLeft size={16} />
          Dashboard
        </Link>
      </nav>

      <header className="report-header">
        <div className="report-eyebrow">
          <Sparkles size={15} />
          AI POWERED CAREER INTELLIGENCE
        </div>

        <h1>Analysis <span>Report</span></h1>

        <p>
          Your resume-based job matching and career performance report.
        </p>

        <div className="report-date">
          <FileText size={15} />
          Generated on {new Date().toLocaleDateString()}
        </div>
      </header>

      <main className="report-container">

        <section className="report-stats">

          <div className="report-card">
            <div className="report-icon">
              <BriefcaseBusiness size={23} />
            </div>
            <p>Jobs Analyzed</p>
            <h2>{jobs.length}</h2>
            <span>Available opportunities</span>
          </div>

          <div className="report-card">
            <div className="report-icon">
              <TrendingUp size={23} />
            </div>
            <p>Average Job Match</p>
            <h2>{averageMatch}%</h2>
            <span>Overall matching score</span>
          </div>

          <div className="report-card">
            <div className="report-icon">
              <Award size={23} />
            </div>
            <p>Best Job Match</p>
            <h2>{bestJob ? `${getMatch(bestJob)}%` : '0%'}</h2>
            <span>Highest matching opportunity</span>
          </div>

          <div className="report-card">
            <div className="report-icon">
              <Target size={23} />
            </div>
            <p>Matched Skills</p>
            <h2>{bestJob ? getMatchedSkills(bestJob).length : 0}</h2>
            <span>Skills matching best job</span>
          </div>

        </section>

        {bestJob && (
          <section className="best-match">

            <div className="best-match-top">
              <div>
                <div className="best-match-label">
                  <Award size={17} />
                  TOP RECOMMENDATION
                </div>

                <h2>Best Matching Job</h2>
                <h3>{bestJob.title}</h3>
              </div>

              <div className="best-score">
                <span>AI MATCH</span>
                <strong>{getMatch(bestJob)}%</strong>
              </div>
            </div>

            <div className="best-job-info">
              <span>
                <BriefcaseBusiness size={16} />
                {bestJob.company || 'Company not available'}
              </span>

              <span>
                <MapPin size={16} />
                {bestJob.location || 'Location not available'}
              </span>
            </div>

            <div className="best-match-divider" />

            <div className="report-skills-grid">

              <div className="report-skill-section">
                <h4>
                  <CheckCircle2 size={18} />
                  Matched Skills
                </h4>

                <div className="report-skill-tags">
                  {getMatchedSkills(bestJob).length > 0 ? (
                    getMatchedSkills(bestJob).map((skill, index) => (
                      <span className="matched-skill" key={index}>
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p>No matched skills found.</p>
                  )}
                </div>
              </div>

              <div className="report-skill-section">
                <h4>
                  <XCircle size={18} />
                  Missing Skills
                </h4>

                <div className="report-skill-tags">
                  {getMissingSkills(bestJob).length > 0 ? (
                    getMissingSkills(bestJob).map((skill, index) => (
                      <span className="missing-skill" key={index}>
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p>No missing skills found.</p>
                  )}
                </div>
              </div>

            </div>

          </section>
        )}

        <section className="all-jobs">

          <div className="all-jobs-heading">
            <div>
              <h2>All Job Recommendations</h2>
              <p>Compare your matching scores across job roles.</p>
            </div>

            <span>{jobs.length} Opportunities</span>
          </div>

          {jobs.length > 0 ? (
            jobs.map((job, index) => (
              <div className="job-report-card" key={job.id || index}>

                <div className="job-report-number">
                  {String(index + 1).padStart(2, '0')}
                </div>

                <div className="job-report-info">
                  <h3>{job.title || 'Job Role'}</h3>
                  <p>
                    {job.company || 'Company'} · {job.location || 'Location'}
                  </p>

                  <div className="job-match-track">
                    <div
                      style={{
                        width: `${Math.min(100, Math.max(0, getMatch(job)))}%`
                      }}
                    />
                  </div>
                </div>

                <div className="job-report-score">
                  <strong>{getMatch(job)}%</strong>
                  <span>AI Match</span>
                </div>

              </div>
            ))
          ) : (
            <div className="report-empty">
              <BriefcaseBusiness size={35} />
              <h3>No Job Recommendations</h3>
              <p>Upload your resume to discover matching opportunities.</p>
              <Link to="/upload-resume">Upload Resume</Link>
            </div>
          )}

        </section>

        <section className="report-download-section">
          <div className="download-icon">
            <FileText size={30} />
          </div>

          <div className="download-info">
            <h3>Download Your Career Report</h3>
            <p>Save your AI analysis as a PDF document.</p>
          </div>

          <button
            className="download-button"
            onClick={downloadPDF}
            disabled={jobs.length === 0}
          >
            <Download size={18} />
            Download PDF
          </button>
        </section>

        <section className="report-links">
          <Link to="/skill-gap">
            <Target size={17} />
            View Skill Gap
            <ArrowRight size={16} />
          </Link>

          <Link to="/learning-roadmap">
            <TrendingUp size={17} />
            Learning Roadmap
            <ArrowRight size={16} />
          </Link>

          <Link to="/dashboard">
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>
        </section>

      </main>
    </div>
  )
}

export default AnalysisReport
