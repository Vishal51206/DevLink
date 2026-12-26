import { readFileSync, writeFileSync } from 'node:fs'
const { datasets } = JSON.parse(readFileSync(new URL('./results.json', import.meta.url)))
const csv = [
  'users,friendships,algorithm,run,mean_ms,mean_users_examined,mean_relationships_traversed,mean_unique_candidates,process_peak_MB,identical',
]
for (const d of datasets)
  for (const name of ['naive', 'bfs']) {
    d[name].runs.forEach((r, i) =>
      csv.push(
        [
          d.n,
          d.m,
          name,
          i + 1,
          r.ms,
          r.users,
          r.relationships,
          r.candidates,
          d[name].peakMB,
          d.identical,
        ].join(','),
      ),
    )
  }
writeFileSync(new URL('./runs.csv', import.meta.url), csv.join('\n') + '\n')
let svg =
  '<svg width="1100" height="396" viewBox="0 0 1100 396" xmlns="http://www.w3.org/2000/svg" font-family="Arial,sans-serif" fill="#202142"><rect width="1100" height="396" fill="#fafaff"/>'
const label = (x, y, s, size = 14, align = 'middle') =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" font-size="' +
  size +
  '" text-anchor="' +
  align +
  '">' +
  s +
  '</text>'
for (const [i, key] of ['ms', 'users'].entries()) {
  const x = (j) => 92 + i * 540 + j * 104
  const high = i ? 6 : 3,
    low = i ? 1 : -2
  const y = (v) => 295 - (Math.log10(v) - low) * 44
  svg += label(x(2), 39, i ? 'Users examined per query' : 'Mean latency (ms)', 20)
  for (let t = low; t <= high; t++) {
    const v = 10 ** t
    svg +=
      '<path stroke="#dddcea" d="M' +
      x(0) +
      ' ' +
      y(v) +
      'h416"/>' +
      label(x(0) - 13, y(v) + 5, v >= 1000 ? v / 1000 + 'k' : v, 13, 'end')
  }
  datasets.forEach((d, j) => (svg += label(x(j), 322, d.n / 1000 + 'k')))
  for (const [method, color] of [
    ['naive', '#eb7745'],
    ['bfs', '#6649de'],
  ]) {
    const pts = datasets.map((d, j) => [x(j), y(d[method][key])])
    svg +=
      '<polyline fill="none" stroke="' + color + '" stroke-width="3" points="' + pts.join(' ') + '"/>'
    for (const [a, b] of pts) svg += '<circle r="5" fill="' + color + '" cx="' + a + '" cy="' + b + '"/>'
  }
}
svg += '<circle cx="75" cy="365" r="6" fill="#eb7745"/>' + label(91, 370, 'All-user scan', 15, 'start')
svg += '<circle cx="251" cy="365" r="6" fill="#6649de"/>' + label(265, 370, 'Two-hop BFS', 15, 'start')
svg +=
  label(
    715,
    370,
    'Horizontal: network size (users)     •     Vertical: log scale     •     500 queries per size',
    14,
  ) + '</svg>'
writeFileSync(new URL('./scaling.svg', import.meta.url), svg)
