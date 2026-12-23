const API_BASE_URL = 'https://solemn-mediumturquoise-walrus-79.hostingersite.com/api'

export async function apiRequest(endpoint, options = {}) {
  // fetch: permite realizar solicitudes HTTP
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: options.credentials || 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  // Objeto JavaScript con esa estructura
  const responseData = await response.json().catch(() => null)

  if (!response.ok) {
    const error = new Error(
      responseData?.error?.message ||
      responseData?.message ||
      'An unexpected API error occurred.'
    )

    // code: Obtiene el código error desde el backend
    error.status = response.status
    error.code = responseData?.error?.code || responseData?.code
    error.details = responseData?.error?.details

    if (response.status === 401 && error.code === 'SESSION_EXPIRED') {
      window.dispatchEvent(new Event('auth:expired'))
    }

    throw error
  }

  return responseData?.data
}
