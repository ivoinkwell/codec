import { describe, it, expect } from 'vitest'
import { hexEncoder, asciiEncoder } from '../utils/encoders/hex'

describe('Hex Encoder', () => {
  it('encodes and decodes correctly', () => {
    const input = 'Hello'
    const encoded = hexEncoder.encode(input)
    expect(encoded).toBe('48656c6c6f')
    expect(hexEncoder.decode(encoded)).toBe(input)
  })

  it('handles empty input', () => {
    expect(hexEncoder.encode('')).toBe('')
  })

  it('detects hex', () => {
    expect(hexEncoder.detect('48656c6c6f')).toBeGreaterThan(0)
    expect(hexEncoder.detect('hello')).toBe(0)
  })

  it('roundtrip', () => {
    const input = 'Test123!@#'
    const encoded = hexEncoder.encode(input)
    expect(hexEncoder.decode(encoded)).toBe(input)
  })
})

describe('ASCII Encoder', () => {
  it('encodes and decodes correctly', () => {
    const input = 'Hi'
    const encoded = asciiEncoder.encode(input)
    expect(encoded).toBe('72 105')
    const decoded = asciiEncoder.decode(encoded)
    expect(decoded).toBe(input)
  })

  it('detects ASCII codes', () => {
    expect(asciiEncoder.detect('72 101 108')).toBeGreaterThan(0)
  })
})
