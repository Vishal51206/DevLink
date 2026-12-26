import { discover } from './discovery.mjs'
import { Graph, bfs, naive } from './graph.mjs'
import { people, edges } from './people.mjs'

const fail = (message, status = 400) => {
  throw Object.assign(new Error(message), { status })
}
const json = (data, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })

function validateEdges(pairs, size) {
  if (!Array.isArray(pairs) || pairs.length > 4000) fail('Expected at most 4000 edge pairs')
  for (const pair of pairs) {
    if (
      !Array.isArray(pair) ||
      pair.length !== 2 ||
      pair.some((v) => !Number.isInteger(v) || v < 1 || v > size) ||
      pair[0] === pair[1]
    ) {
      fail('Each edge must join two different IDs from 1 to size')
    }
  }
  return pairs
}

function search(body) {
  if (body.graph !== undefined) fail('Use the recommendations endpoint for custom graphs')
  if (!Number.isInteger(body.target)) fail('Expected an integer target')
  if (body.target < 1 || body.target > people.length) fail('User not found', 404)
  const network = new Graph(people.length, edges)
  const changes = body.additions === undefined ? [] : body.additions
  for (const [a, b] of validateEdges(changes, people.length)) network.add(a, b)
  return discover(network, body)
}

function recommend({
  target,
  algorithm = 'bfs',
  graph,
  additions = [],
  skill = '',
  q = '',
  available = false,
}) {
  if (!['bfs', 'naive', 'both'].includes(algorithm)) fail('Choose bfs, naive or both')
  const size = graph === undefined ? people.length : graph?.size
  if (!Number.isInteger(size) || size < 1 || size > 1000) fail('Graph size must be 1 to 1000')
  if (!Number.isInteger(target)) fail('Expected an integer target')
  if (target < 1 || target > size) fail('User not found', 404)
  const network = new Graph(size, graph ? validateEdges(graph.edges, size) : edges)
  for (const [a, b] of validateEdges(additions, size)) network.add(a, b)
  const result = {
    target,
    algorithm,
    size,
    friendships: network.edgeCount,
    friends: [...network.friends(target)],
  }
  if (algorithm !== 'naive') result.bfs = bfs(network, target)
  if (algorithm !== 'bfs') result.naive = naive(network, target)
  if (algorithm === 'both')
    result.identical = JSON.stringify(result.naive.rows) === JSON.stringify(result.bfs.rows)
  if (
    typeof skill !== 'string' ||
    typeof q !== 'string' ||
    typeof available !== 'boolean' ||
    q.length > 100 ||
    skill.length > 50
  )
    fail('Invalid search filters')
  if (graph && (skill || q || available)) fail('Profile filters require the developer directory')
  // Preserve the full-graph ranking and counters. Apply the same eligibility
  // predicate to both outputs, including when their rankings are compared.
  const query = q.trim().toLowerCase(),
    wanted = skill.trim().toLowerCase()
  for (const method of [result.bfs, result.naive]) {
    if (!method || graph) continue
    method.rows = method.rows.filter(({ id }) => {
      const p = people[id - 1]
      return (
        (!available || p.available) &&
        (!wanted || p.skills.some((s) => s.toLowerCase() === wanted)) &&
        (!query || [p.name, p.role, p.city, ...p.skills].some((s) => s.toLowerCase().includes(query)))
      )
    })
    method.matches = method.rows.length
  }
  return result
}

// Shared Fetch API handler. Local HTTP and the hosted app call this same module.
export async function api(request, benchmarks) {
  const url = new URL(request.url),
    path = url.pathname
  const method = (expected) => {
    if (request.method !== expected) fail('Use ' + expected, 405)
  }
  try {
    if (path === '/api/health') {
      method('GET')
      return json({ ok: true })
    }
    if (path === '/api/network') {
      method('GET')
      return json({ people, edges })
    }
    if (path === '/api/benchmarks') {
      method('GET')
      return json(benchmarks)
    }
    const match = path.match(/^\/api\/users\/(\d+)\/recommendations$/)
    if (match) {
      method('GET')
      const params = url.searchParams
      if (params.has('available') && !['true', 'false'].includes(params.get('available')))
        fail('Use true or false')
      return json(
        recommend({
          target: Number(match[1]),
          algorithm: params.get('algorithm') ?? 'bfs',
          q: params.get('q') || '',
          skill: params.get('skill') || '',
          available: params.get('available') === 'true',
        }),
      )
    }
    if (path === '/api/discover' && request.method === 'GET') {
      const p = url.searchParams
      if (p.has('available') && !['true', 'false'].includes(p.get('available')))
        fail('Use true or false')
      return json(
        search({
          target: Number(p.get('target') ?? 1),
          q: p.get('q') ?? '',
          skills: p.getAll('skill'),
          city: p.get('city') ?? '',
          role: p.get('role') ?? '',
          match: p.get('match') ?? 'all',
          available: p.get('available') === 'true',
        }),
      )
    }
    if (path === '/api/recommendations' || path === '/api/discover') {
      method('POST')
      if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json')
        fail('Send application/json', 415)
      const text = await request.text()
      if (text.length > 131072) fail('Payload too large', 413)
      let body
      try {
        body = JSON.parse(text)
      } catch {
        fail('Invalid JSON')
      }
      if (!body || typeof body !== 'object' || Array.isArray(body)) fail('Expected a JSON object')
      return json(path === '/api/discover' ? search(body) : recommend(body))
    }
    fail('Unknown endpoint', 404)
  } catch (error) {
    return json({ error: error.status ? error.message : 'Unexpected error' }, error.status || 500)
  }
}
