import test from 'node:test'
import assert from 'node:assert/strict'
import { validateItemInput } from '../utils/validators.js'

const categories = [{ id: 'other', parentId: null }]
const valid = {
  name: 'Lamp', categoryId: 'other', location: 'Room', quantity: 1,
  condition: 'Good', managementDecision: 'In use'
}

test('accepts valid item data', () => {
  assert.deepEqual(validateItemInput(valid, categories), [])
})

test('reports invalid fields', () => {
  const errors = validateItemInput({
    ...valid, name: ' ', quantity: 1.5, categoryId: 'missing',
    purchaseDate: '2026-02-30', purchasePrice: -1
  }, categories)
  const fields = errors.map(error => error.field)
  for (const field of ['name', 'quantity', 'categoryId', 'purchaseDate', 'purchasePrice', 'purchaseCurrency']) {
    assert.ok(fields.includes(field), field)
  }
})
