import { apiRequest } from '../api/apiClient'

// Obtener la lista de categorías disponibles
export function getCategories() {
  return apiRequest('/categories')
}