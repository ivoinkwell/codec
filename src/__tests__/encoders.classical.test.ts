import { describe, it, expect } from 'vitest'
import {
  rot13Encoder,
  caesarEncoder,
  atbashEncoder,
  vigenereEncoder,
  railfenceEncoder,
  affineEncoder,
  polybiusEncoder,
} from '../utils/encoders/classical'
import { rot47Encoder } from '../utils/encoders/extended'

describe('Classical Encoders', () => {
  describe('ROT13', () => {
    it('encodes and decodes correctly', () => {
      const input = 'Hello World'
      const encoded = rot13Encoder.encode(input)
      expect(encoded).toBe('Uryyb Jbeyq')
      expect(rot13Encoder.decode(encoded)).toBe(input)
    })

    it('is its own inverse', () => {
      const input = 'ROT13 is symmetric'
      expect(rot13Encoder.encode(rot13Encoder.encode(input))).toBe(input)
    })

    it('detects rot13', () => {
      expect(rot13Encoder.detect('Uryyb Jbeyq')).toBeGreaterThan(0)
    })
  })

  describe('Caesar', () => {
    it('encodes with shift 3', () => {
      const input = 'ABC'
      const encoded = caesarEncoder.encode(input, { shift: '3' })
      expect(encoded).toBe('DEF')
    })

    it('decodes with shift 3', () => {
      const input = 'DEF'
      const decoded = caesarEncoder.decode(input, { shift: '3' })
      expect(decoded).toBe('ABC')
    })

    it('roundtrip', () => {
      const input = 'Attack at dawn!'
      for (let shift = 0; shift < 26; shift++) {
        const encoded = caesarEncoder.encode(input, { shift: String(shift) })
        const decoded = caesarEncoder.decode(encoded, { shift: String(shift) })
        expect(decoded).toBe(input)
      }
    })
  })

  describe('Atbash', () => {
    it('encodes and decodes correctly', () => {
      const input = 'Hello'
      const encoded = atbashEncoder.encode(input)
      expect(encoded).toBe('Svool')
      expect(atbashEncoder.decode(encoded)).toBe(input)
    })

    it('is its own inverse', () => {
      const input = 'Atbash cipher'
      expect(atbashEncoder.encode(atbashEncoder.encode(input))).toBe(input)
    })
  })

  describe('Vigenere', () => {
    it('encodes and decodes correctly', () => {
      const input = 'HELLO'
      const encoded = vigenereEncoder.encode(input, { key: 'KEY' })
      expect(encoded).toBe('RIJVS')
      expect(vigenereEncoder.decode(encoded, { key: 'KEY' })).toBe(input)
    })

    it('roundtrip', () => {
      const input = 'Attack at dawn!'
      const key = 'SECRET'
      const encoded = vigenereEncoder.encode(input, { key })
      const decoded = vigenereEncoder.decode(encoded, { key })
      expect(decoded).toBe(input)
    })
  })

  describe('Rail Fence', () => {
    it('encodes and decodes correctly', () => {
      const input = 'WEAREDISCOVEREDFLEEATONCE'
      const encoded = railfenceEncoder.encode(input, { rails: '3' })
      expect(railfenceEncoder.decode(encoded, { rails: '3' })).toBe(input)
    })
  })

  describe('Affine', () => {
    it('encodes and decodes correctly', () => {
      const input = 'HELLO'
      const encoded = affineEncoder.encode(input, { a: '5', b: '8' })
      expect(affineEncoder.decode(encoded, { a: '5', b: '8' })).toBe(input)
    })
  })

  describe('Polybius Square', () => {
    it('encodes and decodes correctly', () => {
      const input = 'HELLO'
      const encoded = polybiusEncoder.encode(input)
      expect(encoded).toBe('2315313134')
      expect(polybiusEncoder.decode(encoded)).toBe('HELLO')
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

    it('handles ASCII range correctly', () => {
      // Characters outside 33-126 are unchanged
      const input = 'Hello\n\tWorld'
      const encoded = rot47Encoder.encode(input)
      expect(encoded).toContain('\n')
      expect(encoded).toContain('\t')
    })
  })
})
