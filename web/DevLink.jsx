'use client'
import { useEffect, useRef, useState } from 'react'
import {
  Bookmark,
  Compass,
  Users,
  UsersRound,
  Layers3,
  ChevronDown,
  UserRound,
  Check,
  CheckCircle2,
  X,
  MapPin,
  FolderGit2,
  Search,
  RotateCcw,
  Waypoints,
  UserRoundPlus,
  Globe2,
  ChartNoAxesCombined,
  ChevronsUp,
} from 'lucide-react'
import Directory, { names, changeItem, initialFilters, SaveButton } from './Directory.jsx'
import { Face, Skills, TeamButton, Dialog, getData } from './common.jsx'
import Diagram from './Map.jsx'
import Lab from './Lab.jsx'
import Team from './Team.jsx'

const storeKey = 'devlink-network-v2'
const baseline = { viewer: 1, additions: [], teams: {}, saved: {}, needs: {} }
const navs = [
  ['discover', Compass],
  ['network', UsersRound],
  ['team', Layers3],
  ['saved', Bookmark],
]
function pageFromHash() {
  const key = window.location.hash.slice(1)
  return Object.hasOwn(names, key) ? key : 'discover'
}

function Header({ page, go, me, open, count }) {
  const [menu, setMenu] = useState(false),
    wrap = useRef(null)
  useEffect(() => {
    if (!menu) return
    function dismiss(e) {
      if (e.key === 'Escape' || (e.type === 'pointerdown' && !wrap.current?.contains(e.target)))
        setMenu(false)
    }
    document.addEventListener('pointerdown', dismiss)
    window.addEventListener('keydown', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      window.removeEventListener('keydown', dismiss)
    }
  }, [menu])
  const choose = (fn) => {
    setMenu(false)
    fn()
  }
  return (
    <header>
      <div className="shell headerIn">
        <button className="brand" onClick={() => go('discover')}>
          <img src="/favicon.svg" alt="" />
          DevLink
        </button>
        <nav aria-label="Main">
          {navs.map(([k, Icon]) => (
            <button key={k} aria-current={page === k ? 'page' : undefined} onClick={() => go(k)}>
              <Icon size={18} />
              {names[k]}
              {k === 'team' && count > 0 && <span className="badge">{count}</span>}
            </button>
          ))}
        </nav>
        <div className="account" ref={wrap}>
          <button
            title="Algorithm lab"
            className={'ico labLink' + (page === 'lab' ? ' marked' : '')}
            aria-label="Algorithm lab"
            onClick={() => choose(() => go('lab'))}
          >
            <ChartNoAxesCombined size={21} />
          </button>
          <div className="divider" />
          <button
            className="switcher"
            aria-label="Account menu"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            <Face person={me} size={37} />
            <b>{me.name}</b>
            <ChevronDown size={16} />
          </button>
          {menu && (
            <section className="menu panel">
              <button onClick={() => choose(() => open(me.id))}>
                <UserRound size={17} />
                My profile
              </button>
              <button onClick={() => choose(() => open('profiles'))}>
                <Users size={17} />
                Switch profile
              </button>
              <button onClick={() => choose(() => go('lab'))}>
                <ChartNoAxesCombined size={17} />
                Algorithm lab
              </button>
              <button onClick={() => choose(() => open('reset'))}>
                <RotateCcw size={17} />
                Reset network
              </button>
            </section>
          )}
        </div>
      </div>
    </header>
  )
}

function Profile({ ctx, profile, close, showPaths = false, base }) {
  const { person, me, toggleSave, saved, team, open, connect } = ctx
  const [graph, setGraph] = useState(showPaths)
  const p = person(profile),
    self = p.id === me.id
  const direct = base.friends.some((row) => row.id === p.id)
  const through = base.mutuals.find((row) => row.id === p.id)?.mutual.map(person) || []
  return (
    <Dialog title={self ? 'My profile' : 'Developer profile'} drawer close={close}>
      <div className="profileIntro">
        <Face person={p} size={84} online />
        <div>
          <h2>{p.name}</h2>
          <p>{p.role}</p>
          <span className="place">
            <MapPin size={14} />
            {p.city}
          </span>
        </div>
        {!self && <SaveButton p={p} toggle={toggleSave} saved={saved.includes(p.id)} />}
      </div>
      <div className="profileBadges">
        <span className={p.available ? 'status' : 'status busy'}>
          <i />
          {p.available ? 'Available for projects' : 'Currently busy'}
        </span>
        {direct && (
          <span className="connectionStatus">
            <CheckCircle2 size={15} />
            Connected
          </span>
        )}
      </div>
      {!self && (
        <div className="actions">
          {!direct && (
            <button
              className="btn primary"
              onClick={() => {
                connect(p.id)
                close()
              }}
            >
              <UserRoundPlus size={18} />
              Connect
            </button>
          )}
          <TeamButton {...team(p)} />
        </div>
      )}
      <div className="profileBlock">
        <h3>Skills</h3>
        <Skills skills={p.skills} />
      </div>
      <div className="profileBlock">
        <h3>Featured project</h3>
        <div className="project">
          <strong>
            <FolderGit2 size={18} />
            {p.project.title}
          </strong>
          <p>{p.project.description}</p>
        </div>
      </div>
      {through.length > 0 && (
        <div className="profileBlock">
          <div className="between">
            <h3>
              {through.length} mutual {through.length === 1 ? 'connection' : 'connections'}
            </h3>
            <button className="textBtn" aria-expanded={graph} onClick={() => setGraph(!graph)}>
              <Waypoints size={16} />
              {graph ? 'Hide map' : 'View map'}
            </button>
          </div>
          {graph && <Diagram me={me} match={p} mutuals={through} open={(id) => open(id)} large />}
          <div className="sharedPeople">
            {through.map((f) => (
              <button className="personLink" key={f.id} onClick={() => open(f.id)}>
                <Face size={34} person={f} />
                <div>
                  {f.name}
                  <p>{f.role}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
      {!self && !direct && !through.length && (
        <div className="profileBlock">
          <h3 className="withIcon">
            <Globe2 size={18} />
            Outside your network
          </h3>
          <p className="sectionText">You don’t share a connection with {p.name.split(' ')[0]} yet.</p>
        </div>
      )}
      {self && (
        <div className="profileBlock">
          <h3>Your network</h3>
          <p className="sectionText">
            {base.friends.length} direct connections · {base.mutuals.length} people through mutuals
          </p>
          <button className="btn" onClick={() => open('profiles')}>
            Switch profile
          </button>
        </div>
      )}
      <p className="hint">Sample portfolio. Team and network changes are saved on this device.</p>
    </Dialog>
  )
}
function Profiles({ ctx, close, choose }) {
  const [query, setQuery] = useState('')
  const matches = ctx.people.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <Dialog title="Switch profile" close={close}>
      <label className="miniSearch">
        <Search size={17} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Find a developer"
          aria-label="Find a developer"
        />
      </label>
      <div className="peopleList">
        {matches.map((p) => (
          <button key={p.id} onClick={() => choose(p.id)}>
            <Face person={p} size={41} />
            <div>
              <strong>{p.name}</strong>
              <span>{p.role}</span>
            </div>
            {p.id === ctx.me.id && <Check size={18} />}
          </button>
        ))}
        {!matches.length && <p className="hint">No matching names.</p>}
      </div>
      <p className="hint">
        Each profile has its own saved developers and team. All profiles share one local network.
      </p>
    </Dialog>
  )
}

export default function DevLink() {
  const [page, setPage] = useState('discover'),
    [dialog, setDialog] = useState(null)
  const [state, setState] = useState(baseline),
    [network, setNetwork] = useState(null),
    [error, setError] = useState('')
  const [base, setBase] = useState(null),
    [result, setResult] = useState(null)
  const [scope, setScope] = useState('all'),
    [filter, setFilter] = useState(initialFilters)
  const [busy, setBusy] = useState(false),
    [toast, setToast] = useState(null),
    [up, setUp] = useState(false)
  const { viewer, additions, teams, needs, saved } = state

  useEffect(() => {
    const change = () => {
      setPage(pageFromHash())
      setDialog(null)
      window.scrollTo(0, 0)
    }
    change()
    window.addEventListener('hashchange', change)
    const show = () => setUp(window.scrollY > 850)
    window.addEventListener('scroll', show, { passive: true })
    try {
      const data = JSON.parse(localStorage.getItem(storeKey))
      if (
        data?.viewer > 0 &&
        data.viewer <= 51 &&
        data.teams &&
        data.saved &&
        data.needs &&
        Array.isArray(data.additions)
      )
        setState(data)
    } catch {}
    getData('network')
      .then(setNetwork)
      .catch(() => setError('Could not load the developer network.'))
    return () => {
      window.removeEventListener('hashchange', change)
      window.removeEventListener('scroll', show)
    }
  }, [])
  useEffect(() => {
    if (!network) return
    const cancel = new AbortController()
    getData('discover', { target: viewer, additions }, cancel.signal)
      .then((data) => {
        if (!cancel.signal.aborted) setBase(data)
      })
      .catch((e) => {
        if (!cancel.signal.aborted) setError(e.message)
      })
    return () => cancel.abort()
  }, [network, viewer, additions])
  useEffect(() => {
    if (!base || base.target !== viewer) return
    if (!filter.q && !filter.skills.length && !filter.available && !filter.role && !filter.city) {
      setResult(base)
      setBusy(false)
      return
    }
    const cancel = new AbortController()
    setBusy(true)
    const timer = setTimeout(
      () => {
        getData('discover', { target: viewer, additions, ...filter }, cancel.signal)
          .then((data) => {
            if (!cancel.signal.aborted) {
              setResult(data)
              setBusy(false)
            }
          })
          .catch((e) => {
            if (!cancel.signal.aborted) setError(e.message)
          })
      },
      filter.q ? 145 : 0,
    )
    return () => {
      cancel.abort()
      clearTimeout(timer)
    }
  }, [viewer, additions, filter, base])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3700)
    return () => clearTimeout(t)
  }, [toast])
  function update(patch, msg, undo = false) {
    const next = { ...state, ...patch }
    setState(next)
    try {
      localStorage.setItem(storeKey, JSON.stringify(next))
      setToast({ msg, undo: undo ? () => update({ additions }, 'Connection undone') : null })
    } catch {
      setToast({ msg: 'Changes will last only for this session.' })
    }
  }
  const close = () => setDialog(null)
  const open = (id, paths = false) => setDialog({ id, paths })
  function go(key, skill = '') {
    setScope('all')
    setFilter(skill ? { ...initialFilters, skills: [skill] } : initialFilters)
    setPage(key)
    close()
    if (location.hash !== '#' + key) location.hash = key
    window.scrollTo(0, 0)
  }
  const find = (skill) => go('discover', skill)
  if (error)
    return (
      <div className="loading" role="alert">
        {error}
        <button className="btn" onClick={() => location.reload()}>
          Retry
        </button>
      </div>
    )
  if (!network || !base || !result || result.target !== viewer || base.target !== viewer)
    return (
      <div role="status" className="loading">
        <img alt="" src="/favicon.svg" width="44" />
        Loading your network…
      </div>
    )
  const people = network.people,
    person = (id) => people[id - 1],
    me = person(viewer),
    ids = teams[viewer] || []
  const skillSet = [...new Set(people.flatMap((p) => p.skills))].sort()
  const savedIds = saved[viewer] || []
  const toggleSave = (id) =>
    update(
      { saved: { ...saved, [viewer]: changeItem(savedIds, id) } },
      savedIds.includes(id) ? 'Removed from saved' : person(id).name + ' saved',
    )
  const team = (p) => {
    const member = ids.includes(p.id)
    return {
      name: p.name,
      member,
      act: () =>
        update(
          { teams: { ...teams, [viewer]: changeItem(ids, p.id) } },
          p.name + (member ? ' removed from your team' : ' added to your team'),
        ),
    }
  }
  const connect = (id) => {
    if (
      id === viewer ||
      base.friends.some((f) => f.id === id) ||
      additions.some((pair) => pair.includes(id) && pair.includes(viewer))
    )
      return
    update({ additions: [...additions, [viewer, id]] }, 'Connected with ' + person(id).name, true)
  }
  const ctx = { me, people, person, skills: skillSet, open, connect, saved: savedIds, toggleSave, team }
  return (
    <>
      <Header page={page} go={go} me={me} open={open} count={ids.length} />
      <main className="shell">
        {['discover', 'network', 'saved'].includes(page) && (
          <Directory
            key={page}
            {...{ page, ctx, filter, setFilter, result, busy, scope, setScope, find }}
          />
        )}
        {page === 'team' && (
          <Team
            me={me}
            people={people}
            ids={ids}
            team={team}
            open={open}
            skills={skillSet}
            find={find}
            needs={needs[viewer] ?? ['React', 'Spring Boot', 'PostgreSQL']}
            save={(list) => update({ needs: { ...needs, [viewer]: list } }, 'Project skills updated')}
          />
        )}
        {page === 'lab' && <Lab me={me} people={people} additions={additions} />}
        <footer>
          <span>DevLink · Fictional developer directory</span>
          <button onClick={() => go('lab')}>Algorithm lab</button>
        </footer>
      </main>
      {typeof dialog?.id === 'number' && (
        <Profile
          key={dialog.id}
          ctx={ctx}
          base={base}
          profile={dialog.id}
          close={close}
          showPaths={dialog.paths}
        />
      )}
      {dialog?.id === 'profiles' && (
        <Profiles
          ctx={ctx}
          close={close}
          choose={(id) => {
            update({ viewer: id }, 'Viewing as ' + person(id).name)
            go('discover')
          }}
        />
      )}
      {dialog?.id === 'reset' && (
        <Dialog title="Reset your network?" close={close}>
          <p className="sectionText">
            This clears added connections, saved developers, teams and skill choices for every profile in
            this browser.
          </p>
          <div className="actions">
            <button className="btn" onClick={close}>
              Cancel
            </button>
            <button
              className="btn primary"
              onClick={() => {
                update(baseline, 'Original network restored')
                go('discover')
              }}
            >
              Reset network
            </button>
          </div>
        </Dialog>
      )}
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={19} />
          {toast.msg}
          {toast.undo && <button onClick={toast.undo}>Undo</button>}
          <button aria-label="Dismiss" onClick={() => setToast(null)}>
            <X size={16} />
          </button>
        </div>
      )}
      {up && !dialog && (
        <button
          className="topBtn"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ChevronsUp size={21} />
        </button>
      )}
    </>
  )
}
