import test from 'node:test'
import assert from 'node:assert/strict'
import { generate, targets } from '../benchmark/generate.mjs'
import { bfs } from '../src/graph.mjs'

test('small benchmark has exact edges, isolates, hubs, shared paths and separated regions', () => {
  const g = generate(1000, 3000)
  assert.equal(g.edgeCount, 3000)
  const degree = g.adj.slice(1).map((s) => s.size)
  assert.equal(Math.min(...degree), 0)
  assert.ok(degree.includes(1))
  assert.ok(Math.max(...degree) > 50)
  for (let u = 1; u <= g.size; u++) {
    for (const v of g.friends(u)) {
      assert.ok(g.friends(v).has(u))
      assert.equal(Math.floor((u - 1) / 250), Math.floor((v - 1) / 250))
    }
  }
  assert.ok(targets(1000, 1).some((id) => bfs(g, id).rows.some((r) => r.count > 1)))
})
test('same seed gives the same distinct random targets in each algorithm process', () => {
  for (let i = 0; i < 5; i++) {
    const a = targets(500000, i)
    assert.deepEqual(a, targets(500000, i))
    assert.equal(new Set(a).size, 100)
    assert.ok(a.every((id) => id >= 1 && id <= 500000))
    assert.notDeepEqual(a, targets(500000, i + 1))
  }
})
