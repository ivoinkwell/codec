import type { Encoder } from '../types'

export const binaryEncoder: Encoder = {
  name: 'Binary',
  type: 'binary',
  category: 'Base',
  encode(input: string): string {
    return Array.from(new TextEncoder().encode(input))
      .map(b => b.toString(2).padStart(8, '0'))
      .join(' ')
  },
  decode(input: string): string {
    const parts = input.replace(/\s+/g, ' ').trim().split(' ')
    const bytes = new Uint8Array(parts.map(p => parseInt(p, 2)))
    return new TextDecoder().decode(bytes)
  },
  detect(input: string): number {
    const cleaned = input.replace(/\s/g, '')
    if (cleaned.length < 8) return 0
    if (!/^[01]+$/.test(cleaned)) return 0
    if (cleaned.length % 8 !== 0) return 0
    try {
      const decoded = binaryEncoder.decode(input)
      const readable = decoded.split('').filter(c => {
        const code = c.charCodeAt(0)
        return code >= 32 && code <= 126
      }).length
      return (readable / decoded.length) * 0.7
    } catch {
      return 0
    }
  }
}

export const octalEncoder: Encoder = {
  name: 'Octal',
  type: 'octal',
  category: 'Base',
  encode(input: string): string {
    return Array.from(new TextEncoder().encode(input))
      .map(b => b.toString(8).padStart(3, '0'))
      .join(' ')
  },
  decode(input: string): string {
    const parts = input.replace(/\s+/g, ' ').trim().split(' ')
    const bytes = new Uint8Array(parts.map(p => parseInt(p, 8)))
    return new TextDecoder().decode(bytes)
  },
  detect(input: string): number {
    const parts = input.trim().split(/\s+/)
    if (parts.length < 1) return 0
    const allOctal = parts.every(p => /^[0-7]+$/.test(p) && p.length <= 3)
    if (!allOctal) return 0
    try {
      const decoded = octalEncoder.decode(input)
      const readable = decoded.split('').filter(c => {
        const code = c.charCodeAt(0)
        return code >= 32 && code <= 126
      }).length
      return (readable / decoded.length) * 0.5
    } catch {
      return 0
    }
  }
}
