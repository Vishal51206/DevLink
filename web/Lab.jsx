import { useState, useEffect } from 'react'
import { CheckCircle2, ChartNoAxesCombined, Download } from 'lucide-react'
import { getData, num } from './common.jsx'

const examples = [
  ['Developer network', null],
  [
    'PDF example 1',
    {
      size: 6,
      edges: [
        [1, 2],
        [1, 3],
        [2, 4],
        [2, 5],
        [3, 4],
        [3, 6],
      ],
    },
  ],
  [
    'PDF example 2',
    {
      size: 5,
      edges: [
        [1, 2],
        [1, 3],
        [2, 3],
        [2, 4],
        [3, 4],
      ],
    },
  ],
  [
    'PDF exercise',
    {
      size: 8,
      edges: [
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
    },
  ],
]
const measures = [
  ['ms', 'Latency (ms)'],
  ['users', 'Users examined'],
  ['relationships', 'Adjacency entries traversed'],
  ['candidates', 'Unique candidates'],
  ['peakMB', 'Peak RSS (MB)'],
]
function Chart({ data, metric }) {
  const high = metric === 'ms' ? 3 : 6,
    low = high - 5
  const x = (i) => 74 + i * 105,
    y = (v) => 213 - 36 * (Math.log10(Math.max(v, 10 ** low)) - low)
  return (
    <div className="chart">
      <h3>{metric === 'ms' ? 'Average latency (ms)' : 'Users examined'}</h3>
      <svg
        viewBox="0 0 540 260"
        role="img"
        aria-label={'Log scale chart for ' + metric + ' by network size. Exact values in the table.'}
      >
        {Array.from({ length: 6 }, (_, i) => {
          const v = 10 ** (low + i)
          return (
            <g key={v}>
              <path d={'M74 ' + y(v) + 'h420'} stroke="#e4e4ee" />
              <text textAnchor="end" x="63" y={y(v) + 5}>
                {v >= 1000000 ? '1M' : v >= 1000 ? v / 1000 + 'k' : v}
              </text>
            </g>
          )
        })}
        {data.map((d, i) => (
          <text textAnchor="middle" key={d.n} x={x(i)} y="241">
            {d.n / 1000}k
          </text>
        ))}
        {['naive', 'bfs'].map((method) => (
          <g key={method} className={method}>
            <polyline
              fill="none"
              stroke="currentColor"
              strokeWidth="3.5"
              points={data.map((d, i) => x(i) + ',' + y(d[method][metric])).join(' ')}
            />
            {data.map((d, i) => (
              <circle fill="currentColor" key={d.n} cx={x(i)} cy={y(d[method][metric])} r="5">
                <title>{method + ' · ' + num(d.n) + ' users · ' + d[method][metric].toFixed(3)}</title>
              </circle>
            ))}
          </g>
        ))}
      </svg>
    </div>
  )
}
function Bench({ report }) {
  const [metric, setMetric] = useState('ms')
  const data = report.datasets
  return (
    <div className="panel padded">
      <div className="between flexwrap">
        <h2>
          <ChartNoAxesCombined size={22} />
          Benchmark results
        </h2>
        <a className="btn" href="/api/benchmarks" download="DevLink-results.json">
          <Download size={17} />
          Raw results
        </a>
      </div>
      <p className="sectionText">
        5 runs × 100 random targets per graph.{' '}
        {data.every((d) => d.identical)
          ? 'All 2,500 paired rankings matched.'
          : 'A ranking mismatch was found.'}
      </p>
      <div className="legend">
        <span className="naive">● All-user scan</span>
        <span className="bfs">● Two-hop BFS</span>
      </div>
      <div className="charts">
        <Chart data={data} metric="ms" />
        <Chart data={data} metric="users" />
      </div>
      <p className="hint">
        Network size in users on the horizontal axis. Both vertical axes use a logarithmic scale.
      </p>
      <div className="between flexwrap metricHead">
        <h3>Measurement details</h3>
        <select aria-label="Benchmark metric" value={metric} onChange={(e) => setMetric(e.target.value)}>
          {measures.map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Users</th>
              <th>Friendships</th>
              <th>All-user scan</th>
              <th>Two-hop BFS</th>
              <th>Rankings</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.n}>
                <td>{num(d.n)}</td>
                <td>{num(d.m)}</td>
                {['naive', 'bfs'].map((m) => (
                  <td key={m}>{d[m][metric].toFixed(metric === 'ms' ? 4 : 2)}</td>
                ))}
                <td>{d.identical ? 'Identical' : 'Different'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">
        Recorded on {report.cpu}, {report.platform}, Node {report.node}. Timings include sorting and
        exclude graph generation and HTTP. Peak memory covers the full process for each method, including
        the graph and retained rankings.
      </p>
    </div>
  )
}
export default function Lab({ me, people, additions }) {
  const [bench, setBench] = useState(false),
    [index, setIndex] = useState(0),
    [target, setTarget] = useState(me.id)
  const [report, setReport] = useState(null),
    [data, setData] = useState(null),
    [error, setError] = useState('')
  const graph = examples[index][1]
  const label = (id) => (graph ? 'User ' + id : people[id - 1].name)
  useEffect(() => {
    const controller = new AbortController()
    setError('')
    setData(null)
    const task = bench
      ? getData('benchmarks', null, controller.signal)
      : getData(
          'recommendations',
          { target, algorithm: 'both', ...(graph ? { graph } : { additions }) },
          controller.signal,
        )
    task
      .then((d) => {
        if (!controller.signal.aborted) (bench ? setReport : setData)(d)
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message)
      })
    return () => controller.abort()
  }, [bench, graph, target, additions])
  const valid = data && data.target === target && data.size === (graph?.size || people.length)
  return (
    <>
      <div className="intro">
        <div>
          <h1>Algorithm lab</h1>
          <p>Compare the full scan with a two-hop breadth-first search.</p>
        </div>
        <div className="toggle">
          {['Playground', 'Benchmarks'].map((v, i) => (
            <button key={v} aria-pressed={bench === !!i} onClick={() => setBench(!!i)}>
              {v}
            </button>
          ))}
        </div>
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : bench ? (
        report ? (
          <Bench report={report} />
        ) : (
          <p>Loading results…</p>
        )
      ) : (
        <div className="panel padded playground">
          <div className="choices">
            <label className="field">
              Network
              <select
                value={index}
                onChange={(e) => {
                  setIndex(+e.target.value)
                  setTarget(+e.target.value ? 1 : me.id)
                }}
              >
                {examples.map(([name], i) => (
                  <option key={name} value={i}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Target user
              <select value={target} onChange={(e) => setTarget(+e.target.value)}>
                {Array.from({ length: graph?.size || people.length }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {label(i + 1)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {valid && (
            <>
              <p className="sectionText">
                {data.size} users · {data.friendships} friendships · Direct friends:{' '}
                {data.friends.map(label).join(', ') || 'none'}
              </p>
              {graph && (
                <p className="hint">
                  Edges: {graph.edges.map((e) => '(' + e.join(', ') + ')').join(' ')}
                </p>
              )}
              <div className="charts">
                {['naive', 'bfs'].map((m) => (
                  <section key={m} className={'statBox ' + m}>
                    <h3>{m === 'naive' ? 'All-user scan' : 'Two-hop BFS'}</h3>
                    <p>
                      {m === 'naive'
                        ? 'Test each eligible user against every direct friend.'
                        : 'Expand direct friends once and count distinct paths.'}
                    </p>
                    <div className="numbers">
                      {measures.slice(1, 4).map(([key, title]) => (
                        <div key={key}>
                          <strong>
                            {
                              data[m].stats[
                                key === 'users'
                                  ? 'usersExamined'
                                  : key === 'relationships'
                                    ? 'relationshipsTraversed'
                                    : key
                              ]
                            }
                          </strong>
                          {key === 'relationships' ? 'Edge visits' : title}
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
              <div className="between flexwrap">
                <h2>Ranked suggestions</h2>
                <span className="covered">
                  <CheckCircle2 size={17} />
                  {data.identical ? 'Rankings match' : 'Rankings differ'}
                </span>
              </div>
              {data.bfs.rows.length ? (
                <div className="scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Candidate</th>
                        <th>Mutuals</th>
                        <th>Through</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.bfs.rows.map((r, i) => (
                        <tr key={r.id}>
                          <td>{i + 1}</td>
                          <td>{label(r.id)}</td>
                          <td>{r.count}</td>
                          <td>{r.mutual.map(label).join(', ')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="sectionText">No eligible second-degree connections.</p>
              )}
              <p className="hint">
                Both methods exclude the target and direct friends. Higher mutual counts rank first. Ties
                use ascending numeric ID. The scan counts all user IDs, while BFS counts distinct direct
                friends and eligible two-hop users. Edge visits count adjacency entries read, including
                repeated reads.
              </p>
            </>
          )}
        </div>
      )}
    </>
  )
}
