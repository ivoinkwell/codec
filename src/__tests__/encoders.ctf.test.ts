import { describe, it, expect } from 'vitest'
import {
  dnaEncoder,
  emojiEncoder,
  jwtEncoder,
} from '../utils/encoders/ctf'

describe('CTF Encoders', () => {
  describe('DNA Encoding', () => {
    it('encodes and decodes correctly', () => {
      const input = 'A'
      const encoded = dnaEncoder.encode(input)
      expect(encoded).toMatch(/^[ACGT]+$/)
      expect(encoded.length).toBe(3)
      expect(dnaEncoder.decode(encoded)).toBe('A')
    })

    it('detects dna', () => {
      expect(dnaEncoder.detect('CGACGACGA')).toBeGreaterThan(0)
      expect(dnaEncoder.detect('hello')).toBe(0)
    })
  })

  describe('Emoji Encoding', () => {
    it('encodes correctly', () => {
      const input = 'A'
      const encoded = emojiEncoder.encode(input)
      expect(encoded).toBe('😀')
    })

    it('decodes correctly', () => {
      expect(emojiEncoder.decode('😀')).toBe('A')
    })
  })

  describe('JWT', () => {
    it('decodes a valid JWT', () => {
      // Create a real JWT-like string
      const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
      const payload = btoa(JSON.stringify({ sub: '1234', name: 'John' }))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
      const jwt = `${header}.${payload}.signature`

      const decoded = jwtEncoder.decode(jwt)
      const parsed = JSON.parse(decoded)
      expect(parsed.header.alg).toBe('HS256')
      expect(parsed.payload.sub).toBe('1234')
    })

    it('encodes JSON to JWT format', () => {
      const input = '{"sub":"1234","name":"John"}'
      const encoded = jwtEncoder.encode(input)
      const parts = encoded.split('.')
      expect(parts.length).toBe(3)
    })

    it('detects jwt', () => {
      const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
      const payload = btoa(JSON.stringify({ sub: '1234' }))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
      const jwt = `${header}.${payload}.sig`
      expect(jwtEncoder.detect(jwt)).toBeGreaterThan(0)
    })
  })
})
