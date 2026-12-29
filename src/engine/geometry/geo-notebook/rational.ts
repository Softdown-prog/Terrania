// Geo Notebook — Rodrigo Lopes (Softdown / Softload). Copyright © 2026 Rodrigo Lopes.
// Adaptação TypeScript, upstream 9fc102f824bb15d71ed4e852fff206ffd08f4799. Veja LICENSE.md.
export type Rational = {n: bigint, d: bigint}

/** @param {unknown} ok @returns {asserts ok} */
export function requireInput(ok: unknown, code = 'invalid_input'): asserts ok {
  if (!ok) throw new RangeError(code)
}

/** @returns {Rational} */
function reduce(n: bigint, d: bigint): Rational {
  requireInput(d !== 0n, 'zero_denominator')
  if (d < 0n) return reduce(-n, -d)
  let a = n < 0n ? -n : n
  let b = d
  while (b) [a, b] = [b, a % b]
  return { n: n / a, d: d / a }
}

/** @param {unknown} input */
export function parse(input: unknown): Rational {
  requireInput(typeof input === 'string' && /^-?[0-9]{1,128}(\/-?[0-9]{1,128})?$/.test(input), 'invalid_rational')
  const [n, d = '1'] = input.split('/')
  requireInput(n !== undefined, 'invalid_rational')
  return reduce(BigInt(n), BigInt(d))
}

/** @param {Rational} a */
export const format = (a: Rational) => a.d === 1n ? String(a.n) : a.n + '/' + a.d
export const add = (a: Rational, b: Rational) => reduce(a.n * b.d + b.n * a.d, a.d * b.d)
export const sub = (a: Rational, b: Rational) => reduce(a.n * b.d - b.n * a.d, a.d * b.d)
export const mul = (a: Rational, b: Rational) => reduce(a.n * b.n, a.d * b.d)
export function div(a: Rational, b: Rational) {
  requireInput(b.n !== 0n, 'division_by_zero')
  return reduce(a.n * b.d, a.d * b.n)
}
export function compare(a: Rational, b: Rational) {
  const delta = a.n * b.d - b.n * a.d
  return delta === 0n ? 0 : delta < 0n ? -1 : 1
}
