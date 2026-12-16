import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { validateLogin } from '../utils/validators'
import { getApiError } from '../utils/apiError'

export default function LoginPage() {
   const { login, sessionMessage } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const notice = location.state || {}
  const [values, setValues] = useState({ email: '', password: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const busy = useRef(false)

  const onChange = (e) => setValues({ ...values, [e.target.name]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()
    if (busy.current) return
    setApiError('')

    const errors = validateLogin(values)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    busy.current = true
    setSubmitting(true)
    try {
      await login(values.email.trim(), values.password)
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setApiError(getApiError(error).message)
      busy.current = false
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h1>Login</h1>
      {notice.message && <p className="success">{notice.message}</p>}
           {(sessionMessage || notice.error) && (
        <p className="error">{sessionMessage || notice.error}</p>
      )}
      <form onSubmit={onSubmit} noValidate>
        <label>
          Email
          <input name="email" value={values.email} onChange={onChange} />
        </label>
        {fieldErrors.email && <p className="error">{fieldErrors.email}</p>}

        <label>
          Password
          <input name="password" type="password" value={values.password} onChange={onChange} />
        </label>
        {fieldErrors.password && <p className="error">{fieldErrors.password}</p>}

        {apiError && <p className="error">{apiError}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Please wait...' : 'Login'}
        </button>
      </form>
      <p>
        New here? <Link to="/register">Register</Link>
      </p>
    </div>
  )
}
