import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute() {
  const { status } = useAuth()
  if (status === 'loading') return <p>Checking session...</p>
  if (status === 'guest') return <Navigate to="/login" replace />
  return <Outlet />
}
