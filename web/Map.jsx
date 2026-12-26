import { useState, useEffect } from 'react'
import { Play, Pause } from 'lucide-react'
import { Face } from './common.jsx'

// Curves run through the actual mutuals supplied by the API. For legibility,
// show up to four at a time. Both ends stay fixed while paths change.
const layouts = [
  [],
  [[50, 48]],
  [
    [49, 24],
    [51, 71],
  ],
  [
    [48, 15],
    [53, 46],
    [47, 77],
  ],
  [
    [46, 12],
    [56, 35],
    [44, 58],
    [54, 81],
  ],
]
export default function Diagram({ me, match, mutuals, open, large = false }) {
  const [part, setPart] = useState(0),
    [step, setStep] = useState(2),
    [playing, setPlaying] = useState(false)
  const list = mutuals.slice(part * 4, part * 4 + 4)
  const coords = layouts[list.length]
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => {
      if (step === 2) setPlaying(false)
      else setStep(step + 1)
    }, 1200)
    return () => clearTimeout(timer)
  }, [step, playing])
  const node = (p, x, y, kind, shown) => (
    <button
      key={p.id}
      className={'node ' + kind + (shown ? '' : ' dim')}
      style={{ left: x + '%', top: y + '%' }}
      onClick={() => open(p.id)}
      title={p.name + ' · ' + p.role}
      aria-label={'View ' + p.name}
    >
      <Face person={p} size="100%" />
      <span className="nodeLabel">{p.id === me.id ? 'You' : p.name.split(' ')[0]}</span>
    </button>
  )
  return (
    <>
      <div className={'canvas' + (large ? ' big' : '')}>
        <svg className="edges" aria-hidden="true" viewBox="0 0 1000 480" preserveAspectRatio="none">
          {coords.map(([x, y], i) => {
            const cx = x * 10,
              cy = y * 4.8,
              h = 222
            return (
              <g key={i}>
                <path
                  d={`M 169 ${h} C 263 ${h} ${cx - 151} ${cy} ${cx} ${cy}`}
                  className={step >= 1 ? 'lit' : ''}
                />
                <path
                  d={`M ${cx} ${cy} C ${cx + 151} ${cy} 737 ${h} 831 ${h}`}
                  className={step === 2 ? 'lit' : ''}
                />
              </g>
            )
          })}
        </svg>
        {node(me, 16.9, 46.25, 'self', true)}
        {list.map((p, i) => node(p, ...coords[i], 'middle', step >= 1))}
        {node(match, 83.1, 46.25, 'destination', step === 2)}
        <button
          className="run"
          onClick={() => {
            if (playing) {
              setPlaying(false)
              setStep(2)
            } else {
              setStep(0)
              setPlaying(true)
            }
          }}
        >
          {playing ? <Pause size={14} /> : <Play size={14} fill="currentColor" />}
          {playing ? ['Start', 'Hop 1', 'Hop 2'][step] : 'Play BFS'}
        </button>
        {mutuals.length > 4 && (
          <button className="parts" onClick={() => setPart((part + 1) % Math.ceil(mutuals.length / 4))}>
            Next · {part * 4 + 1}–{part * 4 + list.length} of {mutuals.length}
          </button>
        )}
      </div>
      {large && (
        <p className="mapNote">
          Hop 1 finds your direct friends. Hop 2 reaches {match.name} through {mutuals.length}{' '}
          {mutuals.length === 1 ? 'friend' : 'different friends'}. Select a portrait to view their
          profile.
        </p>
      )}
    </>
  )
}
