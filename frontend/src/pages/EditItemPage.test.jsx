import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import EditItemPage from './EditItemPage'
import { getItemById, updateItem } from '../services/itemService'

vi.mock('../context/userContext.js', () => ({ useUser: () => ({ currentUser: demoUser }) }))
vi.mock('../services/itemService', () => ({ getItemById: vi.fn(), updateItem: vi.fn() }))
vi.mock('../services/categoryService', () => ({
  getCategories: async () => [{ id: 'other', name: 'Other', parentId: null }],
}))

const demoUser = { id: 'user-001' }
const item = {
  id: 'item-1', name: 'Lamp', location: 'Room', categoryId: 'other', quantity: 1,
  condition: 'Good', managementDecision: 'In use', updatedAt: '2026-01-01T00:00:00.000Z',
}

function renderEditor() {
  return render(<MemoryRouter initialEntries={['/items/item-1/edit']}>
    <Routes><Route path="/items/:id/edit" element={<EditItemPage />} />
      <Route path="/items/:id" element={<p>Item details</p>} /></Routes>
  </MemoryRouter>)
}

beforeEach(() => {
  vi.resetAllMocks()
  getItemById.mockResolvedValue(item)
})

describe('item editing', () => {
  it('keeps the draft visible after a failed save', async () => {
    updateItem.mockRejectedValue(new Error('Save failed'))
    const user = userEvent.setup()
    renderEditor()
    const name = await screen.findByLabelText(/Item Name/)
    await user.clear(name)
    await user.type(name, 'Desk lamp')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(await screen.findByText('Save failed')).toBeInTheDocument()
    expect(name).toHaveValue('Desk lamp')
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeEnabled()
  })

  it('waits for confirmation before navigating', async () => {
    let finish
    updateItem.mockReturnValue(new Promise(resolve => { finish = resolve }))
    const user = userEvent.setup()
    renderEditor()
    await screen.findByLabelText(/Item Name/)
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(screen.getByRole('button', { name: 'Saving...' })).toBeDisabled()
    expect(screen.queryByText('Item details')).not.toBeInTheDocument()
    finish(item)
    expect(await screen.findByText('Item details')).toBeInTheDocument()
  })
})
