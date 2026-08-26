import type { Encoder } from '../types'

const DNA_CODONS: Record<string, string> = {
  'A': 'CGA', 'B': 'CGC', 'C': 'CGG', 'D': 'CGT', 'E': 'CTA',
  'F': 'CTC', 'G': 'CTG', 'H': 'CTT', 'I': 'GAC', 'J': 'GAG',
  'K': 'GAT', 'L': 'GCA', 'M': 'GCC', 'N': 'GCG', 'O': 'GCT',
  'P': 'GTA', 'Q': 'GTC', 'R': 'GTG', 'S': 'GTT', 'T': 'TAC',
  'U': 'TAG', 'V': 'TAT', 'W': 'TCA', 'X': 'TCC', 'Y': 'TCG',
  'Z': 'TCT', '0': 'ACA', '1': 'ACC', '2': 'ACG', '3': 'ACT',
  '4': 'ATA', '5': 'ATC', '6': 'ATG', '7': 'ATT', '8': 'CAA',
  '9': 'CAC', ' ': 'CAG', '.': 'CAT', ',': 'CCA', '!': 'CCC'
}

const DNA_REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(DNA_CODONS).map(([k, v]) => [v, k])
)

export const dnaEncoder: Encoder = {
  name: 'DNA Encoding',
  type: 'dna',
  category: 'CTF',
  encode(input: string): string {
    return input.toUpperCase().split('').map(c => DNA_CODONS[c] || c).join('')
  },
  decode(input: string): string {
    const cleaned = input.replace(/[^ACGT]/g, '')
    let result = ''
    for (let i = 0; i < cleaned.length; i += 3) {
      const codon = cleaned.slice(i, i + 3)
      result += DNA_REVERSE[codon] || '?'
    }
    return result
  },
  detect(input: string): number {
    if (input.length < 3) return 0
    const cleaned = input.replace(/\s/g, '')
    if (!/^[ACGT]+$/.test(cleaned)) return 0
    if (cleaned.length % 3 !== 0) return 0
    let valid = 0
    for (let i = 0; i < cleaned.length; i += 3) {
      if (DNA_REVERSE[cleaned.slice(i, i + 3)]) valid++
    }
    return (valid / (cleaned.length / 3)) * 0.8
  }
}

const EMOJI_MAP: Record<string, string> = {
  'A': '😀', 'B': '😁', 'C': '😂', 'D': '😃', 'E': '😄',
  'F': '😅', 'G': '😆', 'H': '😉', 'I': '😋', 'J': '😎',
  'K': '😍', 'L': '😘', 'M': '🥰', 'N': '😗', 'O': '😙',
  'P': '😚', 'Q': '🙂', 'R': '🤗', 'S': '🤩', 'T': '🤔',
  'U': '🤨', 'V': '😐', 'W': '😑', 'X': '😶', 'Y': '😏',
  'Z': '😒', '0': '0️⃣', '1': '1️⃣', '2': '2️⃣', '3': '3️⃣',
  '4': '4️⃣', '5': '5️⃣', '6': '6️⃣', '7': '7️⃣', '8': '8️⃣',
  '9': '9️⃣', ' ': '⬜'
}

const EMOJI_REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(EMOJI_MAP).map(([k, v]) => [v, k])
)

export const emojiEncoder: Encoder = {
  name: 'Emoji Encoding',
  type: 'emoji',
  category: 'CTF',
  encode(input: string): string {
    return input.toUpperCase().split('').map(c => EMOJI_MAP[c] || c).join('')
  },
  decode(input: string): string {
    const emojis = input.match(/[\p{Emoji}\u200d\ufe0f\u20e3\d️⃣⬜]+/gu) || []
    return emojis.map(e => EMOJI_REVERSE[e] || e).join('')
  },
  detect(input: string): number {
    if (input.length < 1) return 0
    const emojiPattern = /[\p{Emoji}\u200d\ufe0f\u20e3\d️⃣⬜]/gu
    const matches = input.match(emojiPattern) || []
    return Math.min(0.85, (matches.length * 2) / input.length)
  }
}

export const jwtEncoder: Encoder = {
  name: 'JWT',
  type: 'jwt',
  category: 'CTF',
  encode(input: string): string {
    try {
      // Accept JSON string as payload
      let payload: any
      try {
        payload = JSON.parse(input)
      } catch {
        payload = { data: input }
      }
      const header = { alg: 'HS256', typ: 'JWT' }
      const base64url = (obj: any) => btoa(JSON.stringify(obj))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
      const h = base64url(header)
      const p = base64url(payload)
      const signature = 'signature-placeholder'
      return `${h}.${p}.${signature}`
    } catch {
      throw new Error('Invalid input for JWT encoding')
    }
  },
  decode(input: string): string {
    try {
      const parts = input.split('.')
      if (parts.length !== 3) throw new Error('Invalid JWT')
      const header = JSON.parse(atob(parts[0].replace(/-/g, '+').replace(/_/g, '/')))
      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')))
      return JSON.stringify({ header, payload }, null, 2)
    } catch {
      throw new Error('Invalid JWT format')
    }
  },
  detect(input: string): number {
    if (input.length < 20) return 0
    if (!input.startsWith('eyJ')) return 0
    const parts = input.split('.')
    if (parts.length !== 3) return 0
    try {
      const header = JSON.parse(atob(parts[0].replace(/-/g, '+').replace(/_/g, '/')))
      if (header.alg && header.typ) return 0.9
    } catch {
      return 0
    }
    return 0
  }
}

export const kaomojiEncoder: Encoder = {
  name: 'Kaomoji',
  type: 'kaomoji',
  category: 'CTF',
  encode(input: string): string {
    const kaomojiMap: Record<string, string> = {
      'A': '(╲︶╲)', 'B': '|:)', 'C': '(·ω·)', 'D': '|:)',
      'E': '(￣▽￣)', 'F': '|_・)', 'G': '(｀・ω・´)', 'H': '|-)',
      'I': '(垍￣垍)', 'J': '|_・)', 'K': '|(; ・_・)', 'L': '|_',
      'M': '|( ·ω·)', 'N': '|:tekge:', 'O': '(・∀・)', 'P': '|:',
      'Q': '(╯°□°)╯', 'R': '|:-)', 'S': '(〓ω〓)', 'T': '|-',
      'U': '(￣へ￣)', 'V': '|v)', 'W': '|(KW)', 'X': '|><|',
      'Y': '|Y:', 'Z': '|_',
      '0': '(ﾟ∀ﾟ)', '1': '|_・)', '2': '(｀・ω・´)', '3': '彡ﾟ',
      '4': '|_)', '5': '( ・∀・)', '6': '|_・)', '7': '|三)',
      '8': '(8enefit)', '9': '|_・)', ' ': ' '
    }
    return input.toUpperCase().split('').map(c => kaomojiMap[c] || c).join(' ')
  },
  decode(_input: string): string {
    // Kaomoji is a one-way encoding (visual representation)
    return '(Kaomoji is a one-way visual encoding — cannot be reversed)'
  },
  detect(_input: string): number {
    // Kaomoji is encode-only; never auto-detect
    return 0
  }
}
