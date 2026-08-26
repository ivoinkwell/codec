import { describe, it, expect } from 'vitest'
import { urlEncoder } from '../utils/encoders/url'
import { binaryEncoder, octalEncoder } from '../utils/encoders/binary'

describe('URL Encoder', () => {
  it('encodes and decodes correctly', () => {
    const input = 'Hello World! @#$%'
    const encoded = urlEncoder.encode(input)
    expect(encoded).toContain('%20')
    expect(urlEncoder.decode(encoded)).toBe(input)
  })

  it('detects url encoding', () => {
    expect(urlEncoder.detect('Hello%20World')).toBeGreaterThan(0)
  })
})

describe('Binary Encoder', () => {
  it('encodes and decodes correctly', () => {
    const input = 'A'
    const encoded = binaryEncoder.encode(input)
    expect(encoded).toBe('01000001')
    expect(binaryEncoder.decode(encoded)).toBe(input)
  })

  it('handles multi-byte', () => {
    const input = 'AB'
    const encoded = binaryEncoder.encode(input)
    expect(encoded).toContain('01000001')
    expect(encoded).toContain('01000010')
    expect(binaryEncoder.decode(encoded)).toBe(input)
  })

  it('detects binary', () => {
    expect(binaryEncoder.detect('01000001')).toBeGreaterThan(0)
  })
})

describe('Octal Encoder', () => {
  it('encodes and decodes correctly', () => {
    const input = 'A'
    const encoded = octalEncoder.encode(input)
    expect(encoded).toBe('101')
    expect(octalEncoder.decode(encoded)).toBe(input)
  })

  it('detects octal', () => {
    expect(octalEncoder.detect('101 110 114')).toBeGreaterThan(0)
  })
})
