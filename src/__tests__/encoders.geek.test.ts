import { describe, it, expect } from 'vitest'
import {
  brainfuckEncoder,
  ookEncoder,
  uuencodeEncoder,
} from '../utils/encoders/geek'

describe('Geek Encoders', () => {
  describe('Brainfuck', () => {
    it('encodes and decodes correctly', () => {
      const input = 'Hi'
      const encoded = brainfuckEncoder.encode(input)
      expect(encoded).toMatch(/^[><+\-.,\[\]]+$/)
      const decoded = brainfuckEncoder.decode(encoded)
      expect(decoded).toBe(input)
    })

    it('handles empty string', () => {
      expect(brainfuckEncoder.encode('')).toBe('')
    })

    it('detects brainfuck', () => {
      expect(brainfuckEncoder.detect('++++[>+++++<-]>')).toBeGreaterThan(0)
      expect(brainfuckEncoder.detect('hello')).toBe(0)
    })
  })

  describe('Ook!', () => {
    it('encodes and decodes correctly', () => {
      const input = 'A'
      const encoded = ookEncoder.encode(input)
      expect(encoded).toContain('Ook')
      const decoded = ookEncoder.decode(encoded)
      expect(decoded).toBe(input)
    })

    it('detects ook', () => {
      expect(ookEncoder.detect('Ook. Ook? Ook!')).toBeGreaterThan(0)
    })
  })

  describe('UUencode', () => {
    it('encodes and decodes correctly', () => {
      const input = 'Hello World'
      const encoded = uuencodeEncoder.encode(input)
      expect(encoded).toContain('begin 644')
      expect(encoded).toContain('end')
      const decoded = uuencodeEncoder.decode(encoded)
      expect(decoded).toBe(input)
    })

    it('detects uuencode', () => {
      const input = 'begin 644 test\n#0V]T\nend'
      expect(uuencodeEncoder.detect(input)).toBeGreaterThan(0)
    })
  })
})
