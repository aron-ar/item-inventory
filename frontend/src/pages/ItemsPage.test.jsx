import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import ItemsPage from './ItemsPage'
import { getItems } from '../services/itemService'
import { getCategories } from '../services/categoryService'

vi.mock('../context/userContext.js', () => ({
  useUser: () => ({ currentUser: { id: 'user-001' } }),
}))
vi.mock('../services/itemService', () => ({ getItems: vi.fn() }))
vi.mock('../services/categoryService', () => ({ getCategories: vi.fn() }))

const categories = [
  { id: 'electronics', name: 'Electronics', parentId: null },
  { id: 'electronics-phones', name: 'Phones', parentId: 'electronics' },
  { id: 'electronics-audio', name: 'Audio', parentId: 'electronics' },
  { id: 'vehicles', name: 'Vehicles', parentId: null },
  { id: 'vehicles-cars', name: 'Cars', parentId: 'vehicles' },
]

const items = [
  { id: 'phone', name: 'Phone', categoryId: 'electronics-phones', quantity: 1, condition: 'Good', managementDecision: 'In use', location: 'Home' },
  { id: 'audio', name: 'Speaker', categoryId: 'electronics-audio', quantity: 1, condition: 'Good', managementDecision: 'In use', location: 'Home' },
  { id: 'root', name: 'Device', categoryId: 'electronics', quantity: 1, condition: 'Good', managementDecision: 'In use', location: 'Home' },
  { id: 'car', name: 'Car', categoryId: 'vehicles-cars', quantity: 1, condition: 'Good', managementDecision: 'In use', location: 'Garage' },
]

beforeEach(() => {
  vi.resetAllMocks()
  getItems.mockResolvedValue(items)
  getCategories.mockResolvedValue(categories)
})

describe('item category filters', () => {
  it('filters by main category and subcategory, resetting the subcategory when the main category changes', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <ItemsPage />
      </MemoryRouter>
    )

    const mainCategory = await screen.findByLabelText('Main category')
    const subcategory = screen.getByLabelText('Subcategory')
    expect(subcategory).toBeDisabled()

    await user.selectOptions(mainCategory, 'electronics')
    expect(subcategory).toBeEnabled()
    expect(screen.getByText('3 items')).toBeInTheDocument()

    await user.selectOptions(subcategory, 'electronics-phones')
    expect(screen.getByText('1 item')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Phone' })).toBeInTheDocument()

    await user.selectOptions(mainCategory, 'vehicles')
    expect(subcategory).toHaveValue('')
    expect(screen.getByText('1 item')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Car' })).toBeInTheDocument()
  })
})
