import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Graph, naive } from '../src/graph.mjs'
import { people, edges } from '../src/people.mjs'
import { discover } from '../src/discovery.mjs'
import { api } from '../src/api.mjs'
const request = async (data, status = 200) => {
  const response = await api(
    new Request('http://localhost/api/discover', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  )
  assert.equal(response.status, status)
  return response.json()
}
const ids = (rows) => rows.map((row) => row.id)
const initial = new Graph(people.length, edges)
test('seed partitions 50 other developers into 10 friends, 30 mutuals and 10 available strangers', async () => {
  const d = await request({ target: 1 })
  assert.deepEqual(d.counts, { friends: 10, mutuals: 30, outside: 10 })
  assert.equal(d.order.length, 40)
  assert.deepEqual(d.order, [...ids(d.mutuals), ...ids(d.outside)])
  assert.equal(new Set([1, ...d.order, ...ids(d.friends)]).size, 51)
  assert.equal(initial.edgeCount, 127)
})
test('for all 51 viewers, mutual results match naive, outsiders are available with no paths, direct friends never leak', () => {
  for (const p of people) {
    const d = discover(initial, { target: p.id })
    const baseline = naive(initial, p.id).rows
    assert.deepEqual(d.mutuals, baseline)
    const banned = new Set([p.id, ...initial.friends(p.id), ...ids(baseline)])
    assert.deepEqual(new Set(ids(d.friends)), initial.friends(p.id))
    assert.deepEqual(
      new Set(ids(d.outside)),
      new Set(people.filter((v) => v.available && !banned.has(v.id)).map((v) => v.id)),
    )
    assert.ok(d.outside.every((r) => !r.count && !r.mutual.length))
  }
})
test('React and TypeScript find mutuals before strangers, preserving busy intermediaries', async () => {
  const d = await request({ target: 1, skills: ['REACT', 'TypeScript'], available: true })
  assert.deepEqual(d.order, [6, 11, 20, 36, 41, 42])
  assert.equal(d.mutuals[0].count, 6)
  assert.ok(d.mutuals[0].mutual.includes(5))
  assert.deepEqual(ids(d.friends), [26])
})
test('zero mutual skill matches fall through to a qualified stranger only', async () => {
  const d = await request({ target: 1, skills: ['Rust'] })
  assert.deepEqual(d.order, [51])
  assert.equal(d.mutuals.length, 0)
})
test('any skill, all skills, role and city use a consistent predicate', async () => {
  const d = await request({ target: 1, skills: ['React', 'Rust'], match: 'any' })
  assert.equal(d.order.length, 14)
  assert.equal((await request({ target: 1, skills: ['React', 'Rust'] })).order.length, 0)
  assert.deepEqual(
    (await request({ target: 1, q: 'react typescript', role: 'frontend developer', city: 'Mumbai' }))
      .order,
    [42],
  )
})
test('first hop additions promote a stranger and remove the direct friend', async () => {
  const d = await request({
    target: 1,
    additions: [
      [1, 6],
      [6, 1],
    ],
  })
  assert.deepEqual(d.counts, { friends: 11, mutuals: 30, outside: 9 })
  assert.ok(!d.order.includes(6))
  assert.deepEqual(d.mutuals.find((r) => r.id === 42).mutual, [6])
  assert.ok(!ids(d.outside).includes(42))
  assert.ok(ids((await request({ target: 1 })).outside).includes(42))
})
test('a new friend outside the network becomes a direct friend and no longer appears', async () => {
  const d = await request({ target: 1, additions: [[51, 1]] })
  assert.equal(d.friends.length, 11)
  assert.ok(!d.order.includes(51))
})
test('query endpoint and request validation', async () => {
  const r = await api(new Request('http://localhost/api/discover?skill=React&skill=TypeScript'))
  assert.deepEqual((await r.json()).order, [6, 11, 20, 36, 41, 42])
  for (const data of [
    { skills: 5 },
    { skills: [null] },
    { city: 3 },
    { match: 'bad' },
    { available: 1 },
    { additions: [[1, 1]] },
    { graph: { size: 2 } },
  ])
    await request({ target: 1, ...data }, 400)
  await request({ target: 52 }, 404)
})

test('typed skill names are exact, even when names overlap or consist of multiple words', async () => {
  for (const skill of ['Go', 'Java', 'SQL', 'Spring Boot', 'Tailwind CSS']) {
    const queried = await request({ target: 1, q: skill.toLowerCase() })
    const checked = await request({ target: 1, skills: [skill] })
    assert.deepEqual(queried, checked)
  }
  assert.deepEqual((await request({ target: 1, q: 'Anan react' })).order, [6])
})
