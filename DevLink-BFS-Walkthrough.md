# DevLink 2.0 · Presenting two-hop BFS in VS Code

**Start with the question**  
“Aarav needs a React developer. We want to tell him both whom to contact and which friends can introduce him. The graph tells us who knows whom. We check skills separately.”

**Open the original file**  
Open the extracted `DevLink-VSCode` folder containing `package.json`. Press **Ctrl+P**, enter `src/graph.mjs:56` and press Enter. To keep these notes next to the code, open this document in VS Code and use **Ctrl+K** followed by **V** to preview it to the side. Keep the original file unchanged so the line numbers match.

## 1. The 60-second explanation

> Our users are vertices and friendships are undirected edges. Every user has a set of direct friends. For the selected user, those friends are the entire first level of BFS.
>
> I loop through them and look at each friend's neighbors. I skip the selected user and existing friends. Every remaining user is exactly two friendships away.
>
> The key line is 65. If Riya and Kabir both know Ananya, I want one suggestion for Ananya with two possible introductions. So I use Ananya's ID as the map key and append Riya's and Kabir's IDs to the same list. We never expand Ananya's own list at this stage.
>
> Finally, I count the introductions, sort by highest count and break ties by lower user ID. Discover then applies the skill filters and lists available people outside this network separately.

## 2. Why the two loops are enough

**Level 0** is the selected person. **Level 1** is the complete set returned by `graph.friends(target)`. **Level 2** contains the neighbors of that set after removing levels 0 and 1.

The algorithm knows the stopping depth in advance. It already has every level-one user, so it can loop over that set directly without a queue. It records level-two users but never opens their adjacency lists. The two nested loops alone do not define BFS. What matters is the expansion by level and where it stops.

## 3. The graph setup · lines 1–26

```js
// Vertices are the integers 1..size. Index zero is deliberately unused.
export class Graph {
  constructor(size, edges = []) {
    if (!Number.isSafeInteger(size) || size < 1) throw new RangeError('Invalid graph size')
    this.size = size
    this.adj = Array.from({ length: size + 1 }, () => new Set())
    this.edgeCount = 0
    for (const [a, b] of edges) this.add(a, b)
  }

  friends(id) {
    if (!Number.isInteger(id) || id < 1 || id > this.size) throw new RangeError('Unknown user')
    return this.adj[id]
  }

  add(a, b) {
    const left = this.friends(a),
      right = this.friends(b)
    if (a === b) throw new RangeError('Self friendships are not allowed')
    if (left.has(b)) return false
    left.add(b)
    right.add(a)
    this.edgeCount++
    return true
  }
}
```

| Line | Explain what the code does |
| --- | --- |
| 1–3 | `Graph` is a reusable class. `size` is the number of users. The optional list of friendships defaults to empty. IDs begin at 1. |
| 4–5 | Reject an invalid size and remember the valid size. |
| 6 | Create one independent `Set` per index. For six users there are seven slots because index 0 is unused. A set stores a given neighbor only once. |
| 7–8 | Start with zero friendships. Unpack each edge pair into `a` and `b` and call `add`. |
| 11–13 | Validate an ID, then return the actual adjacency set for that user. The code does not copy or search the whole graph. |
| 16–18 | Look up both endpoint sets before changing either one. |
| 19–20 | Reject self-friendships. A repeated edge returns `false` without changing the graph. |
| 21–22 | Add B to A's set and A to B's. This makes the edge undirected. |
| 23–24 | Count the friendship once and return `true`. |

The graph stores IDs. The profile names and skills live in `src/people.mjs`. An edge means friendship, not skill similarity.

## 4. The exact BFS function · lines 54–70

```js
// Fixed-depth BFS. The direct set is the entire first frontier. Never expand level 2.
// Record each distinct length-two path, even when its endpoint was already seen.
export function bfs(graph, target) {
  const direct = graph.friends(target)
  const paths = new Map()
  let visits = direct.size
  for (const friend of direct) {
    for (const id of graph.adj[friend]) {
      visits++
      if (id === target || direct.has(id)) continue
      if (!paths.has(id)) paths.set(id, [])
      paths.get(id).push(friend)
    }
  }
  const rows = Array.from(paths, ([id, mutual]) => ({ id, count: mutual.length, mutual }))
  return rank(rows, direct.size + paths.size, visits)
}
```

Use the first six-user test below. In this section the numbers are test IDs, separate from the developer directory.

| Line | What to say while pointing at it |
| --- | --- |
| 54–55 | “We stop after two hops but retain every different friend who can introduce us.” |
| 56 | “The function receives a graph and the ID we want recommendations for. Here the target is 1.” |
| 57 | “Get the selected user's direct friends as a set. Here they are 2 and 3.” |
| 58 | “Create a map. Its key is a candidate ID and its value is an array of mutual friend IDs.” |
| 59 | “Start our work counter at two because we count the two first-hop entries. This is a measurement, not a visited set or a score.” |
| 60 | “The outer loop picks one direct friend at a time. First 2, then 3.” |
| 61 | “The inner loop reads that friend's neighbors. For friend 2 the IDs are 1, 4 and 5.” |
| 62 | “Count each entry we inspect even if the next line skips it.” |
| 63 | “Skip myself or anyone already connected to me. Continue moves to the next neighbor in the inner loop.” |
| 64 | “If this candidate has no list yet, create an empty one. Never reset an existing list.” |
| 65 | “Append the friend who introduced the candidate. We store 2 under key 4, then append 3 under that same key. One candidate, two introductions.” |
| 66 | “End the inner loop after scanning the current friend's neighbors.” |
| 67 | “End the outer loop after scanning all direct friends. We do not expand the candidates.” |
| 68 | “Turn each map entry into one result object. Destructure the key and value as `id` and `mutual`. The length of the array is the mutual count.” |
| 69 | “Pass the result array and two counters to the ranking helper. The target is excluded from the distinct user count.” |
| 70 | “The BFS function ends here.” |

**Reading line 68 in Java terms**  
`paths` acts like a `Map<Integer, List<Integer>>`. For the entry `4 → [2, 3]`, the callback receives `[4, [2, 3]]` and returns `{ id: 4, count: 2, mutual: [2, 3] }`. The parentheses around the object tell JavaScript that the arrow function returns an object. The names `id` and `mutual` are shorthand for properties of the same names.

## 5. The ranking helper · lines 28–31

```js
function rank(rows, usersExamined, relationshipsTraversed) {
  rows.sort((a, b) => b.count - a.count || a.id - b.id)
  return { rows, stats: { usersExamined, relationshipsTraversed, candidates: rows.length } }
}
```

- **28** receives the candidate rows, distinct users examined and adjacency entries counted.
- **29** sorts the array in place. `b.count - a.count` puts higher counts first. A tie produces 0, so `||` uses `a.id - b.id` to put the smaller ID first. The fallback is a number, not a Boolean.
- **30–31** return the rows and the statistics. `rows.length` counts unique candidates. It does not count all paths.

## 6. Live dry run · PDF example 1

Find the original edges in `test/graph.test.mjs` lines 5–21 or in `web/Lab.jsx` lines 8–18. Open **Algorithm lab → Playground → PDF example 1 → User 1** to show the same graph on the site.

- User 1 knows 2 and 3.
- User 2 knows 1, 4 and 5.
- User 3 knows 1, 4 and 6.

| Work counter | Friend | Neighbor | What changes |
| ---: | ---: | ---: | --- |
| 2 | — | — | Start with direct friends 2 and 3. The map is empty. |
| 3 | 2 | 1 | Skip the target. |
| 4 | 2 | 4 | Add `4 → [2]`. |
| 5 | 2 | 5 | Add `5 → [2]`. |
| 6 | 3 | 1 | Skip the target again. |
| 7 | 3 | 4 | Keep the existing key. Update it to `4 → [2, 3]`. |
| 8 | 3 | 6 | Add `6 → [3]`. |

**Expected result**  
User 4 ranks first with two introductions. Users 5 and 6 each have one, so 5 comes first in the tie. The counters are **5 users examined** (2 direct + 3 candidates), **8 adjacency entries** (2 + 3 + 3) and **3 candidates**. There are four qualifying paths to those three candidates. The checks on lines 115–119 of the graph test file verify the statistics.

## 7. Show the map changing in VS Code

1. Open the project root and the original `src/graph.mjs`. In **Run and Debug**, select **DevLink: Debug graph tests** from the dropdown without starting yet. This configuration already exists in `.vscode/launch.json`.
2. Right-click the gutter at **line 65**, select **Add Conditional Breakpoint** and enter `graph.size === 6 && target === 1 && id === 4`.
3. Add a conditional breakpoint on **line 69** with `graph.size === 6 && target === 1`.
4. Press **F5**. Breakpoints stop *before* the highlighted line executes. In the Debug Console, inspect `friend`, `id`, `visits` and `paths.get(4)` at line 65.
5. At the first stop, `friend` is 2, `visits` is 4 and the array is empty. Press **F10** once, then evaluate `paths.get(4)` to see `[2]`.
6. Press **F5** to reach the next stop. Now `friend` is 3 and the array is still `[2]`. Press **F10** once and inspect `paths.get(4)` again. It now contains `[2, 3]`.
7. Press **F5** to reach line 69. Inspect `rows`, `direct.size`, `paths.size` and `visits`. At this point the ranking helper has yet to run. This example already happens to be in rank order.
8. Disable the two breakpoints and resume with **F5**. The same example runs a second time to test the counters. To show a case where sorting changes the order, open **PDF exercise** in the lab. User 5 outranks user 4, and users 7 and 8 are three hops away.

For a quick check without debugging, run `node --test test/graph.test.mjs` in the project terminal. Run `npm test` for all of the tests. Use `npm start` to show the website if it is not already running.

## 8. How the real website calls this code

| Where to jump with Ctrl+P | What to point out |
| --- | --- |
| `web/DevLink.jsx:340` | The filtered search sends the viewer ID, new connections and filters to `getData`. Line 320 loads the unfiltered data. |
| `web/common.jsx:108` | `fetch` builds the API path. When there is a body, it sends JSON with POST. |
| `server.mjs:49` | The Node HTTP server hands the request to the API handler. |
| `src/api.mjs:156` | The POST handler routes `/api/discover` to `search` and `/api/recommendations` to `recommend`. |
| `src/api.mjs:30` | Search builds the graph from the original friendships, applies the supplied additions and calls `discover`. |
| `src/discovery.mjs:66` | Call BFS on the graph. The filter was prepared earlier but is applied to ranked mutuals at line 69. |
| `src/discovery.mjs:68` | Exclude the viewer, all direct friends and every unfiltered two-hop result from the outside group. |
| `src/discovery.mjs:72` | Scan profiles for matching friends and available outsiders. Lines 80–81 sort those two groups by name. Line 87 places the mutual matches before the outsiders. |
| `web/Lab.jsx:198` | The Playground uses the separate recommendations endpoint with `algorithm: 'both'`. See `src/api.mjs` lines 59–62 for the calls and comparison. |

**Use the initial Aarav profile to explain the product**  
Aarav (1) has ten direct friends. Ananya (6) is reached via Riya (2), Kabir (3), Meera (4), Dev (5), Nandini (26) and Karthik (27). See `src/people.mjs` lines 425–427. The result is one row with a score of six. These people are potential introducers. They do not have to know React themselves.

Start with a fresh browser profile to preserve any existing demo changes. Set **React + TypeScript**, **All of**, **Available only**. Five second-degree developers match and Mira Kapoor is the sole outside match. After connecting Aarav to Ananya, Ananya becomes a direct friend. Mira (42) becomes reachable through Ananya via edge `[6, 42]` on line 494. The new path is `1 → 6 → 42`. Adding someone to the team alone does not create this friendship.

For a direct API check while the app is running, open these URLs in a browser. Both GET requests use the initial graph without browser-specific additions.

- [Compare rankings](http://localhost:3000/api/users/1/recommendations?algorithm=both)
- [Discover available React and TypeScript developers](http://localhost:3000/api/discover?target=1&skill=React&skill=TypeScript&available=true)

## 9. Questions to expect

**Why not use a visited set?**  
A set that skips already-seen candidates would lose later introductions. The map gives one key per person, and its array preserves each distinct intermediary. Adjacency sets prevent duplicate friendships from inflating that score.

**What about a triangle?**  
When a friend leads to another existing friend, `direct.has(id)` is true. Line 63 skips that person. In PDF example 2, users 2 and 3 know each other, and only user 4 is recommended.

**How does the naive method differ?**  
In `src/graph.mjs` lines 34–52, the baseline loops through all user IDs and checks each eligible user's set against all direct friends. BFS starts from those friends and only reads their neighbor lists. Both use the same ranking function.

**Is BFS always faster?**  
No. The six-user example counts eight BFS adjacency entries and six baseline membership checks. These are different operations. In the starting directory, both algorithms return the same 30 candidates. BFS counts 102 entries and the baseline performs 400 membership checks. Neither number measures milliseconds.

**What is the complexity?**  
Let S be the target's degree plus the sum of the degrees of all direct friends. Let C be the number of distinct two-hop candidates and P the number of qualifying two-hop paths. With expected constant-time set and map operations, traversal takes O(S), ranking adds O(C log C), and the result and working data use O(C + P) space. The adjacency structure itself uses O(V + E). A full Discover request also builds the graph, scans profiles and sorts other groups.

**How do we know it is correct?**  
The graph tests compare both algorithms for every target on all 1,024 simple undirected graphs of five users. That is 5,120 comparisons of IDs, counts and mutual lists. The tests are in `test/graph.test.mjs`, lines 120–128.
