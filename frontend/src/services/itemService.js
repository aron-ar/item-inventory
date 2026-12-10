
import { apiRequest } from '../api/apiClient'

export function getItems(userId) {
  return apiRequest('/items', {
    headers: {
      'X-User-Id': userId,
    },
  })
}

export function createItem(userId, itemData) {
  return apiRequest('/items', {
    method: 'POST',
    headers: {
      'X-User-Id': userId,
    },
    body: JSON.stringify(itemData),
  })
}