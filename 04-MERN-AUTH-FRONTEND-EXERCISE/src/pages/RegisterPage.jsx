import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { validateRegister } from '../utils/validators'
import { getApiError } from '../utils/apiError'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState({ name: '', email: '', password: '', age: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [apiError, setApiError] = useState({ message: '', errors: [] })
  const [submitting, setSubmitting] = useState(false)
  const busy = useRef(false) // stops a double click sending two requests

  const onChange = (e) => setValues({ ...values, [e.target.name]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()
    if (busy.current) return
    setApiError({ message: '', errors: [] })

    const errors = validateRegister(values)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    busy.current = true
    setSubmitting(true)
    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        age: Number(values.age),
      })
      navigate('/login', {
        replace: true,
        state: { message: 'Registration successful. Please log in.' },
      })
    } catch (error) {
      setApiError(getApiError(error))
    } finally {
      busy.current = false
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h1>Register</h1>
      <form onSubmit={onSubmit} noValidate>
        <label>
          Name
          <input name="name" value={values.name} onChange={onChange} />
        </label>
        {fieldErrors.name && <p className="error">{fieldErrors.name}</p>}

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

        <label>
          Age
          <input name="age" value={values.age} onChange={onChange} />
        </label>
        {fieldErrors.age && <p className="error">{fieldErrors.age}</p>}

        {apiError.message && <p className="error">{apiError.message}</p>}
        {apiError.errors.map((item) => (
          <p className="error" key={item}>
            {item}
          </p>
        ))}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Please wait...' : 'Register'}
        </button>
      </form>
      <p>
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </div>
  )
}
