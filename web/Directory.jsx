import { useEffect, useRef, useState } from 'react'
import {
  Search,
  SlidersHorizontal,
  Check,
  X,
  ChevronDown,
  ChevronUp,
  List,
  LayoutGrid,
  MapPin,
  Bookmark,
  UserRoundPlus,
  UserRoundCheck,
  Globe2,
  ArrowUpDown,
  SearchX,
  UsersRound,
  Plus,
} from 'lucide-react'
import { Face, Skills, Dialog, Mark } from './common.jsx'

export const initialFilters = { q: '', skills: [], available: false, city: '', role: '', match: 'all' }
const popular = ['React', 'Python', 'Java', 'Node.js', 'TypeScript', 'Docker', 'Figma']
export const changeItem = (a, v) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v])
export const names = {
  discover: 'Discover',
  network: 'My network',
  team: 'My team',
  saved: 'Saved',
  lab: 'Algorithm lab',
}
const scopeLabels = { all: 'All developers', mutuals: 'Mutuals', outside: 'Outside network' }

function SearchBox({ filter, change, focusResults, hero }) {
  const input = useRef(null)
  useEffect(() => {
    const key = (e) => {
      if (
        document.querySelector('dialog[open]') ||
        ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)
      )
        return
      if (e.key === '/' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  return (
    <form
      className={'query' + (hero ? ' large' : '')}
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        focusResults()
      }}
    >
      <Search size={hero ? 21 : 18} />
      <input
        type="search"
        ref={input}
        aria-label="Search developers"
        placeholder="Search by skill, name or role"
        maxLength={120}
        value={filter.q}
        onChange={(e) => change({ q: e.target.value })}
      />
      {filter.q ? (
        <button
          type="button"
          className="clear"
          aria-label="Clear search"
          onClick={() => {
            change({ q: '' })
            input.current.focus()
          }}
        >
          <X size={18} />
        </button>
      ) : (
        <kbd>/</kbd>
      )}
      {hero && (
        <button className="searchGo" type="submit">
          Search
        </button>
      )}
    </form>
  )
}

function FilterPanel({ filter, change, reset, skills, roles, cities, toggleSkill }) {
  const [expanded, expand] = useState(false),
    [needle, setNeedle] = useState('')
  const choice = [...new Set([...popular, ...filter.skills, ...(expanded ? skills : [])])]
  return (
    <section className="filters">
      <div className="between filterTitle">
        <h2>
          <SlidersHorizontal size={18} />
          Filters
        </h2>
        <button
          className="textBtn"
          onClick={() => {
            reset()
            setNeedle('')
            expand(false)
          }}
        >
          Reset
        </button>
      </div>
      <div className="between availLine">
        <span>Available only</span>
        <button
          type="button"
          className="switch"
          role="switch"
          aria-label="Available only"
          aria-checked={filter.available}
          onClick={() => change({ available: !filter.available })}
        >
          <i />
        </button>
      </div>
      <div className="facet">
        <div className="between">
          <h3>Skills</h3>
          {filter.skills.length > 1 && (
            <select
              className="match"
              aria-label="Match skills"
              value={filter.match}
              onChange={(e) => change({ match: e.target.value })}
            >
              <option value="all">All of</option>
              <option value="any">Any of</option>
            </select>
          )}
        </div>
        {expanded && (
          <label className="miniSearch">
            <Search size={16} />
            <input
              value={needle}
              onChange={(e) => setNeedle(e.target.value)}
              placeholder="Find skills"
              aria-label="Find skills"
            />
          </label>
        )}
        <div className={expanded ? 'choicesList more' : 'choicesList'}>
          {choice
            .filter((s) => s.toLowerCase().includes(needle.trim().toLowerCase()))
            .map((s) => (
              <label className="option" key={s}>
                <input
                  type="checkbox"
                  checked={filter.skills.includes(s)}
                  onChange={() => toggleSkill(s)}
                />
                <span className="box">
                  <Check size={13} strokeWidth={3} />
                </span>
                <Mark skill={s} size={17} />
                {s}
              </label>
            ))}
          {expanded && !skills.some((s) => s.toLowerCase().includes(needle.trim().toLowerCase())) && (
            <p className="hint">No matching skills</p>
          )}
        </div>
        <button
          className="textBtn showMore"
          aria-expanded={expanded}
          onClick={() => {
            expand(!expanded)
            setNeedle('')
          }}
        >
          {expanded ? 'Show fewer' : 'Show all skills'}
          {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
      </div>
      {[
        ['role', 'Role', roles, 'All roles'],
        ['city', 'Location', cities, 'All locations'],
      ].map(([key, title, values, label]) => (
        <label className="facet field" key={key}>
          {title}
          <select value={filter[key]} onChange={(e) => change({ [key]: e.target.value })}>
            <option value="">{label}</option>
            {values.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      ))}
    </section>
  )
}

export function SaveButton({ p, saved, toggle }) {
  const label = saved ? 'Remove from saved' : 'Save developer'
  return (
    <button
      className={'ico saveButton' + (saved ? ' marked' : '')}
      title={label}
      aria-pressed={saved}
      aria-label={label + ' · ' + p.name}
      onClick={() => toggle(p.id)}
    >
      <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}

function DeveloperCard({ row, kind, ctx }) {
  const { person, open, connect, saved, toggleSave, team } = ctx
  const p = person(row.id),
    member = team(p)
  const direct = kind === 'friends'
  return (
    <article className="developer">
      <div className="cardTop">
        <button className="identity" onClick={() => open(p.id)} aria-label={'Open ' + p.name}>
          <Face person={p} size={55} online />
          <div>
            <h3>{p.name}</h3>
            <p className="role">{p.role}</p>
            <p className="place">
              <MapPin size={13} />
              {p.city}
            </p>
          </div>
        </button>
        <SaveButton p={p} saved={saved.includes(p.id)} toggle={toggleSave} />
      </div>
      <Skills skills={p.skills} compact />
      <div className="context">
        {kind === 'mutuals' ? (
          <button className="mutualLine" onClick={() => open(p.id, true)} title="See mutual connections">
            <span className="stack">
              {row.mutual.slice(0, 3).map((id) => (
                <Face key={id} person={person(id)} size={23} />
              ))}
            </span>
            <span>
              {row.count} mutual {row.count === 1 ? 'connection' : 'connections'}
            </span>
          </button>
        ) : direct ? (
          <span className="connectionStatus">
            <UserRoundCheck size={16} />
            Connected
          </span>
        ) : (
          <span className="outsideStatus">
            <Globe2 size={15} />
            Outside your network
          </span>
        )}
      </div>
      <div className="cardActions">
        <button className="btn" onClick={() => open(p.id)} aria-label={'View profile · ' + p.name}>
          View profile
        </button>
        {direct ? (
          <button className="btn soft" onClick={member.act}>
            {member.member ? <Check size={16} /> : <Plus size={16} />}
            {member.member ? 'In team' : 'Add to team'}
          </button>
        ) : (
          <button
            className="btn soft"
            aria-label={'Connect with ' + p.name}
            onClick={() => connect(p.id)}
          >
            <UserRoundPlus size={16} />
            Connect
          </button>
        )}
      </div>
    </article>
  )
}

export default function Directory({
  page,
  ctx,
  filter,
  setFilter,
  result,
  busy,
  scope,
  setScope,
  find,
}) {
  const [list, setList] = useState(false),
    [sheet, setSheet] = useState(false),
    [sort, setSort] = useState('rank')
  const { people, skills, person, saved } = ctx
  const discover = page === 'discover',
    network = page === 'network'
  const change = (patch) => setFilter((prev) => ({ ...prev, ...patch }))
  const toggleSkill = (s) => change({ skills: changeItem(filter.skills, s) })
  const reset = () => {
    setFilter(initialFilters)
    setScope('all')
  }
  const fieldOptions = (key) => [...new Set(people.map((p) => p[key]))].sort()
  const filterProps = {
    filter,
    change,
    reset,
    skills,
    roles: fieldOptions('role'),
    cities: fieldOptions('city'),
    toggleSkill,
  }
  const groups = network
    ? ['friends']
    : discover
      ? scope === 'all'
        ? ['mutuals', 'outside']
        : [scope]
      : ['friends', 'mutuals', 'outside']
  const groupRows = (kind) => {
    let rows = result[kind].filter((row) => page !== 'saved' || saved.includes(row.id))
    if (sort === 'name') rows.sort((a, b) => person(a.id).name.localeCompare(person(b.id).name))
    if (sort === 'available')
      rows.sort((a, b) => Number(person(b.id).available) - Number(person(a.id).available))
    return rows
  }
  const count = groups.reduce((n, g) => n + groupRows(g).length, 0)
  const counts = { ...result.counts, all: result.order.length }
  const tags = [
    ...filter.skills.map((s) => [s, () => toggleSkill(s)]),
    ...['role', 'city', 'available']
      .filter((k) => filter[k])
      .map((k) => [
        k === 'available' ? 'Available' : filter[k],
        () => change({ [k]: initialFilters[k] }),
      ]),
  ]
  const engaged = Boolean(filter.q || tags.length)
  const results = useRef(null)
  const focusResults = () => {
    results.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    results.current?.focus({ preventScroll: true })
  }
  const search = (
    <SearchBox filter={filter} change={change} focusResults={focusResults} hero={discover} />
  )
  return (
    <>
      {discover ? (
        <section className="hero">
          <div className="heroBody">
            <h1>Find your next teammate</h1>
            {search}
            <div className="popular">
              <span>Popular</span>
              {['React', 'Python', 'Node.js', 'Java', 'Figma'].map((s) => (
                <button key={s} aria-pressed={filter.skills.includes(s)} onClick={() => toggleSkill(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <div className="intro">
          <div>
            <h1>{names[page]}</h1>
            <p>
              {network
                ? 'Search your direct connections and add collaborators to your team.'
                : 'Keep track of people you may want to work with.'}
            </p>
          </div>
          {search}
        </div>
      )}
      <div className="directory">
        <aside>
          <FilterPanel {...filterProps} />
        </aside>
        <div className="resultArea" ref={results} tabIndex={-1}>
          <div className="resultBar">
            {discover ? (
              <div className="tabs" aria-label="Connection type">
                {Object.entries(scopeLabels).map(([k, title]) => (
                  <button key={k} aria-pressed={scope === k} onClick={() => setScope(k)}>
                    {title}
                    <span>{counts[k]}</span>
                  </button>
                ))}
              </div>
            ) : (
              <h2>
                {network ? 'Connections' : 'Saved developers'} <small>{count}</small>
              </h2>
            )}
            <div className="displayTools">
              <button className="btn mobileFilter" onClick={() => setSheet(true)}>
                <SlidersHorizontal size={16} />
                Filters{tags.length ? ' (' + tags.length + ')' : ''}
              </button>
              <label className="sorting">
                <ArrowUpDown size={15} />
                <select
                  aria-label="Sort developers"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="rank">{discover ? 'Most mutuals' : 'Default order'}</option>
                  <option value="name">Name A–Z</option>
                  <option value="available">Available first</option>
                </select>
              </label>
              <div className="viewSwitch">
                <button
                  aria-label="Grid view"
                  title="Grid view"
                  aria-pressed={!list}
                  onClick={() => setList(false)}
                >
                  <LayoutGrid size={17} />
                </button>
                <button
                  aria-label="List view"
                  title="List view"
                  aria-pressed={list}
                  onClick={() => setList(true)}
                >
                  <List size={19} />
                </button>
              </div>
            </div>
          </div>
          {tags.length > 0 && (
            <div className="activeFilters">
              {tags.map(([name, remove]) => (
                <button key={name} onClick={remove}>
                  {name}
                  <X size={14} />
                </button>
              ))}
              <button className="textBtn" onClick={reset}>
                Clear all
              </button>
            </div>
          )}
          <div className="sr" aria-live="polite">
            {busy ? 'Searching' : count + ' matching developers'}
          </div>
          <section aria-busy={busy} className="results">
            {groups.map((kind) => {
              const rows = groupRows(kind)
              if (!rows.length) return null
              const label =
                kind === 'outside'
                  ? 'Outside your network'
                  : kind === 'friends'
                    ? 'Direct connections'
                    : 'Mutual connections'
              return (
                <section key={kind} className="resultsGroup" aria-label={label}>
                  {((discover && kind === 'outside' && scope === 'all') || page === 'saved') && (
                    <div className="sectionBreak">
                      <h2>
                        {kind === 'outside' ? <Globe2 size={19} /> : <UsersRound size={19} />}
                        {label} <small>{rows.length}</small>
                      </h2>
                      {kind === 'outside' && (
                        <p>
                          {!result.mutuals.length ? 'No mutual matches. ' : ''}These developers are
                          available and have no shared connections with you.
                        </p>
                      )}
                    </div>
                  )}
                  <div className={'cards' + (list ? ' list' : '')}>
                    {rows.map((row) => (
                      <DeveloperCard key={row.id} kind={kind} row={row} ctx={ctx} />
                    ))}
                  </div>
                </section>
              )
            })}
            {!count && !busy && (
              <section className="panel empty">
                {page === 'saved' && !saved.length ? <Bookmark size={29} /> : <SearchX size={30} />}
                <h2>
                  {page === 'saved' && !saved.length
                    ? 'No saved developers yet'
                    : network && !engaged
                      ? 'No connections yet'
                      : 'No developers found'}
                </h2>
                <p>
                  {page === 'saved' && !saved.length
                    ? 'Use the bookmark on a profile to save it here.'
                    : discover && scope !== 'all' && counts.all
                      ? 'Try searching across both groups.'
                      : engaged
                        ? 'Try another skill, location or role.'
                        : 'Meet developers outside your network.'}
                </p>
                {discover && scope !== 'all' && counts.all > 0 ? (
                  <button className="btn" onClick={() => setScope('all')}>
                    Show all matches
                  </button>
                ) : engaged ? (
                  <button className="btn" onClick={reset}>
                    Clear filters
                  </button>
                ) : (
                  <button className="btn" onClick={() => find('')}>
                    Discover developers
                  </button>
                )}
              </section>
            )}
          </section>
        </div>
      </div>
      {sheet && (
        <Dialog title="Refine search" close={() => setSheet(false)}>
          <FilterPanel {...filterProps} />
          <button className="btn primary apply" onClick={() => setSheet(false)}>
            Show {count} {count === 1 ? 'developer' : 'developers'}
          </button>
        </Dialog>
      )}
    </>
  )
}
