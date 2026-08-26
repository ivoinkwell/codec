import type { Encoder } from '../types'

export const htmlEncoder: Encoder = {
  name: 'HTML Entities',
  type: 'html',
  category: 'Geek',
  encode(input: string): string {
    return input.split('').map(c => {
      const code = c.charCodeAt(0)
      if (code > 127) return `&#${code};`
      return c
    }).join('')
  },
  decode(input: string): string {
    const textarea = document.createElement('textarea')
    textarea.innerHTML = input
    return textarea.value
  },
  detect(input: string): number {
    const matches = input.match(/&#\d+;|&[a-z]+;/gi)
    if (!matches || matches.length === 0) return 0
    return Math.min(0.85, (matches.join('').length / input.length) * 0.8)
  }
}

export const unicodeEncoder: Encoder = {
  name: 'Unicode',
  type: 'unicode',
  category: 'Geek',
  encode(input: string): string {
    return input.split('').map(c => {
      const code = c.charCodeAt(0)
      if (code > 127) return `\\u${code.toString(16).padStart(4, '0')}`
      return c
    }).join('')
  },
  decode(input: string): string {
    return input.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    )
  },
  detect(input: string): number {
    const matches = input.match(/\\u[0-9a-fA-F]{4}/g)
    if (!matches || matches.length === 0) return 0
    return Math.min(0.85, (matches.join('').length / input.length) * 0.8)
  }
}

export const quotedPrintableEncoder: Encoder = {
  name: 'Quoted-Printable',
  type: 'quoted-printable',
  category: 'Geek',
  encode(input: string): string {
    return Array.from(new TextEncoder().encode(input))
      .map(b => {
        if (b >= 33 && b <= 126 && b !== 61) return String.fromCharCode(b)
        return `=${b.toString(16).toUpperCase().padStart(2, '0')}`
      })
      .join('')
  },
  decode(input: string): string {
    const bytes: number[] = []
    let i = 0
    while (i < input.length) {
      if (input[i] === '=' && i + 2 < input.length) {
        const hex = input.slice(i + 1, i + 3)
        if (/^[0-9A-Fa-f]{2}$/.test(hex)) {
          bytes.push(parseInt(hex, 16))
          i += 3
          continue
        }
      }
      bytes.push(input.charCodeAt(i))
      i++
    }
    return new TextDecoder().decode(new Uint8Array(bytes))
  },
  detect(input: string): number {
    const matches = input.match(/=[0-9A-Fa-f]{2}/g)
    if (!matches || matches.length === 0) return 0
    return Math.min(0.8, (matches.join('').length / input.length) * 0.75)
  }
}

export const punycodeEncoder: Encoder = {
  name: 'Punycode',
  type: 'punycode',
  category: 'Geek',
  encode(input: string): string {
    // Punycode is used for internationalized domain names (IDN)
    // Full implementation requires the punycode algorithm
    // For now, detect-only: if input contains xn-- prefix, it's punycode
    if (input.includes('xn--')) return input
    try {
      const url = new URL(`https://${input}`)
      return url.hostname
    } catch {
      return input
    }
  },
  decode(input: string): string {
    // Full punycode decoding requires the algorithm
    // For now, detect and display the domain
    try {
      const url = new URL(`https://${input}`)
      return url.hostname
    } catch {
      return input
    }
  },
  detect(input: string): number {
    if (input.includes('xn--')) return 0.7
    return 0
  }
}
