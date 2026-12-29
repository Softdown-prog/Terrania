// Geo Notebook — Rodrigo Lopes (Softdown / Softload). Copyright © 2026 Rodrigo Lopes.
// Adaptação TypeScript, upstream 9fc102f824bb15d71ed4e852fff206ffd08f4799. Veja LICENSE.md.
// Integer square root by descending integer Newton iterations.
// Start at a power of two above sqrt(n), determined from its bit length.
export function integerRoot(n: bigint): bigint {
  if (n < 0n) throw new RangeError('negative_radicand')
  if (n < 2n) return n
  let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2))
  for (;;) {
    const y = (x + n / x) / 2n
    if (y >= x) return x
    x = y
  }
}
