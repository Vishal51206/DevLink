import { Graph } from '../src/graph.mjs'

export const sizes = [
  [1000, 3000],
  [10000, 30000],
  [50000, 200000],
  [100000, 500000],
  [500000, 2000000],
]
// Deterministic Mulberry32 draws keep both process runs on the same inputs.
function random(seed) {
  return () => {
    let x = (seed += 0x6d2b79f5)
    x = Math.imul(x ^ (x >>> 15), x | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

export function generate(n, m) {
  const network = new Graph(n)
  const draw = random(n + 219)
  // Four disconnected regions. Local circles overlap. Extra links favour a
  // small fraction of hubs. Reserve the last 1% of each region as isolates.
  const width = n / 4,
    active = Math.floor(width * 0.99)
  const hubs = Math.max(1, Math.floor(active / 100))
  while (network.edgeCount < m) {
    const start = 1 + width * Math.floor(draw() * 4)
    const a = Math.floor(draw() * active)
    const kind = draw()
    const b =
      kind < 0.52
        ? (a + 1 + Math.floor(draw() * 16)) % active
        : kind < 0.76
          ? Math.floor(draw() * hubs)
          : Math.floor(draw() * active)
    if (a !== b) network.add(start + a, start + b)
  }
  return network
}

export function targets(n, rep) {
  const draw = random(n * 31 + 93 + rep)
  const ids = new Set()
  while (ids.size < 100) ids.add(1 + Math.floor(draw() * n))
  return [...ids]
}
