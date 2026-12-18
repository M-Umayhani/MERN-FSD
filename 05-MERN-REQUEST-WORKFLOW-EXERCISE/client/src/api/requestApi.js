import axiosClient from './axiosClient'

export const createRequestApi = (body) => axiosClient.post('/requests', body)
export const getMyRequestsApi = () => axiosClient.get('/requests/my')
export const getAllRequestsApi = () => axiosClient.get('/requests')
export const getRequestApi = (id) => axiosClient.get(`/requests/${id}`)
export const editRequestApi = (id, body) => axiosClient.patch(`/requests/${id}`, body)
export const submitRequestApi = (id) => axiosClient.patch(`/requests/${id}/submit`)
export const discardRequestApi = (id) => axiosClient.delete(`/requests/${id}`)
export const cancelRequestApi = (id) => axiosClient.patch(`/requests/${id}/cancel`)
export const decideRequestApi = (id, body) => axiosClient.patch(`/requests/${id}/status`, body)
