import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, copyFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'

test('FR-15 persists changes, rejects inconsistent data and serializes writes', async () => {
  const root = await mkdtemp(join(tmpdir(), 'inventory-test-'))
  try {
    await mkdir(join(root, 'data'))
    for (const file of ['package.json', 'data/dataManager.js', 'data/initialData.js']) {
      await copyFile(new URL(`../${file}`, import.meta.url), join(root, file))
    }
    const url = pathToFileURL(join(root, 'data/dataManager.js')).href
    const { initializeData, getData, updateData } = await import(url)
    await initializeData()
    await updateData(data => {
      data.users.push({
        id: 'user-001',
        displayName: 'Test user',
        email: null,
        passwordSalt: null,
        passwordHash: null,
        isActive: false,
        deactivatedAt: null
      })
    })
    const output = execFileSync(process.execPath, ['--input-type=module', '-e',
      `import { getData } from ${JSON.stringify(url)}; console.log((await getData()).users[0].displayName)`
    ], { encoding: 'utf8' })
    assert.equal(output.trim(), 'Test user')
    await assert.rejects(updateData(data => { data.users.push({ id: data.users[0].id }) }))
    assert.equal((await getData()).users.length, 1)
    await Promise.all(Array.from({ length: 5 }, () => updateData(data => {
      data.users[0].displayName += '!'
    })))
    assert.equal((await getData()).users[0].displayName, 'Test user!!!!!')
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
