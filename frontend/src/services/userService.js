import { apiRequest } from '../api/apiClient'

export function createDemoUser(displayName) {
  return apiRequest('/users', {
    method: 'POST',
    body: JSON.stringify({ displayName }),
  })
}
