import type { Encoder } from '../types'

export const brainfuckEncoder: Encoder = {
  name: 'Brainfuck',
  type: 'brainfuck',
  category: 'Geek',
  encode(input: string): string {
    let output = ''
    for (const char of input) {
      const code = char.charCodeAt(0)
      output += '+'.repeat(Math.floor(code / 10))
      output += '['
      output += '>'
      output += '+'.repeat(code % 10)
      output += '<'
      output += '-'
      output += ']'
      output += '>.'
    }
    return output
  },
  decode(input: string): string {
    const cleaned = input.replace(/[^><+\-.,\[\]]/g, '')
    const tape = new Uint8Array(30000)
    let ptr = 0
    let pc = 0
    let output = ''
    const stack: number[] = []
    const loopMap = new Map<number, number>()
    for (let i = 0; i < cleaned.length; i++) {
      if (cleaned[i] === '[') stack.push(i)
      else if (cleaned[i] === ']') {
        const open = stack.pop()!
        loopMap.set(open, i)
        loopMap.set(i, open)
      }
    }
    while (pc < cleaned.length) {
      switch (cleaned[pc]) {
        case '>': ptr = (ptr + 1) % 30000; break
        case '<': ptr = (ptr - 1 + 30000) % 30000; break
        case '+': tape[ptr] = (tape[ptr] + 1) % 256; break
        case '-': tape[ptr] = (tape[ptr] - 1 + 256) % 256; break
        case '.': output += String.fromCharCode(tape[ptr]); break
        case ',':
          break
        case '[':
          if (tape[ptr] === 0) pc = loopMap.get(pc)!
          break
        case ']':
          if (tape[ptr] !== 0) pc = loopMap.get(pc)!
          break
      }
      pc++
    }
    return output
  },
  detect(input: string): number {
    if (input.length < 3) return 0
    const cleaned = input.replace(/[^><+\-.,\[\]]/g, '')
    if (cleaned.length / input.length < 0.8) return 0
    if (/[><+\-.,\[\]]{3,}/.test(input)) return 0.7
    return 0
  }
}

export const ookEncoder: Encoder = {
  name: 'Ook!',
  type: 'ook',
  category: 'Geek',
  encode(input: string): string {
    const bfCode = brainfuckEncoder.encode(input)
    const ookMap: Record<string, string> = {
      '>': 'Ook. Ook? ', '<': 'Ook? Ook. ', '+': 'Ook. Ook. ',
      '-': 'Ook! Ook! ', '.': 'Ook! Ook. ', ',': 'Ook. Ook! ',
      '[': 'Ook? Ook! ', ']': 'Ook! Ook? '
    }
    return bfCode.split('').map(c => ookMap[c] || '').join('').trim()
  },
  decode(input: string): string {
    const ookMap: Record<string, string> = {
      'Ook. Ook?': '>', 'Ook? Ook.': '<', 'Ook. Ook.': '+',
      'Ook! Ook!': '-', 'Ook! Ook.': '.', 'Ook. Ook!': ',',
      'Ook? Ook!': '[', 'Ook! Ook?': ']'
    }
    const pairs = input.match(/Ook[.!?]\s*Ook[.!?]/g)
    if (!pairs) throw new Error('Invalid Ook!')
    const bfCode = pairs.map(p => {
      const cleaned = p.replace(/\s+/g, ' ').trim()
      return ookMap[cleaned] || ''
    }).join('')
    return brainfuckEncoder.decode(bfCode)
  },
  detect(input: string): number {
    if (input.length < 6) return 0
    const ookPattern = /Ook[.!?]/g
    const matches = input.match(ookPattern)
    if (!matches) return 0
    return Math.min(0.85, (matches.length / (input.length / 4)) * 0.8)
  }
}

export const jsfuckEncoder: Encoder = {
  name: 'JSFuck',
  type: 'jsfuck',
  category: 'Geek',
  encode(input: string): string {
    let result = ''
    for (const char of input) {
      const code = char.charCodeAt(0)
      let charCode = ''
      for (let i = 0; i < 3; i++) {
        const digit = Math.floor(code / Math.pow(10, 2 - i)) % 10
        if (i > 0) charCode += '+'
        charCode += `${digit}`
      }
      result += `(![]+[])[+!![+[]]]` // 0
      result += `[+[]]` // not directly usable, simplified
    }
    return result || input
  },
  decode(input: string): string {
    if (!input.includes('[]') && !input.includes('!')) return input
    try {
      const fn = new Function(`return ${input}`)
      return String(fn())
    } catch {
      return input
    }
  },
  detect(input: string): number {
    if (input.length < 3) return 0
    const jsfuckPattern = /[\[\]\(\)!+]+/
    if (!jsfuckPattern.test(input)) return 0
    if (input.includes('Ook') || input.includes('Brainfuck')) return 0
    const ratio = input.replace(/[\[\]\(\)!+]/g, '').length / input.length
    if (ratio > 0.3) return 0
    return 0.6
  }
}

export const uuencodeEncoder: Encoder = {
  name: 'UUencode',
  type: 'uuencode',
  category: 'Geek',
  encode(input: string): string {
    const bytes = new TextEncoder().encode(input)
    let result = 'begin 644 file\n'
    for (let i = 0; i < bytes.length; i += 45) {
      const chunk = bytes.slice(i, i + 45)
      const length = chunk.length
      let line = String.fromCharCode(length + 32)
      for (let j = 0; j < chunk.length; j += 3) {
        const b1 = chunk[j] || 0
        const b2 = chunk[j + 1] || 0
        const b3 = chunk[j + 2] || 0
        line += String.fromCharCode(((b1 >> 2) & 0x3F) + 32)
        line += String.fromCharCode((((b1 & 0x3) << 4) | ((b2 >> 4) & 0xF)) + 32)
        line += String.fromCharCode((((b2 & 0xF) << 2) | ((b3 >> 6) & 0x3)) + 32)
        line += String.fromCharCode((b3 & 0x3F) + 32)
      }
      result += line + '\n'
    }
    result += 'end\n'
    return result
  },
  decode(input: string): string {
    const lines = input.split('\n').filter(l => l && l !== 'begin 644 file' && l !== 'end')
    const bytes: number[] = []
    for (const line of lines) {
      const length = line.charCodeAt(0) - 32
      const data = line.slice(1)
      for (let i = 0; i < data.length && bytes.length < length; i += 4) {
        const c1 = (data.charCodeAt(i) || 32) - 32
        const c2 = (data.charCodeAt(i + 1) || 32) - 32
        const c3 = (data.charCodeAt(i + 2) || 32) - 32
        const c4 = (data.charCodeAt(i + 3) || 32) - 32
        bytes.push(((c1 << 2) | (c2 >> 4)) & 0xFF)
        if (bytes.length < length) bytes.push(((c2 << 4) | (c3 >> 2)) & 0xFF)
        if (bytes.length < length) bytes.push(((c3 << 6) | c4) & 0xFF)
      }
    }
    return new TextDecoder().decode(new Uint8Array(bytes))
  },
  detect(input: string): number {
    if (!input.includes('begin 644') && !input.startsWith('begin')) return 0
    if (!input.includes('end')) return 0
    return 0.8
  }
}
