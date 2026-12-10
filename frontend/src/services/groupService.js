
import { apiRequest } from '../api/apiClient'

export function getGroups(userId) {
  return apiRequest('/groups', {
    headers: {
      'X-User-Id': userId,
    },
  })
}
