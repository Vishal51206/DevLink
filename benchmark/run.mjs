import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { writeFileSync } from 'node:fs'
import os from 'node:os'
import assert from 'node:assert/strict'
import { sizes } from './generate.mjs'

const script = fileURLToPath(new URL('./measure.mjs', import.meta.url))
const report = {
  node: process.version,
  cpu: os.cpus()[0].model,
  platform: process.platform,
  repeats: 5,
  queriesPerRun: 100,
  datasets: [],
}
function measure(name, n, m) {
  const data = JSON.parse(
    execFileSync(process.execPath, ['--max-old-space-size=4096', script, name, n, m], {
      maxBuffer: 256 * 1024 * 1024,
    }),
  )
  const summary = { peakMB: data.peakMB, runs: data.runs }
  for (const key of Object.keys(data.runs[0]))
    summary[key] = data.runs.reduce((sum, r) => sum + r[key], 0) / data.runs.length
  console.log(n, name, summary.ms, 'ms per query')
  return { ...data, summary }
}
for (const [n, m] of sizes) {
  const naive = measure('naive', n, m),
    bfs = measure('bfs', n, m)
  assert.deepEqual(naive.rankings, bfs.rankings, 'Rankings or paths differ at ' + n)
  const { isolated, low, maxDegree } = bfs
  report.datasets.push({
    n,
    m,
    isolated,
    low,
    maxDegree,
    naive: naive.summary,
    bfs: bfs.summary,
    identical: true,
  })
}
writeFileSync(new URL('./results.json', import.meta.url), JSON.stringify(report, null, 2) + '\n')
console.log('All 2,500 paired queries matched including mutual IDs.')
