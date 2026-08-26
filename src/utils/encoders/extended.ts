import type { Encoder } from '../types'
import { readabilityScore, crc32 } from '../helpers'

/**
 * Base58 encoder (Bitcoin alphabet)
 * Excludes 0, O, I, l to avoid visual ambiguity
 */
const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'

export const base58Encoder: Encoder = {
  name: 'Base58',
  type: 'base58',
  category: 'Base',
  encode(input: string): string {
    const bytes = new TextEncoder().encode(input)
    let num = 0n
    for (const byte of bytes) {
      num = num * 256n + BigInt(byte)
    }
    let result = ''
    while (num > 0n) {
      result = BASE58_ALPHABET[Number(num % 58n)] + result
      num = num / 58n
    }
    // Handle leading zeros
    for (const byte of bytes) {
      if (byte === 0) result = '1' + result
      else break
    }
    return result
  },
  decode(input: string): string {
    let num = 0n
    for (const char of input) {
      const index = BASE58_ALPHABET.indexOf(char)
      if (index === -1) throw new Error('Invalid Base58 character: ' + char)
      num = num * 58n + BigInt(index)
    }
    const hex = num.toString(16).padStart(2, '0')
    const bytes: number[] = []
    for (let i = 0; i < hex.length; i += 2) {
      bytes.push(parseInt(hex.slice(i, i + 2), 16))
    }
    // Handle leading '1's as zero bytes
    for (const char of input) {
      if (char === '1') bytes.unshift(0)
      else break
    }
    return new TextDecoder().decode(new Uint8Array(bytes))
  },
  detect(input: string): number {
    if (input.length < 2) return 0
    const regex = /^[123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz]+$/
    if (!regex.test(input)) return 0
    try {
      const decoded = base58Encoder.decode(input)
      return readabilityScore(decoded) * 0.7
    } catch {
      return 0
    }
  }
}

/**
 * ROT47 encoder
 * Rotates ASCII characters 33-126 (covers more than ROT13)
 */
export const rot47Encoder: Encoder = {
  name: 'ROT47',
  type: 'rot47',
  category: 'Classical',
  encode(input: string): string {
    return input.split('').map(c => {
      const code = c.charCodeAt(0)
      if (code >= 33 && code <= 126) {
        return String.fromCharCode(33 + ((code - 33 + 47) % 94))
      }
      return c
    }).join('')
  },
  decode(input: string): string {
    // ROT47 is its own inverse (47 + 47 = 94, mod 94 = 0)
    return rot47Encoder.encode(input)
  },
  detect(input: string): number {
    if (input.length < 3) return 0
    const decoded = rot47Encoder.decode(input)
    const words = ['the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'flag', 'ctf', 'key']
    let score = 0
    for (const word of words) {
      if (decoded.toLowerCase().includes(word)) score += 0.15
    }
    score += readabilityScore(decoded) * 0.3
    return Math.min(0.7, score)
  }
}

/**
 * CRC32 encoder with actual computation
 */
export const crc32Encoder: Encoder = {
  name: 'CRC32',
  type: 'crc32',
  category: 'Hash',
  encode(input: string): string {
    return crc32(input)
  },
  decode(input: string): string {
    // CRC32 is a one-way checksum; display info about it
    return `(CRC32 checksum: ${input.trim()})`
  },
  detect(input: string): number {
    const cleaned = input.trim().toLowerCase()
    if (!/^[a-f0-9]{8}$/i.test(cleaned)) return 0
    return 0.5
  }
}

/**
 * Hex with 0x prefix encoder
 */
export const hexPrefixEncoder: Encoder = {
  name: 'Hex (0x prefix)',
  type: 'hex-prefix',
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
    if (!/^0x[0-9a-fA-F]+$/i.test(input.replace(/\s/g, ''))) return 0
    const cleaned = input.replace(/^0x/i, '').replace(/\s/g, '')
    if (cleaned.length < 2 || cleaned.length % 2 !== 0) return 0
    try {
      const decoded = hexPrefixEncoder.decode(input)
      return readabilityScore(decoded) * 0.75
    } catch {
      return 0
    }
  }
}
