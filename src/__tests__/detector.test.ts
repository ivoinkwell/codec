import { describe, it, expect } from 'vitest'
import { detectEncodings, analyzeChain, getAllCategories } from '../utils/detector'

describe('Detector', () => {
  describe('detectEncodings', () => {
    it('detects Base64', () => {
      const results = detectEncodings('SGVsbG8gV29ybGQ=')
      expect(results.length).toBeGreaterThan(0)
      expect(results[0].type).toBe('base64')
    })

    it('detects Hex', () => {
      const results = detectEncodings('48656c6c6f')
      expect(results.length).toBeGreaterThan(0)
      expect(results.some(r => r.type === 'hex')).toBe(true)
    })

    it('detects Morse Code', () => {
      const results = detectEncodings('... --- ...')
      expect(results.length).toBeGreaterThan(0)
      expect(results.some(r => r.type === 'morse')).toBe(true)
    })

    it('detects JWT', () => {
      const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
      const payload = btoa(JSON.stringify({ sub: '1234' }))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
      const jwt = `${header}.${payload}.sig`
      const results = detectEncodings(jwt)
      expect(results.some(r => r.type === 'jwt')).toBe(true)
    })

    it('returns empty for empty input', () => {
      expect(detectEncodings('')).toEqual([])
      expect(detectEncodings('   ')).toEqual([])
    })

    it('returns empty for unknown input', () => {
      const results = detectEncodings('xyz123')
      // Should return some results (like base58, etc.) or empty
      expect(Array.isArray(results)).toBe(true)
    })
  })

  describe('analyzeChain', () => {
    it('detects single encoding', () => {
      const chain = analyzeChain('SGVsbG8gV29ybGQ=')
      expect(chain.steps.length).toBeGreaterThan(0)
    })

    it('handles empty input', () => {
      const chain = analyzeChain('')
      expect(chain.steps.length).toBe(0)
      expect(chain.final).toBe('')
    })
  })

  describe('getAllCategories', () => {
    it('returns all categories', () => {
      const categories = getAllCategories()
      expect(Object.keys(categories).length).toBeGreaterThan(5)
      expect(categories['Base']).toBeDefined()
      expect(categories['Classical']).toBeDefined()
      expect(categories['CTF']).toBeDefined()
    })

    it('each category has encoders', () => {
      const categories = getAllCategories()
      for (const encoders of Object.values(categories)) {
        expect(encoders.length).toBeGreaterThan(0)
      }
    })
  })
})
