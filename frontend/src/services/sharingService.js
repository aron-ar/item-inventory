import { apiRequest } from '../api/apiClient'

// Obtine los registros de compartición
export function getShares(userId, filters = {}) {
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

  return apiRequest(endpoint, {
    headers: { 'X-User-Id': userId },
  })
}

// Crear una compartición con un grupo
export function createItemShare(userId, itemId, groupId) {
  return apiRequest('/shares', {
    method: 'POST',
    headers: { 'X-User-Id': userId },
    body: JSON.stringify({ itemId, groupId }),
  })
}

// Elimina la compartición existente
export function removeItemShare(userId, shareId) {
  return apiRequest(`/shares/${shareId}`, {
    method: 'DELETE',
    headers: { 'X-User-Id': userId },
  })
}

// Crea un link publico
export function createPublicLink(userId, itemId) {
  return apiRequest('/public-links', {
    method: 'POST',
    headers: { 'X-User-Id': userId },
    body: JSON.stringify({ itemId }),
  })
}

// Obtiene el link publico
export function getPublicItem(token) {
  //encodeURIComponent(): codifica el token para incorporarlo de forma segura a la URL
  return apiRequest(`/public-links/${encodeURIComponent(token)}`)
}


// Revocar un link publico
export function revokePublicLink(userId, linkId) {
  return apiRequest(`/public-links/${linkId}`, {
    method: 'DELETE',
    headers: { 'X-User-Id': userId },
  })
}

// Obtinene el link activo
export function getActivePublicLink(userId, itemId) {
  return apiRequest(
    `/public-links?itemId=${encodeURIComponent(itemId)}`,
    {
      headers: { 'X-User-Id': userId },
    }
  )
}