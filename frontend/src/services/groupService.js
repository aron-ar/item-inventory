import { apiRequest } from '../api/apiClient'

// Obtiene los grupos del usuario
export function getGroups(userId) {
  return apiRequest('/groups', {
    headers: {
      'X-User-Id': userId,
    },
  })
}

// Crea un grupo
export function createGroup(userId, groupData) {
  return apiRequest('/groups', {
    method: 'POST',
    headers: {
      'X-User-Id': userId,
    },
    body: JSON.stringify(groupData),
  })
}

// Consulta un grupo en específico
export function getGroupById(userId, groupId) {
  return apiRequest(`/groups/${groupId}`, {
    headers: {
      'X-User-Id': userId,
    },
  })
}

// Invitaciones de un usuario
export function getInvitations(userId) {
  return apiRequest('/invitations', {
    headers: {
      'X-User-Id': userId,
    },
  })
}

// Crear una invitación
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

// Permite aceptar una invitación
export function acceptInvitation(userId, invitationId) {
  return apiRequest(`/invitations/${invitationId}/accept`, {
    method: 'POST',
    headers: {
      'X-User-Id': userId,
    },
  })
}

// Permite rechazar una invitación
export function rejectInvitation(userId, invitationId) {
  return apiRequest(`/invitations/${invitationId}/reject`, {
    method: 'POST',
    headers: {
      'X-User-Id': userId,
    },
  })
}

// Eliminar un miembro del grupo
export function removeGroupMember(userId, groupId, targetUserId) {
  return apiRequest(`/groups/${groupId}/members/${targetUserId}`, {
    method: 'DELETE',
    headers: { 'X-User-Id': userId },
  })
}

// Actualizar datos de un grupo
export function updateGroup(userId, groupId, groupData) {
  return apiRequest(`/groups/${groupId}`, {
    method: 'PUT',
    headers: { 'X-User-Id': userId },
    body: JSON.stringify(groupData),
  })
}

export function deleteGroup(userId, groupId) {
  return apiRequest(`/groups/${groupId}`, {
    method: 'DELETE',
    headers: { 'X-User-Id': userId },
  })
}
