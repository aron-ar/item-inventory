
import { apiRequest } from '../api/apiClient'

// Get the chronological notes of an item.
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

// Add a new note to an item.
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
