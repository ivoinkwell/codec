import type { Encoder } from '../types'

const md5Regex = /^[a-f0-9]{32}$/i
const sha1Regex = /^[a-f0-9]{40}$/i
const sha256Regex = /^[a-f0-9]{64}$/i
const sha512Regex = /^[a-f0-9]{128}$/i
const crc32Regex = /^[a-f0-9]{8}$/i

function isHexString(input: string): boolean {
  return /^[a-f0-9]+$/i.test(input)
}

export const hashDetectors: Encoder[] = [
  {
    name: 'MD5',
    type: 'md5',
    category: 'Hash',
    encode: (input: string) => input,
    decode: (input: string) => input,
    detect(input: string): number {
      const cleaned = input.trim().toLowerCase()
      if (md5Regex.test(cleaned) && isHexString(cleaned)) return 0.9
      return 0
    }
  },
  {
    name: 'SHA-1',
    type: 'sha1',
    category: 'Hash',
    encode: (input: string) => input,
    decode: (input: string) => input,
    detect(input: string): number {
      const cleaned = input.trim().toLowerCase()
      if (sha1Regex.test(cleaned) && isHexString(cleaned)) return 0.9
      return 0
    }
  },
  {
    name: 'SHA-256',
    type: 'sha256',
    category: 'Hash',
    encode: (input: string) => input,
    decode: (input: string) => input,
    detect(input: string): number {
      const cleaned = input.trim().toLowerCase()
      if (sha256Regex.test(cleaned) && isHexString(cleaned)) return 0.9
      return 0
    }
  },
  {
    name: 'SHA-512',
    type: 'sha512',
    category: 'Hash',
    encode: (input: string) => input,
    decode: (input: string) => input,
    detect(input: string): number {
      const cleaned = input.trim().toLowerCase()
      if (sha512Regex.test(cleaned) && isHexString(cleaned)) return 0.9
      return 0
    }
  },
  {
    name: 'CRC32',
    type: 'crc32',
    category: 'Hash',
    encode: (input: string) => input,
    decode: (input: string) => input,
    detect(input: string): number {
      const cleaned = input.trim().toLowerCase()
      if (crc32Regex.test(cleaned) && isHexString(cleaned)) return 0.5
      return 0
    }
  }
]
