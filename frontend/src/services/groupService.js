import { apiRequest } from '../api/apiClient'

// Obtiene los grupos del usuario
export function getGroups() {
  return apiRequest('/groups')
}

// Crea un grupo
export function createGroup(groupData) {
  return apiRequest('/groups', {
    method: 'POST',
    body: JSON.stringify(groupData),
  })
}

// Consulta un grupo en específico
export function getGroupById(groupId) {
  return apiRequest(`/groups/${groupId}`)
}

// Invitaciones de un usuario
export function getInvitations() {
  return apiRequest('/invitations')
}

// Crear una invitación
export function createInvitation(groupId, invitedUserId) {
  return apiRequest(`/groups/${groupId}/invitations`, {
    method: 'POST',
    body: JSON.stringify({
      invitedUserId,
    }),
  })
}

// Permite aceptar una invitación
export function acceptInvitation(invitationId) {
  return apiRequest(`/invitations/${invitationId}/accept`, {
    method: 'POST',
  })
}

// Permite rechazar una invitación
export function rejectInvitation(invitationId) {
  return apiRequest(`/invitations/${invitationId}/reject`, {
    method: 'POST',
  })
}

// Eliminar un miembro del grupo
export function removeGroupMember(groupId, targetUserId) {
  return apiRequest(`/groups/${groupId}/members/${targetUserId}`, {
    method: 'DELETE',
  })
}

// Actualizar datos de un grupo
export function updateGroup(groupId, groupData) {
  return apiRequest(`/groups/${groupId}`, {
    method: 'PUT',
    body: JSON.stringify(groupData),
  })
}

export function deleteGroup(groupId) {
  return apiRequest(`/groups/${groupId}`, {
    method: 'DELETE',
  })
}
