# DevLink

**SNIST Y24 · Phase 2 · Group 2 · FriendSuggest**  
React client, Node.js API, undirected graph, two-hop breadth-first search.

A backend developer needs a teammate who knows React. Searching everyone says little about who could introduce them. DevLink finds people reachable through exactly two friendship edges, ranks them by shared friends, then filters by skill or availability. Each result shows the people connecting the two developers and an example project.

[Hosted demo](https://devlink-snist24.frolickingparrot64.chatgpt.site) (owner access) · [One-minute backup recording](docs/DevLink-demo.mp4) · [Review guide](docs/REVIEW.md) · [Postman tests](postman/DevLink.postman_collection.json)

![DevLink showing four two-hop paths from Aarav to Ananya](docs/discover.jpg)

## Run in VS Code

1. Extract the ZIP completely and open **DevLink.code-workspace** in VS Code. You can also use **File → Open Folder** and select the folder containing this README and the .vscode directory.
2. Check that Node.js 22.13 or newer is available using `node -v` in **Terminal → New Terminal**. If you just installed Node, restart VS Code.
3. Press **F5**. If prompted, select **DevLink: Run app**. The built-in Node debugger runs the API and serves the included React build. The browser should open at [http://127.0.0.1:3000](http://127.0.0.1:3000). No extensions, API keys or npm install are needed to run the demo.
4. Press **Shift+F5** to stop. For an occupied port, change PORT in [.vscode/launch.json](.vscode/launch.json) to 3001. Update the Postman baseUrl to match.

### Work on the code

Use **Terminal → Run Task** to select a DevLink task.

- **Run all tests** runs the Node test suite. To step through the graph, open [src/graph.mjs](src/graph.mjs), put a breakpoint inside the inner loop of bfs, and run **DevLink: Debug graph tests** from the Run and Debug panel.
- **Install build dependencies** runs npm ci. Run it once before editing the client. It requires internet access.
- **Watch React changes** rebuilds the client when you save JSX or CSS inside [web/](web/). Refresh the browser to see changes. Stop the watcher with **Tasks: Terminate Task**. Use **Ctrl+Shift+B** for a one-time build.
- For API edits, save [src/api.mjs](src/api.mjs) and restart debugging with **Ctrl+Shift+F5**. Use the [Postman collection](postman/DevLink.postman_collection.json) to call the local API.
- **Run full benchmark** regenerates all benchmark files. The recorded measurements are already included.

If F5 is unavailable, open **Run → Start Debugging** or use the terminal command below. Running only the HTML file cannot serve the API.

## Run the demo

Use Node.js 22.13+ (tested with 24.24). Extract the entire folder. From the directory containing this README run

```sh
node server.mjs
```

Open [http://localhost:3000](http://localhost:3000). Stop with Ctrl+C. The prebuilt React client, font, portraits and data are included. The demo works offline without installing packages, signing up or supplying credentials. On Windows you can also double-click `Start-DevLink.cmd` after installing Node.

- **Discover** shows all eligible second-degree developers by default. Search text matches part of a name, role, location or skill. Use **Filters** for an exact skill and optional availability requirement.
- **Select a developer** to see the mutual paths. On mobile, tap the card to open the map. **Play BFS** illustrates the two frontiers for this result. A portrait opens its profile.
- **Add to team** shortlists a person. **My team** tracks required skills and helps you find someone for each gap. It starts with three editable example requirements.
- **View profile → Connect** adds an undirected edge to the active demo network and reranks results. No messages or invitations are sent. Switching the profile in the top right lets you see the reverse edge. **Reset demo network** restores all profiles and clears the local teams.
- **Algorithm lab** compares both methods on the developer network and the three PDF graphs. **Benchmarks** shows a separate recorded performance experiment.

The 25 profiles, 48 initial friendships, portfolios, availability and portraits are fictional. Skills are illustrative claims. There is no GitHub integration or proficiency verification. The browser stores team lists and project skills per profile and shares added friendships between profiles in that browser. Each request reconstructs the small demo graph from the seed plus submitted additions. Other devices do not sync.

## Develop and test

| Command | Purpose |
| --- | --- |
| `node --test` | Run the graph, generator and HTTP tests without installing dependencies |
| `npm ci` | Install pinned packages for rebuilding the client |
| `npm run build` | Bundle React and CSS into `public/` after editing `web/` |
| `npm start` | Start the Node service with the current bundle |
| `npm run benchmark` | Regenerate all measurements, CSV and charts. Allow several minutes and several GB of free RAM |

If Windows PowerShell blocks npm scripts, use `npm.cmd` in place of `npm`. Restart the service after server code changes. The API reads benchmark results from disk, so refresh the lab after rerunning the benchmark.

The ZIP contains a Git working tree. Run `git log --oneline` to view the incremental development history. No remote is configured. The hosted edition uses the same React components and Fetch handler in a managed runtime. This portable edition serves both the client and API using Node's built-in HTTP module. For another Node host use `node server.mjs`, set `HOST=0.0.0.0`, accept the platform's `PORT` and use `/api/health` as the health check.

## Engineering walkthrough

1. [Graph and methods](src/graph.mjs) store one adjacency Set per user. Inserting both directions once prevents duplicate paths. IDs are contiguous integers from 1 to V. No self-loops.
2. [Demo data](src/people.mjs) stores the developer attributes and original edge list. Skills never create friendships.
3. [API handler](src/api.mjs) validates queries, selects a method, optionally compares the full ordered results and then applies profile filters. [Node adapter](server.mjs) serves the API and a fixed list of static assets.
4. [React app](web/DevLink.jsx) renders the list and team builder. [Map](web/Map.jsx) draws one path per returned mutual friend, four at a time. [Lab](web/Lab.jsx) visualizes the query counters and benchmark report.
5. [Benchmark runner](benchmark/run.mjs) launches each algorithm in a separate process and checks exact equality of target IDs, ranks, counts and mutual IDs. [Automated tests](test/) include every target in every simple graph on five vertices, a total of 5,120 cases.

### Why the algorithm works

The scan considers every ID and tests each direct friend for membership in each eligible candidate's friend set. BFS starts with the full set of direct friends as its first frontier. It visits each of their neighbors without expanding the second frontier. Each accepted encounter through friend f proves one distinct path u → f → candidate. The same candidate can be encountered through different friends, so a visited flag alone would undercount. A map groups these paths by candidate ID.

Every eligible second-degree developer has at least one such path. Every returned developer has a two-edge path and is neither the source nor directly adjacent to it. Its shortest distance is therefore exactly two. Sorting by descending count, then ascending numeric user ID, is deterministic. The optional profile filters only remove rows.

### Complexity and trade-offs

V means users, E friendships, d the target's degree, S = d + sum of degrees of direct friends, C unique candidates and P eligible two-hop paths. Membership checks are expected constant time. These bounds assume the graph is already built.

| Method | Time including ranking | Extra storage with mutual ID lists |
| --- | --- | --- |
| All-user scan | O(V + (V − 1 − d) × d + C log C) | O(C + P) |
| Two-hop BFS | O(S + C log C) | O(C + P), reusing the existing direct set |

Both use O(V + E) for the graph. The brief's count-only BFS takes O(d + C) auxiliary space if the direct frontier is copied. Our output includes all P mutual IDs to explain recommendations. The scan streams candidates, so it does not need to store V empty results. Sorting may require O(C) scratch space. The additional profile filter is O(C) for the bounded demo profiles. The demo API also spends O(V + E) to build the graph per request. A large deployment should maintain a shared graph or a versioned adjacency index.

A hub can make S approach the full graph size. Sorting large candidate sets and retaining every mutual path then become expensive. A top-K heap can reduce ranking work to O(C log K) after counting. Load mutual lists only for visible results to save memory. An isolated account has no two-hop evidence, so DevLink returns an empty state. Mutual counts indicate network overlap and can favor popular users. They cannot establish competence.

## API contract

The Postman collection defaults to `http://127.0.0.1:3000`. Start the local server first, import the collection and choose Run collection. [Recorded Newman results](docs/postman-results.txt) cover 17 requests and 48 assertions. To run from a second terminal with npm and network access use `npx newman@6.2.3 run postman/DevLink.postman_collection.json`.

| Method and endpoint | Behavior |
| --- | --- |
| GET `/api/health` | Service health |
| GET `/api/network` | All fictional people and base edges |
| GET `/api/users/1/recommendations?skill=React&available=true&algorithm=both` | Ranked results for a demo ID. Optional `q`, `skill`, `available`, `algorithm` |
| POST `/api/recommendations` | JSON with integer `target`, optional filters, `additions` and optional custom `graph` |
| GET `/api/benchmarks` | Measurements for all sizes, both methods and all runs |

`algorithm` accepts `bfs` (default), `naive` or `both`. The response includes direct friends, graph size, friendship count and each requested algorithm's `rows` and `stats`. Rows contain `id`, `count` and `mutual`. The `identical` flag compares unfiltered rankings in both mode. On the developer network `matches` is the filtered row count, while `stats.candidates` is the original candidate count.

Send this JSON to POST `/api/recommendations` to replay the PDF exercise.

```json
{
  "target": 1,
  "algorithm": "both",
  "graph": {
    "size": 8,
    "edges": [[1,2],[1,3],[2,4],[2,5],[3,5],[3,6],[4,7],[5,7],[6,8]]
  }
}
```

User 5 leads with two paths. Users 4 and 6 tie with one path each. Users 7 and 8 are three hops away. To simulate a friendship on the demo network, post `{"target":1,"additions":[[1,6]]}`. Additions apply only to that request. The client sends the saved additions again on the next query.

Custom API graphs allow 1–1,000 users with up to 4,000 edge pairs and up to 4,000 additional pairs. The standalone benchmark runs larger graphs directly. Custom graphs have no profile metadata. Errors include 400 for invalid edges, options or filters, 404 for a missing target, 405 for unsupported methods, 413 for large bodies and 415 for non-JSON POSTs.

## Recorded benchmark

[All 50 method runs](benchmark/runs.csv) · [Machine-readable results](benchmark/results.json) · [Graph generator](benchmark/generate.mjs) · [Measurement code](benchmark/measure.mjs)

![Average recommendation latency and users examined on log scales](benchmark/scaling.svg)

The generator seeds four disconnected regions. It mixes overlapping local circles, high-degree hubs and random links, with reserved isolates. The largest dataset contained 5,280 isolates, 11,562 users with one or two friends, and a maximum degree of 145. Each algorithm uses the same graph and same 100 distinct random targets per run. Five runs per graph use different seeded samples. Ten warm-up queries are excluded. Timings include path collection and sorting, and exclude graph construction, network overhead and equality checks.

| Users | Edges | Scan ms | BFS ms | Scan users | BFS users | Scan visits | BFS visits | Candidates, both | Scan / BFS peak MB |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1,000 | 3,000 | 0.2062 | 0.1707 | 1,000 | 73.26 | 5,784.75 | 93.77 | 67.40 | 56.45 / 61.67 |
| 10,000 | 30,000 | 1.3545 | 0.0571 | 10,000 | 86.57 | 59,574.08 | 97.58 | 80.60 | 65.35 / 68.89 |
| 50,000 | 200,000 | 14.1681 | 0.1742 | 50,000 | 159.94 | 372,493.83 | 173.21 | 152.49 | 103.39 / 99.56 |
| 100,000 | 500,000 | 40.7883 | 0.1452 | 100,000 | 236.08 | 901,070.68 | 254.40 | 227.07 | 160.17 / 153.49 |
| 500,000 | 2,000,000 | 198.4670 | 0.0837 | 500,000 | 163.77 | 3,906,850.71 | 175.34 | 155.95 | 424.63 / 418.05 |

All 2,500 paired queries produced identical rankings and paths. At the largest size the mean number of user IDs examined dropped by 99.97%. The scan counts every ID it considers. BFS counts distinct direct friends plus distinct eligible second-hop profiles. Visits count adjacency entries read, including repeated scans of the target's direct list in the baseline. These are different measures of work.

Peak MB is the OS process high-water RSS across five runs for one method and size. It includes the graph, runtime and retained comparison results. All other values are per-query means. The machine used Node 24.24.0 on Linux with an AMD EPYC 7763. These are synthetic in-memory measurements. Cold starts, JIT, garbage collection, local density and the specific machine affect the values. The 100,000-user graph is denser than the largest graph, so BFS can do more work there.

## Credits

React, React DOM, Lucide, Simple Icons and Inter are included with their [software notices](docs/Third-party-licenses.txt) and [font license](docs/Inter-OFL.txt). The portrait sheet was AI-generated for this fictional demo. Product names and logos identify skills and do not imply endorsement.
