/**
 * Shared utility functions for encoders
 */

/** Check if a character is printable ASCII (32-126) */
export function isPrintableAscii(char: string): boolean {
  const code = char.charCodeAt(0)
  return code >= 32 && code <= 126
}

/** Calculate readability score: ratio of printable ASCII chars in text */
export function readabilityScore(text: string): number {
  if (text.length === 0) return 0
  const readable = text.split('').filter(isPrintableAscii).length
  return readable / text.length
}

/** Check if text is "readable" (majority printable ASCII) */
export function isReadable(text: string, threshold = 0.7): boolean {
  return readabilityScore(text) >= threshold
}

/** Detection threshold constants */
export const DETECTION = {
  /** Minimum confidence to show a result */
  MIN_CONFIDENCE: 0.1,
  /** Minimum confidence to include in chain analysis */
  CHAIN_MIN: 0.3,
  /** High confidence threshold */
  HIGH: 0.8,
  /** Medium confidence threshold */
  MEDIUM: 0.5,
  /** Low confidence threshold */
  LOW: 0.3,
} as const

/** CRC32 lookup table */
const CRC32_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let j = 0; j < 8; j++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1)
    }
    table[i] = c
  }
  return table
})()

/** Compute CRC32 checksum */
export function crc32(input: string): string {
  const bytes = new TextEncoder().encode(input)
  let crc = 0xFFFFFFFF
  for (const byte of bytes) {
    crc = CRC32_TABLE[(crc ^ byte) & 0xFF] ^ (crc >>> 8)
  }
  crc = (crc ^ 0xFFFFFFFF) >>> 0
  return crc.toString(16).padStart(8, '0')
}
