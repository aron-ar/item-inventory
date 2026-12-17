
import { apiRequest } from '../api/apiClient'

// Obtiene las notas del objeto
export function getNotes(userId, itemId) {
  return apiRequest(
    `/notes?itemId=${encodeURIComponent(itemId)}`,
    {
      headers: {
        'X-User-Id': userId,
      },
    }
  )
}

// Agregar una nota
export function addNote(userId, itemId, noteData) {
  return apiRequest('/notes', {
    method: 'POST',
    headers: {
      'X-User-Id': userId,
    },
    body: JSON.stringify({
      itemId,
      content: noteData.content,
      rating: noteData.rating,
    }),
  })
}
