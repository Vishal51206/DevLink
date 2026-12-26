import { useEffect, useRef } from 'react'
import { X, CodeXml, Database, UserRoundPlus, Check } from 'lucide-react'
import icons from './icons.json'
export function Mark({ skill, size = 16 }) {
  const v = icons[skill]
  return v ? (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={'#' + v[0]}>
      <path d={v[1]} />
    </svg>
  ) : (
    <CodeXml size={size} />
  )
}

export function Face({ person: p, size = 48, online = false }) {
  const extra = p.id > 25,
    cols = extra ? 6 : 5,
    index = extra ? p.id - 26 : p.id - 1
  return (
    <span className="portrait" aria-hidden="true" style={{ width: size, height: size }}>
      <span
        className={extra ? 'face extra' : 'face'}
        style={{
          backgroundPosition:
            ((index % cols) * 100) / (cols - 1) + '% ' + Math.floor(index / cols) * 25 + '%',
        }}
      />
      {online && p.available && <i />}
    </span>
  )
}
export function Skills({ skills, compact = false }) {
  return (
    <div className="skills">
      {skills.map((skill) => {
        const icon = icons[skill]
        return (
          <span key={skill} className="tag" title={skill}>
            {icon ? (
              <svg aria-hidden="true" height="15" width="15" fill={'#' + icon[0]} viewBox="0 0 24 24">
                <path d={icon[1]} />
              </svg>
            ) : skill === 'SQL' ? (
              <Database size={14} />
            ) : (
              <CodeXml size={14} />
            )}
            {compact && skill === 'Tailwind CSS'
              ? 'Tailwind'
              : compact && skill === 'PostgreSQL'
                ? 'Postgres'
                : skill}
          </span>
        )
      })}
    </div>
  )
}
export function Dialog({ title, close, wide = false, drawer = false, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el.showModal()
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = old
    }
  }, [])
  return (
    <dialog
      aria-label={title}
      ref={ref}
      className={drawer ? 'drawer' : wide ? 'wide' : ''}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="inside">
        <div className="between dlgTitle">
          <h2>{title}</h2>
          <button className="ico" onClick={close} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function TeamButton({ member, act, compact = false, name }) {
  const label = member ? 'Remove from team' : 'Add to team'
  return (
    <button
      title={label}
      aria-label={name + ' · ' + label}
      className={(compact ? 'ico pick' : 'btn ') + (member ? ' joined' : compact ? '' : 'primary')}
      onClick={act}
    >
      {member ? <Check size={18} /> : <UserRoundPlus size={18} />}
      {!compact && (member ? 'In my team' : label)}
    </button>
  )
}
export async function getData(path, body, signal) {
  const res = await fetch('/api/' + path, {
    signal,
    ...(body
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
      : {}),
  })
  const data = await res.json()
  if (!res.ok) throw Error(data.error || 'Unable to load data')
  return data
}
export const num = (v) => v.toLocaleString('en-US', { maximumFractionDigits: 2 })
