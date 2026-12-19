import { expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import ItemNotes from './ItemNotes'

test('shows the note author display name, not the user id', () => {
  render(
    <ItemNotes
      notes={[{
        id: 'note-1',
        authorId: 'internal-user-id',
        authorName: 'Display User',
        createdAt: '2026-01-01T00:00:00.000Z',
        rating: 5,
        content: 'A saved note',
      }]}
      loadingNotes={false}
      noteContent=""
      setNoteContent={() => {}}
      noteRating={5}
      setNoteRating={() => {}}
      noteError=""
      noteMessage=""
      submittingNote={false}
      handleAddNote={() => {}}
    />,
  )

  expect(screen.getByText('Display User')).toBeInTheDocument()
  expect(screen.queryByText('internal-user-id')).not.toBeInTheDocument()
})
