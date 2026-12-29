import test from 'node:test'
import assert from 'node:assert/strict'
import { validateItemName } from './validation.js'

test('rejects empty and whitespace-only names', () => {
  for (const value of ['', '   ', '\t\n', null, undefined]) {
    assert.equal(validateItemName(value, 'List name'), 'List name cannot be blank.')
    assert.equal(validateItemName(value, 'Task name'), 'Task name cannot be blank.')
  }
})
test('accepts valid names including leading and trailing spaces', () => {
  assert.equal(validateItemName('  Study React  ', 'Task name'), '')
  assert.equal(validateItemName('x'.repeat(200), 'List name'), '')
})
test('rejects names longer than the database limit', () => {
  assert.equal(validateItemName('x'.repeat(201), 'Task name'), 'Task name must be 200 characters or fewer.')
})
