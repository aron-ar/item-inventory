import { apiRequest } from '../api/apiClient'

// Obtener todos los objetos del usuario
export function getItems(userId) {
  return apiRequest('/items', {
    headers: {
      'X-User-Id': userId,
    },
  })
}

// Crear un item
export function createItem(userId, itemData) {
  return apiRequest('/items', {
    method: 'POST',
    headers: {
      'X-User-Id': userId,
    },
    body: JSON.stringify(itemData),
  })
}

// Obtener un objeto específico
export function getItemById(userId, itemId) {
  return apiRequest(`/items/${itemId}`, {
    headers: {
      'X-User-Id': userId,
    },
  })
}

// Actualizar un objeto
export function updateItem(userId, itemId, itemData, expectedUpdatedAt) {
  return apiRequest(`/items/${itemId}`, {
    method: 'PUT',
    headers: {
      'X-User-Id': userId,
    },
    body: JSON.stringify({
      ...itemData,
      // Optimistic concurrency control (control de concurrencia optimista)
      expectedUpdatedAt,
    }),
  })
}

// Eliminar un item
export function deleteItem(userId, itemId) {
  return apiRequest(`/items/${itemId}`, {
    method: 'DELETE',
    headers: {
      'X-User-Id': userId,
    },
  })
}