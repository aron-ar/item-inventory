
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

export function getItemById(userId, itemId) {
  return apiRequest(`/items/${itemId}`, {
    headers: {
      'X-User-Id': userId,
    },
  })
}

export function updateItem(userId, itemId, itemData, expectedUpdatedAt) {
  return apiRequest(`/items/${itemId}`, {
    method: 'PUT',
    headers: {
      'X-User-Id': userId,
    },
    body: JSON.stringify({
      ...itemData,
      expectedUpdatedAt,
    }),
  })
}

export function deleteItem(userId, itemId) {
  return apiRequest(`/items/${itemId}`, {
    method: 'DELETE',
    headers: {
      'X-User-Id': userId,
    },
  })
}