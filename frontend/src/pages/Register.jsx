
import { useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import {
  Sparkles,
  User,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle2
} from 'lucide-react'
import './Register.css'

function Register() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
    setMessage('')
    setSuccess(false)
  }

  const passwordStrength = () => {
    const password = form.password
    if (!password) return 0

    let score = 0
    if (password.length >= 8) score++
    if (/[A-Z]/.test(password)) score++
    if (/[0-9]/.test(password)) score++
    if (/[^A-Za-z0-9]/.test(password)) score++

    return score
  }

  const strength = passwordStrength()
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong']

  const handleRegister = async (e) => {
    e.preventDefault()
    setMessage('')
    setSuccess(false)

    if (form.password !== form.confirmPassword) {
      setMessage('Passwords do not match!')
      return
    }

    if (form.password.length < 8) {
      setMessage('Password must contain at least 8 characters.')
      return
    }

    setLoading(true)

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/register/`,
        {
          username: form.name.trim(),
          email: form.email.trim(),
          password: form.password
        }
      )

      setSuccess(true)
      setMessage('Registration successful! Your account is ready.')
      console.log('SUCCESS:', response.data)

      setForm({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
      })

    } catch (error) {
      console.log(
        'REGISTER ERROR:',
        error.response?.data || error.message
      )

      if (error.response?.data) {
        const data = error.response.data
        const errorText = typeof data === 'string'
          ? data
          : Object.entries(data)
              .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
              .join(' | ')

        setMessage(errorText)
      } else {
        setMessage('Backend connection failed. Check Django server.')
      }

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-container">

      <div className="register-particles">
        {Array.from({ length: 25 }).map((_, i) => (
          <span key={i} />
        ))}
      </div>

      <div className="register-orb register-orb-one" />
      <div className="register-orb register-orb-two" />

      <div className="register-box">

        <div className="register-brand-icon">
          <Sparkles size={25} />
        </div>

        <h1>
          Career<span>Match</span>
        </h1>

        <div className="register-gold-line" />

        <h2>Create Account</h2>

        <p className="register-subtitle">
          Begin your journey towards a brighter career.
        </p>

        <form onSubmit={handleRegister}>

          <label htmlFor="reg-name">Full Name</label>

          <div className="register-input-wrapper">
            <User size={19} className="register-input-icon" />
            <input
              id="reg-name"
              type="text"
              name="name"
              placeholder="Enter your name"
              value={form.name}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </div>

          <label htmlFor="reg-email">Email Address</label>

          <div className="register-input-wrapper">
            <Mail size={19} className="register-input-icon" />
            <input
              id="reg-email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <label htmlFor="reg-password">Password</label>

          <div className="register-input-wrapper">
            <LockKeyhole size={19} className="register-input-icon" />
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Create password"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              className="register-password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          {form.password && (
            <div className="password-strength">
              <div className="strength-bars">
                {[1, 2, 3, 4].map((level) => (
                  <span
                    key={level}
                    className={strength >= level ? `active strength-${strength}` : ''}
                  />
                ))}
              </div>
              <small>
                Password strength: {strengthLabels[strength]}
              </small>
            </div>
          )}

          <label htmlFor="reg-confirm">Confirm Password</label>

          <div className="register-input-wrapper">
            <LockKeyhole size={19} className="register-input-icon" />
            <input
              id="reg-confirm"
              type={showConfirm ? 'text' : 'password'}
              name="confirmPassword"
              placeholder="Confirm password"
              value={form.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              className="register-password-toggle"
              onClick={() => setShowConfirm(!showConfirm)}
              aria-label={showConfirm ? 'Hide password' : 'Show password'}
            >
              {showConfirm ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          {form.confirmPassword && (
            <div className={`password-match ${form.password === form.confirmPassword ? 'matched' : 'not-matched'}`}>
              {form.password === form.confirmPassword
                ? '✓ Passwords match'
                : '✕ Passwords do not match'}
            </div>
          )}

          <button
            type="submit"
            className="register-submit-btn"
            disabled={loading || success}
          >
            {loading ? (
              <>
                <span className="register-spinner" />
                Creating Account...
              </>
            ) : success ? (
              <>
                <CheckCircle2 size={19} />
                Account Created!
              </>
            ) : (
              <>
                Create Account
                <Sparkles size={18} />
              </>
            )}
          </button>

        </form>

        {message && (
          <div className={`register-message ${success ? 'success' : 'error'}`}>
            {message}
          </div>
        )}

        <p className="register-login">
          Already have an account? <Link to="/login">Login</Link>
        </p>

        <div className="register-footer">
          <span>✦</span> YOUR FUTURE STARTS HERE <span>✦</span>
        </div>

      </div>
    </div>
  )
}

export default Register
