import { Outlet } from 'react-router'
import { useAuth } from '../context/AuthContext'
import NotAllowedPage from '../pages/NotAllowedPage'

// Only improves the experience: the server still enforces every rule
export default function RoleRoute({ role }) {
  const { user } = useAuth()
  if (user.role !== role) return <NotAllowedPage />
  return <Outlet />
}
