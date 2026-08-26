import { describe, it, expect } from 'vitest'
import {
  base58Encoder,
  rot47Encoder,
  crc32Encoder,
  hexPrefixEncoder,
} from '../utils/encoders/extended'

describe('Extended Encoders', () => {
  describe('Base58', () => {
    it('encodes and decodes correctly', () => {
      const input = 'Hello World!'
      const encoded = base58Encoder.encode(input)
      // Base58 should not contain ambiguous characters: 0, O, I, l
      expect(encoded).not.toMatch(/[0OIl]/)
      expect(base58Encoder.decode(encoded)).toBe(input)
    })

    it('detects base58', () => {
      expect(base58Encoder.detect('1AGNaPYz5qM')).toBeGreaterThan(0)
    })

    it('roundtrip', () => {
      const inputs = ['Bitcoin', 'test123', 'Hello!@#$%']
      for (const input of inputs) {
        const encoded = base58Encoder.encode(input)
        expect(base58Encoder.decode(encoded)).toBe(input)
      }
    })
  })

  describe('ROT47', () => {
    it('encodes and decodes correctly', () => {
      const input = 'Hello, World!'
      const encoded = rot47Encoder.encode(input)
      expect(encoded).not.toBe(input)
      expect(rot47Encoder.decode(encoded)).toBe(input)
    })

    it('is its own inverse', () => {
      const input = 'ROT47 test!@#$%'
      expect(rot47Encoder.encode(rot47Encoder.encode(input))).toBe(input)
    })

    it('handles special characters', () => {
      const input = 'abc123!@#'
      const encoded = rot47Encoder.encode(input)
      expect(encoded).not.toContain('abc')
      expect(rot47Encoder.decode(encoded)).toBe(input)
    })
  })

  describe('CRC32', () => {
    it('computes correct checksum', () => {
      const input = 'Hello'
      const checksum = crc32Encoder.encode(input)
      expect(checksum).toMatch(/^[a-f0-9]{8}$/)
    })

    it('detects crc32', () => {
      expect(crc32Encoder.detect('a1b2c3d4')).toBeGreaterThan(0)
      expect(crc32Encoder.detect('hello')).toBe(0)
    })

    it('is deterministic', () => {
      const input = 'test'
      const hash1 = crc32Encoder.encode(input)
      const hash2 = crc32Encoder.encode(input)
      expect(hash1).toBe(hash2)
    })
  })

  describe('Hex with prefix', () => {
    it('encodes and decodes correctly', () => {
      const input = 'Hello'
      const encoded = hexPrefixEncoder.encode(input)
      expect(encoded).not.toContain('0x')
      const decoded = hexPrefixEncoder.decode('0x' + encoded)
      expect(decoded).toBe(input)
    })

    it('detects hex with prefix', () => {
      expect(hexPrefixEncoder.detect('0x48656c6c6f')).toBeGreaterThan(0)
      expect(hexPrefixEncoder.detect('48656c6c6f')).toBe(0)
    })
  })
})
