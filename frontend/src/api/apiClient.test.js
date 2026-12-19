import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiRequest } from './apiClient'

describe('apiRequest session handling', () => {
  const expiredListener = vi.fn()

  beforeEach(() => {
    window.addEventListener('auth:expired', expiredListener)
  })

  afterEach(() => {
    window.removeEventListener('auth:expired', expiredListener)
    vi.unstubAllGlobals()
    vi.resetAllMocks()
  })

  it('sends same-origin cookies and notifies the app when the session expires', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({
        error: { code: 'SESSION_EXPIRED', message: 'Session expired' },
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(apiRequest('/items')).rejects.toMatchObject({ code: 'SESSION_EXPIRED' })
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/items',
      expect.objectContaining({ credentials: 'same-origin' }),
    )
    expect(expiredListener).toHaveBeenCalledOnce()
  })

  it('does not expire the current session on a bad login', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({
        error: { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect.' },
      }),
    }))

    await expect(apiRequest('/auth/login', { method: 'POST' })).rejects.toMatchObject({
      code: 'INVALID_CREDENTIALS',
    })
    expect(expiredListener).not.toHaveBeenCalled()
  })
})
