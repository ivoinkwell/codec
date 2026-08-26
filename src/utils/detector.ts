import { allEncoders, encoderMap } from './encoders'
import type { EncodingResult, EncodingChain, EncodingStep, Encoder } from './types'

const DEBUG = false

function debugLog(...args: any[]) {
  if (DEBUG) console.log('[Codec]', ...args)
}

export function detectEncodings(input: string): EncodingResult[] {
  if (!input || input.trim().length === 0) return []

  const results: EncodingResult[] = []

  for (const encoder of allEncoders) {
    try {
      const confidence = encoder.detect(input)
      debugLog(`${encoder.type}: confidence=${confidence.toFixed(2)}`)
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
    } catch (e) {
      debugLog(`${encoder.type}: decode failed`, e)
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

export function getEncoderInfo(type: string): Encoder | undefined {
  return encoderMap.get(type)
}

/**
 * Get all encoders grouped by category.
 * Returns a map of category name -> array of Encoder objects.
 */
export function getAllCategories(): Record<string, Encoder[]> {
  const categories: Record<string, Encoder[]> = {}
  for (const encoder of allEncoders) {
    if (!categories[encoder.category]) {
      categories[encoder.category] = []
    }
    categories[encoder.category].push(encoder)
  }
  return categories
}
