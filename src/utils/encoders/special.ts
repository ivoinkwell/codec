import type { Encoder } from '../types'

const MORSE_MAP: Record<string, string> = {
  'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.',
  'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..',
  'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.',
  'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-',
  'Y': '-.--', 'Z': '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-',
  '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', '!': '-.-.--', '/': '-..-.',
  '(': '-.--.', ')': '-.--.-', '&': '.-...', ':': '---...', ';': '-.-.-.',
  '=': '-...-', '+': '.-.-.', '-': '-....-', '_': '..--.-', '"': '.-..-.',
  '$': '...-..-', '@': '.--.-.', ' ': '/'
}

const MORSE_REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE_MAP).map(([k, v]) => [v, k])
)

export const morseEncoder: Encoder = {
  name: 'Morse Code',
  type: 'morse',
  category: 'Special',
  encode(input: string): string {
    return input.toUpperCase().split('').map(c => MORSE_MAP[c] || c).join(' ')
  },
  decode(input: string): string {
    return input.split(/\s*\/\s*|\s{3,}/).map(word =>
      word.split(/\s+/).map(code => MORSE_REVERSE[code] || '?').join('')
    ).join(' ')
  },
  detect(input: string): number {
    if (input.length < 2) return 0
    const morsePattern = /^[\.\-\/\s]+$/
    if (!morsePattern.test(input)) return 0
    const parts = input.split(/\s+/).filter(Boolean)
    const validParts = parts.filter(p => MORSE_REVERSE[p] !== undefined || p === '/')
    return Math.min(0.9, (validParts.length / parts.length) * 0.85)
  }
}

const NATO_MAP: Record<string, string> = {
  'A': 'Alpha', 'B': 'Bravo', 'C': 'Charlie', 'D': 'Delta', 'E': 'Echo',
  'F': 'Foxtrot', 'G': 'Golf', 'H': 'Hotel', 'I': 'India', 'J': 'Juliet',
  'K': 'Kilo', 'L': 'Lima', 'M': 'Mike', 'N': 'November', 'O': 'Oscar',
  'P': 'Papa', 'Q': 'Quebec', 'R': 'Romeo', 'S': 'Sierra', 'T': 'Tango',
  'U': 'Uniform', 'V': 'Victor', 'W': 'Whiskey', 'X': 'X-ray', 'Y': 'Yankee',
  'Z': 'Zulu',
  '0': 'Zero', '1': 'One', '2': 'Two', '3': 'Three', '4': 'Four',
  '5': 'Five', '6': 'Six', '7': 'Seven', '8': 'Eight', '9': 'Niner'
}

const NATO_REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(NATO_MAP).map(([k, v]) => [v.toLowerCase(), k])
)

export const natoEncoder: Encoder = {
  name: 'NATO Alphabet',
  type: 'nato',
  category: 'Special',
  encode(input: string): string {
    return input.toUpperCase().split('').map(c => NATO_MAP[c] || c).join(' ')
  },
  decode(input: string): string {
    return input.toLowerCase().split(/\s+/).map(word => {
      const trimmed = word.replace(/[^a-z]/g, '')
      return NATO_REVERSE[trimmed] || word
    }).join('')
  },
  detect(input: string): number {
    if (input.length < 4) return 0
    const words = input.toLowerCase().split(/\s+/)
    const natoWords = Object.values(NATO_MAP).map(v => v.toLowerCase())
    const matches = words.filter(w => natoWords.includes(w.replace(/[^a-z]/g, '')))
    return Math.min(0.9, (matches.length / words.length) * 0.85)
  }
}

const TAP_MAP: Record<string, string> = {
  'A': '..-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.',
  'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..',
  'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.',
  'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-',
  'Y': '-.--', 'Z': '--..',
  '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....',
  '6': '-....', '7': '--...', '8': '---..', '9': '----.', '0': '-----'
}

const TAP_REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(TAP_MAP).map(([k, v]) => [v, k])
)

export const tapEncoder: Encoder = {
  name: 'Tap Code',
  type: 'tap',
  category: 'Special',
  encode(input: string): string {
    return input.toUpperCase().split('').map(c => {
      const code = TAP_MAP[c]
      if (!code) return c
      return code.replace(/\./g, 'X').replace(/-/g, 'O').split('').join('')
    }).join(' ')
  },
  decode(input: string): string {
    return input.replace(/X/g, '.').replace(/O/g, '-').split(/\s+/).map(code => {
      return TAP_REVERSE[code] || '?'
    }).join('')
  },
  detect(input: string): number {
    if (input.length < 2) return 0
    if (!/^[XO\s]+$/.test(input)) return 0
    return 0.5
  }
}

const BRAILLE_MAP: Record<string, string> = {
  'a': '⠁', 'b': '⠃', 'c': '⠉', 'd': '⠙', 'e': '⠑', 'f': '⠋', 'g': '⠛', 'h': '⠓',
  'i': '⠊', 'j': '⠚', 'k': '⠅', 'l': '⠇', 'm': '⠍', 'n': '⠝', 'o': '⠕', 'p': '⠏',
  'q': '⠟', 'r': '⠗', 's': '⠎', 't': '⠞', 'u': '⠥', 'v': '⠧', 'w': '⠺', 'x': '⠭',
  'y': '⠽', 'z': '⠵', '1': '⠼⠁', '2': '⠼⠃', '3': '⠼⠉', '4': '⠼⠙', '5': '⠼⠑',
  '6': '⠼⠋', '7': '⠼⠛', '8': '⠼⠓', '9': '⠼⠊', '0': '⠼⠚', ' ': ' '
}

const BRAILLE_REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(BRAILLE_MAP).map(([k, v]) => [v, k])
)

export const brailleEncoder: Encoder = {
  name: 'Braille',
  type: 'braille',
  category: 'Special',
  encode(input: string): string {
    return input.toLowerCase().split('').map(c => BRAILLE_MAP[c] || c).join('')
  },
  decode(input: string): string {
    return input.split('').map(c => BRAILLE_REVERSE[c] || c).join('')
  },
  detect(input: string): number {
    if (input.length < 1) return 0
    const brailleChars = input.split('').filter(c => {
      const code = c.charCodeAt(0)
      return code >= 0x2800 && code <= 0x28FF
    })
    return brailleChars.length / input.length * 0.8
  }
}
