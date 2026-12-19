import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, copyFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

test('deleting a group preserves items and other group relationships', async () => {
  const root = await mkdtemp(join(tmpdir(), 'inventory-group-test-'))
  try {
    await mkdir(join(root, 'data'))
    await mkdir(join(root, 'services'))
    for (const file of ['package.json', 'data/dataManager.js', 'data/initialData.js', 'services/groupService.js']) {
      await copyFile(new URL(`../${file}`, import.meta.url), join(root, file))
    }
    const { initializeData, updateData, getData } = await import(pathToFileURL(join(root, 'data/dataManager.js')).href)
    const { deleteGroup } = await import(pathToFileURL(join(root, 'services/groupService.js')).href)
    await initializeData()
    await updateData(data => {
      data.users.push(
        { id: 'user-001', displayName: 'Owner', email: null, passwordSalt: null, passwordHash: null, isActive: false, deactivatedAt: null },
        { id: 'user-002', displayName: 'Member', email: null, passwordSalt: null, passwordHash: null, isActive: false, deactivatedAt: null },
        { id: 'user-003', displayName: 'Invited', email: null, passwordSalt: null, passwordHash: null, isActive: false, deactivatedAt: null }
      )
      data.groups.push({ id: 'g1', ownerId: 'user-001' }, { id: 'g2', ownerId: 'user-001' })
      data.items.push({ id: 'i1', ownerId: 'user-001' })
      data.groupMembers.push({ id: 'm1', groupId: 'g1', userId: 'user-002' })
      data.groupInvitations.push({ id: 'v1', groupId: 'g1', invitedUserId: 'user-003', invitedByUserId: 'user-001', status: 'pending' })
      data.itemShares.push({ id: 's1', itemId: 'i1', groupId: 'g1' }, { id: 's2', itemId: 'i1', groupId: 'g2' })
      data.notes.push({ id: 'n1', itemId: 'i1', authorId: 'user-002' })
    })
    await deleteGroup('user-001', 'g1')
    const data = await getData()
    assert.deepEqual(data.groups.map(group => group.id), ['g2'])
    assert.equal(data.groupMembers.length, 0)
    assert.equal(data.groupInvitations.length, 0)
    assert.deepEqual(data.itemShares.map(share => share.id), ['s2'])
    assert.equal(data.items.length, 1)
    assert.equal(data.notes.length, 1)
    assert.equal(data.users.length, 3)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
