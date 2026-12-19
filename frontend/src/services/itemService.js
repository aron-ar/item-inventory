import { apiRequest } from '../api/apiClient'

// Obtener todos los objetos del usuario
export function getItems() {
  return apiRequest('/items')
}

// Crear un item
export function createItem(itemData) {
  return apiRequest('/items', {
    method: 'POST',
    body: JSON.stringify(itemData),
  })
}

// Obtener un objeto específico
export function getItemById(itemId) {
  return apiRequest(`/items/${itemId}`)
}

// Actualizar un objeto
export function updateItem(itemId, itemData, expectedUpdatedAt) {
  return apiRequest(`/items/${itemId}`, {
    method: 'PUT',
    body: JSON.stringify({
      ...itemData,
      // Optimistic concurrency control (control de concurrencia optimista)
      expectedUpdatedAt,
    }),
  })
}

// Eliminar un item
export function deleteItem(itemId) {
  return apiRequest(`/items/${itemId}`, {
    method: 'DELETE',
  })
}