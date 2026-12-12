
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



export function getInvitations(userId) {
  return apiRequest('/invitations', {
    headers: {
      'X-User-Id': userId,
    },
  })
}


export function createInvitation(userId, groupId, invitedUserId) {
  return apiRequest(`/groups/${groupId}/invitations`, {
    method: 'POST',
    headers: {
      'X-User-Id': userId,
    },
    body: JSON.stringify({
      invitedUserId,
    }),
  })
}


export function acceptInvitation(userId, invitationId) {
  return apiRequest(`/invitations/${invitationId}/accept`, {
    method: 'POST',
    headers: {
      'X-User-Id': userId,
    },
  })
}


export function rejectInvitation(userId, invitationId) {
  return apiRequest(`/invitations/${invitationId}/reject`, {
    method: 'POST',
    headers: {
      'X-User-Id': userId,
    },
  })
}


export function removeGroupMember(userId, groupId, targetUserId) {
  return apiRequest(`/groups/${groupId}/members/${targetUserId}`, {
    method: 'DELETE',
    headers: { 'X-User-Id': userId },
  })
}

export function updateGroup(userId, groupId, groupData) {
  return apiRequest(`/groups/${groupId}`, {
    method: 'PUT',
    headers: { 'X-User-Id': userId },
    body: JSON.stringify(groupData),
  })
}