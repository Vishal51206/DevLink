# DevLink review guide

## A 90-second walkthrough

Use the starting profile, Aarav Mehta. If you have made changes and want to keep them, use a fresh browser profile. Reset network in the account menu clears the saved changes for every profile in this browser.

1. **Introduce the problem** — “Our project needs React and TypeScript. I want to know who can introduce me to a developer, and who else is available if nobody in my circle has those skills.”
2. **Show the split** — My network has 10 friends. Discover shows 30 mutual matches followed by 10 available strangers. The default account is separate from those 50 people.
3. **Narrow the search** — Select React for 10 mutuals and 3 outsiders. Add TypeScript in All of mode to get 5 and 1. Open Outside network and save Mira Kapoor. Reset filters, then search Rust. Only Varun Joshi matches, with no shared friend.
4. **Explain BFS** — Clear search. Select Ananya Rao’s six mutual connections. Play BFS and show both map pages. The first hop finds direct friends. Six of them know Ananya. She appears once with a score of six. Add her to the team, then connect.
5. **Prove the graph changed** — My network now has 11 people. Arjun gains a sixth mutual. In Saved, Mira now shares Ananya with Aarav. There are still 30 mutuals because one person left and another joined. Nine outsiders remain.
6. **Build a team** — React and Spring Boot are covered. Use Find developers beside PostgreSQL, open Rohan Kapoor and add him to the team. All three example skills are covered. A team selection alone never creates an edge.
7. **Show correctness and scale** — Use the chart icon for Algorithm lab. Select PDF exercise and target 1. The order is 5, 4, 6. User 5 appears through 2 and 3. Users 7 and 8 need three hops. Open Benchmarks to show all 2,500 comparisons and discuss the costs below.

## Explain the two result groups

**Mutuals** come from a depth-two BFS. The graph uses a set for each adjacency list, so duplicate edges cannot inflate scores. The second frontier records each qualifying path grouped by candidate. The server sorts by descending count and ascending ID.

**Outside network** comes from filtering the directory. A developer must be available, match the requested filters and fall outside the union of the viewer, direct connections and all unfiltered two-hop matches. A person three hops away and someone in a disconnected component can both be outside the network. No longer path search is needed.

**Why separate the endpoints?** The assigned recommendation task only returns users at distance two. The app adds a separate discovery feature. The algorithm lab and benchmarks still compare the two strict algorithms. A combined directory request has additional scanning, sorting and graph construction costs.

## Likely questions

**Why BFS?** The first frontier contains direct friends. Expanding that frontier once reaches all length-two paths. Excluding distance zero and one leaves exactly distance two. The fixed depth lets us use nested loops without a queue.

**How are existing friends excluded?** We already have the target's complete adjacency set before expansion. A constant-time membership check excludes every direct friend including those found through a triangle.

**What if a user has a huge network?** Work depends on the sum of the degrees of the direct friends. Hubs can erase the speed advantage. Counting first, keeping only the top K and materializing explanations on demand can reduce ranking and output costs.

**Why count repeated encounters?** If Riya and Kabir both know Arjun, there are two distinct introductions. Suppressing the second encounter loses a mutual friend. Each adjacency set removes duplicate edges, and a map groups the paths under one result.

**What if two people have the same count?** Sort by ascending numeric user ID. Example 1 returns user 5 before 6 even if the input lists 6 first.

**Why retain an unfiltered mode?** It proves the assigned algorithm independently of skill metadata. We apply identical filters to the ranked outputs, so a skill never changes a mutual count.

**Why did BFS read more edges on a tiny graph?** On PDF example 1 the baseline makes six membership probes. BFS reads two initial entries and six more from the neighbors. Visiting fewer distinct profiles does not imply fewer adjacency reads or faster execution on every graph.

**What happens when someone has no friends?** Switch to Varun Joshi on the initial network. His Mutuals tab is empty. The outside directory still shows available people. Return to Aarav Mehta to show the original split.

**How do you know a developer can use React?** The demo shows declared skills and project evidence. Neither guarantees proficiency. A production version could link optional repositories and mentor feedback with the developer's permission.

**Does the live website serve half a million real people?** No. It serves a small synthetic directory. A separate Node benchmark uses 500,000 synthetic vertices and two million undirected edges. The live dashboard displays those recorded measurements.

**What is the difference between adding and connecting?** Shortlisting changes the team plan only. Connecting changes both ends of an undirected edge and triggers another query.

## Time and space

Let V be the number of users, d the target degree, S the target degree plus the sum of its friends’ degrees, C the distinct candidates and P their two-hop paths. With expected constant-time membership checks, the full scan costs O(V + (V − 1 − d) × d + C log C) and BFS costs O(S + C log C). Both return O(C + P) information. The graph itself takes O(V + E). Directory filtering adds a linear scan and sorting of matching friends and outsiders.

On the recorded 500,000-user graph the mean query times were 198.467 ms for the scan and 0.0837 ms for BFS. These are in-memory algorithm measurements on one machine. Network time, rebuilding the graph and searching the outside directory are excluded.

## Practice before presenting

Run the graph tests. Change a tie in a copy of an example and predict the new order before running it. Then follow one request from the React component through the API to the graph and back. Be ready to describe what you implemented, what was AI-assisted and what the tests demonstrate.
