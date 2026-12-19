import { randomUUID } from 'node:crypto'
import { updateData } from '../data/dataManager.js'

// Demo profiles are labels for the academic workspace.
export function createDemoUser(input) {
  return updateData(data => {
    if (!input || typeof input.displayName !== 'string' ||
      !input.displayName.trim() || input.displayName.trim().length > 60) {
      throw new Error('INVALID_DEMO_USER')
    }
    const displayName = input.displayName.trim()
    if (data.users.some(user => user.displayName.toLowerCase() === displayName.toLowerCase())) {
      throw new Error('DEMO_USER_EXISTS')
    }
    const user = { id: randomUUID(), displayName, createdAt: new Date().toISOString() }
    data.users.push(user)
    return user
  })
}
