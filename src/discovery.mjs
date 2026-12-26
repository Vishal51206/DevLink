import { bfs } from './graph.mjs'
import { people } from './people.mjs'

const invalid = (message) => {
  throw Object.assign(new Error(message), { status: 400 })
}
const normalize = (s) => s.toLowerCase().trim()
function predicate({
  q = '',
  skills = [],
  skill = '',
  match = 'all',
  role = '',
  city = '',
  available = false,
}) {
  if (
    ![q, skill, role, city].every((v) => typeof v === 'string' && v.length <= 120) ||
    typeof available !== 'boolean' ||
    !['all', 'any'].includes(match) ||
    !Array.isArray(skills) ||
    skills.length > 50 ||
    skills.some((s) => typeof s !== 'string' || !s.trim() || s.length > 60)
  )
    invalid('Check search text, skills, match mode, role, location and availability')
  const required = [...new Set([...skills, skill].map(normalize).filter(Boolean))]
  const terms = normalize(q)
    .split(/[\s,]+/)
    .filter(Boolean)
  const wantedCity = normalize(city),
    wantedRole = normalize(role)
  return ({ id }) => {
    const p = people[id - 1],
      stack = p.skills.map(normalize)
    const text = normalize([p.name, p.role, p.city, ...stack].join(' '))
    return (
      (!available || p.available) &&
      (!wantedCity || normalize(p.city) === wantedCity) &&
      (!wantedRole || normalize(p.role) === wantedRole) &&
      (!required.length || required[match === 'all' ? 'every' : 'some']((s) => stack.includes(s))) &&
      terms.every((term) => text.includes(term))
    )
  }
}

// Apply the predicate only after building the complete relationship partition.
// A busy or unselected intermediary still counts toward the introductions.
export function discover(network, options) {
  const { target } = options,
    accepts = predicate(options)
  const ranked = bfs(network, target)
  const direct = network.friends(target)
  const excluded = new Set([target, ...direct, ...ranked.rows.map((r) => r.id)])
  const mutuals = ranked.rows.filter(accepts)
  const outside = [],
    friends = []
  for (const p of people) {
    const row = { id: p.id, count: 0, mutual: [] }
    if (!accepts(row)) continue
    if (direct.has(p.id)) friends.push(row)
    else if (p.available && !excluded.has(p.id)) outside.push(row)
  }
  const byName = (a, b) =>
    people[a.id - 1].name.localeCompare(people[b.id - 1].name, 'en') || a.id - b.id
  outside.sort(byName)
  friends.sort(byName)
  return {
    target,
    mutuals,
    outside,
    friends,
    order: [...mutuals, ...outside].map((r) => r.id),
    counts: { mutuals: mutuals.length, outside: outside.length, friends: friends.length },
    bfsStats: ranked.stats,
  }
}
