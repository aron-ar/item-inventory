import { apiRequest } from '../api/apiClient'

export function getShares(userId, filters = {}) {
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

export function createItemShare(userId, itemId, groupId) {
  return apiRequest('/shares', {
    method: 'POST',
    headers: { 'X-User-Id': userId },
    body: JSON.stringify({ itemId, groupId }),
  })
}

export function removeItemShare(userId, shareId) {
  return apiRequest(`/shares/${shareId}`, {
    method: 'DELETE',
    headers: { 'X-User-Id': userId },
  })
}

export function createPublicLink(userId, itemId) {
  return apiRequest('/public-links', {
    method: 'POST',
    headers: { 'X-User-Id': userId },
    body: JSON.stringify({ itemId }),
  })
}

export function getPublicItem(token) {
  return apiRequest(`/public-links/${encodeURIComponent(token)}`)
}

export function revokePublicLink(userId, linkId) {
  return apiRequest(`/public-links/${linkId}`, {
    method: 'DELETE',
    headers: { 'X-User-Id': userId },
  })
}

export function getActivePublicLink(userId, itemId) {
  return apiRequest(
    `/public-links?itemId=${encodeURIComponent(itemId)}`,
    {
      headers: { 'X-User-Id': userId },
    }
  )
}