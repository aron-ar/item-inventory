
import { apiRequest } from '../api/apiClient'

// Obtiene las notas del objeto
export function getNotes(itemId) {
  return apiRequest(`/notes?itemId=${encodeURIComponent(itemId)}`)
}

// Agregar una nota
export function addNote(itemId, noteData) {
  return apiRequest('/notes', {
    method: 'POST',
    body: JSON.stringify({
      itemId,
      content: noteData.content,
      rating: noteData.rating,
    }),
  })
}
