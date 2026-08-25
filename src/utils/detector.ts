import { allEncoders, encoderMap } from './encoders'
import type { EncodingResult, EncodingChain, EncodingStep } from './types'

export function detectEncodings(input: string): EncodingResult[] {
  if (!input || input.trim().length === 0) return []

  const results: EncodingResult[] = []

  for (const encoder of allEncoders) {
    try {
      const confidence = encoder.detect(input)
      if (confidence > 0.1) {
        const decoded = encoder.decode(input)
        if (decoded && decoded !== input) {
          results.push({
            type: encoder.type,
            label: encoder.name,
            decoded,
            confidence
          })
        }
      }
    } catch {
      continue
    }
  }

  results.sort((a, b) => b.confidence - a.confidence)
  return results
}

export function decodeWith(input: string, type: string, options?: Record<string, string>): string {
  const encoder = encoderMap.get(type)
  if (!encoder) throw new Error(`Unknown encoding type: ${type}`)
  return encoder.decode(input, options)
}

export function encodeWith(input: string, type: string, options?: Record<string, string>): string {
  const encoder = encoderMap.get(type)
  if (!encoder) throw new Error(`Unknown encoding type: ${type}`)
  return encoder.encode(input, options)
}

export function analyzeChain(input: string, maxDepth: number = 5): EncodingChain {
  const steps: EncodingStep[] = []
  let current = input
  const visited = new Set<string>()

  for (let i = 0; i < maxDepth; i++) {
    if (visited.has(current)) break
    visited.add(current)

    const results = detectEncodings(current)
    if (results.length === 0) break

    const best = results[0]
    if (best.confidence < 0.3) break

    steps.push({
      type: best.type,
      label: best.label,
      input: current,
      output: best.decoded
    })

    current = best.decoded
  }

  return {
    steps,
    final: current
  }
}

export function getEncoderInfo(type: string) {
  return encoderMap.get(type)
}

export function getAllCategories(): Record<string, { name: string; type: string }[]> {
  const categories: Record<string, { name: string; type: string }[]> = {}
  for (const encoder of allEncoders) {
    if (!categories[encoder.category]) {
      categories[encoder.category] = []
    }
    categories[encoder.category].push({ name: encoder.name, type: encoder.type })
  }
  return categories
}
