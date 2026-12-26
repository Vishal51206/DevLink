import test, { before, after } from 'node:test'
import assert from 'node:assert/strict'
import { server } from '../server.mjs'
const app = server()
let base
before(async () => {
  await new Promise((resolve) => app.listen(0, '127.0.0.1', resolve))
  base = 'http://127.0.0.1:' + app.address().port + '/api/'
})
after(() => app.close())
const post = (data) =>
  fetch(base + 'recommendations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
test('network and health', async () => {
  assert.equal((await (await fetch(base + 'health')).json()).ok, true)
  assert.equal((await (await fetch(base + 'network')).json()).people.length, 51)
})
test('GET rankings and POST custom graph', async () => {
  const data = await (await fetch(base + 'users/1/recommendations?algorithm=both')).json()
  assert.equal(data.identical, true)
  assert.deepEqual(data.bfs.rows[0], { id: 6, count: 6, mutual: [2, 3, 4, 5, 26, 27] })
  const custom = await (
    await post({
      target: 1,
      graph: {
        size: 3,
        edges: [
          [1, 2],
          [2, 3],
        ],
      },
      algorithm: 'naive',
    })
  ).json()
  assert.deepEqual(custom.naive.rows, [{ id: 3, count: 1, mutual: [2] }])
})
test('new connections rerank both endpoints without altering the seed', async () => {
  for (const [target, friend] of [
    [1, 6],
    [6, 1],
  ]) {
    const result = await (await post({ target, additions: [[1, 6]], algorithm: 'both' })).json()
    assert.ok(result.identical && result.friends.includes(friend))
    assert.ok(!result.bfs.rows.some((r) => r.id === friend))
    if (target === 1) assert.ok(result.bfs.rows.some((r) => r.id === 42))
    assert.ok(!(await (await post({ target })).json()).friends.includes(friend))
  }
})
test('validation and isolated profile', async () => {
  for (const body of [
    {},
    { target: '1' },
    { target: 1, algorithm: 'bad' },
    { target: 1, additions: [[1, 1]] },
    { target: 1, graph: { size: 1001, edges: [] } },
    { target: 1, graph: { size: 4, edges: [[1, 7]] } },
  ])
    assert.equal((await post(body)).status, 400)
  assert.equal((await post({ target: 999 })).status, 404)
  assert.equal((await fetch(base + 'recommendations')).status, 405)
  assert.deepEqual((await (await post({ target: 51 })).json()).bfs.rows, [])
})
test('React discovery uses exact skills and preserves the original mutual count order', async () => {
  const result = await (await fetch(base + 'users/1/recommendations?algorithm=both&skill=react')).json()
  assert.deepEqual(
    result.bfs.rows.map((row) => row.id),
    [6, 7, 11, 16, 20, 32, 12, 36, 23, 41],
  )
  assert.deepEqual(result.bfs.rows, result.naive.rows)
  assert.equal(result.bfs.stats.candidates, 30)
  const filtered = await (await post({ target: 1, skill: 'React', available: true })).json()
  assert.deepEqual(
    filtered.bfs.rows.map((row) => row.id),
    [6, 7, 11, 16, 20, 32, 36, 41],
  )
  const java = await (await post({ target: 1, skill: 'Java' })).json()
  assert.deepEqual(
    java.bfs.rows.map((row) => row.id),
    [9, 33, 25],
  )
})
test('portfolio filters never apply to custom graphs', async () => {
  assert.equal((await post({ target: 1, graph: { size: 2, edges: [] }, skill: 'React' })).status, 400)
  assert.equal((await post({ target: 1, available: 'true' })).status, 400)
  const filtered = await (await post({ target: 1, q: 'Ananya' })).json()
  assert.equal(filtered.bfs.matches, 1)
})
test('the runnable package serves the complete offline client', async () => {
  for (const [path, mime] of [
    ['/', 'text/html'],
    ['/app.js', 'text/javascript'],
    ['/app.css', 'text/css'],
    ['/people.webp', 'image/webp'],
    ['/profiles.webp', 'image/webp'],
    ['/discover.webp', 'image/webp'],
    ['/inter.woff2', 'font/woff2'],
    ['/favicon.svg', 'image/svg+xml'],
  ]) {
    const r = await fetch(new URL(path, base))
    assert.equal(r.status, 200)
    assert.ok(r.headers.get('content-type').startsWith(mime))
    assert.ok((await r.arrayBuffer()).byteLength > 250)
  }
  assert.equal((await fetch(new URL('/src/api.mjs', base))).status, 404)
})
test('benchmark download includes all five datasets and all five runs', async () => {
  const r = await (await fetch(base + 'benchmarks')).json()
  assert.equal(r.queriesPerRun, 100)
  assert.equal(r.datasets.length, 5)
  for (const d of r.datasets) {
    assert.equal(d.identical, true)
    assert.equal(d.naive.runs.length, 5)
    assert.equal(d.bfs.runs.length, 5)
    assert.equal(d.bfs.candidates, d.naive.candidates)
    assert.equal(d.naive.users, d.n)
  }
})
