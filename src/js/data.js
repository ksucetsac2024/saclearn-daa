"use strict";
const IC = {
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .7-1.5l7-6a2 2 0 0 1 2.6 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
  layers: '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  cap: '<path d="M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  table: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  sync: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  right: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  left: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  upRight: '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  checks: '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8M13 12h8M13 18h8"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  skipBack: '<polygon points="19 20 9 12 19 4 19 20"/><line x1="5" x2="5" y1="19" y2="5"/>',
  skipFwd: '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" x2="19" y1="5" y2="19"/>',
  chevLeft: '<path d="m15 18-6-6 6-6"/>',
  chevRight: '<path d="m9 18 6-6-6-6"/>',
  max: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
  min: '<path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3"/>',
  shuffle: '<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 13h4M10 17h4"/>',
  sliders: '<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>',
  git: '<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/>',
  sidebar: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>',
  print: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/>',
  insta: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  yt: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  wa: '<path fill="currentColor" stroke="none" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>'
};
const ic = (name, size = 18) => `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[name] || ""}</svg>`;

const DAA_MODS = {
  1: { title: "Basics, Analysis & AVL", short: "Analysis & AVL", sum: "Step counting, asymptotic bounds, loop costs, recurrences, Master theorem, and self-balancing AVL trees." },
  2: { title: "Disjoint Sets, Graphs, D&C", short: "Graphs & D&C", sum: "Union–Find, connected components, BFS/DFS, topological sort, Kosaraju SCC, merge sort, and Strassen." },
  3: { title: "Greedy, DP, Backtracking", short: "Greedy, DP & BT", sum: "Fractional knapsack, Kruskal & Prim MST, Dijkstra, DP tables, Matrix Chain, Floyd–Warshall, and N-Queens." },
  4: { title: "B&B, Complexity, Randomized", short: "Hardness & Rand", sum: "Branch & bound for TSP, P vs NP vs NP-Complete, Clique & Vertex Cover reductions, bin packing, and randomized quicksort." }
};

const DAA_KEYPOINTS = {
  basics: [
    "Every valid algorithm guarantees five properties: Input, Output, Definiteness, Finiteness, and Effectiveness.",
    "A priori analysis counts steps mathematically as a function of n, independent of hardware or compiler.",
    "Total space S(P) = c + S_P(n), where variable space includes dynamic allocations and the recursion call stack.",
    "Worst case is the standard guarantee (e.g. Θ(n) for linear search when absent or at the last index)."
  ],
  asymptotic: [
    "O(g) is an asymptotic upper bound, Ω(g) is a lower bound, and Θ(g) is a tight bound combining both.",
    "Strict bounds o(g) and ω(g) exclude equal growth rates (limit is 0 for o, ∞ for ω).",
    "Fastest comparison method: take lim_{n→∞} f(n)/g(n); finite positive means Θ, 0 means o, ∞ means ω.",
    "Core hierarchy: 1 < log n < √n < n < n log n < n² < n³ < 2ⁿ < n!."
  ],
  loops: [
    "Sequential loops add; nested independent loops multiply; dependent inner loops sum as arithmetic series.",
    "Loop variable multiplying or dividing by a constant (i *= 2 or i /= 2) runs Θ(log n) times.",
    "Always count the loop header test as iterations + 1 (including the final failing check).",
    "Drop lower-order terms and constant factors only after computing the exact summation."
  ],
  recurrences: [
    "Iteration (unrolling) expands T(n) step by step until hitting the base case T(1) after k substitutions.",
    "Set the shrunk argument equal to the base case (e.g. n/2ᵏ = 1 ⇒ k = log₂ n) to collapse the sum.",
    "Substitution proves a guessed bound by induction: assume it holds for smaller inputs and prove for n.",
    "Never drop the negative lower-order term in substitution when a weak hypothesis fails the algebra."
  ],
  master: [
    "Applies to T(n) = aT(n/b) + f(n) with constants a ≥ 1, b > 1; compare f(n) against n^{log_b a}.",
    "Case 1 (leaves dominate): f(n) polynomially smaller ⇒ Θ(n^{log_b a}).",
    "Case 2 (balanced levels): f(n) = Θ(n^{log_b a} logᵏ n) ⇒ Θ(n^{log_b a} log^{k+1} n).",
    "Case 3 (root dominates): f(n) polynomially larger + regularity a·f(n/b) ≤ c·f(n) ⇒ Θ(f(n))."
  ],
  avl: [
    "Every node maintains balance factor bf = height(left) − height(right) ∈ {−1, 0, +1}.",
    "Single rotations fix straight imbalances (LL → right rotate, RR → left rotate).",
    "Double rotations fix zig-zag imbalances (LR → left then right, RL → right then left).",
    "Guaranteed height h < 1.44 log₂ n keeps search, insert, and delete strictly O(log n)."
  ],
  dsets: [
    "Supports three core operations: Make-Set(x), Find-Set(x), and Union(x, y).",
    "Union by rank attaches the shorter tree under the taller root, capping height at O(log n).",
    "Path compression flattens visited nodes straight to the root during Find-Set.",
    "Combined, m operations on n elements run in amortized O(m · α(n)) — practically constant time."
  ],
  components: [
    "Initialize each vertex in its own singleton set using Make-Set(v).",
    "Process each undirected edge (u, v): if Find(u) ≠ Find(v), call Union(u, v).",
    "At termination, vertices sharing the same representative belong to the same connected component.",
    "Two vertices lie in a cycle edge if Find(u) == Find(v) before merging."
  ],
  traversal: [
    "Adjacency matrix takes Θ(V²) space with O(1) edge lookup; adjacency list takes Θ(V + E) space.",
    "BFS uses a FIFO queue to explore layer by layer, finding unweighted shortest paths in O(V + E).",
    "DFS uses a stack/recursion to go deep first, classifying tree, back, forward, and cross edges.",
    "A directed graph contains a cycle if and only if DFS encounters a back edge."
  ],
  toposort: [
    "A topological ordering exists if and only if the graph is a Directed Acyclic Graph (DAG).",
    "DFS method: run DFS and output vertices in decreasing order of finishing time.",
    "Kahn's algorithm repeatedly removes vertices with in-degree 0 using a queue.",
    "If Kahn's algorithm outputs fewer than |V| vertices, the remaining subgraph contains a cycle."
  ],
  scc: [
    "An SCC is a maximal vertex set where every vertex can reach every other vertex via directed paths.",
    "Kosaraju Step 1: run DFS on G to record vertices by finishing time.",
    "Kosaraju Step 2–3: reverse all edges to form Gᵀ, then run DFS in decreasing finish-time order.",
    "Runs in Θ(V + E) time using adjacency lists; shrinking each SCC to a node always yields a DAG."
  ],
  mergesort: [
    "Divide splits array in half O(1), Conquer sorts two halves 2T(n/2), Combine merges in Θ(n).",
    "Recurrence T(n) = 2T(n/2) + Θ(n) solves to Θ(n log n) in best, average, and worst cases.",
    "Merge sort is stable (preserves equal-element order) and ideal for linked lists or external sorting.",
    "Auxiliary array space is Θ(n) — it is not an in-place sorting algorithm."
  ],
  strassen: [
    "Naive divide-and-conquer uses 8 recursive multiplications: T(n) = 8T(n/2) + Θ(n²) = Θ(n³).",
    "Strassen computes 7 clever block products (P₁…P₇) and 18 matrix additions/subtractions.",
    "New recurrence T(n) = 7T(n/2) + Θ(n²) lowers runtime to Θ(n^{log₂ 7}) ≈ Θ(n^{2.807}).",
    "Practical only for large matrices because constant factors and temporary allocations are high."
  ],
  greedy: [
    "Greedy picks the locally optimal feasible choice at each step and never backtracks.",
    "Valid only when both Greedy Choice Property and Optimal Substructure hold.",
    "Fractional knapsack sorts items by value/weight ratio and takes whole items until packing a fraction.",
    "0/1 knapsack breaks greedy optimality — it requires dynamic programming."
  ],
  mst: [
    "A spanning tree of a connected graph with |V| vertices has exactly |V| − 1 edges and zero cycles.",
    "Kruskal sorts all edges by weight and adds safe edges via Union–Find in O(E log E).",
    "Prim grows a single tree from a start vertex by picking the cheapest crossing edge via a min-heap.",
    "Use Kruskal for sparse graphs and Prim with a heap for dense graphs."
  ],
  dijkstra: [
    "Solves single-source shortest paths in graphs with strictly non-negative edge weights.",
    "Relaxation updates dist[v] = min(dist[v], dist[u] + w(u, v)) for every neighbor v of settled u.",
    "With a binary heap and adjacency list, running time is O((V + E) log V).",
    "Fails with negative edges because finalized vertices are never re-opened or updated."
  ],
  dp: [
    "Requires two properties: Optimal Substructure and Overlapping Subproblems.",
    "Top-down memoization caches recursive calls on demand; bottom-up tabulation fills a table iteratively.",
    "The four DP steps: characterize structure, define recurrence, compute values, reconstruct solution.",
    "Unlike greedy, DP evaluates every feasible choice before committing; unlike D&C, it never recomputes subproblems."
  ],
  mcm: [
    "Parenthesizing A₁…Aₙ changes scalar multiplications dramatically without changing the result.",
    "Recurrence: m[i, j] = min_{i ≤ k < j} (m[i, k] + m[k+1, j] + p_{i−1}·p_k·p_j).",
    "Table s[i, j] stores the optimal split k used to reconstruct the final parenthesization.",
    "Fill diagonals by increasing chain length l = 2…n in Θ(n³) time and Θ(n²) space."
  ],
  floyd: [
    "Computes all-pairs shortest paths by progressively permitting intermediate vertices k = 1…V.",
    "Core transition: D[i][j] = min(D[i][j], D[i][k] + D[k][j]).",
    "Runs in Θ(V³) time with Θ(V²) space and handles negative edge weights cleanly.",
    "A negative diagonal entry D[i][i] < 0 proves the graph contains a negative-weight cycle."
  ],
  nqueens: [
    "Backtracking explores the state-space tree via DFS and prunes dead branches using bounding functions.",
    "Place one queen per row to automatically eliminate row conflicts.",
    "Column c conflicts if col[c] is used; diagonals conflict if |r₁ − r₂| = |c₁ − c₂|.",
    "Pruning drastically cuts the brute-force nⁿ space, though worst case remains exponential."
  ],
  bnb: [
    "Branch & bound targets optimization problems using BFS (FIFO), DFS (LIFO), or Least-Cost (LC) search.",
    "LCBB expands the live node with the lowest estimated cost ĉ(x) using a min-heap.",
    "For TSP, reduced cost matrices subtract row and column minimums to form a tight lower bound.",
    "Any node whose lower bound exceeds the current best complete tour (upper bound) is pruned."
  ],
  classes: [
    "P holds decision problems solvable in polynomial time; NP holds those verifiable in polynomial time.",
    "P ⊆ NP always; whether P = NP remains the central open question in computer science.",
    "NP-Hard means every NP problem reduces to X in polynomial time (X need not be in NP).",
    "NP-Complete = NP ∩ NP-Hard: solving any single NPC problem in P solves all of NP in P."
  ],
  npc: [
    "To prove X is NP-Complete: (1) show X ∈ NP with a poly-time verifier, (2) reduce known NPC Y ≤_p X.",
    "Reduction direction matters: always reduce FROM the known hard problem TO the new target problem.",
    "CLIQUE ≤_p VERTEX-COVER via complement graph Ḡ = (V, Ē) with k′ = |V| − k.",
    "S is a clique of size k in G iff V \\ S is a vertex cover of size |V| − k in Ḡ."
  ],
  binpack: [
    "Approximation algorithms run in polynomial time on NP-hard problems with proven worst-case ratios.",
    "Online strategies (Next Fit, First Fit, Best Fit) pack items as they arrive without looking ahead.",
    "Next Fit guarantees ≤ 2·OPT; First Fit guarantees ≤ 1.7·OPT (asymptotically).",
    "Offline First Fit Decreasing (FFD) sorts items largest-first for a tight (11/9)·OPT + 1 bound."
  ],
  randomized: [
    "Randomization removes adversarial worst-case inputs using internal coin flips during execution.",
    "Las Vegas algorithms are always correct with randomized runtime (e.g. Randomized Quicksort).",
    "Monte Carlo algorithms run in fixed time with a small, reducible error probability.",
    "Randomized Quicksort chooses a uniform random pivot, yielding expected Θ(n log n) time on every input."
  ]
};

const DAA_FLASHCARDS = [
  { m: 1, q: "What are the five defining properties of an algorithm?", a: "Input (≥ 0), Output (≥ 1), Definiteness (unambiguous steps), Finiteness (always halts), and Effectiveness (basic doable steps)." },
  { m: 1, q: "A priori vs. A posteriori analysis?", a: "A priori counts steps mathematically as a function of n (machine-independent). A posteriori profiles real runtime/memory on hardware." },
  { m: 1, q: "How many times does the loop header execute in <code>for i = 1 to n</code>?", a: "<code>n + 1</code> times: n true checks plus 1 final failing check that exits the loop." },
  { m: 1, q: "Space complexity of iterative vs. recursive factorial?", a: "Iterative: <code>O(1)</code> auxiliary space. Recursive: <code>O(n)</code> due to n active call-stack frames." },
  { m: 1, q: "Formal definition of Big-O: <code>f(n) = O(g(n))</code>", a: "There exist constants <code>c &gt; 0</code> and <code>n₀ ≥ 1</code> such that <code>0 ≤ f(n) ≤ c·g(n)</code> for all <code>n ≥ n₀</code>." },
  { m: 1, q: "What does the limit test say if <code>lim f(n)/g(n) = 0</code>?", a: "<code>f(n) = o(g(n))</code> (and therefore <code>O(g(n))</code>, but NOT <code>Θ(g(n))</code>)." },
  { m: 1, q: "State the three cases of the Master Theorem for <code>T(n) = aT(n/b) + f(n)</code>", a: "Compare <code>f(n)</code> to <code>n^(log_b a)</code>: Case 1 (smaller) → <code>Θ(n^(log_b a))</code>; Case 2 (equal × logᵏ n) → <code>Θ(n^(log_b a) log^(k+1) n)</code>; Case 3 (larger + regularity) → <code>Θ(f(n))</code>." },
  { m: 1, q: "Solve <code>T(n) = 8T(n/2) + n²</code>", a: "<code>n^(log₂ 8) = n³</code>. Since <code>n²</code> is polynomially smaller (Case 1), <code>T(n) = Θ(n³)</code>." },
  { m: 1, q: "When is an AVL tree imbalanced and what are its four rotation cases?", a: "Imbalanced when <code>|bf| &gt; 1</code>. Straight cases: LL (Right), RR (Left). Zig-zag cases: LR (Left-Right), RL (Right-Left)." },
  { m: 1, q: "Worst-case height upper bound of an AVL tree with n nodes?", a: "<code>h &lt; 1.44 log₂(n + 2)</code>, guaranteeing <code>O(log n)</code> search, insert, and delete." },
  { m: 2, q: "Amortized time for m Union-Find operations using union by rank + path compression?", a: "<code>O(m · α(n))</code>, where <code>α(n)</code> is the inverse Ackermann function (≤ 4 for all practical n)." },
  { m: 2, q: "How do Disjoint Sets detect a cycle in an undirected graph?", a: "Before calling <code>Union(u, v)</code> on edge (u, v), if <code>Find(u) == Find(v)</code>, adding the edge forms a cycle." },
  { m: 2, q: "Space complexity: Adjacency Matrix vs. Adjacency List", a: "Matrix: <code>Θ(V²)</code> (O(1) edge check). List: <code>Θ(V + E)</code> (preferred for sparse graphs)." },
  { m: 2, q: "Which data structure drives BFS vs. DFS, and what is their runtime?", a: "BFS uses a Queue; DFS uses a Stack/recursion. Both run in <code>O(V + E)</code> with adjacency lists." },
  { m: 2, q: "Which DFS edge type proves a directed graph has a cycle?", a: "A <b>back edge</b> pointing to an ancestor currently active on the recursion stack." },
  { m: 2, q: "State Kahn's algorithm for Topological Sort", a: "Repeatedly dequeue vertices with in-degree 0, output them, and decrement neighbors' in-degrees. Fails (cycle exists) if output count &lt; |V|." },
  { m: 2, q: "List the three steps of Kosaraju's SCC algorithm", a: "1) DFS on G recording finish times. 2) Transpose G to Gᵀ. 3) DFS on Gᵀ in decreasing finish-time order; each tree is one SCC." },
  { m: 2, q: "Merge Sort recurrence, worst-case time, and space complexity?", a: "<code>T(n) = 2T(n/2) + Θ(n)</code> → <code>Θ(n log n)</code> time in all cases, <code>Θ(n)</code> auxiliary space, stable." },
  { m: 2, q: "How many recursive multiplications does Strassen's algorithm use for 2×2 blocks?", a: "<b>7</b> multiplications (plus 18 additions/subtractions) instead of 8." },
  { m: 2, q: "Asymptotic time complexity of Strassen's matrix multiplication?", a: "<code>T(n) = 7T(n/2) + Θ(n²) ⇒ Θ(n^(log₂ 7)) ≈ Θ(n^2.807)</code>." },
  { m: 3, q: "Greedy vs. DP for Knapsack problems?", a: "Greedy solves <b>Fractional Knapsack</b> optimally in <code>O(n log n)</code> (by value/weight ratio). <b>0/1 Knapsack</b> requires DP." },
  { m: 3, q: "Two conditions required for Dynamic Programming to apply?", a: "<b>Optimal Substructure</b> (optimal solution uses optimal sub-solutions) and <b>Overlapping Subproblems</b> (same subproblems recur)." },
  { m: 3, q: "Kruskal vs. Prim MST time complexity?", a: "Kruskal: <code>O(E log E)</code> using Union–Find (great for sparse graphs). Prim: <code>O(E log V)</code> with binary heap (great for dense graphs)." },
  { m: 3, q: "Why does Dijkstra fail on negative-weight edges?", a: "Once Dijkstra greedily finalizes a vertex, it never revisits it — a later negative edge could discover a shorter path." },
  { m: 3, q: "Write Dijkstra's edge relaxation formula", a: "If <code>dist[u] + w(u, v) &lt; dist[v]</code>, set <code>dist[v] = dist[u] + w(u, v)</code> and update parent <code>π[v] = u</code>." },
  { m: 3, q: "Matrix Chain Multiplication recurrence for <code>m[i, j]</code>", a: "<code>min_{i ≤ k &lt; j} (m[i, k] + m[k+1, j] + p_{i−1}·p_k·p_j)</code>, solved in <code>Θ(n³)</code> time." },
  { m: 3, q: "Role of the <code>s[i, j]</code> table in Matrix Chain Multiplication?", a: "Records the optimal split index <code>k</code> achieving minimum cost so the optimal parenthesization can be reconstructed." },
  { m: 3, q: "Floyd–Warshall transition and how it detects negative cycles?", a: "<code>D[i][j] = min(D[i][j], D[i][k] + D[k][j])</code> in <code>Θ(V³)</code>. A negative diagonal entry <code>D[i][i] &lt; 0</code> detects a negative cycle." },
  { m: 3, q: "Diagonal conflict condition for two queens at <code>(r₁, c₁)</code> and <code>(r₂, c₂)</code>?", a: "They attack diagonally if and only if <code>|r₁ − r₂| == |c₁ − c₂|</code>." },
  { m: 3, q: "Memoization vs. Tabulation in Dynamic Programming?", a: "Memoization is top-down recursion with caching. Tabulation is bottom-up iteration filling a table in topological subproblem order." },
  { m: 4, q: "Backtracking vs. Branch &amp; Bound?", a: "Backtracking uses DFS for constraint satisfaction (prune infeasible nodes). B&amp;B uses BFS/LCBB for optimization (prune nodes with bound ≥ best)." },
  { m: 4, q: "What data structure drives Least-Cost Branch and Bound (LCBB)?", a: "A <b>min-heap priority queue</b> ordered by estimated cost bound <code>ĉ(x)</code>." },
  { m: 4, q: "How is a reduced cost matrix computed for TSP?", a: "Subtract the minimum of each row from that row, then subtract the minimum of each column. The sum of all subtracted values is a lower bound." },
  { m: 4, q: "Difference between complexity classes P and NP?", a: "<b>P</b>: solvable in polynomial time. <b>NP</b>: proposed solution certificate verifiable in polynomial time." },
  { m: 4, q: "Two conditions for a problem X to be NP-Complete?", a: "1) <code>X ∈ NP</code> (verifiable in poly-time). 2) <code>X</code> is NP-Hard (every NP problem reduces to X in poly-time)." },
  { m: 4, q: "To prove X is NP-Complete, which direction do you reduce?", a: "Reduce a <b>known NP-Complete problem Y</b> to X: <code>Y ≤_p X</code> (never X to Y)." },
  { m: 4, q: "Key equivalence in <code>CLIQUE ≤_p VERTEX-COVER</code>?", a: "<code>S</code> is a clique of size <code>k</code> in <code>G</code> ⇔ <code>V \\ S</code> is a vertex cover of size <code>|V| − k</code> in complement graph <code>Ḡ</code>." },
  { m: 4, q: "Approximation ratio of Next Fit vs. First Fit Decreasing (FFD) for Bin Packing?", a: "Next Fit: <code>2·OPT</code> (online). FFD: <code>(11/9)·OPT + 1 ≈ 1.22·OPT</code> (offline, sorted descending)." },
  { m: 4, q: "Las Vegas vs. Monte Carlo randomized algorithms?", a: "<b>Las Vegas</b>: always exact answer, random runtime (e.g. Randomized Quicksort). <b>Monte Carlo</b>: fixed runtime, bounded error probability." },
  { m: 4, q: "Expected time complexity of Randomized Quicksort on any input?", a: "<code>Θ(n log n)</code> expected time regardless of initial ordering, because random pivot choice prevents adversarial worst-case splits." }
];

const DAA_MQP_HINTS = [
  "Write the formal inequality with quantifiers c > 0 and n₀ ≥ 1: upper bound for O, lower bound for Ω.",
  "Identify a = 4, b = 2, f(n) = n². Compute n^(log_b a) and check which Master Theorem case applies.",
  "Pair both optimizations: tree-height balancing during Union, and pointer flattening during Find.",
  "Compare T(n) = 8T(n/2) + O(n²) against Strassen's 7 recursive multiplications.",
  "Name the two textbook properties: one about subproblem solutions, the other about revisiting subproblems.",
  "Think about greedy finalization: once a vertex leaves the min-heap, can Dijkstra ever re-relax it?",
  "Contrast search order (DFS vs BFS/LCBB), problem type (satisfaction vs optimization), and pruning basis.",
  "Separate polynomial-time verification (NP) from polynomial-time reducibility from all of NP (NP-Hard).",
  "Part (a): track balance factors at every insert — watch for RR at 30, RR at 50, RL at 25. Part (b): write N(h) = N(h−1) + N(h−2) + 1.",
  "Run DFS for finish stack, reverse every edge to form Gᵀ, then run DFS popping from the top of the stack.",
  "Fill chain length 2, then 3, then 4 using m[i,j] = min(m[i,k] + m[k+1,j] + p_{i−1}p_k p_j) and store split k in s[i,j].",
  "First verify VC ∈ NP in O(V+E). Then transform ⟨G, k⟩ into complement graph ⟨Ḡ, |V| − k⟩ and prove both directions."
];

const DAA_BENCH_META = {
  "w-lsearch": "Analysis",
  "w-growth": "Asymptotic",
  "w-ratio": "Limit Test",
  "w-loops": "Step Counting",
  "w-iter": "Recurrences",
  "w-master": "Master Theorem",
  "w-avl": "Balanced Tree",
  "w-dsu": "Union–Find",
  "w-cc": "Graphs",
  "w-repr": "Representation",
  "w-trav": "Traversal",
  "w-topo": "DAG",
  "w-scc": "Kosaraju",
  "w-msort": "Divide & Conquer",
  "w-merge": "Divide & Conquer",
  "w-strassen": "Matrix D&C",
  "w-knap": "Greedy",
  "w-mst": "Greedy Graph",
  "w-dij": "Shortest Path",
  "w-mcm": "Dynamic Prog.",
  "w-floyd": "Dynamic Prog.",
  "w-nq": "Backtracking",
  "w-tsp": "Branch & Bound",
  "w-cnf": "Reduction",
  "w-vc": "Reduction",
  "w-bins": "Approximation",
  "w-mc": "Monte Carlo",
  "w-qs": "Las Vegas"
};
