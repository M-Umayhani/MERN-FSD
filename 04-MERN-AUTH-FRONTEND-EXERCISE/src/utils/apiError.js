// Turns an axios error into something the pages can show.
export const getApiError = (error) => {
  if (!error.response) {
    return { message: 'Cannot reach the server. Please try again.', errors: [] }
  }
  const data = error.response.data || {}
  return {
    message: data.message || 'Something went wrong. Please try again.',
    errors: Array.isArray(data.errors) ? data.errors : [],
  }
}
