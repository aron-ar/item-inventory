import { apiRequest } from '../api/apiClient'

// Obtine los registros de compartición
export function getShares(filters = {}) {
  // Permite construir y gestionar parámetros de consulta de una URL
  const params = new URLSearchParams()

  if (filters.itemId) {
    params.append('itemId', filters.itemId)
  }

  if (filters.groupId) {
    params.append('groupId', filters.groupId)
  }

  const query = params.toString()
  const endpoint = query ? `/shares?${query}` : '/shares'

  return apiRequest(endpoint)
}

// Crear una compartición con un grupo
export function createItemShare(itemId, groupId) {
  return apiRequest('/shares', {
    method: 'POST',
    body: JSON.stringify({ itemId, groupId }),
  })
}

// Elimina la compartición existente
export function removeItemShare(shareId) {
  return apiRequest(`/shares/${shareId}`, {
    method: 'DELETE',
  })
}

// Crea un link publico
export function createPublicLink(itemId) {
  return apiRequest('/public-links', {
    method: 'POST',
    body: JSON.stringify({ itemId }),
  })
}

// Obtiene el link publico
export function getPublicItem(token) {
  //encodeURIComponent(): codifica el token para incorporarlo de forma segura a la URL
  return apiRequest(`/public-links/${encodeURIComponent(token)}`)
}


// Revocar un link publico
export function revokePublicLink(linkId) {
  return apiRequest(`/public-links/${linkId}`, {
    method: 'DELETE',
  })
}

// Obtinene el link activo
export function getActivePublicLink(itemId) {
  return apiRequest(`/public-links?itemId=${encodeURIComponent(itemId)}`)
}