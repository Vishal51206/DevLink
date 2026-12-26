import { useState } from 'react'
import { Users, Plus, CheckCircle2, Trash2, Check, X } from 'lucide-react'
import { Face, Skills } from './common.jsx'
export default function Team({ me, people, team, ids, open, skills, needs, save, find }) {
  const members = [me, ...ids.map((id) => people[id - 1])]
  const covered = new Set(members.flatMap((p) => p.skills))
  const [skill, setSkill] = useState('')
  return (
    <>
      <div className="intro">
        <div>
          <h1>My team</h1>
          <p>Build a shortlist and check your project’s skill coverage.</p>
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
              Open a developer profile and select Add to team to shortlist someone here.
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
