// Vertices are the integers 1..size. Index zero is deliberately unused.
export class Graph {
  constructor(size, edges = []) {
    if (!Number.isSafeInteger(size) || size < 1) throw new RangeError('Invalid graph size')
    this.size = size
    this.adj = Array.from({ length: size + 1 }, () => new Set())
    this.edgeCount = 0
    for (const [a, b] of edges) this.add(a, b)
  }

  friends(id) {
    if (!Number.isInteger(id) || id < 1 || id > this.size) throw new RangeError('Unknown user')
    return this.adj[id]
  }

  add(a, b) {
    const left = this.friends(a),
      right = this.friends(b)
    if (a === b) throw new RangeError('Self friendships are not allowed')
    if (left.has(b)) return false
    left.add(b)
    right.add(a)
    this.edgeCount++
    return true
  }
}

function rank(rows, usersExamined, relationshipsTraversed) {
  rows.sort((a, b) => b.count - a.count || a.id - b.id)
  return { rows, stats: { usersExamined, relationshipsTraversed, candidates: rows.length } }
}

// Baseline: enumerate every ID. Intersect each eligible person's set with N(target).
export function naive(graph, target) {
  const direct = graph.friends(target)
  const rows = []
  let visits = 0
  for (let id = 1; id <= graph.size; id++) {
    if (id === target || direct.has(id)) continue
    const neighbors = graph.adj[id]
    let mutual
    for (const friend of direct) {
      visits++
      if (neighbors.has(friend)) {
        mutual ??= []
        mutual.push(friend)
      }
    }
    if (mutual) rows.push({ id, count: mutual.length, mutual })
  }
  return rank(rows, graph.size, visits)
}

// Fixed-depth BFS. The direct set is the entire first frontier. Never expand level 2.
// Record each distinct length-two path, even when its endpoint was already seen.
export function bfs(graph, target) {
  const direct = graph.friends(target)
  const paths = new Map()
  let visits = direct.size
  for (const friend of direct) {
    for (const id of graph.adj[friend]) {
      visits++
      if (id === target || direct.has(id)) continue
      if (!paths.has(id)) paths.set(id, [])
      paths.get(id).push(friend)
    }
  }
  const rows = Array.from(paths, ([id, mutual]) => ({ id, count: mutual.length, mutual }))
  return rank(rows, direct.size + paths.size, visits)
}
