import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { getApiError } from '../utils/apiError'
import Message from '../components/Message'

export default function DashboardPage() {
  const { user, logout, reloadProfile } = useAuth()
  const navigate = useNavigate()
  const [message, setMessage] = useState({ type: '', text: '' })
  const [reloading, setReloading] = useState(false)

  const onLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const onReload = async () => {
    setReloading(true)
    setMessage({ type: '', text: '' })
    try {
      await reloadProfile()
      setMessage({ type: 'success', text: 'Profile reloaded.' })
    } catch (error) {
      // a 401 is handled by the interceptor, which sends the user to /login
      const info = getApiError(error)
      if (info.status !== 401) setMessage({ type: 'error', text: info.message })
    } finally {
      setReloading(false)
    }
  }

  return (
    <div>
      <h1>{user.role === 'ADMIN' ? 'Admin Dashboard' : 'Customer Dashboard'}</h1>
      <p>Name: {user.name}</p>
      <p>Email: {user.email}</p>
      <p>Age: {user.age}</p>
      <p>Role: {user.role}</p>

      <p>
        <Link to="/requests">Requests</Link>
      </p>

      <Message type={message.type} text={message.text} />

      <button onClick={onReload} disabled={reloading}>
        {reloading ? 'Please wait...' : 'Reload profile'}
      </button>
      <button onClick={onLogout}>Logout</button>
    </div>
  )
}
