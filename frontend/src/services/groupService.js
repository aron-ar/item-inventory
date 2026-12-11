
import { apiRequest } from '../api/apiClient'

export function getGroups(userId) {
  return apiRequest('/groups', {
    headers: {
      'X-User-Id': userId,
    },
  })
}


export function createGroup(userId, groupData) {
  return apiRequest('/groups', {
    method: 'POST',
    headers: {
      'X-User-Id': userId,
    },
    body: JSON.stringify(groupData),
  })
}



export function getGroupById(userId, groupId) {
  return apiRequest(`/groups/${groupId}`, {
    headers: {
      'X-User-Id': userId,
    },
  })
}

