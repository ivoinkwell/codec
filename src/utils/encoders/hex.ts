import type { Encoder } from '../types'

export const hexEncoder: Encoder = {
  name: 'Hex',
  type: 'hex',
  category: 'Base',
  encode(input: string): string {
    return Array.from(new TextEncoder().encode(input))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
  },
  decode(input: string): string {
    const cleaned = input.replace(/^0x/i, '').replace(/\s/g, '')
    if (cleaned.length % 2 !== 0) throw new Error('Invalid Hex')
    const bytes = new Uint8Array(cleaned.length / 2)
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = parseInt(cleaned.slice(i * 2, i * 2 + 2), 16)
    }
    return new TextDecoder().decode(bytes)
  },
  detect(input: string): number {
    const cleaned = input.replace(/^0x/i, '').replace(/\s/g, '')
    if (cleaned.length < 2 || cleaned.length % 2 !== 0) return 0
    if (!/^[0-9a-fA-F]+$/.test(cleaned)) return 0
    try {
      const decoded = hexEncoder.decode(input)
      const readable = decoded.split('').filter(c => {
        const code = c.charCodeAt(0)
        return code >= 32 && code <= 126
      }).length
      return (readable / decoded.length) * 0.75
    } catch {
      return 0
    }
  }
}

export const asciiEncoder: Encoder = {
  name: 'ASCII',
  type: 'ascii',
  category: 'Base',
  encode(input: string): string {
    return Array.from(new TextEncoder().encode(input))
      .map(b => b.toString())
      .join(' ')
  },
  decode(input: string): string {
    const codes = input.replace(/,/g, ' ').split(/\s+/).filter(Boolean).map(Number)
    for (const code of codes) {
      if (isNaN(code) || code < 0 || code > 255) throw new Error('Invalid ASCII')
    }
    const bytes = new Uint8Array(codes)
    return new TextDecoder().decode(bytes)
  },
  detect(input: string): number {
    const parts = input.trim().split(/[\s,]+/)
    if (parts.length < 1) return 0
    const allAscii = parts.every(p => {
      const n = parseInt(p)
      return !isNaN(n) && n >= 0 && n <= 127 && p === n.toString()
    })
    if (!allAscii) return 0
    if (parts.some(p => p.length > 3)) return 0
    try {
      const decoded = asciiEncoder.decode(input)
      const readable = decoded.split('').filter(c => {
        const code = c.charCodeAt(0)
        return code >= 32 && code <= 126
      }).length
      return (readable / decoded.length) * 0.6
    } catch {
      return 0
    }
  }
}
