import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, copyFile, rm, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

async function createIsolatedAuth() {
  const root = await mkdtemp(join(tmpdir(), 'inventory-auth-test-'))
  await mkdir(join(root, 'data'))
  await mkdir(join(root, 'services'))
  for (const file of [
    'package.json',
    'data/dataManager.js',
    'data/initialData.js',
    'services/authService.js'
  ]) {
    await copyFile(new URL(`../${file}`, import.meta.url), join(root, file))
  }

  const { initializeData, getData, updateData } = await import(
    pathToFileURL(join(root, 'data/dataManager.js')).href
  )
  const auth = await import(pathToFileURL(join(root, 'services/authService.js')).href)
  await initializeData()
  return { root, ...auth, getData, updateData }
}

test('registers unique accounts, authenticates sessions and supports reversible deactivation', async () => {
  const auth = await createIsolatedAuth()
  try {
    const registration = await auth.registerAccount({
      displayName: '  Morgan  ',
      email: '  MORGAN@example.com ',
      password: 'secure-password-1'
    })

    assert.equal(registration.user.displayName, 'Morgan')
    assert.equal(registration.user.email, 'morgan@example.com')
    assert.equal('passwordHash' in registration.user, false)

    let data = await auth.getData()
    assert.equal(data.users.length, 1)
    assert.notEqual(data.users[0].passwordHash, 'secure-password-1')
    assert.notEqual(data.sessions[0].tokenHash, registration.token)
    assert.equal((await auth.getSessionUser(registration.token)).id, registration.user.id)

    await assert.rejects(
      auth.registerAccount({
        displayName: 'Other',
        email: 'morgan@example.com',
        password: 'secure-password-2'
      }),
      /EMAIL_ALREADY_REGISTERED/
    )
    await assert.rejects(
      auth.loginAccount({ email: 'morgan@example.com', password: 'wrong-password' }),
      /INVALID_CREDENTIALS/
    )
    const anotherAccount = await auth.registerAccount({
      displayName: 'Casey',
      email: 'casey@example.com',
      password: 'secure-password-4'
    })
    await assert.rejects(
      auth.updateUserProfile(anotherAccount.user.id, { email: 'MORGAN@example.com' }),
      /EMAIL_ALREADY_REGISTERED/
    )

    await auth.deactivateAccount(registration.user.id)
    assert.equal(await auth.getSessionUser(registration.token), null)
    await assert.rejects(
      auth.loginAccount({ email: 'morgan@example.com', password: 'secure-password-1' }),
      /ACCOUNT_DISABLED/
    )

    const reactivated = await auth.reactivateAccount({
      email: 'morgan@example.com',
      password: 'secure-password-1'
    })
    assert.equal(reactivated.user.id, registration.user.id)
    assert.equal((await auth.getSessionUser(reactivated.token)).id, registration.user.id)

    await auth.updateUserProfile(registration.user.id, { displayName: 'Morgan New' })
    data = await auth.getData()
    assert.equal(data.users[0].displayName, 'Morgan New')
  } finally {
    await rm(auth.root, { recursive: true, force: true })
  }
})

test('expired sessions cannot authenticate', async () => {
  const auth = await createIsolatedAuth()
  try {
    const registration = await auth.registerAccount({
      displayName: 'Casey',
      email: 'casey@example.com',
      password: 'secure-password-3'
    })
    await auth.updateData((data) => {
      data.sessions[0].expiresAt = new Date(0).toISOString()
    })

    assert.equal(await auth.getSessionUser(registration.token), null)
  } finally {
    await rm(auth.root, { recursive: true, force: true })
  }
})

test('migrates demo profiles to disabled accounts without deleting their inventory', async () => {
  const root = await mkdtemp(join(tmpdir(), 'inventory-legacy-auth-test-'))
  try {
    await mkdir(join(root, 'data'))
    for (const file of ['data/dataManager.js', 'data/initialData.js']) {
      await copyFile(new URL(`../${file}`, import.meta.url), join(root, file))
    }

    const { createInitialData } = await import(
      pathToFileURL(join(root, 'data/initialData.js')).href
    )
    const legacyData = createInitialData()
    legacyData.users.push({
      id: 'legacy-user',
      displayName: 'Demo Profile',
      createdAt: new Date().toISOString()
    })
    legacyData.items.push({ id: 'legacy-item', ownerId: 'legacy-user' })
    delete legacyData.sessions
    await writeFile(join(root, 'data.json'), JSON.stringify(legacyData), 'utf8')

    const { initializeData, getData } = await import(
      pathToFileURL(join(root, 'data/dataManager.js')).href
    )
    await initializeData()
    const migrated = await getData()
    const persisted = JSON.parse(await readFile(join(root, 'data.json'), 'utf8'))

    assert.equal(migrated.users[0].isActive, false)
    assert.equal(migrated.users[0].email, null)
    assert.equal(migrated.items[0].id, 'legacy-item')
    assert.deepEqual(migrated.sessions, [])
    assert.deepEqual(persisted.sessions, [])
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
