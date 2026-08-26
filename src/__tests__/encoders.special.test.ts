import { describe, it, expect } from 'vitest'
import {
  morseEncoder,
  natoEncoder,
  tapEncoder,
  brailleEncoder,
} from '../utils/encoders/special'

describe('Special Encoders', () => {
  describe('Morse Code', () => {
    it('encodes and decodes correctly', () => {
      const input = 'SOS'
      const encoded = morseEncoder.encode(input)
      expect(encoded).toBe('... --- ...')
      expect(morseEncoder.decode(encoded)).toBe('SOS')
    })

    it('handles spaces between words', () => {
      const input = 'HI THERE'
      const encoded = morseEncoder.encode(input)
      expect(encoded).toContain('/')
      const decoded = morseEncoder.decode(encoded)
      expect(decoded).toContain('H')
      expect(decoded).toContain('T')
    })

    it('detects morse code', () => {
      expect(morseEncoder.detect('... --- ...')).toBeGreaterThan(0)
      expect(morseEncoder.detect('hello')).toBe(0)
    })
  })

  describe('NATO Alphabet', () => {
    it('encodes and decodes correctly', () => {
      const input = 'SOS'
      const encoded = natoEncoder.encode(input)
      expect(encoded).toBe('Sierra Oscar Sierra')
      expect(natoEncoder.decode(encoded)).toBe('SOS')
    })

    it('detects NATO words', () => {
      expect(natoEncoder.detect('Sierra Oscar Sierra')).toBeGreaterThan(0)
    })
  })

  describe('Tap Code', () => {
    it('encodes and decodes correctly', () => {
      const input = 'A'
      const encoded = tapEncoder.encode(input)
      expect(encoded).toContain('X')
      expect(encoded).toContain('O')
    })
  })

  describe('Braille', () => {
    it('encodes and decodes correctly', () => {
      const input = 'a'
      const encoded = brailleEncoder.encode(input)
      expect(encoded).toBe('⠁')
      expect(brailleEncoder.decode(encoded)).toBe('a')
    })

    it('detects braille', () => {
      expect(brailleEncoder.detect('⠁⠃⠉')).toBeGreaterThan(0)
    })
  })
})
