import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'node:net'

async function getAvailablePort() {
  const listener = createServer()
  await new Promise((resolve, reject) => {
    listener.once('error', reject)
    listener.listen(0, '127.0.0.1', resolve)
  })
  const { port } = listener.address()
  await new Promise((resolve, reject) => listener.close(error => error ? reject(error) : resolve()))
  return port
}

async function waitForServer(url, child) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (child.exitCode !== null) {
      throw new Error('Backend exited before becoming ready.')
    }
    try {
      await fetch(`${url}/api/categories`)
      return
    } catch {
      await new Promise(resolve => setTimeout(resolve, 100))
    }
  }
  throw new Error('Backend did not become ready in time.')
}

async function request(url, path, { cookie, ...options } = {}) {
  const headers = { ...(options.headers || {}) }
  if (cookie) headers.Cookie = cookie
  const response = await fetch(`${url}${path}`, { ...options, headers })
  const payload = await response.json()
  return { response, payload }
}

test('HTTP auth protects user data and preserves shared and public access', async () => {
  const root = await mkdtemp(join(tmpdir(), 'inventory-server-auth-'))
  const port = await getAvailablePort()
  const url = `http://127.0.0.1:${port}`
  const child = spawn(process.execPath, ['server.mjs'], {
    cwd: new URL('..', import.meta.url),
    env: {
      ...process.env,
      HOST: '127.0.0.1',
      PORT: String(port),
      INVENTORY_DATA_FILE: join(root, 'data.json')
    },
    stdio: 'ignore'
  })

  try {
    await waitForServer(url, child)

    const firstRegistration = await request(url, '/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        displayName: 'Owner',
        email: 'owner@example.com',
        password: 'owner-password'
      })
    })
    assert.equal(firstRegistration.response.status, 201)
    const ownerSetCookie = firstRegistration.response.headers.get('set-cookie')
    assert.match(ownerSetCookie, /HttpOnly/i)
    assert.match(ownerSetCookie, /SameSite=Lax/i)
    const ownerCookie = ownerSetCookie.split(';')[0]
    const ownerId = firstRegistration.payload.data.id

    const secondRegistration = await request(url, '/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        displayName: 'Member',
        email: 'member@example.com',
        password: 'member-password'
      })
    })
    assert.equal(secondRegistration.response.status, 201)
    const memberCookie = secondRegistration.response.headers.get('set-cookie').split(';')[0]
    const memberId = secondRegistration.payload.data.id

    const directory = await request(url, '/api/users', { cookie: memberCookie })
    assert.equal(directory.response.status, 200)
    assert.equal(directory.payload.data[0].id, ownerId)
    assert.equal('email' in directory.payload.data[0], false)

    const unauthenticated = await request(url, '/api/items', {
      headers: { 'X-User-Id': ownerId }
    })
    assert.equal(unauthenticated.response.status, 401)

    const itemResponse = await request(url, '/api/items', {
      cookie: ownerCookie,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Shared item',
        categoryId: 'others',
        location: 'Home',
        quantity: 1,
        condition: 'Good',
        managementDecision: 'In use'
      })
    })
    assert.equal(itemResponse.response.status, 201)
    const itemId = itemResponse.payload.data.id

    const groupResponse = await request(url, '/api/groups', {
      cookie: ownerCookie,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Family' })
    })
    assert.equal(groupResponse.response.status, 201)
    const groupId = groupResponse.payload.data.id

    const invitationResponse = await request(url, `/api/groups/${groupId}/invitations`, {
      cookie: ownerCookie,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invitedUserId: memberId })
    })
    assert.equal(invitationResponse.response.status, 201)

    const invitationList = await request(url, '/api/invitations', { cookie: memberCookie })
    const invitationId = invitationList.payload.data[0].id
    assert.equal(invitationList.response.status, 200)
    const accepted = await request(url, `/api/invitations/${invitationId}/accept`, {
      cookie: memberCookie,
      method: 'POST'
    })
    assert.equal(accepted.response.status, 200)

    const shareResponse = await request(url, '/api/shares', {
      cookie: ownerCookie,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId, groupId })
    })
    assert.equal(shareResponse.response.status, 201)

    const sharedItem = await request(url, `/api/items/${itemId}`, { cookie: memberCookie })
    assert.equal(sharedItem.response.status, 200)
    const unauthorizedEdit = await request(url, `/api/items/${itemId}`, {
      cookie: memberCookie,
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Changed',
        categoryId: 'others',
        location: 'Home',
        quantity: 1,
        condition: 'Good',
        managementDecision: 'In use',
        expectedUpdatedAt: itemResponse.payload.data.updatedAt
      })
    })
    assert.equal(unauthorizedEdit.response.status, 403)

    const publicLinkResponse = await request(url, '/api/public-links', {
      cookie: ownerCookie,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId })
    })
    assert.equal(publicLinkResponse.response.status, 201)
    const publicItem = await request(
      url,
      `/api/public-links/${publicLinkResponse.payload.data.token}`
    )
    assert.equal(publicItem.response.status, 200)
    assert.equal(publicItem.payload.data.id, itemId)

    const deactivate = await request(url, '/api/users/me', {
      cookie: ownerCookie,
      method: 'DELETE'
    })
    assert.equal(deactivate.response.status, 200)
    const expired = await request(url, '/api/auth/me', { cookie: ownerCookie })
    assert.equal(expired.response.status, 401)

    const disabledLogin = await request(url, '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'owner@example.com', password: 'owner-password' })
    })
    assert.equal(disabledLogin.response.status, 403)

    const reactivation = await request(url, '/api/auth/reactivate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'owner@example.com', password: 'owner-password' })
    })
    assert.equal(reactivation.response.status, 200)
    const reactivatedCookie = reactivation.response.headers.get('set-cookie').split(';')[0]
    assert.equal((await request(url, `/api/items/${itemId}`, { cookie: reactivatedCookie })).response.status, 200)

    const logout = await request(url, '/api/auth/logout', {
      cookie: reactivatedCookie,
      method: 'POST'
    })
    assert.equal(logout.response.status, 200)
    assert.equal((await request(url, '/api/auth/me', { cookie: reactivatedCookie })).response.status, 401)
  } finally {
    child.kill()
    await new Promise(resolve => child.once('exit', resolve))
    await rm(root, { recursive: true, force: true })
  }
})
