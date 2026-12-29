// Geo Notebook — Rodrigo Lopes (Softdown / Softload). Copyright © 2026 Rodrigo Lopes.
// Adaptação TypeScript, upstream 9fc102f824bb15d71ed4e852fff206ffd08f4799. Veja LICENSE.md.
import * as q from './rational.ts'
import {integerRoot} from './roots.ts'

export function readRadicands(input: unknown) {
  q.requireInput(Array.isArray(input) && input.length <= 64, 'invalid_radical_list')
  return Array.from(input, value => {
    const radicand = q.parse(value)
    q.requireInput(radicand.n >= 0n, 'negative_radicand')
    return radicand
  })
}

export function readPrecision(bits: number) {
  q.requireInput(Number.isInteger(bits) && bits >= 1 && bits <= 4096, 'invalid_precision_budget')
  return bits
}

function rationalRoot(value: q.Rational): q.Rational | null {
  const n = integerRoot(value.n), d = integerRoot(value.d)
  return n*n === value.n && d*d === value.d ? {n,d} : null
}

// Collapse identical radicands first, then group the remaining ones
// by rational-square ratios. No prime factorization is needed.
function normalForm(left: q.Rational[], right: q.Rational[], steps: unknown[]) {
  const counts = new Map<string, {value: q.Rational, count: bigint}>()
  for (const [values, sign] of [[left,1n],[right,-1n]] as const) {
    for (const value of values) {
      if (!value.n) continue
      const key = q.format(value)
      const row = counts.get(key) ?? {value,count:0n}
      row.count += sign
      counts.set(key,row)
    }
  }
  const terms = [...counts.values()].filter(t => t.count !== 0n)
    .sort((a,b) => q.compare(a.value,b.value))
  const groups: {base: q.Rational, coefficient: q.Rational}[] = []
  const assignments: {radicand: string, count: string, base: string, factor: string}[] = []
  for (const {value,count} of terms) {
    let group: (typeof groups)[number] | undefined, factor: q.Rational | null = null
    for (const candidate of groups) {
      factor = rationalRoot(q.div(value,candidate.base))
      if (factor !== null) {
        group = candidate
        break
      }
    }
    if (!group) {
      factor = {n:1n,d:1n}
      group = {base:value,coefficient:{n:0n,d:1n}}
      groups.push(group)
    }
    if (factor === null) throw new Error('invalid_radical_factor')
    const signedCount = {n:count,d:1n}
    group.coefficient = q.add(group.coefficient,q.mul(signedCount,factor))
    assignments.push({
      radicand:q.format(value), count:String(count),
      base:q.format(group.base), factor:q.format(factor)
    })
  }
  const active = groups.filter(g => g.coefficient.n !== 0n)
  steps.push({assignments, normalForm:active.map(g => ({
    base:q.format(g.base), coefficient:q.format(g.coefficient)
  }))})
  return active
}

// A positive component sqrt(value) is bracketed by consecutive
// multiples of 2^-bits, unless it lies exactly on the dyadic grid.
function bracket(value: q.Rational, bits: number) {
  const numerator = value.n << BigInt(2*bits)
  const floor = integerRoot(numerator / value.d)
  const exact = floor*floor*value.d === numerator
  return {floor, ceiling:exact ? floor : floor+1n}
}

/**
 * Certified interval for sqrt(value), value a nonnegative rational:
 * lower <= sqrt(value) <= upper, with upper - lower <= 2^-bits.
 * Endpoints are exact rationals on the dyadic grid.
 */
export function sqrtInterval(value: q.Rational, bits: number) {
  const {floor, ceiling} = bracket(value, bits)
  const scale = {n:1n, d:1n << BigInt(bits)}
  return {
    lower: q.mul({n:floor, d:1n}, scale),
    upper: q.mul({n:ceiling, d:1n}, scale)
  }
}

/**
 * Compare two arrays of parsed nonnegative rationals under square roots.
 * maxBits must be validated with readPrecision before calling.
 * Returns -1, 0, 1, or null when the interval still contains zero.
 * steps records the identities and integer inequalities to replay the result.
 */
export function compareRadicalSums(left: q.Rational[], right: q.Rational[], maxBits: number, steps: unknown[] = []): -1 | 0 | 1 | null {
  const groups = normalForm(left,right,steps)
  if (!groups.length) return 0
  const components = groups.map(({base,coefficient}) => ({
    sign:coefficient.n < 0n ? -1 : 1,
    squared:q.mul(base,q.mul(coefficient,coefficient))
  }))
  let bits = Math.min(8,maxBits)
  for (;;) {
    let lower = 0n, upper = 0n
    const bounds = components.map(({sign,squared}) => {
      const {floor,ceiling} = bracket(squared,bits)
      if (sign > 0) {
        lower += floor
        upper += ceiling
      } else {
        lower -= ceiling
        upper -= floor
      }
      return {sign, squared:q.format(squared), floor:String(floor), ceiling:String(ceiling)}
    })
    steps.push({bits, lower:String(lower), upper:String(upper), bounds})
    if (lower > 0n) return 1
    if (upper < 0n) return -1
    if (lower === 0n && upper === 0n) return 0
    if (bits === maxBits) return null
    bits = Math.min(bits*2,maxBits)
  }
}
