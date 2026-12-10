const API_BASE_URL = '/api'

export async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  const responseData = await response.json().catch(() => null)

  if (!response.ok) {
    const error = new Error(
      responseData?.error?.message ||
      responseData?.message ||
      'An unexpected API error occurred.'
    )

    error.status = response.status
    error.code = responseData?.error?.code || responseData?.code

    throw error
  }

  return responseData?.data
}