
import { useState } from 'react'
import axios from 'axios'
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

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setMessage('')

    if (form.password !== form.confirmPassword) {
      setMessage('Passwords do not match!')
      return
    }

    setLoading(true)

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/register/`,
        {
          username: form.name.trim(),
          email: form.email.trim(),
          password: form.password
        }
      )

      setMessage('Registration successful!')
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
        setMessage(
          JSON.stringify(error.response.data)
        )
      } else {
        setMessage(
          'Backend connection failed. Check Django server.'
        )
      }

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-container">
      <div className="register-box">

        <h1>Career<span>Match</span></h1>
        <h2>Create Account</h2>
        <p>Start your career journey with AI.</p>

        <form onSubmit={handleRegister}>

          <label>Full Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter your name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Create password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <label>Confirm Password</label>
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm password"
            value={form.confirmPassword}
            onChange={handleChange}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

        </form>

        {message && <p>{message}</p>}

        <p className="register-login">
          Already have an account?
          <a href="/login"> Login</a>
        </p>

      </div>
    </div>
  )
}

export default Register
