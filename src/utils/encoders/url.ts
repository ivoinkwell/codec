import type { Encoder } from '../types'

export const urlEncoder: Encoder = {
  name: 'URL Encoding',
  type: 'url',
  category: 'Base',
  encode(input: string): string {
    return encodeURIComponent(input)
      .replace(/'/g, '%27')
      .replace(/!/g, '%21')
  },
  decode(input: string): string {
    try {
      return decodeURIComponent(input.replace(/\+/g, ' '))
    } catch {
      throw new Error('Invalid URL encoding')
    }
  },
  detect(input: string): number {
    const matches = input.match(/%[0-9A-Fa-f]{2}/g)
    if (!matches || matches.length === 0) return 0
    const ratio = (matches.join('').length) / input.length
    if (ratio < 0.1) return 0
    try {
      const decoded = decodeURIComponent(input.replace(/\+/g, ' '))
      const readable = decoded.split('').filter(c => {
        const code = c.charCodeAt(0)
        return code >= 32 && code <= 126
      }).length
      return Math.min(0.8, ratio * 2 + (readable / decoded.length) * 0.3)
    } catch {
      return 0
    }
  }
}
