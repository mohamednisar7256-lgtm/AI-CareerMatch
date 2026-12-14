
import { useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import './Login.css'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/login/`,
        {
          email: email.trim(),
          password
        }
      )

      // Save JWT tokens
      localStorage.setItem('access_token', response.data.access)
      localStorage.setItem('refresh_token', response.data.refresh)

      // Save user details
      localStorage.setItem('username', response.data.username)
      localStorage.setItem('user_email', response.data.email)

      // Save admin status
      const isAdmin = response.data.is_staff === true

      localStorage.setItem('is_staff', String(isAdmin))

      // Clear old resume selection
      localStorage.removeItem('resume_id')

      setMessage('Login successful!')

      // Redirect based on user role
      if (isAdmin) {
        navigate('/admin-dashboard')
      } else {
        navigate('/dashboard')
      }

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
      <div className="login-box">

        <h1>
          Career<span>Match</span>
        </h1>

        <h2>Welcome Back!</h2>

        <p>Login to continue your career journey.</p>

        <form onSubmit={handleLogin}>

          <label htmlFor="email">Email Address</label>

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

          <label htmlFor="password">Password</label>

          <input
            id="password"
            name="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        {message && <p>{message}</p>}

        <p className="login-register">
          Don't have an account? <Link to="/register">Register</Link>
        </p>

      </div>
    </div>
  )
}

export default Login
