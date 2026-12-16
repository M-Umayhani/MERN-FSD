import axios from 'axios'

const axiosClient = axios.create({ baseURL: '/api' })

// AuthContext registers what should happen on an unexpected 401
let onUnauthorized = null
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn
}

// These 401s are normal, so the interceptor ignores them
const IGNORED = ['/auth/login', '/auth/register', '/auth/logout']

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || ''
    const skip = error.config?.skipAuthRedirect || IGNORED.some((p) => url.includes(p))
    if (error.response?.status === 401 && !skip && onUnauthorized) {
      onUnauthorized()
    }
    return Promise.reject(error)
  }
)

export default axiosClient
