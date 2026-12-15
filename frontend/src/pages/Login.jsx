
import { useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LockKeyhole, Mail, Sparkles } from 'lucide-react'
import './Login.css'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [success, setSuccess] = useState(false)

  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setMessage('')
    setSuccess(false)
    setLoading(true)

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/login/`,
        {
          email: email.trim(),
          password
        }
      )

      localStorage.setItem('access_token', response.data.access)
      localStorage.setItem('refresh_token', response.data.refresh)
      localStorage.setItem('username', response.data.username)
      localStorage.setItem('user_email', response.data.email)

      const isAdmin = response.data.is_staff === true

      localStorage.setItem('is_staff', String(isAdmin))
      localStorage.removeItem('resume_id')

      setSuccess(true)
      setMessage('Welcome back! Login successful.')

      setTimeout(() => {
        navigate(isAdmin ? '/admin-dashboard' : '/dashboard')
      }, 900)

    } catch (error) {
      console.log('LOGIN ERROR:', error)
      console.log('SERVER RESPONSE:', error.response?.data)

      if (error.response?.data?.error) {
        setMessage(error.response.data.error)
      } else {
        setMessage('Login failed. Please try again.')
      }

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">

      <div className="login-particles">
        {Array.from({ length: 25 }).map((_, i) => (
          <span key={i} />
        ))}
      </div>

      <div className="login-orb orb-one" />
      <div className="login-orb orb-two" />

      <div className="login-box">

        <div className="login-brand-icon">
          <Sparkles size={25} />
        </div>

        <h1>
          Career<span>Match</span>
        </h1>

        <div className="login-gold-line" />

        <h2>Welcome Back!</h2>

        <p className="login-subtitle">
          Login to continue your career journey.
        </p>

        <form onSubmit={handleLogin}>

          <label htmlFor="email">Email Address</label>

          <div className="login-input-wrapper">
            <Mail size={19} className="login-input-icon" />

            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <label htmlFor="password">Password</label>

          <div className="login-input-wrapper">
            <LockKeyhole size={19} className="login-input-icon" />

            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          <button
            type="submit"
            className="login-submit-btn"
            disabled={loading || success}
          >
            <span>
              {loading ? 'Authenticating...' : success ? 'Welcome!' : 'Login to Account'}
            </span>
            {!loading && !success && <Sparkles size={18} />}
            {loading && <span className="login-spinner" />}
          </button>

        </form>

        {message && (
          <div className={`login-message ${success ? 'success' : 'error'}`}>
            {message}
          </div>
        )}

        <p className="login-register">
          Don't have an account? <Link to="/register">Create Account</Link>
        </p>

        <div className="login-footer">
          <span>✦</span> YOUR FUTURE STARTS HERE <span>✦</span>
        </div>

      </div>
    </div>
  )
}

export default Login
