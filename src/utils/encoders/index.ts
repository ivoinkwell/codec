import type { Encoder } from '../types'
import { base64Encoder, base64UrlEncoder, base32Encoder } from './base'
import { hexEncoder, asciiEncoder } from './hex'
import { urlEncoder } from './url'
import { binaryEncoder, octalEncoder } from './binary'
import {
  rot13Encoder, caesarEncoder, atbashEncoder,
  vigenereEncoder, railfenceEncoder, affineEncoder, polybiusEncoder, bifidEncoder
} from './classical'
import { morseEncoder, natoEncoder, tapEncoder, brailleEncoder } from './special'
import { brainfuckEncoder, ookEncoder, jsfuckEncoder, uuencodeEncoder } from './geek'
import { dnaEncoder, emojiEncoder, jwtEncoder, kaomojiEncoder } from './ctf'
import { htmlEncoder, unicodeEncoder, quotedPrintableEncoder, punycodeEncoder } from './html'
import { hashDetectors } from './hash'
import { base58Encoder, rot47Encoder, crc32Encoder, hexPrefixEncoder } from './extended'

export const allEncoders: Encoder[] = [
  // Base
  base64Encoder, base64UrlEncoder, base32Encoder, hexEncoder, asciiEncoder,
  urlEncoder, binaryEncoder, octalEncoder, base58Encoder, hexPrefixEncoder,
  // Classical
  rot13Encoder, caesarEncoder, atbashEncoder, vigenereEncoder,
  railfenceEncoder, affineEncoder, polybiusEncoder, bifidEncoder, rot47Encoder,
  // Special
  morseEncoder, natoEncoder, tapEncoder, brailleEncoder,
  // Geek
  brainfuckEncoder, ookEncoder, jsfuckEncoder, uuencodeEncoder,
  htmlEncoder, unicodeEncoder, quotedPrintableEncoder, punycodeEncoder,
  // CTF
  dnaEncoder, emojiEncoder, jwtEncoder, kaomojiEncoder,
  // Hash (detection only + CRC32 compute)
  crc32Encoder, ...hashDetectors
]

export const encoderMap = new Map<string, Encoder>(
  allEncoders.map(e => [e.type, e])
)

export function getEncodersByCategory(): Record<string, Encoder[]> {
  const categories: Record<string, Encoder[]> = {}
  for (const encoder of allEncoders) {
    if (!categories[encoder.category]) {
      categories[encoder.category] = []
    }
    categories[encoder.category].push(encoder)
  }
  return categories
}

export {
  base64Encoder, base64UrlEncoder, base32Encoder,
  hexEncoder, asciiEncoder, urlEncoder, binaryEncoder, octalEncoder,
  rot13Encoder, caesarEncoder, atbashEncoder, vigenereEncoder,
  railfenceEncoder, affineEncoder, polybiusEncoder, bifidEncoder,
  morseEncoder, natoEncoder, tapEncoder, brailleEncoder,
  brainfuckEncoder, ookEncoder, jsfuckEncoder, uuencodeEncoder,
  htmlEncoder, unicodeEncoder, quotedPrintableEncoder, punycodeEncoder,
  dnaEncoder, emojiEncoder, jwtEncoder, kaomojiEncoder,
  hashDetectors,
  base58Encoder, rot47Encoder, crc32Encoder, hexPrefixEncoder
}
