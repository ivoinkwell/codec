import type { Encoder, EncodingOption } from '../types'

export const rot13Encoder: Encoder = {
  name: 'ROT13',
  type: 'rot13',
  category: 'Classical',
  encode(input: string): string {
    return input.replace(/[a-zA-Z]/g, c => {
      const base = c <= 'Z' ? 65 : 97
      return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base)
    })
  },
  decode(input: string): string {
    return rot13Encoder.encode(input)
  },
  detect(input: string): number {
    const alpha = input.replace(/[^a-zA-Z]/g, '')
    if (alpha.length < 3) return 0
    const decoded = rot13Encoder.decode(input)
    const words = ['the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'has', 'her', 'was', 'one', 'our', 'out', 'flag', 'ctf', 'key']
    let score = 0
    for (const word of words) {
      if (decoded.toLowerCase().includes(word)) score += 0.15
    }
    const readable = decoded.split('').filter(c => {
      const code = c.charCodeAt(0)
      return code >= 32 && code <= 126
    }).length
    score += (readable / decoded.length) * 0.3
    return Math.min(0.8, score)
  }
}

export const caesarEncoder: Encoder = {
  name: 'Caesar',
  type: 'caesar',
  category: 'Classical',
  encode(input: string, options?: Record<string, string>): string {
    const shift = parseInt(options?.shift || '3')
    return input.replace(/[a-zA-Z]/g, c => {
      const base = c <= 'Z' ? 65 : 97
      return String.fromCharCode(((c.charCodeAt(0) - base + shift) % 26) + base)
    })
  },
  decode(input: string, options?: Record<string, string>): string {
    const shift = parseInt(options?.shift || '3')
    return caesarEncoder.encode(input, { shift: String((26 - shift) % 26) })
  },
  detect(input: string): number {
    const alpha = input.replace(/[^a-zA-Z]/g, '')
    if (alpha.length < 5) return 0
    let bestScore = 0
    for (let shift = 0; shift < 26; shift++) {
      const decoded = caesarEncoder.encode(input, { shift: String(shift) })
      const words = ['the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'flag', 'ctf', 'key']
      let score = 0
      for (const word of words) {
        if (decoded.toLowerCase().includes(word)) score += 0.15
      }
      if (score > bestScore) bestScore = score
    }
    return Math.min(0.7, bestScore)
  },
  options: [
    { key: 'shift', label: 'Shift', type: 'number', default: '3' }
  ] as EncodingOption[]
}

export const atbashEncoder: Encoder = {
  name: 'Atbash',
  type: 'atbash',
  category: 'Classical',
  encode(input: string): string {
    return input.replace(/[a-zA-Z]/g, c => {
      if (c <= 'Z') return String.fromCharCode(90 - (c.charCodeAt(0) - 65))
      return String.fromCharCode(122 - (c.charCodeAt(0) - 97))
    })
  },
  decode(input: string): string {
    return atbashEncoder.encode(input)
  },
  detect(input: string): number {
    const alpha = input.replace(/[^a-zA-Z]/g, '')
    if (alpha.length < 3) return 0
    const decoded = atbashEncoder.decode(input)
    const words = ['the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'has', 'flag']
    let score = 0
    for (const word of words) {
      if (decoded.toLowerCase().includes(word)) score += 0.2
    }
    return Math.min(0.7, score)
  }
}

export const vigenereEncoder: Encoder = {
  name: 'Vigenere',
  type: 'vigenere',
  category: 'Classical',
  encode(input: string, options?: Record<string, string>): string {
    const key = (options?.key || 'KEY').toUpperCase().replace(/[^A-Z]/g, '')
    if (!key) throw new Error('Key required')
    let keyIndex = 0
    return input.replace(/[a-zA-Z]/g, c => {
      const base = c <= 'Z' ? 65 : 97
      const shift = key.charCodeAt(keyIndex % key.length) - 65
      keyIndex++
      return String.fromCharCode(((c.charCodeAt(0) - base + shift) % 26) + base)
    })
  },
  decode(input: string, options?: Record<string, string>): string {
    const key = (options?.key || 'KEY').toUpperCase().replace(/[^A-Z]/g, '')
    if (!key) throw new Error('Key required')
    let keyIndex = 0
    return input.replace(/[a-zA-Z]/g, c => {
      const base = c <= 'Z' ? 65 : 97
      const shift = key.charCodeAt(keyIndex % key.length) - 65
      keyIndex++
      return String.fromCharCode(((c.charCodeAt(0) - base - shift + 26) % 26) + base)
    })
  },
  detect(input: string): number {
    const alpha = input.replace(/[^a-zA-Z]/g, '')
    if (alpha.length < 10) return 0
    const freq = new Array(26).fill(0)
    for (const c of alpha.toLowerCase()) {
      freq[c.charCodeAt(0) - 97]++
    }
    const avg = alpha.length / 26
    let variance = 0
    for (const f of freq) {
      variance += Math.pow(f - avg, 2)
    }
    const ic = variance / (alpha.length * (alpha.length - 1))
    if (ic > 0.03 && ic < 0.08) return 0.5
    return 0
  },
  options: [
    { key: 'key', label: 'Key', type: 'text', default: 'KEY' }
  ] as EncodingOption[]
}

export const railfenceEncoder: Encoder = {
  name: 'Rail Fence',
  type: 'railfence',
  category: 'Classical',
  encode(input: string, options?: Record<string, string>): string {
    const rails = parseInt(options?.rails || '3')
    if (rails < 2 || rails >= input.length) return input
    const fence: string[][] = Array.from({ length: rails }, () => [])
    let rail = 0, dir = 1
    for (const char of input) {
      fence[rail].push(char)
      if (rail === 0) dir = 1
      else if (rail === rails - 1) dir = -1
      rail += dir
    }
    return fence.flat().join('')
  },
  decode(input: string, options?: Record<string, string>): string {
    const rails = parseInt(options?.rails || '3')
    if (rails < 2 || rails >= input.length) return input
    const n = input.length
    const fence: (string | null)[][] = Array.from({ length: rails }, () => Array(n).fill(null))
    let rail = 0, dir = 1
    const marks: [number, number][] = []
    for (let i = 0; i < n; i++) {
      marks.push([rail, i])
      if (rail === 0) dir = 1
      else if (rail === rails - 1) dir = -1
      rail += dir
    }
    let charIndex = 0
    for (let r = 0; r < rails; r++) {
      for (let c = 0; c < n; c++) {
        if (fence[r][c] !== null) continue
        if (marks.some(([mr, mc]) => mr === r && mc === c)) {
          fence[r][c] = input[charIndex++]
        }
      }
    }
    return marks.map(([, c]) => fence.find(row => row[c] !== null)![c]).join('')
  },
  detect(input: string): number {
    if (input.length < 6) return 0
    return 0.3
  },
  options: [
    { key: 'rails', label: 'Rails', type: 'number', default: '3' }
  ] as EncodingOption[]
}

export const affineEncoder: Encoder = {
  name: 'Affine',
  type: 'affine',
  category: 'Classical',
  encode(input: string, options?: Record<string, string>): string {
    const a = parseInt(options?.a || '5')
    const b = parseInt(options?.b || '8')
    return input.replace(/[a-zA-Z]/g, c => {
      const base = c <= 'Z' ? 65 : 97
      const x = c.charCodeAt(0) - base
      return String.fromCharCode(((a * x + b) % 26) + base)
    })
  },
  decode(input: string, options?: Record<string, string>): string {
    const a = parseInt(options?.a || '5')
    const b = parseInt(options?.b || '8')
    let aInv = -1
    for (let i = 0; i < 26; i++) {
      if ((a * i) % 26 === 1) { aInv = i; break }
    }
    if (aInv === -1) throw new Error('Invalid a value')
    return input.replace(/[a-zA-Z]/g, c => {
      const base = c <= 'Z' ? 65 : 97
      const y = c.charCodeAt(0) - base
      return String.fromCharCode(((aInv * (y - b + 26)) % 26) + base)
    })
  },
  detect(input: string): number {
    const alpha = input.replace(/[^a-zA-Z]/g, '')
    if (alpha.length < 5) return 0
    return 0.3
  },
  options: [
    { key: 'a', label: 'A', type: 'number', default: '5' },
    { key: 'b', label: 'B', type: 'number', default: '8' }
  ] as EncodingOption[]
}

export const polybiusEncoder: Encoder = {
  name: 'Polybius Square',
  type: 'polybius',
  category: 'Classical',
  encode(input: string): string {
    const alphabet = 'ABCDEFGHIKLMNOPQRSTUVWXYZ'
    return input.toUpperCase().replace(/J/g, 'I').replace(/[A-Z]/g, c => {
      const idx = alphabet.indexOf(c)
      if (idx === -1) return c
      const row = Math.floor(idx / 5) + 1
      const col = (idx % 5) + 1
      return `${row}${col}`
    })
  },
  decode(input: string): string {
    const alphabet = 'ABCDEFGHIKLMNOPQRSTUVWXYZ'
    const pairs = input.match(/\d\d/g)
    if (!pairs) throw new Error('Invalid Polybius')
    return pairs.map(pair => {
      const row = parseInt(pair[0]) - 1
      const col = parseInt(pair[1]) - 1
      if (row < 0 || row > 4 || col < 0 || col > 4) throw new Error('Invalid Polybius')
      return alphabet[row * 5 + col]
    }).join('')
  },
  detect(input: string): number {
    if (input.length < 2) return 0
    if (!/^\d[\s\d]*$/.test(input.replace(/\s/g, ''))) return 0
    const parts = input.trim().split(/\s+/)
    if (parts.length < 2 && input.length > 4) return 0
    return 0.4
  }
}

export const bifidEncoder: Encoder = {
  name: 'Bifid',
  type: 'bifid',
  category: 'Classical',
  encode(input: string, _options?: Record<string, string>): string {
    const alphabet = 'ABCDEFGHIKLMNOPQRSTUVWXYZ'
    const text = input.toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '')
    const rows: number[] = []
    const cols: number[] = []
    for (const c of text) {
      const idx = alphabet.indexOf(c)
      if (idx === -1) continue
      rows.push(Math.floor(idx / 5))
      cols.push(idx % 5)
    }
    const combined = [...rows, ...cols]
    let result = ''
    for (let i = 0; i < combined.length; i += 2) {
      const row = combined[i]
      const col = combined[i + 1]
      result += alphabet[row * 5 + col]
    }
    return result
  },
  decode(input: string, _options?: Record<string, string>): string {
    const alphabet = 'ABCDEFGHIKLMNOPQRSTUVWXYZ'
    const text = input.toUpperCase().replace(/[^A-Z]/g, '')
    const indices = [...text].map(c => alphabet.indexOf(c)).filter(i => i >= 0)
    const halfLen = Math.ceil(indices.length / 2)
    const rows = indices.slice(0, halfLen).map(i => Math.floor(i / 5))
    const cols = indices.slice(halfLen).map(i => i % 5)
    let result = ''
    for (let i = 0; i < halfLen; i++) {
      result += alphabet[rows[i] * 5 + cols[i]]
    }
    return result
  },
  detect(_input: string): number {
    return 0.2
  },
  options: [
    { key: 'period', label: 'Period', type: 'number', default: '5' }
  ] as EncodingOption[]
}
