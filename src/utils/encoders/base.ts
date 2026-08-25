import type { Encoder } from '../types'

export const base64Encoder: Encoder = {
  name: 'Base64',
  type: 'base64',
  category: 'Base',
  encode(input: string): string {
    return btoa(unescape(encodeURIComponent(input)))
  },
  decode(input: string): string {
    try {
      return decodeURIComponent(escape(atob(input.replace(/\s/g, ''))))
    } catch {
      throw new Error('Invalid Base64')
    }
  },
  detect(input: string): number {
    const cleaned = input.replace(/\s/g, '')
    if (cleaned.length < 2 || cleaned.length % 4 !== 0) return 0
    const regex = /^[A-Za-z0-9+/]+={0,2}$/
    if (!regex.test(cleaned)) return 0
    if (cleaned.includes('=') && cleaned.indexOf('=') !== cleaned.length - 1 && cleaned.indexOf('=') !== cleaned.length - 2) return 0
    try {
      const decoded = atob(cleaned)
      const readable = decoded.split('').filter(c => {
        const code = c.charCodeAt(0)
        return code >= 32 && code <= 126
      }).length
      return readable / decoded.length * 0.8
    } catch {
      return 0
    }
  }
}

export const base64UrlEncoder: Encoder = {
  name: 'Base64URL',
  type: 'base64url',
  category: 'Base',
  encode(input: string): string {
    return btoa(unescape(encodeURIComponent(input)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '')
  },
  decode(input: string): string {
    try {
      let base64 = input.replace(/-/g, '+').replace(/_/g, '/')
      while (base64.length % 4) base64 += '='
      return decodeURIComponent(escape(atob(base64)))
    } catch {
      throw new Error('Invalid Base64URL')
    }
  },
  detect(input: string): number {
    const cleaned = input.replace(/\s/g, '')
    if (cleaned.length < 2) return 0
    const regex = /^[A-Za-z0-9_-]+$/
    if (!regex.test(cleaned)) return 0
    const base64Score = base64Encoder.detect(input)
    if (base64Score > 0 && !input.includes('+') && !input.includes('/')) {
      return base64Score * 0.9
    }
    return 0
  }
}

export const base32Encoder: Encoder = {
  name: 'Base32',
  type: 'base32',
  category: 'Base',
  encode(input: string): string {
    const bytes = new TextEncoder().encode(input)
    let bits = ''
    for (const byte of bytes) {
      bits += byte.toString(2).padStart(8, '0')
    }
    while (bits.length % 5 !== 0) bits += '0'
    let result = ''
    for (let i = 0; i < bits.length; i += 5) {
      const index = parseInt(bits.slice(i, i + 5), 2)
      result += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'[index]
    }
    const padding = (8 - (result.length % 8)) % 8
    return result + '='.repeat(padding)
  },
  decode(input: string): string {
    const cleaned = input.replace(/=/g, '').replace(/\s/g, '').toUpperCase()
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
    let bits = ''
    for (const char of cleaned) {
      const index = alphabet.indexOf(char)
      if (index === -1) throw new Error('Invalid Base32')
      bits += index.toString(2).padStart(5, '0')
    }
    const bytes = new Uint8Array(Math.floor(bits.length / 8))
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2)
    }
    return new TextDecoder().decode(bytes)
  },
  detect(input: string): number {
    const cleaned = input.replace(/=/g, '').replace(/\s/g, '').toUpperCase()
    if (cleaned.length < 2) return 0
    const regex = /^[A-Z2-7]+$/
    if (!regex.test(cleaned)) return 0
    if (cleaned.length % 8 !== 0) return 0
    return 0.7
  }
}
