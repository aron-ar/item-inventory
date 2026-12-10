
import { apiRequest } from '../api/apiClient'

export function getItems(userId) {
  return apiRequest('/items', {
    headers: {
      'X-User-Id': userId,
    },
  })
}
