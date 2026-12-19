import { apiRequest } from '../api/apiClient'

export function registerAccount(accountData) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(accountData),
  })
}

export function loginAccount(credentials) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}

export function reactivateAccount(credentials) {
  return apiRequest('/auth/reactivate', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}

export function logoutAccount() {
  return apiRequest('/auth/logout', { method: 'POST' })
}

export function getCurrentAccount() {
  return apiRequest('/auth/me')
}

export function getUserDirectory() {
  return apiRequest('/users')
}

export function updateAccountProfile(profile) {
  return apiRequest('/users/me', {
    method: 'PATCH',
    body: JSON.stringify(profile),
  })
}

export function deactivateAccount() {
  return apiRequest('/users/me', { method: 'DELETE' })
}
