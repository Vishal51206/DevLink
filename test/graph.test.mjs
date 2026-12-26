import test from 'node:test'
import assert from 'node:assert/strict'
import { Graph, bfs, naive } from '../src/graph.mjs'

const samples = [
  [
    6,
    [
      [1, 2],
      [1, 3],
      [2, 4],
      [2, 5],
      [3, 4],
      [3, 6],
    ],
    [
      [4, 2, 3],
      [5, 2],
      [6, 3],
    ],
  ],
  [
    5,
    [
      [1, 2],
      [1, 3],
      [2, 3],
      [2, 4],
      [3, 4],
    ],
    [[4, 2, 3]],
  ],
  [
    8,
    [
      [1, 2],
      [1, 3],
      [2, 4],
      [2, 5],
      [3, 5],
      [3, 6],
      [4, 7],
      [5, 7],
      [6, 8],
    ],
    [
      [5, 2, 3],
      [4, 2],
      [6, 3],
    ],
  ],
  [
    5,
    [
      [1, 3],
      [3, 5],
      [3, 4],
      [3, 2],
      [5, 1],
    ],
    [
      [2, 3],
      [4, 3],
    ],
  ],
  [
    4,
    [
      [2, 3],
      [3, 4],
    ],
    [],
  ],
  [
    3,
    [
      [1, 2],
      [2, 3],
      [3, 1],
    ],
    [],
  ],
]
for (const [i, [n, edges, expected]] of samples.entries()) {
  test(
    [
      'PDF example 1',
      'PDF example 2',
      'PDF exercise: exclude third hop',
      'tie by ID',
      'isolated vertex',
      'clique',
    ][i],
    () => {
      const graph = new Graph(n, edges)
      for (const method of [naive, bfs]) {
        assert.deepEqual(
          method(graph, 1).rows,
          expected.map(([id, ...mutual]) => ({ id, mutual, count: mutual.length })),
        )
      }
    },
  )
}
test('simple undirected edges, validation and atomic rejection', () => {
  const graph = new Graph(3, [[1, 2]])
  assert.equal(graph.add(2, 1), false)
  assert.throws(() => graph.add(1, 1))
  assert.throws(() => graph.add(1, 5))
  assert.throws(() => bfs(graph, 0))
  assert.throws(() => naive(graph, 4))
  assert.deepEqual([...graph.friends(1)], [2])
  assert.equal(graph.edgeCount, 1)
})
test('work counters on PDF example 1', () => {
  const g = new Graph(...samples[0])
  assert.deepEqual(bfs(g, 1).stats, { usersExamined: 5, relationshipsTraversed: 8, candidates: 3 })
  assert.deepEqual(naive(g, 1).stats, { usersExamined: 6, relationshipsTraversed: 6, candidates: 3 })
})
test('same IDs, counts and intermediaries for every target on every 5-vertex graph', () => {
  for (let mask = 0; mask < 1024; mask++) {
    const graph = new Graph(5)
    let bit = 1
    for (let a = 1; a <= 5; a++)
      for (let b = a + 1; b <= 5; b++, bit *= 2) if (bit & mask) graph.add(a, b)
    for (let id = 1; id <= 5; id++) assert.deepEqual(bfs(graph, id).rows, naive(graph, id).rows)
  }
})
