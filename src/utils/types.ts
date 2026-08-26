export type EncodingType =
  | 'base64'
  | 'base64url'
  | 'base32'
  | 'base58'
  | 'hex'
  | 'hex-prefix'
  | 'ascii'
  | 'url'
  | 'binary'
  | 'octal'
  | 'rot13'
  | 'rot47'
  | 'caesar'
  | 'atbash'
  | 'vigenere'
  | 'railfence'
  | 'affine'
  | 'polybius'
  | 'bifid'
  | 'morse'
  | 'nato'
  | 'tap'
  | 'braille'
  | 'baudot'
  | 'brainfuck'
  | 'ook'
  | 'jsfuck'
  | 'html'
  | 'unicode'
  | 'punycode'
  | 'quoted-printable'
  | 'xxencode'
  | 'uuencode'
  | 'dna'
  | 'emoji'
  | 'kaomoji'
  | 'jwt'
  | 'md5'
  | 'sha1'
  | 'sha256'
  | 'sha512'
  | 'crc32'

export interface EncodingResult {
  type: EncodingType
  label: string
  decoded: string
  confidence: number
}

export interface EncodingChain {
  steps: EncodingStep[]
  final: string
}

export interface EncodingStep {
  type: EncodingType
  label: string
  input: string
  output: string
}

export interface Encoder {
  name: string
  type: EncodingType
  category: string
  encode: (input: string, options?: Record<string, string>) => string
  decode: (input: string, options?: Record<string, string>) => string
  detect: (input: string) => number
  options?: EncodingOption[]
}

export interface EncodingOption {
  key: string
  label: string
  type: 'text' | 'number' | 'select'
  options?: { value: string; label: string }[]
  default?: string
}

/** Common detection thresholds */
export const DETECTION = {
  MIN: 0.1,
  LOW: 0.3,
  MEDIUM: 0.5,
  HIGH: 0.7,
  VERY_HIGH: 0.8,
  CHAIN_MIN: 0.3,
} as const
