'use client'
import { useEffect, useState } from 'react'
import {
  Compass,
  Users,
  FlaskConical,
  ChevronDown,
  Search,
  SlidersHorizontal,
  Check,
  MapPin,
  FolderGit2,
  Trash2,
  Plus,
  X,
  UserRoundCheck,
  UserRoundPlus,
  SearchX,
  RotateCcw,
  Link2,
  CheckCircle2,
} from 'lucide-react'
import { Face, Dialog, TeamButton, Skills, getData } from './common.jsx'
import ConnectionMap from './Map.jsx'
import Lab from './Lab.jsx'

const tabs = [
  ['Discover', Compass],
  ['My team', Users],
  ['Algorithm lab', FlaskConical],
]
const seed = { me: 1, teams: {}, needs: {}, additions: [] }
const blank = { q: '', skill: '', available: false }
const nameList = (a) => a.map((p) => p.name).join(', ')

function Suggestions({ rows, person, selected, choose, team, skill }) {
  return (
    <div className="suggestions">
      {rows.map((row) => {
        const p = person(row.id),
          friends = row.mutual.map(person)
        return (
          <article className={'panel candidate' + (selected === p.id ? ' chosen' : '')} key={p.id}>
            <button
              className="selectCard"
              aria-pressed={selected === p.id}
              aria-label={'Show connections for ' + p.name}
              onClick={() => choose(p.id)}
            >
              <Face person={p} size={62} online />
              <div className="candidateBody">
                <h3>{p.name}</h3>
                <div className="role">{p.role}</div>
                <Skills skills={p.skills} active={skill} />
                <span className="via" title={nameList(friends)}>
                  <span className="stack">
                    {friends.slice(0, 3).map((f) => (
                      <Face key={f.id} person={f} size={24} />
                    ))}
                  </span>
                  {row.count} mutual {row.count === 1 ? 'connection' : 'connections'}
                </span>
              </div>
            </button>
            <TeamButton {...team(p)} compact />
          </article>
        )
      })}
    </div>
  )
}

function Profile({ p, me, team, close, connect, direct, connections, person }) {
  return (
    <Dialog title="Developer profile" close={close}>
      <div className="profileLine">
        <Face person={p} size={74} online />
        <div>
          <h2>{p.name}</h2>
          <p>{p.role}</p>
          <span className="small">
            <MapPin size={14} />
            {p.city} · {p.available ? 'Available' : 'Busy'} · ID {p.id}
          </span>
        </div>
      </div>
      <Skills skills={p.skills} />
      <div className="project">
        <strong>
          <FolderGit2 size={18} />
          {p.project.title}
        </strong>
        <p>{p.project.description}</p>
      </div>
      {p.id !== me.id && (
        <>
          <h3 className="withIcon">
            <Link2 size={18} />
            {direct ? 'Direct connection' : connections.length + ' mutual connections'}
          </h3>
          {connections.length > 0 && (
            <div className="miniList">
              {connections.map((id) => (
                <span key={id}>
                  <Face person={person(id)} size={25} />
                  {person(id).name}
                </span>
              ))}
            </div>
          )}
          <div className="actions">
            <button className="btn" disabled={direct} onClick={connect}>
              {direct ? <UserRoundCheck size={18} /> : <UserRoundPlus size={18} />}
              {direct ? 'Connected' : 'Connect'}
            </button>
            <TeamButton {...team(p)} />
          </div>
        </>
      )}
      <p className="hint">Fictional profile. Connections and team changes stay in this browser.</p>
    </Dialog>
  )
}

function Team({ me, people, team, ids, open, skills, needs, save, find }) {
  const members = [me, ...ids.map((id) => people[id - 1])]
  const covered = new Set(members.flatMap((p) => p.skills))
  const [skill, setSkill] = useState('')
  return (
    <>
      <div className="intro">
        <div>
          <h1>My team</h1>
          <p>Plan a project with your shortlisted developers. No invitations are sent.</p>
        </div>
        <button className="btn primary" onClick={() => find('')}>
          <Plus size={18} />
          Find developers
        </button>
      </div>
      <div className="split">
        <section className="panel padded">
          <h2>
            <Users size={20} />
            Team members ({members.length})
          </h2>
          {members.map((p) => (
            <div className="teamRow" key={p.id}>
              <button className="personLink" onClick={() => open(p.id)}>
                <Face person={p} size={46} online />
                <div>
                  <h3>
                    {p.name}
                    {p.id === me.id ? ' (you)' : ''}
                  </h3>
                  <p className="role">
                    {p.role} · {p.available ? 'Available' : 'Busy'}
                  </p>
                  <Skills skills={p.skills} />
                </div>
              </button>
              {p.id !== me.id && (
                <button className="ico" aria-label={'Remove ' + p.name} onClick={team(p).act}>
                  <Trash2 size={17} />
                </button>
              )}
            </div>
          ))}
          {ids.length === 0 && (
            <p className="emptyNote">
              Select the add icon on a developer card to shortlist someone here.
            </p>
          )}
        </section>
        <section className="panel padded">
          <h2>
            <CheckCircle2 size={20} />
            Skill coverage
          </h2>
          <p className="sectionText">What skills does your project need?</p>
          <form
            className="inline"
            onSubmit={(e) => {
              e.preventDefault()
              if (skill) {
                save([...needs, skill])
                setSkill('')
              }
            }}
          >
            <select aria-label="Required skill" value={skill} onChange={(e) => setSkill(e.target.value)}>
              <option value="">Choose a skill</option>
              {skills
                .filter((s) => !needs.includes(s))
                .map((s) => (
                  <option key={s}>{s}</option>
                ))}
            </select>
            <button className="btn" disabled={!skill}>
              Add skill
            </button>
          </form>
          {needs.length > 0 && (
            <div className="coverage">
              <strong>
                {needs.filter((s) => covered.has(s)).length} of {needs.length} covered
              </strong>
              {needs.map((s) => (
                <div key={s} className="between">
                  <b>{s}</b>
                  {covered.has(s) ? (
                    <span className="covered">
                      <Check size={17} />
                      Covered
                    </span>
                  ) : (
                    <button className="textBtn" onClick={() => find(s)}>
                      Find developers
                    </button>
                  )}
                  <button
                    className="ico"
                    aria-label={'Remove skill ' + s}
                    onClick={() => save(needs.filter((k) => s !== k))}
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
          <h3 className="sub">Skills on your team</h3>
          <Skills skills={[...covered]} />
          <p className="hint">
            Skill coverage uses listed skills. Review the sample project on each profile to see how they
            used them.
          </p>
        </section>
      </div>
    </>
  )
}

export default function DevLink() {
  const [network, setNetwork] = useState(null),
    [state, setState] = useState(seed)
  const [tab, setTab] = useState(0),
    [result, setResult] = useState(null),
    [error, setError] = useState('')
  const [filter, setFilter] = useState(blank),
    [draft, setDraft] = useState(blank)
  const [selected, setSelected] = useState(null),
    [dialog, setDialog] = useState(''),
    [mobile, setMobile] = useState(false)
  const [notice, setNotice] = useState(''),
    [lookup, setLookup] = useState('')
  const { me: viewer, teams, needs, additions } = state
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('devlink-v1'))
      if (
        saved?.me >= 1 &&
        saved.me <= 25 &&
        saved.teams &&
        saved.needs &&
        Array.isArray(saved.additions)
      )
        setState(saved)
    } catch {}
    getData('network')
      .then(setNetwork)
      .catch(() => setError('Could not load the developer network.'))
  }, [])
  useEffect(() => {
    if (!network) return
    const controller = new AbortController()
    const timer = setTimeout(
      () => {
        getData('recommendations', { target: viewer, additions, ...filter }, controller.signal)
          .then((v) => {
            if (!controller.signal.aborted) {
              setResult(v)
              setError('')
            }
          })
          .catch((e) => {
            if (!controller.signal.aborted) setError(e.message)
          })
      },
      filter.q ? 120 : 0,
    )
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [network, viewer, additions, filter])
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => setNotice(''), 2700)
      return () => clearTimeout(t)
    }
  }, [notice])
  function update(fields, msg) {
    const next = { ...state, ...fields }
    setState(next)
    try {
      localStorage.setItem('devlink-v1', JSON.stringify(next))
      setNotice(msg)
    } catch {
      setNotice('Changes are temporary in this browser.')
    }
  }
  if (error)
    return (
      <div className="loading">
        {error}
        <button className="btn" onClick={() => location.reload()}>
          Retry
        </button>
      </div>
    )
  if (!network || !result || result.target !== viewer)
    return (
      <div className="loading" role="status">
        Loading DevLink…
      </div>
    )
  const people = network.people,
    person = (id) => people[id - 1],
    me = person(viewer),
    ids = teams[viewer] || []
  const skills = [...new Set(people.flatMap((p) => p.skills))].sort()
  const rows = result.bfs.rows
  const row = rows.find((r) => r.id === selected) || rows[0],
    current = row && person(row.id)
  const team = (p) => {
    const member = ids.includes(p.id)
    return {
      name: p.name,
      member,
      act: () =>
        update(
          { teams: { ...teams, [viewer]: member ? ids.filter((id) => id !== p.id) : [...ids, p.id] } },
          member ? p.name + ' removed from team' : p.name + ' added to team',
        ),
    }
  }
  const close = () => setDialog('')
  const nav = (i) => {
    setTab(i)
    setMobile(false)
    close()
    window.scrollTo(0, 0)
  }
  const find = (skill) => {
    setFilter({ ...blank, skill })
    setSelected(null)
    nav(0)
  }
  const profile = typeof dialog === 'number' && person(dialog)
  const edges = [...network.edges, ...additions]
  const mutuals = profile
    ? result.friends.filter((id) =>
        edges.some(([a, b]) => (a === id && b === profile.id) || (b === id && a === profile.id)),
      )
    : []
  const active = Number(!!filter.skill) + Number(filter.available)
  const map = row && (
    <ConnectionMap
      key={row.id}
      me={me}
      match={current}
      mutuals={row.mutual.map(person)}
      open={setDialog}
      team={team(current)}
    />
  )
  return (
    <>
      <header>
        <div className="shell headerIn">
          <button className="brand" onClick={() => find('')}>
            <img src="/favicon.svg" alt="" />
            DevLink
          </button>
          <nav>
            {tabs.map(([title, Icon], i) => (
              <button key={i} aria-current={tab === i ? 'page' : undefined} onClick={() => nav(i)}>
                <Icon size={19} />
                {title}
                {i === 1 && ids.length > 0 && <span className="bubble">{ids.length}</span>}
              </button>
            ))}
          </nav>
          <button
            className="switcher"
            aria-label="Switch demo profile"
            onClick={() => {
              setLookup('')
              setDialog('profiles')
            }}
          >
            <Face person={me} size={38} />
            <strong>{me.name}</strong>
            <ChevronDown size={16} />
          </button>
        </div>
      </header>
      <main className="shell">
        {tab === 0 && (
          <>
            <div className="intro">
              <div>
                <h1>Discover developers</h1>
                <p>Find collaborators through your mutual connections.</p>
              </div>
              <div className="tools">
                <label className="search">
                  <Search size={19} />
                  <input
                    placeholder="Search by name or skill"
                    aria-label="Search developers"
                    maxLength={100}
                    value={filter.q}
                    onChange={(e) => {
                      setSelected(null)
                      setFilter({ ...filter, q: e.target.value })
                    }}
                  />
                  {filter.q && (
                    <button aria-label="Clear search" onClick={() => setFilter({ ...filter, q: '' })}>
                      <X size={16} />
                    </button>
                  )}
                </label>
                <button
                  className={'btn filter' + (active ? ' on' : '')}
                  onClick={() => {
                    setDraft(filter)
                    setDialog('filter')
                  }}
                >
                  <SlidersHorizontal size={18} />
                  Filters {active > 0 && <span className="bubble">{active}</span>}
                </button>
              </div>
            </div>
            {(active > 0 || filter.q) && (
              <div className="applied" aria-live="polite">
                <b>
                  {rows.length} {rows.length === 1 ? 'match' : 'matches'}
                </b>
                {filter.skill && (
                  <button onClick={() => setFilter({ ...filter, skill: '' })}>
                    {filter.skill}
                    <X size={14} />
                  </button>
                )}
                {filter.available && (
                  <button onClick={() => setFilter({ ...filter, available: false })}>
                    Available
                    <X size={14} />
                  </button>
                )}
                <button className="textBtn" onClick={() => find('')}>
                  Clear all
                </button>
              </div>
            )}
            {row ? (
              <div className="split">
                <Suggestions
                  rows={rows}
                  person={person}
                  selected={row.id}
                  choose={(id) => {
                    setSelected(id)
                    if (window.matchMedia('(max-width: 900px)').matches) setMobile(true)
                  }}
                  team={team}
                  skill={filter.skill}
                />
                <aside>{map}</aside>
              </div>
            ) : (
              <section className="panel empty">
                <SearchX size={34} />
                <h2>
                  {!result.friends.length ? 'No direct connections yet' : 'No matching developers'}
                </h2>
                <p>
                  {!result.friends.length
                    ? 'This profile has no friends to explore.'
                    : result.bfs.stats.candidates
                      ? 'Try another skill or remove a filter.'
                      : 'There are no new friends of friends in this network.'}
                </p>
                {result.bfs.stats.candidates ? (
                  <button className="btn" onClick={() => find('')}>
                    Clear all filters
                  </button>
                ) : (
                  <button
                    className="btn"
                    onClick={() => {
                      setLookup('')
                      setDialog('profiles')
                    }}
                  >
                    Switch demo profile
                  </button>
                )}
              </section>
            )}
          </>
        )}
        {tab === 1 && (
          <Team
            me={me}
            people={people}
            ids={ids}
            team={team}
            open={setDialog}
            skills={skills}
            find={find}
            needs={needs[viewer] ?? ['React', 'Spring Boot', 'PostgreSQL']}
            save={(list) => update({ needs: { ...needs, [viewer]: list } }, 'Project skills updated')}
          />
        )}
        {tab === 2 && <Lab me={me} people={people} additions={additions} />}
        <footer>DevLink · Demo network of {people.length} fictional developers</footer>
      </main>
      {mobile && map && (
        <Dialog title="Mutual connections" close={() => setMobile(false)}>
          {map}
        </Dialog>
      )}
      {dialog === 'filter' && (
        <Dialog title="Filter developers" close={close}>
          <label className="field">
            Skill
            <select value={draft.skill} onChange={(e) => setDraft({ ...draft, skill: e.target.value })}>
              <option value="">All skills</option>
              {skills.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={draft.available}
              onChange={(e) => setDraft({ ...draft, available: e.target.checked })}
            />
            Available for projects only
          </label>
          <div className="actions">
            <button
              className="btn"
              onClick={() => {
                find('')
              }}
            >
              Reset
            </button>
            <button
              className="btn primary"
              onClick={() => {
                setFilter(draft)
                setSelected(null)
                close()
              }}
            >
              Apply filters
            </button>
          </div>
        </Dialog>
      )}
      {dialog === 'profiles' && (
        <Dialog title="Switch demo profile" close={close}>
          <p className="sectionText">Explore recommendations from another developer’s perspective.</p>
          <label className="search">
            <Search size={18} />
            <input
              value={lookup}
              onChange={(e) => setLookup(e.target.value)}
              placeholder="Find a developer"
              aria-label="Find a demo profile"
            />
          </label>
          <div className="peopleList">
            {people
              .filter((p) => p.name.toLowerCase().includes(lookup.trim().toLowerCase()))
              .map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    update({ me: p.id }, 'Viewing as ' + p.name)
                    find('')
                  }}
                >
                  <Face person={p} size={40} />
                  <div>
                    <strong>{p.name}</strong>
                    <span>{p.role}</span>
                  </div>
                  {p.id === viewer && <Check className="purple" size={19} />}
                </button>
              ))}
            {!people.some((p) => p.name.toLowerCase().includes(lookup.trim().toLowerCase())) && (
              <p>No matching profiles.</p>
            )}
          </div>
          <button className="textBtn" onClick={() => setDialog('reset')}>
            <RotateCcw size={15} />
            Reset demo network
          </button>
        </Dialog>
      )}
      {dialog === 'reset' && (
        <Dialog title="Reset this demo?" close={close}>
          <p className="sectionText">
            This clears all added connections, team lists and skill choices in this browser.
          </p>
          <div className="actions">
            <button className="btn" onClick={close}>
              Cancel
            </button>
            <button
              className="btn primary"
              onClick={() => {
                update(seed, 'Demo reset')
                find('')
              }}
            >
              Reset demo
            </button>
          </div>
        </Dialog>
      )}
      {profile && (
        <Profile
          p={profile}
          me={me}
          direct={result.friends.includes(profile.id)}
          close={close}
          connections={mutuals}
          person={person}
          team={team}
          connect={() => {
            update(
              { additions: [...additions, [me.id, profile.id]] },
              'Connected with ' + profile.name + ' · Rankings updated',
            )
            close()
            setMobile(false)
          }}
        />
      )}
      {notice && (
        <div className="toast" role="status">
          <CheckCircle2 size={18} />
          {notice}
        </div>
      )}
    </>
  )
}
