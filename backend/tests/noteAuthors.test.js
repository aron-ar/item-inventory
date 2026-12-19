import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, copyFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

test('note history includes the author display name instead of exposing the user id', async () => {
  const root = await mkdtemp(join(tmpdir(), 'inventory-note-author-test-'))
  try {
    await mkdir(join(root, 'data'))
    await mkdir(join(root, 'services'))
    for (const file of ['data/dataManager.js', 'data/initialData.js', 'services/noteService.js']) {
      await copyFile(new URL(`../${file}`, import.meta.url), join(root, file))
    }

    const dataManager = await import(pathToFileURL(join(root, 'data/dataManager.js')).href)
    const { addNote, getNotes } = await import(pathToFileURL(join(root, 'services/noteService.js')).href)
    await dataManager.initializeData()
    await dataManager.updateData(data => {
      data.users.push({
        id: 'user-id',
        displayName: 'Display User',
        email: null,
        passwordSalt: null,
        passwordHash: null,
        isActive: false,
        deactivatedAt: null
      })
      data.items.push({ id: 'item-id', ownerId: 'user-id' })
    })

    await addNote('user-id', 'item-id', { content: 'A note', rating: 5 })
    const notes = await getNotes('user-id', 'item-id')

    assert.equal(notes[0].authorName, 'Display User')
    assert.equal(notes[0].authorId, 'user-id')
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
