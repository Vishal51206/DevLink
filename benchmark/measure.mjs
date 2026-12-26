import { performance } from 'node:perf_hooks'
import { bfs, naive } from '../src/graph.mjs'
import { generate, targets } from './generate.mjs'

const [method, n, m] = process.argv.slice(2)
const query = method === 'bfs' ? bfs : naive
const network = generate(+n, +m)
const rankings = [],
  runs = []
let isolated = 0,
  low = 0,
  maxDegree = 0
for (let i = 1; i <= network.size; i++) {
  const degree = network.adj[i].size
  if (degree === 0) isolated++
  if (degree > 0 && degree <= 2) low++
  maxDegree = Math.max(maxDegree, degree)
}
for (const id of targets(+n, 10).slice(0, 10)) query(network, id)
for (let i = 0; i < 5; i++) {
  const ids = targets(+n, i)
  let ms = 0,
    users = 0,
    relationships = 0,
    candidates = 0
  for (const id of ids) {
    const start = performance.now()
    const { rows, stats } = query(network, id)
    ms += performance.now() - start
    users += stats.usersExamined
    relationships += stats.relationshipsTraversed
    candidates += stats.candidates
    rankings.push([id, rows])
  }
  runs.push({
    ms: ms / ids.length,
    users: users / ids.length,
    relationships: relationships / ids.length,
    candidates: candidates / ids.length,
  })
}
const peakMB = (process.resourceUsage().maxRSS * 1024) / 1e6
process.stdout.write(JSON.stringify({ runs, peakMB, rankings, isolated, low, maxDegree }))
