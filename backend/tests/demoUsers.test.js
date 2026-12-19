import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, copyFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

test('creates and persists demo profiles with distinct names', async () => {
  const root = await mkdtemp(join(tmpdir(), 'inventory-profiles-test-'))
  try {
    await mkdir(join(root, 'data'))
    await mkdir(join(root, 'services'))
    for (const file of ['package.json', 'data/dataManager.js', 'data/initialData.js', 'services/userService.js']) {
      await copyFile(new URL(`../${file}`, import.meta.url), join(root, file))
    }
    const { initializeData, getData } = await import(pathToFileURL(join(root, 'data/dataManager.js')).href)
    const { createDemoUser } = await import(pathToFileURL(join(root, 'services/userService.js')).href)
    await initializeData()
    const user = await createDemoUser({ displayName: '  Morgan  ' })
    assert.equal(user.displayName, 'Morgan')
    await assert.rejects(createDemoUser({ displayName: 'morgan' }), /DEMO_USER_EXISTS/)
    await assert.rejects(createDemoUser({ displayName: ' ' }), /INVALID_DEMO_USER/)
    assert.ok((await getData()).users.some(profile => profile.id === user.id))
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
