import { apiRequest } from '../api/apiClient'

export function getCategories() {
  return apiRequest('/categories')
}