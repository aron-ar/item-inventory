import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import EntryPage from './EntryPage'

const mocks = vi.hoisted(() => ({
  login: vi.fn(),
  register: vi.fn(),
  reactivate: vi.fn(),
}))
vi.mock('../context/userContext.js', () => ({
  useUser: () => ({
    login: mocks.login,
    register: mocks.register,
    reactivate: mocks.reactivate,
    loading: false,
    error: null,
    authMessage: '',
  }),
}))

function renderEntry(path) {
  render(<MemoryRouter initialEntries={[path]}><Routes>
    <Route path="/login" element={<EntryPage />} />
    <Route path="/register" element={<EntryPage registration />} />
    <Route path="/reactivate" element={<EntryPage reactivation />} />
    <Route path="/dashboard" element={<h1>Workspace</h1>} />
  </Routes></MemoryRouter>)
}

beforeEach(() => { vi.resetAllMocks() })

describe('account entry', () => {
  it('logs in with email and password', async () => {
    const user = userEvent.setup()
    renderEntry('/login')
    await user.type(screen.getByLabelText('Email'), 'alex@example.com')
    const password = screen.getByLabelText('Password')
    await user.type(password, 'secure-password')
    await user.click(screen.getByRole('button', { name: 'Show password' }))
    expect(password).toHaveAttribute('type', 'text')
    await user.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(password).toHaveAttribute('type', 'password')
    await user.click(screen.getByRole('button', { name: /Log in/ }))
    expect(mocks.login).toHaveBeenCalledWith({
      email: 'alex@example.com',
      password: 'secure-password',
    })
    expect(await screen.findByRole('heading', { name: 'Workspace' })).toBeInTheDocument()
  })

  it('registers an account after confirming its password', async () => {
    const user = userEvent.setup()
    renderEntry('/register')
    await user.type(screen.getByLabelText('Display name'), 'Morgan')
    await user.type(screen.getByLabelText('Email'), 'morgan@example.com')
    const password = screen.getByLabelText('Password')
    const confirmation = screen.getByLabelText('Confirm password')
    await user.type(password, 'secure-password')
    await user.type(confirmation, 'secure-password')
    await user.click(screen.getByRole('button', { name: 'Show confirmation password' }))
    expect(confirmation).toHaveAttribute('type', 'text')
    expect(password).toHaveAttribute('type', 'password')
    await user.click(screen.getByRole('button', { name: /Create account/ }))
    expect(mocks.register).toHaveBeenCalledWith({
      displayName: 'Morgan',
      email: 'morgan@example.com',
      password: 'secure-password',
    })
    expect(await screen.findByRole('heading', { name: 'Workspace' })).toBeInTheDocument()
  })

  it('preserves form input when login fails', async () => {
    mocks.login.mockRejectedValue(new Error('Email or password is incorrect.'))
    const user = userEvent.setup()
    renderEntry('/login')
    await user.type(screen.getByLabelText('Email'), 'alex@example.com')
    await user.type(screen.getByLabelText('Password'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: /Log in/ }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect.')
    expect(screen.getByLabelText('Email')).toHaveValue('alex@example.com')
  })

  it('reactivates a disabled account with its credentials', async () => {
    const user = userEvent.setup()
    renderEntry('/reactivate')
    await user.type(screen.getByLabelText('Email'), 'alex@example.com')
    await user.type(screen.getByLabelText('Password'), 'secure-password')
    await user.click(screen.getByRole('button', { name: /Reactivate account/ }))
    expect(mocks.reactivate).toHaveBeenCalledWith({
      email: 'alex@example.com',
      password: 'secure-password',
    })
    expect(await screen.findByRole('heading', { name: 'Workspace' })).toBeInTheDocument()
  })
})
