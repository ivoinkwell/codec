import { describe, it, expect } from 'vitest'
import {
  base64Encoder,
  base64UrlEncoder,
  base32Encoder,
} from '../utils/encoders/base'

describe('Base Encoders', () => {
  describe('Base64', () => {
    it('encodes and decodes correctly', () => {
      const input = 'Hello, World!'
      const encoded = base64Encoder.encode(input)
      expect(encoded).toBe('SGVsbG8sIFdvcmxkIQ==')
      expect(base64Encoder.decode(encoded)).toBe(input)
    })

    it('handles unicode', () => {
      const input = '你好世界'
      const encoded = base64Encoder.encode(input)
      expect(base64Encoder.decode(encoded)).toBe(input)
    })

    it('detects base64', () => {
      expect(base64Encoder.detect('SGVsbG8=')).toBeGreaterThan(0)
      expect(base64Encoder.detect('hello')).toBe(0)
    })

    it('roundtrip', () => {
      const inputs = ['test', 'a', 'Hello World!', '', '1234567890']
      for (const input of inputs) {
        if (input === '') continue
        const encoded = base64Encoder.encode(input)
        expect(base64Encoder.decode(encoded)).toBe(input)
      }
    })
  })

  describe('Base64URL', () => {
    it('encodes and decodes correctly', () => {
      const input = 'Hello, World!'
      const encoded = base64UrlEncoder.encode(input)
      expect(encoded).not.toContain('+')
      expect(encoded).not.toContain('/')
      expect(encoded).not.toContain('=')
      expect(base64UrlEncoder.decode(encoded)).toBe(input)
    })

    it('detects base64url', () => {
      // Base64URL uses - and _ instead of + and /
      expect(base64UrlEncoder.detect('SGVsbG8gV29ybGQ')).toBeGreaterThan(0)
      expect(base64UrlEncoder.detect('abc+def')).toBe(0)
    })
  })

  describe('Base32', () => {
    it('encodes and decodes correctly', () => {
      const input = 'Hello'
      const encoded = base32Encoder.encode(input)
      expect(encoded).toMatch(/^[A-Z2-7]+=*$/)
      expect(base32Encoder.decode(encoded)).toBe(input)
    })

    it('detects base32', () => {
      expect(base32Encoder.detect('JBSWY3DP')).toBeGreaterThan(0)
    })
  })
})
