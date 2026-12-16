import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { loginApi, logoutApi, meApi, registerApi } from '../api/authApi'
import { setUnauthorizedHandler } from '../api/axiosClient'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading') // loading | authenticated | guest
  const [sessionMessage, setSessionMessage] = useState('')
  const statusRef = useRef(status)

  useEffect(() => {
    statusRef.current = status
  }, [status])

  // Session restore: the cookie is unreadable, so ask the server who we are
  useEffect(() => {
    let cancelled = false
    meApi({ silent: true })
      .then((res) => {
        if (cancelled) return
        setUser(res.data.data)
        setStatus('authenticated')
      })
      .catch(() => {
        if (cancelled) return
        setUser(null)
        setStatus('guest')
      })
    return () => {
      cancelled = true
    }
  }, [])

  // A 401 on a later call means the token is bad or expired.
  // ProtectedRoute then sends the guest to /login.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (statusRef.current !== 'authenticated') return
      setUser(null)
      setStatus('guest')
      setSessionMessage('Session expired. Please log in again.')
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  const register = (body) => registerApi(body)

  const login = useCallback(async (email, password) => {
    const res = await loginApi({ email, password })
    setSessionMessage('')
    setUser(res.data.data)
    setStatus('authenticated')
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutApi()
    } catch {
      // even if the call fails, the user must not stay stuck
    }
    setSessionMessage('')
    setUser(null)
    setStatus('guest')
  }, [])

  const reloadProfile = useCallback(async () => {
    const res = await meApi()
    setUser(res.data.data)
  }, [])

  return (
    <AuthContext.Provider
      value={{ user, status, sessionMessage, register, login, logout, reloadProfile }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)