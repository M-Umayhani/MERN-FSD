import axiosClient from './axiosClient'

export const registerApi = (body) => axiosClient.post('/auth/register', body)
export const loginApi = (body) => axiosClient.post('/auth/login', body)
export const logoutApi = () => axiosClient.post('/auth/logout')

// The first check when the app loads must not trigger the 401 redirect
export const meApi = (options = {}) =>
  axiosClient.get('/auth/me', { skipAuthRedirect: options.silent })
