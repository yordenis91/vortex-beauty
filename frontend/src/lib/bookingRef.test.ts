import { describe, it, expect } from 'vitest'
import { bookingRef } from './bookingRef'

describe('bookingRef', () => {
  it('toma los 6 primeros caracteres del id en mayúsculas', () => {
    expect(bookingRef('a1b2c3d4-0000-4000-8000-000000000001')).toBe('A1B2C3')
  })
  it('es estable y distingue reservas distintas', () => {
    expect(bookingRef('0f9e8d7c-1111-4222-8333-444455556666')).toBe(bookingRef('0f9e8d7c-1111-4222-8333-444455556666'))
    expect(bookingRef('0f9e8d7c-1111-4222-8333-444455556666')).not.toBe(bookingRef('1f9e8d7c-1111-4222-8333-444455556666'))
  })
})
