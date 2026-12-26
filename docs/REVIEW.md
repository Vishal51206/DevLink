# DevLink review guide

## A 90-second walkthrough

Start from the initial profile, Aarav. If you have experimented, use the profile menu to reset the demo first.

1. **Problem.** “I can build a Spring Boot API, but I need a React teammate. I want to know which people in my network can introduce me.”
2. **Discovery.** Set the skill filter to React and select available people only. Ananya, Arjun and Aditya have four, three and two mutual connections respectively. Open Arjun's map. Play BFS and name Riya, Kabir and Meera. Open his PairPad project.
3. **Team.** Shortlist Arjun. In My team, React and Spring Boot are covered. Choose Find developers beside PostgreSQL and add Rohan. All three example skills are now covered.
4. **Change the graph.** Clear filters. Open Ananya's profile and choose Connect. Ananya becomes a direct friend and disappears. Arjun gains Ananya as a fourth mutual. Nisha and Omar move into range. Reset the demo after this step.
5. **Correctness.** Open Algorithm lab and choose PDF exercise. For target 1 the order is 5, 4, 6. User 5 appears through 2 and 3. Users 7 and 8 need three hops and are excluded.
6. **Performance.** Open Benchmarks. Explain that the two algorithms ran on the same synthetic graphs. Show the latency and user counts, then change the table to edge visits and memory. State the machine-specific nature of the timings.

## Likely questions

**Why BFS?** The first frontier contains direct friends. Expanding that frontier once reaches all length-two paths. Excluding distance zero and one leaves exactly distance two. The fixed depth lets us use nested loops without a queue.

**How are existing friends excluded?** We already have the target's complete adjacency set before expansion. A constant-time membership check excludes every direct friend including those found through a triangle.

**What if a user has a huge network?** Work depends on the sum of the degrees of the direct friends. Hubs can erase the speed advantage. Counting first, keeping only the top K and materializing explanations on demand can reduce ranking and output costs.

**Why not mark a candidate visited immediately?** If Riya and Kabir both know Arjun, there are two distinct introductions. Suppressing the second encounter loses a mutual friend. Each adjacency set removes duplicate edges, and a map groups the paths under one result.

**What if two people have the same count?** Sort by ascending numeric user ID. Example 1 returns user 5 before 6 even if the input lists 6 first.

**Why retain an unfiltered mode?** It proves the assigned algorithm independently of skill metadata. We apply identical filters to the ranked outputs, so a skill never changes a mutual count.

**Why did BFS read more edges on a tiny graph?** On PDF example 1 the baseline makes six membership probes. BFS reads two initial entries and six more from the neighbors. Visiting fewer distinct profiles does not imply fewer adjacency reads or faster execution on every graph.

**What happens when someone has no friends?** Switch to Sam Thomas. There are no valid two-hop suggestions. No fabricated recommendations fill the screen.

**How do you know a developer can use React?** The demo shows declared skills and project evidence. Neither guarantees proficiency. A production version could link optional repositories and mentor feedback with the developer's permission.

**Does the live website serve half a million real people?** No. It serves a small synthetic directory. A separate Node benchmark uses 500,000 synthetic vertices and two million undirected edges. The live dashboard displays those recorded measurements.

**What is the difference between adding and connecting?** Shortlisting changes the team plan only. Connecting changes both ends of an undirected edge and triggers another query.

## Practice before presenting

Run the graph tests. Change a tie in a copy of an example and predict the new order before running it. Then follow one request from the React component through the API to the graph and back. Be ready to describe what you implemented, what was AI-assisted and what the tests demonstrate.
