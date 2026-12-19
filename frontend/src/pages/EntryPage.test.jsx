import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import EntryPage from './EntryPage'
import { createDemoUser } from '../services/userService'

const mocks = vi.hoisted(() => ({
  select: vi.fn(),
  add: vi.fn(),
}))
vi.mock('../context/userContext.js', () => ({
  useUser: () => ({
    users: [{ id: 'u1', displayName: 'Alex' }],
    setCurrentUser: mocks.select,
    addUser: mocks.add,
    loading: false,
  }),
}))
vi.mock('../services/userService', () => ({ createDemoUser: vi.fn() }))

function renderEntry(registration = false) {
  render(<MemoryRouter><Routes>
    <Route path="/" element={<EntryPage registration={registration} />} />
    <Route path="/dashboard" element={<h1>Workspace</h1>} />
  </Routes></MemoryRouter>)
}

beforeEach(() => { vi.resetAllMocks() })

describe('academic profile entry', () => {
  it('opens the workspace after selecting an existing profile', async () => {
    const user = userEvent.setup()
    renderEntry()
    await user.selectOptions(screen.getByLabelText('Demo profile'), 'u1')
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    expect(mocks.select).toHaveBeenCalledWith({ id: 'u1', displayName: 'Alex' })
    expect(screen.getByRole('heading', { name: 'Workspace' })).toBeInTheDocument()
  })

  it('keeps the entered name when creation fails', async () => {
    createDemoUser.mockRejectedValue(new Error('Profile already exists'))
    const user = userEvent.setup()
    renderEntry(true)
    await user.type(screen.getByLabelText('Profile name'), 'Alex')
    await user.click(screen.getByRole('button', { name: /Create profile/ }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Profile already exists')
    expect(screen.getByLabelText('Profile name')).toHaveValue('Alex')
  })

  it('opens the workspace with a newly created profile', async () => {
    const profile = { id: 'u2', displayName: 'Morgan' }
    createDemoUser.mockResolvedValue(profile)
    const user = userEvent.setup()
    renderEntry(true)
    await user.type(screen.getByLabelText('Profile name'), 'Morgan')
    await user.click(screen.getByRole('button', { name: /Create profile/ }))
    expect(await screen.findByRole('heading', { name: 'Workspace' })).toBeInTheDocument()
    expect(mocks.add).toHaveBeenCalledWith(profile)
    expect(mocks.select).toHaveBeenCalledWith(profile)
  })
})
