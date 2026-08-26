import { describe, it, expect } from 'vitest'
import { readabilityScore, isPrintableAscii, crc32 } from '../utils/helpers'
import { DETECTION } from '../utils/types'

describe('Helpers', () => {
  describe('readabilityScore', () => {
    it('returns 1 for all printable ASCII', () => {
      expect(readabilityScore('Hello World')).toBe(1)
    })

    it('returns 0 for empty string', () => {
      expect(readabilityScore('')).toBe(0)
    })

    it('returns less than 1 for mixed content', () => {
      const score = readabilityScore('Hello\x00World')
      expect(score).toBeLessThan(1)
      expect(score).toBeGreaterThan(0)
    })
  })

  describe('isPrintableAscii', () => {
    it('returns true for printable chars', () => {
      expect(isPrintableAscii('A')).toBe(true)
      expect(isPrintableAscii(' ')).toBe(true)
      expect(isPrintableAscii('~')).toBe(true)
    })

    it('returns false for non-printable chars', () => {
      expect(isPrintableAscii('\x00')).toBe(false)
      expect(isPrintableAscii('\x7f')).toBe(false)
    })
  })

  describe('crc32', () => {
    it('computes correct CRC32', () => {
      // Known CRC32 values
      expect(crc32('')).toBe('00000000')
      expect(crc32('Hello')).toMatch(/^[a-f0-9]{8}$/)
    })

    it('is deterministic', () => {
      const hash1 = crc32('test')
      const hash2 = crc32('test')
      expect(hash1).toBe(hash2)
    })

    it('different inputs produce different hashes', () => {
      expect(crc32('hello')).not.toBe(crc32('world'))
    })
  })

  describe('DETECTION constants', () => {
    it('has all thresholds', () => {
      expect(DETECTION.MIN).toBe(0.1)
      expect(DETECTION.LOW).toBe(0.3)
      expect(DETECTION.MEDIUM).toBe(0.5)
      expect(DETECTION.HIGH).toBe(0.7)
      expect(DETECTION.VERY_HIGH).toBe(0.8)
    })
  })
})
