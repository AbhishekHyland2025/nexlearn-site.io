// NexLearn curriculum map. Modules -> sections -> topics. Topic ids are stable: content files key on them.
window.CURRICULUM = [
 {
  "id": "m2",
  "num": 1,
  "title": "Problem Solving in DS & Algo",
  "short": "DSA",
  "tagline": "Solve any coding problem with the right data structure and a clear plan, from arrays to graphs to advanced DP.",
  "accent": "#2ee6a6",
  "sections": [
   {
    "id": "m2s1",
    "title": "Linear DSA",
    "topics": [
     {
      "id": "m2-arrays",
      "title": "1D & 2D Arrays: Prefix Sum, Kadane, Rotation",
      "level": "Beginner",
      "mins": 75,
      "summary": "The most common interview topic. Learn the tricks that turn slow array code into fast code: prefix sums, Kadane's max subarray, and in-place rotation.",
      "objectives": [
       "You can build a prefix sum and answer range-sum queries in O(1)",
       "You can find the maximum subarray with Kadane's algorithm",
       "You can rotate an array and a matrix in place",
       "You can solve spiral, diagonal and search-in-sorted-matrix problems"
      ]
     },
     {
      "id": "m2-strings",
      "title": "Strings",
      "level": "Beginner",
      "mins": 70,
      "summary": "Palindromes, anagrams, reversing words, counting characters: the string problems that show up in every first-round interview.",
      "objectives": [
       "You can check palindromes and anagrams in O(n)",
       "You can reverse words and compress strings in place",
       "You can count character frequencies with arrays and dictionaries",
       "You can solve substring problems with a sliding window"
      ]
     },
     {
      "id": "m2-maths",
      "title": "Number System & Maths: Sieve, Fast Power, Modular",
      "level": "Intermediate",
      "mins": 70,
      "summary": "The maths tools used in coding rounds: find all primes fast with the sieve, raise numbers to huge powers, and keep answers small with modulo.",
      "objectives": [
       "You can implement the Sieve of Eratosthenes",
       "You can compute a^b mod m in O(log b)",
       "You can apply modular addition, multiplication and inverse",
       "You can count digits, trailing zeros and divisors efficiently"
      ]
     },
     {
      "id": "m2-bits",
      "title": "Bit Manipulation",
      "level": "Intermediate",
      "mins": 60,
      "summary": "Work on the 0s and 1s directly. Learn AND, OR, XOR, shifts, and the clever tricks like finding the one odd number out.",
      "objectives": [
       "You can set, clear, toggle and check a bit",
       "You can use XOR to find a unique element",
       "You can count set bits and check powers of two",
       "You can generate all subsets with bitmasks"
      ]
     },
     {
      "id": "m2-binary-search",
      "title": "Binary Search",
      "level": "Intermediate",
      "mins": 70,
      "summary": "Cut the search space in half each step. Far more than \"find x in a sorted array\": it solves \"minimum value that works\" problems too.",
      "objectives": [
       "You can write a bug-free binary search",
       "You can find first and last occurrence and lower/upper bound",
       "You can apply binary search on the answer (e.g. min capacity, square root)",
       "You can search in a rotated sorted array"
      ]
     },
     {
      "id": "m2-two-pointers",
      "title": "Two Pointers & Sliding Window",
      "level": "Intermediate",
      "mins": 70,
      "summary": "Two indexes moving over the data instead of nested loops. Turns many O(n²) problems into O(n).",
      "objectives": [
       "You can solve pair-sum and three-sum with two pointers",
       "You can use a fixed and a variable size sliding window",
       "You can solve longest substring without repeating characters",
       "You can recognise when a problem fits the window pattern"
      ]
     },
     {
      "id": "m2-recursion",
      "title": "Recursion & Backtracking",
      "level": "Intermediate",
      "mins": 90,
      "summary": "A function that calls itself to solve a smaller version of the same problem. Backtracking adds \"try, and undo if it fails\" to explore all choices.",
      "objectives": [
       "You can write a recursive function with a correct base case",
       "You can draw the recursion tree and estimate complexity",
       "You can generate subsets, permutations and combinations",
       "You can solve N-Queens, Sudoku and rat-in-a-maze with backtracking"
      ]
     },
     {
      "id": "m2-hashing",
      "title": "Hashing",
      "level": "Intermediate",
      "mins": 60,
      "summary": "Jump straight to a value by its key in O(1). Learn how hash tables work inside and how to use Dictionary and HashSet to speed up problems.",
      "objectives": [
       "You can explain hash functions, buckets and collisions",
       "You can solve two-sum, subarray-sum and frequency problems with hashing",
       "You can explain why a bad hash makes lookups slow",
       "You can use custom keys and GetHashCode/Equals correctly"
      ]
     },
     {
      "id": "m2-sorting",
      "title": "Sorting: All Standard Algorithms",
      "level": "Intermediate",
      "mins": 90,
      "summary": "Bubble, selection, insertion, merge, quick, heap and counting sort. Learn how each works, how fast it is, and when to use which.",
      "objectives": [
       "You can implement bubble, selection and insertion sort",
       "You can implement merge sort and quick sort and explain divide and conquer",
       "You can explain stable vs unstable and in-place sorting",
       "You can pick the right sort for a given data size and shape",
       "You can use custom comparers in C#"
      ]
     },
     {
      "id": "m2-linked-list",
      "title": "Linked List",
      "level": "Intermediate",
      "mins": 80,
      "summary": "A chain of nodes where each points to the next. Cheap to insert in the middle, slow to jump to a position. Classic for pointer practice.",
      "objectives": [
       "You can build a singly and doubly linked list from scratch",
       "You can reverse a list, find the middle and detect a cycle",
       "You can merge two sorted lists and remove the nth node from end",
       "You can explain when a linked list beats an array"
      ]
     },
     {
      "id": "m2-stacks-queues",
      "title": "Stacks & Queues",
      "level": "Intermediate",
      "mins": 80,
      "summary": "Stack: last in, first out (like plates). Queue: first in, first out (like a line). Simple, but they power parsers, undo buttons and schedulers.",
      "objectives": [
       "You can implement a stack and a queue using arrays and linked lists",
       "You can check balanced brackets and evaluate expressions",
       "You can solve next-greater-element with a monotonic stack",
       "You can implement a queue with two stacks and a circular queue",
       "You can use a deque for sliding window maximum"
      ]
     }
    ]
   },
   {
    "id": "m2s2",
    "title": "Non-Linear DSA",
    "topics": [
     {
      "id": "m2-trees",
      "title": "Trees & Traversals",
      "level": "Intermediate",
      "mins": 70,
      "summary": "Data that branches, like a family tree or a folder structure. Learn the vocabulary and the four ways to visit every node.",
      "objectives": [
       "You can explain root, leaf, depth, height and subtree",
       "You can implement preorder, inorder, postorder and level-order traversal",
       "You can write recursive and iterative traversals",
       "You can compute height, size and diameter of a tree"
      ]
     },
     {
      "id": "m2-binary-trees-bst",
      "title": "Binary Trees & BST",
      "level": "Intermediate",
      "mins": 90,
      "summary": "Each node has at most two children. A Binary Search Tree keeps them ordered so search, insert and delete are O(log n) on average.",
      "objectives": [
       "You can insert, search and delete in a BST",
       "You can validate a BST and find the kth smallest",
       "You can find the lowest common ancestor",
       "You can explain why unbalanced trees get slow and what balancing does",
       "You can serialise and deserialise a tree"
      ]
     },
     {
      "id": "m2-maths-advanced",
      "title": "Number System & Maths Advanced: Combinatorics, Probability",
      "level": "Advanced",
      "mins": 70,
      "summary": "Counting ways and chances: permutations, combinations, Pascal's triangle, and the probability ideas that show up in puzzles and DP.",
      "objectives": [
       "You can compute nCr with and without modulo",
       "You can use Pascal's triangle and the inclusion-exclusion principle",
       "You can solve basic probability and expected value problems",
       "You can apply Catalan numbers to counting problems"
      ]
     },
     {
      "id": "m2-tries",
      "title": "Tries",
      "level": "Advanced",
      "mins": 60,
      "summary": "A tree of letters that makes prefix search instant. This is how autocomplete and spell-check work.",
      "objectives": [
       "You can build a trie with insert, search and startsWith",
       "You can count words with a given prefix",
       "You can solve maximum XOR pair with a binary trie",
       "You can explain the memory cost of a trie"
      ]
     },
     {
      "id": "m2-heaps",
      "title": "Heaps & Priority Queues",
      "level": "Advanced",
      "mins": 70,
      "summary": "A tree stored in an array where the top is always the smallest (or largest). Perfect for \"give me the top k\" problems.",
      "objectives": [
       "You can implement a min-heap with insert and extract",
       "You can use C# PriorityQueue for top-k and k-way merge",
       "You can find the median of a stream with two heaps",
       "You can explain heapify and why building a heap is O(n)"
      ]
     },
     {
      "id": "m2-greedy",
      "title": "Greedy Algorithms",
      "level": "Advanced",
      "mins": 60,
      "summary": "Make the best choice right now and never look back. Works for some problems, fails for others; learn to tell them apart.",
      "objectives": [
       "You can solve activity selection and interval scheduling",
       "You can solve fractional knapsack and job sequencing",
       "You can explain why greedy works when it does (exchange argument)",
       "You can recognise a problem where greedy fails"
      ]
     },
     {
      "id": "m2-dp",
      "title": "Dynamic Programming",
      "level": "Advanced",
      "mins": 120,
      "summary": "Solve big problems by remembering answers to small ones. Starts with Fibonacci and climbs to knapsack, LCS and LIS.",
      "objectives": [
       "You can turn a recursive solution into memoisation and then tabulation",
       "You can solve 0/1 knapsack, coin change and climbing stairs",
       "You can solve longest common subsequence and edit distance",
       "You can solve longest increasing subsequence in O(n log n)",
       "You can reduce DP space from 2D to 1D"
      ]
     },
     {
      "id": "m2-graphs",
      "title": "Graphs: BFS/DFS, Shortest Paths, MST, Topological Sort, Union-Find",
      "level": "Advanced",
      "mins": 120,
      "summary": "Nodes connected by edges: maps, social networks, task dependencies. Learn to represent them and the core algorithms that run on them.",
      "objectives": [
       "You can store a graph as an adjacency list and matrix",
       "You can run BFS and DFS and detect cycles",
       "You can find shortest paths with BFS, Dijkstra and 0-1 BFS",
       "You can build a minimum spanning tree with Kruskal and Prim",
       "You can do topological sort and use union-find with path compression"
      ]
     }
    ]
   },
   {
    "id": "m2s3",
    "title": "Advanced DSA",
    "topics": [
     {
      "id": "m2-segment-trees",
      "title": "Segment Trees & Fenwick Trees",
      "level": "Expert",
      "mins": 90,
      "summary": "Answer \"sum of a range\" and \"update one value\" both in O(log n). The go-to structure for range queries on changing data.",
      "objectives": [
       "You can build a segment tree for sum, min and max",
       "You can do point updates and range queries",
       "You can implement lazy propagation for range updates",
       "You can implement a Fenwick (Binary Indexed) tree and know when it is enough"
      ]
     },
     {
      "id": "m2-string-matching",
      "title": "String Pattern Matching: KMP, Z, Rabin-Karp, Manacher",
      "level": "Expert",
      "mins": 90,
      "summary": "Find a pattern inside text faster than checking every position. Each algorithm uses a different clever trick.",
      "objectives": [
       "You can build the KMP failure (LPS) array and search in O(n + m)",
       "You can compute the Z-array and use it for matching",
       "You can implement rolling-hash Rabin-Karp",
       "You can find the longest palindromic substring with Manacher"
      ]
     },
     {
      "id": "m2-dp-advanced",
      "title": "Advanced DP: Bitmask, Digit DP, DP on Trees, Optimizations",
      "level": "Expert",
      "mins": 120,
      "summary": "The hard end of DP: states that are sets of items, numbers digit by digit, trees, and tricks that shrink the work.",
      "objectives": [
       "You can solve travelling salesman with bitmask DP",
       "You can count numbers with a property using digit DP",
       "You can compute subtree answers with DP on trees and rerooting",
       "You can apply monotonic queue and divide-and-conquer optimizations"
      ]
     },
     {
      "id": "m2-graphs-advanced",
      "title": "Advanced Graph Problems: SCC, Bridges, Max Flow, Bellman-Ford, Floyd-Warshall",
      "level": "Expert",
      "mins": 120,
      "summary": "Strongly connected parts, weak links in a network, how much can flow through pipes, and shortest paths with negative edges.",
      "objectives": [
       "You can find SCCs with Kosaraju and Tarjan",
       "You can find bridges and articulation points",
       "You can run Bellman-Ford and detect negative cycles",
       "You can run Floyd-Warshall for all-pairs shortest paths",
       "You can compute max flow with Edmonds-Karp and explain min cut"
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "m3",
  "num": 2,
  "title": "System Design: SQL + LLD + HLD",
  "short": "System Design",
  "tagline": "Design data, classes and whole systems that stay fast and reliable when millions of people use them.",
  "accent": "#4d9fff",
  "sections": [
   {
    "id": "m3s1",
    "title": "SQL",
    "topics": [
     {
      "id": "m3-sql-intro",
      "title": "SQL Intro & Basic SELECT",
      "level": "Beginner",
      "mins": 45,
      "summary": "SQL is how you ask a database questions. Start with tables, rows, columns and the SELECT ... FROM ... WHERE sentence.",
      "objectives": [
       "You can explain tables, rows, columns, primary keys and foreign keys",
       "You can write SELECT with WHERE, AND, OR, IN, BETWEEN",
       "You can create a table and insert, update and delete rows",
       "You can run queries in SQL Server Management Studio or Azure Data Studio"
      ]
     },
     {
      "id": "m3-sql-advanced-select",
      "title": "Advanced SELECT: DISTINCT, CASE, NULL, LIKE",
      "level": "Beginner",
      "mins": 45,
      "summary": "Remove duplicates, add if/else logic inside a query, handle missing values, and search text with wildcards.",
      "objectives": [
       "You can use DISTINCT and TOP / LIMIT",
       "You can write CASE WHEN expressions",
       "You can explain how NULL behaves in comparisons and use IS NULL, COALESCE, NULLIF",
       "You can match text with LIKE and wildcards"
      ]
     },
     {
      "id": "m3-sql-joins",
      "title": "Joins",
      "level": "Intermediate",
      "mins": 60,
      "summary": "Combine rows from two or more tables. INNER, LEFT, RIGHT, FULL, CROSS and SELF joins, explained with pictures.",
      "objectives": [
       "You can draw and explain each join type",
       "You can join three or more tables correctly",
       "You can find rows with no match using LEFT JOIN ... IS NULL",
       "You can avoid duplicate rows caused by one-to-many joins"
      ]
     },
     {
      "id": "m3-sql-sorting-grouping",
      "title": "Sorting & Grouping",
      "level": "Intermediate",
      "mins": 45,
      "summary": "ORDER BY to sort, GROUP BY to put rows into buckets, HAVING to filter the buckets.",
      "objectives": [
       "You can sort by several columns and directions",
       "You can group rows and count them per group",
       "You can explain the difference between WHERE and HAVING",
       "You can explain the logical order SQL runs a query in"
      ]
     },
     {
      "id": "m3-sql-aggregation",
      "title": "Aggregation",
      "level": "Intermediate",
      "mins": 45,
      "summary": "COUNT, SUM, AVG, MIN, MAX and friends: turn many rows into one number.",
      "objectives": [
       "You can use the standard aggregate functions",
       "You can explain how NULLs affect COUNT and AVG",
       "You can combine aggregates with CASE for conditional counts",
       "You can use GROUPING SETS, ROLLUP and CUBE for subtotals"
      ]
     },
     {
      "id": "m3-sql-subqueries",
      "title": "Subqueries",
      "level": "Intermediate",
      "mins": 50,
      "summary": "A query inside a query. Use it in WHERE, FROM or SELECT, and learn correlated subqueries and EXISTS.",
      "objectives": [
       "You can write scalar, row and table subqueries",
       "You can use IN, EXISTS, ANY and ALL",
       "You can explain a correlated subquery and its cost",
       "You can rewrite a subquery as a join and decide which is clearer"
      ]
     },
     {
      "id": "m3-sql-ctes",
      "title": "CTEs (Common Table Expressions)",
      "level": "Intermediate",
      "mins": 45,
      "summary": "Name a temporary result with WITH ... AS so your query reads top to bottom like a story.",
      "objectives": [
       "You can write a CTE and use it in the main query",
       "You can chain several CTEs",
       "You can explain CTE vs subquery vs temp table",
       "You can use a CTE to delete duplicates"
      ]
     },
     {
      "id": "m3-sql-recursive-ctes",
      "title": "Recursive CTEs",
      "level": "Advanced",
      "mins": 50,
      "summary": "A CTE that refers to itself. Walks trees and hierarchies like org charts, categories and bill-of-materials.",
      "objectives": [
       "You can write the anchor and recursive parts of a recursive CTE",
       "You can list an employee's whole reporting chain",
       "You can generate number and date series",
       "You can stop infinite recursion with MAXRECURSION or a depth column"
      ]
     },
     {
      "id": "m3-sql-string-functions",
      "title": "Advanced String Functions",
      "level": "Intermediate",
      "mins": 40,
      "summary": "Clean, split, pad and search text inside the database: CONCAT, SUBSTRING, CHARINDEX, REPLACE, STRING_AGG, STRING_SPLIT, FORMAT.",
      "objectives": [
       "You can combine and cut strings",
       "You can split a comma list into rows and join rows into one string",
       "You can trim, pad and change case",
       "You can do pattern cleanup with REPLACE, TRANSLATE and PATINDEX"
      ]
     },
     {
      "id": "m3-sql-window-ranking",
      "title": "Window Functions: Ranking",
      "level": "Advanced",
      "mins": 55,
      "summary": "ROW_NUMBER, RANK, DENSE_RANK and NTILE give each row a position inside its group without collapsing the rows.",
      "objectives": [
       "You can explain OVER, PARTITION BY and ORDER BY in a window",
       "You can pick between ROW_NUMBER, RANK and DENSE_RANK",
       "You can find the top N per group",
       "You can remove duplicates using ROW_NUMBER"
      ]
     },
     {
      "id": "m3-sql-window-aggregates",
      "title": "Window Functions: Aggregates, Frames, LAG/LEAD",
      "level": "Advanced",
      "mins": 60,
      "summary": "Running totals, moving averages, and comparing a row with the one before or after it.",
      "objectives": [
       "You can compute running totals and moving averages",
       "You can use LAG and LEAD to compare neighbouring rows",
       "You can control the window frame with ROWS and RANGE",
       "You can use FIRST_VALUE and LAST_VALUE"
      ]
     },
     {
      "id": "m3-sql-indexes",
      "title": "Indexes & Query Optimization",
      "level": "Advanced",
      "mins": 70,
      "summary": "Why a query takes 10 seconds and how to make it take 10 milliseconds. Indexes, execution plans and the common slow patterns.",
      "objectives": [
       "You can explain clustered vs non-clustered indexes",
       "You can read an execution plan and spot a table scan",
       "You can design a covering index for a query",
       "You can fix SARGability problems and avoid functions on indexed columns",
       "You can explain the cost of too many indexes"
      ]
     },
     {
      "id": "m3-sql-transactions",
      "title": "Transactions & Isolation Levels",
      "level": "Advanced",
      "mins": 60,
      "summary": "All-or-nothing groups of changes, and the rules for what one user sees while another is editing.",
      "objectives": [
       "You can explain ACID in plain words",
       "You can use BEGIN, COMMIT and ROLLBACK",
       "You can explain dirty, non-repeatable and phantom reads",
       "You can pick an isolation level and explain locks and deadlocks"
      ]
     }
    ]
   },
   {
    "id": "m3s2",
    "title": "LLD (Low-Level Design)",
    "topics": [
     {
      "id": "m3-oops-solid",
      "title": "OOPS & SOLID",
      "level": "Beginner",
      "mins": 75,
      "summary": "Classes, objects, inheritance, polymorphism, abstraction and encapsulation, then the five SOLID rules that keep code easy to change.",
      "objectives": [
       "You can explain the four pillars of OOP with C# examples",
       "You can use interfaces, abstract classes and virtual methods",
       "You can explain each SOLID principle and spot a violation",
       "You can refactor a class that does too much"
      ]
     },
     {
      "id": "m3-patterns-creational",
      "title": "Design Patterns: Creational",
      "level": "Intermediate",
      "mins": 60,
      "summary": "Patterns for creating objects: Singleton, Factory, Abstract Factory, Builder and Prototype.",
      "objectives": [
       "You can implement a thread-safe Singleton and explain its downsides",
       "You can use Factory and Abstract Factory to hide object creation",
       "You can build complex objects step by step with Builder",
       "You can pick the right creational pattern for a scenario"
      ]
     },
     {
      "id": "m3-patterns-structural",
      "title": "Design Patterns: Structural",
      "level": "Intermediate",
      "mins": 60,
      "summary": "Patterns for combining objects: Adapter, Decorator, Facade, Proxy, Composite, Bridge and Flyweight.",
      "objectives": [
       "You can wrap an old interface with Adapter",
       "You can add behaviour without changing a class using Decorator",
       "You can simplify a messy API with Facade",
       "You can model tree structures with Composite"
      ]
     },
     {
      "id": "m3-patterns-behavioral",
      "title": "Design Patterns: Behavioral",
      "level": "Intermediate",
      "mins": 70,
      "summary": "Patterns for how objects talk: Strategy, Observer, Command, State, Template Method, Chain of Responsibility, Iterator, Mediator.",
      "objectives": [
       "You can swap algorithms at runtime with Strategy",
       "You can implement Observer with C# events",
       "You can model a workflow with the State pattern",
       "You can build an undo system with Command"
      ]
     },
     {
      "id": "m3-uml",
      "title": "UML Diagrams",
      "level": "Intermediate",
      "mins": 45,
      "summary": "Pictures that explain code: class diagrams, sequence diagrams, use-case and activity diagrams.",
      "objectives": [
       "You can draw a class diagram with relationships (association, aggregation, composition, inheritance)",
       "You can draw a sequence diagram for an API call",
       "You can draw use-case and activity diagrams",
       "You can read a UML diagram in an interview and turn it into code"
      ]
     },
     {
      "id": "m3-schema-design",
      "title": "Schema Design & Normalization",
      "level": "Intermediate",
      "mins": 60,
      "summary": "How to shape database tables so data is not repeated and stays correct: ER diagrams and normal forms 1NF to 3NF.",
      "objectives": [
       "You can draw an ER diagram for a business problem",
       "You can explain 1NF, 2NF, 3NF with examples",
       "You can decide when to denormalise for speed",
       "You can model one-to-many and many-to-many relationships"
      ]
     },
     {
      "id": "m3-design-problems",
      "title": "Design Problems Practice",
      "level": "Advanced",
      "mins": 90,
      "summary": "Practice the classic LLD questions: library system, elevator, vending machine, Splitwise, BookMyShow, Tic-Tac-Toe.",
      "objectives": [
       "You can gather requirements and list entities for a design question",
       "You can write class diagrams and choose patterns for each problem",
       "You can handle edge cases and concurrency in the design",
       "You can explain your design out loud in 15 minutes"
      ]
     },
     {
      "id": "m3-machine-coding",
      "title": "Machine Coding Round",
      "level": "Advanced",
      "mins": 90,
      "summary": "A timed round where you build a small working app in 90 minutes. Learn how to plan, code and test fast without messy code.",
      "objectives": [
       "You can split 90 minutes into plan, code and test phases",
       "You can set up a clean project structure quickly",
       "You can write a working solution with unit tests",
       "You can present and defend your trade-offs"
      ]
     },
     {
      "id": "m3-case-rate-limiter",
      "title": "Case Study: Rate Limiter",
      "level": "Advanced",
      "mins": 60,
      "summary": "Stop a client from calling your API too often. Token bucket, leaky bucket, fixed and sliding windows, in code.",
      "objectives": [
       "You can explain and implement token bucket and sliding window",
       "You can compare the algorithms on accuracy and memory",
       "You can design the classes and interfaces for a pluggable limiter",
       "You can make it work across many servers with Redis"
      ]
     },
     {
      "id": "m3-case-parking-lot",
      "title": "Case Study: Parking Lot",
      "level": "Advanced",
      "mins": 60,
      "summary": "The most famous LLD interview question. Vehicles, spots, floors, tickets and payments modelled cleanly.",
      "objectives": [
       "You can list requirements and entities for a parking lot",
       "You can draw the class diagram with the right patterns",
       "You can implement allocation, ticketing and pricing in C#",
       "You can extend the design for new vehicle types without rewriting"
      ]
     }
    ]
   },
   {
    "id": "m3s3",
    "title": "HLD (High-Level Design)",
    "topics": [
     {
      "id": "m3-distributed-fundamentals",
      "title": "Distributed Systems Fundamentals: CAP, Scaling",
      "level": "Intermediate",
      "mins": 60,
      "summary": "What changes when one computer becomes many: scaling up vs out, the CAP theorem, latency and availability numbers.",
      "objectives": [
       "You can explain vertical vs horizontal scaling",
       "You can explain CAP and PACELC in plain words",
       "You can estimate traffic, storage and bandwidth for a system",
       "You can define SLA, SLO and the \"nines\" of availability"
      ]
     },
     {
      "id": "m3-load-balancing",
      "title": "Load Balancing",
      "level": "Intermediate",
      "mins": 45,
      "summary": "Spread requests across many servers so none is overloaded. Algorithms, health checks, L4 vs L7.",
      "objectives": [
       "You can explain round robin, least connections and weighted routing",
       "You can explain L4 vs L7 load balancers",
       "You can design health checks and failover",
       "You can explain sticky sessions and why to avoid them"
      ]
     },
     {
      "id": "m3-consistent-hashing",
      "title": "Consistent Hashing",
      "level": "Advanced",
      "mins": 50,
      "summary": "How to decide which server stores which key, so adding or removing a server moves only a little data.",
      "objectives": [
       "You can explain the hash ring and virtual nodes",
       "You can show why plain modulo hashing fails when servers change",
       "You can implement consistent hashing in C#",
       "You can explain where it is used (caches, databases, CDNs)"
      ]
     },
     {
      "id": "m3-caching",
      "title": "Caching",
      "level": "Intermediate",
      "mins": 60,
      "summary": "Keep a copy of data close to where it is used. Cache levels, eviction policies, cache-aside vs write-through, and the problems caches cause.",
      "objectives": [
       "You can explain browser, CDN, application and database caches",
       "You can implement LRU and explain LFU",
       "You can pick between cache-aside, write-through and write-back",
       "You can handle cache stampede, invalidation and stale data"
      ]
     },
     {
      "id": "m3-distributed-transactions",
      "title": "Transactions & Consistency in Distributed Systems",
      "level": "Advanced",
      "mins": 60,
      "summary": "Keeping data correct when it lives on many machines: two-phase commit, sagas, idempotency and eventual consistency.",
      "objectives": [
       "You can explain strong vs eventual consistency",
       "You can explain two-phase commit and why it is slow",
       "You can design a saga with compensating actions",
       "You can make an operation idempotent and use the outbox pattern"
      ]
     },
     {
      "id": "m3-sql-vs-nosql",
      "title": "SQL vs NoSQL Databases",
      "level": "Intermediate",
      "mins": 55,
      "summary": "Relational, document, key-value, column-family and graph databases: what each is good at and how to choose.",
      "objectives": [
       "You can describe the five database families with an example product each",
       "You can choose a database from access patterns",
       "You can explain schema-on-write vs schema-on-read",
       "You can explain when to use more than one database"
      ]
     },
     {
      "id": "m3-replication-sharding",
      "title": "Replication & Sharding",
      "level": "Advanced",
      "mins": 60,
      "summary": "Copy data for safety and reads (replication); split data across machines for size and writes (sharding).",
      "objectives": [
       "You can explain leader-follower and multi-leader replication",
       "You can explain replication lag and read-your-writes",
       "You can pick a shard key and explain hot shards",
       "You can explain resharding and cross-shard queries"
      ]
     },
     {
      "id": "m3-microservices",
      "title": "Microservices",
      "level": "Advanced",
      "mins": 70,
      "summary": "Split one big app into small services that each own their data. Benefits, costs, and the patterns that make them work.",
      "objectives": [
       "You can compare monolith vs microservices honestly",
       "You can define service boundaries using domain thinking",
       "You can explain API gateway, service discovery and circuit breakers",
       "You can explain how services share data without sharing a database"
      ]
     },
     {
      "id": "m3-queues",
      "title": "Distributed Queues & Messaging: Kafka, RabbitMQ",
      "level": "Advanced",
      "mins": 70,
      "summary": "Let services talk without waiting for each other. Queues, topics, partitions, delivery guarantees and when to use Kafka vs RabbitMQ.",
      "objectives": [
       "You can explain producers, consumers, topics and partitions",
       "You can explain at-most-once, at-least-once and exactly-once",
       "You can handle retries, dead-letter queues and ordering",
       "You can choose between Kafka, RabbitMQ and Azure Service Bus"
      ]
     },
     {
      "id": "m3-api-design",
      "title": "API Design at Scale",
      "level": "Advanced",
      "mins": 55,
      "summary": "REST conventions, versioning, pagination, rate limiting, idempotency keys and when to use GraphQL or gRPC instead.",
      "objectives": [
       "You can design clean REST resources and status codes",
       "You can version an API without breaking clients",
       "You can design cursor pagination and filtering",
       "You can compare REST, GraphQL and gRPC for a use case"
      ]
     },
     {
      "id": "m3-real-systems",
      "title": "Designing Real-Life Systems: URL Shortener, Chat, News Feed",
      "level": "Advanced",
      "mins": 120,
      "summary": "Put all the pieces together on three classic problems, following a step-by-step interview method.",
      "objectives": [
       "You can run a system design interview framework end to end",
       "You can design a URL shortener with ID generation and redirects",
       "You can design a chat system with real-time delivery and storage",
       "You can design a news feed with fan-out on write vs read"
      ]
     }
    ]
   },
   {
    "id": "m3s4",
    "title": "System Design Case Studies",
    "topics": [
     {
      "id": "m3-case-chess",
      "title": "HLD: Chess Game Website",
      "level": "Advanced",
      "mins": 75,
      "summary": "Real-time two-player games, matchmaking, move validation, ratings and watching live games.",
      "objectives": [
       "You can design matchmaking and a game-state service",
       "You can choose WebSockets for real-time moves and handle reconnects",
       "You can store games and compute ratings (Elo)",
       "You can scale spectator mode with pub/sub"
      ]
     },
     {
      "id": "m3-case-hotstar",
      "title": "HLD: Hotstar Live Streaming",
      "level": "Expert",
      "mins": 90,
      "summary": "Millions watching the same cricket match at once. Video encoding, adaptive streaming, CDNs and surviving traffic spikes.",
      "objectives": [
       "You can explain video ingestion, transcoding and HLS/DASH",
       "You can design CDN delivery for a live event",
       "You can plan for sudden spikes with pre-scaling and backpressure",
       "You can design live chat, ads and analytics alongside the stream"
      ]
     },
     {
      "id": "m3-case-netflix-frontend",
      "title": "Frontend System Design: Netflix",
      "level": "Advanced",
      "mins": 60,
      "summary": "A browse page with thousands of posters that still feels instant: component architecture, lazy loading, caching and the video player.",
      "objectives": [
       "You can design the component tree and data flow for a browse page",
       "You can design image and data lazy loading with virtual scrolling",
       "You can plan client-side caching and prefetching",
       "You can explain adaptive bitrate from the player's side"
      ]
     },
     {
      "id": "m3-case-whatsapp-frontend",
      "title": "Frontend System Design: WhatsApp Web",
      "level": "Advanced",
      "mins": 60,
      "summary": "Real-time chat in the browser: message sync, offline storage, optimistic updates and end-to-end encryption basics.",
      "objectives": [
       "You can design the real-time connection and message state machine",
       "You can store messages offline with IndexedDB and sync on reconnect",
       "You can implement optimistic UI with retries",
       "You can explain where encryption happens and what the client holds"
      ]
     },
     {
      "id": "m3-case-ecommerce",
      "title": "Full-Stack E-Commerce with Login & Security",
      "level": "Expert",
      "mins": 120,
      "summary": "The whole picture: catalog, cart, checkout, payments, orders, auth and security, designed end to end in .NET and Angular.",
      "objectives": [
       "You can design the services, databases and events for an e-commerce platform",
       "You can design secure login with JWT, refresh tokens and roles",
       "You can design checkout with inventory holds and payment idempotency",
       "You can list and mitigate the top security risks for a shop"
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "sec",
  "title": "Security Engineering: Secure Coding & Threat Modelling",
  "short": "Security",
  "tagline": "Think like an attacker, build like a defender. Write code that is safe by default and design systems that stay safe when things go wrong.",
  "accent": "#ff4d8d",
  "sections": [
   {
    "id": "sec-s1",
    "title": "Security Foundations",
    "topics": [
     {
      "id": "sec-mindset",
      "title": "Security Mindset: CIA Triad & How Attackers Think",
      "level": "Beginner",
      "mins": 40,
      "summary": "Security starts with a way of thinking. Learn the three goals every system protects (secrecy, correctness, availability) and how an attacker looks at your app.",
      "objectives": [
       "You can explain confidentiality, integrity and availability with everyday examples",
       "You can list the assets, entry points and trust boundaries of a simple app",
       "You can tell a vulnerability, a threat, an exploit and a risk apart",
       "You can ask \"what could go wrong here?\" for any feature"
      ]
     },
     {
      "id": "sec-social",
      "title": "Social Engineering, Phishing & the Human Side",
      "level": "Beginner",
      "mins": 35,
      "summary": "Most attacks start with a person, not with code. Learn how tricks like phishing work and how teams and products defend against them.",
      "objectives": [
       "You can spot the common signs of a phishing message",
       "You can explain pretexting, baiting and MFA fatigue in plain words",
       "You can design product flows that are harder to abuse through people",
       "You can follow safe habits for passwords, devices and sharing"
      ]
     },
     {
      "id": "sec-crypto",
      "title": "Cryptography Essentials: Hashing, Encryption & Signatures",
      "level": "Beginner",
      "mins": 60,
      "summary": "The maths you rely on every day without seeing it. Learn what hashing, symmetric and asymmetric encryption and digital signatures do, and which one to pick.",
      "objectives": [
       "You can explain the difference between hashing, encoding and encryption",
       "You can choose the right tool: AES-GCM, RSA/ECDSA, HMAC, or a password hash",
       "You can hash passwords correctly with a slow, salted algorithm",
       "You can explain why you never invent your own crypto"
      ]
     },
     {
      "id": "sec-authn",
      "title": "Authentication: Passwords, MFA, Passkeys & Sessions",
      "level": "Intermediate",
      "mins": 60,
      "summary": "Proving who someone is. Learn how to store passwords, add a second factor, use passkeys, and keep a login session safe.",
      "objectives": [
       "You can design a safe sign-up, login and password reset flow",
       "You can explain how MFA and passkeys stop stolen passwords",
       "You can protect against brute force and credential stuffing",
       "You can manage sessions: cookies, expiry, logout and rotation"
      ]
     },
     {
      "id": "sec-authz",
      "title": "Authorization & Access Control: RBAC, ABAC & IDOR",
      "level": "Intermediate",
      "mins": 55,
      "summary": "Deciding what a logged-in user is allowed to do. Learn roles, policies, and the number one web bug: seeing data that belongs to someone else.",
      "objectives": [
       "You can explain authentication vs authorization",
       "You can apply roles, claims and policies in ASP.NET Core",
       "You can find and fix an insecure direct object reference (IDOR)",
       "You can enforce checks on the server for every request"
      ]
     },
     {
      "id": "sec-web-model",
      "title": "The Web Security Model: Same-Origin, Cookies, CORS & CSP",
      "level": "Intermediate",
      "mins": 55,
      "summary": "The browser has built-in walls between websites. Learn how the same-origin rule, cookie flags, CORS and Content Security Policy keep sites apart.",
      "objectives": [
       "You can explain what an origin is and what the same-origin policy blocks",
       "You can set cookie flags: HttpOnly, Secure and SameSite",
       "You can configure CORS without opening your API to everyone",
       "You can write a basic Content Security Policy and security headers"
      ]
     }
    ]
   },
   {
    "id": "sec-s2",
    "title": "Secure Coding Practices",
    "topics": [
     {
      "id": "sec-input-validation",
      "title": "Input Validation & Output Encoding",
      "level": "Beginner",
      "mins": 45,
      "summary": "Never trust data from outside. Learn to check everything coming in and to safely encode everything going out.",
      "objectives": [
       "You can explain why all input is untrusted, even from your own frontend",
       "You can validate with allow-lists, types, lengths and ranges",
       "You can encode output for the place it lands: HTML, URL, SQL, shell",
       "You can validate on the server even when the client already did"
      ]
     },
     {
      "id": "sec-injection",
      "title": "Injection Attacks: SQL, Command, NoSQL & LDAP",
      "level": "Intermediate",
      "mins": 60,
      "summary": "When user input gets mixed into a command, the user can change the command. Learn how injection happens and the simple habit that stops it.",
      "objectives": [
       "You can explain how SQL injection works with a simple example",
       "You can use parameterized queries in ADO.NET, Dapper and EF Core",
       "You can avoid command, NoSQL, LDAP and template injection",
       "You can spot injection risks in a code review"
      ]
     },
     {
      "id": "sec-xss-csrf",
      "title": "XSS, CSRF & Clickjacking",
      "level": "Intermediate",
      "mins": 60,
      "summary": "Three classic browser attacks: running a stranger's script on your page, tricking a logged-in user into an action, and hiding your page under a fake one.",
      "objectives": [
       "You can explain stored, reflected and DOM-based XSS",
       "You can prevent XSS with encoding, safe frameworks and CSP",
       "You can stop CSRF with SameSite cookies and anti-forgery tokens",
       "You can block clickjacking with frame headers"
      ]
     },
     {
      "id": "sec-secrets",
      "title": "Secrets Management & Key Handling",
      "level": "Intermediate",
      "mins": 45,
      "summary": "Passwords, API keys and certificates must never live in code. Learn where secrets should live, how to rotate them and what to do when one leaks.",
      "objectives": [
       "You can keep secrets out of source code and config files",
       "You can use a vault and managed identities in .NET",
       "You can rotate a key without downtime",
       "You can respond correctly when a secret is leaked"
      ]
     },
     {
      "id": "sec-tokens",
      "title": "Secure Sessions, JWT & OAuth Pitfalls",
      "level": "Advanced",
      "mins": 60,
      "summary": "Tokens are easy to use and easy to get wrong. Learn the common mistakes with JWTs, refresh tokens and OAuth, and how to avoid each one.",
      "objectives": [
       "You can validate a JWT fully: signature, algorithm, issuer, audience, expiry",
       "You can choose where to store tokens in a browser app",
       "You can use refresh token rotation and revoke sessions",
       "You can explain the authorization code flow with PKCE and its common mistakes"
      ]
     },
     {
      "id": "sec-files-ssrf",
      "title": "File Uploads, Deserialization, SSRF & XXE",
      "level": "Advanced",
      "mins": 60,
      "summary": "Four ways an app gets tricked by the data it processes: dangerous files, objects rebuilt from untrusted bytes, servers fetching attacker-chosen URLs, and unsafe XML.",
      "objectives": [
       "You can build a safe file upload: type, size, name, storage and scanning",
       "You can avoid insecure deserialization in .NET",
       "You can prevent SSRF with allow-lists and network controls",
       "You can configure XML parsers to block XXE"
      ]
     },
     {
      "id": "sec-errors-logging",
      "title": "Secure Error Handling & Logging",
      "level": "Intermediate",
      "mins": 40,
      "summary": "Errors should help your team and tell attackers nothing. Learn what to show, what to log, and what must never appear in a log.",
      "objectives": [
       "You can return safe error messages without stack traces",
       "You can log security events that matter",
       "You can keep passwords, tokens and personal data out of logs",
       "You can stop log injection and protect log integrity"
      ]
     },
     {
      "id": "sec-api",
      "title": "API Security: The OWASP API Top 10",
      "level": "Advanced",
      "mins": 60,
      "summary": "APIs are the front door of modern apps. Walk through the ten most common API security problems and the fix for each.",
      "objectives": [
       "You can explain broken object level and function level authorization",
       "You can stop mass assignment and excessive data exposure with DTOs",
       "You can add rate limits, quotas and pagination limits",
       "You can keep an inventory of your APIs and retire old versions"
      ]
     },
     {
      "id": "sec-owasp-top10",
      "title": "OWASP Top 10 Walkthrough",
      "level": "Intermediate",
      "mins": 70,
      "summary": "The best-known list of web application risks. Learn each one in plain words, how it looks in a real app, and how to prevent it.",
      "objectives": [
       "You can name and explain each OWASP Top 10 category",
       "You can map each category to a concrete bug in a .NET web app",
       "You can give the main defence for each category",
       "You can use the list as a review checklist"
      ]
     },
     {
      "id": "sec-data-protection",
      "title": "Data Protection & Privacy: Encryption, PII & GDPR Basics",
      "level": "Intermediate",
      "mins": 50,
      "summary": "Protect the data people trust you with. Learn encryption in transit and at rest, how to handle personal data, and the basics of privacy law.",
      "objectives": [
       "You can classify data and decide how each class is protected",
       "You can encrypt data in transit and at rest and manage the keys",
       "You can apply data minimisation, masking and retention rules",
       "You can explain the core GDPR ideas a developer must know"
      ]
     },
     {
      "id": "sec-dotnet-checklist",
      "title": "Secure Coding in C# & .NET: The Complete Checklist",
      "level": "Advanced",
      "mins": 60,
      "summary": "Everything pulled together for a .NET developer: the settings, APIs and habits that make an ASP.NET Core app safe by default.",
      "objectives": [
       "You can harden an ASP.NET Core app: HTTPS, headers, cookies, CORS, rate limits",
       "You can use the safe .NET APIs for crypto, random numbers and data protection",
       "You can avoid race conditions, integer overflow, ReDoS and unsafe code traps",
       "You can run a secure coding checklist before every release"
      ]
     }
    ]
   },
   {
    "id": "sec-s3",
    "title": "Threat Modelling & Secure Design",
    "topics": [
     {
      "id": "sec-threat-modelling",
      "title": "Threat Modelling Fundamentals: DFDs, Trust Boundaries & STRIDE",
      "level": "Intermediate",
      "mins": 60,
      "summary": "Find security problems on a whiteboard, before any code exists. Learn the four key questions, data flow diagrams, trust boundaries and the STRIDE method.",
      "objectives": [
       "You can answer the four threat modelling questions for a feature",
       "You can draw a data flow diagram with trust boundaries",
       "You can apply STRIDE to each element of the diagram",
       "You can write threats in a clear, testable form"
      ]
     },
     {
      "id": "sec-threat-modelling-practice",
      "title": "Threat Modelling in Practice: Worked Example, Attack Trees & Risk Rating",
      "level": "Advanced",
      "mins": 75,
      "summary": "A full threat model from start to finish for a real app, plus the tools to rank threats and decide what to fix first.",
      "objectives": [
       "You can run a threat modelling session with your team",
       "You can build an attack tree for a goal like \"steal a user account\"",
       "You can rate risk by likelihood and impact and compare DREAD and CVSS",
       "You can choose to mitigate, avoid, transfer or accept a risk and record it",
       "You can explain where PASTA and LINDDUN fit"
      ]
     },
     {
      "id": "sec-design-principles",
      "title": "Secure Design Principles: Least Privilege, Defence in Depth & Zero Trust",
      "level": "Intermediate",
      "mins": 50,
      "summary": "A handful of old, proven rules that make whole classes of attacks fail. Learn each principle with a real-life picture and a code example.",
      "objectives": [
       "You can apply least privilege to users, services and database accounts",
       "You can layer defences so one failure is not a breach",
       "You can design features to fail safely and be secure by default",
       "You can explain zero trust in plain words"
      ]
     },
     {
      "id": "sec-architecture",
      "title": "Secure Architecture Patterns & Security Requirements",
      "level": "Advanced",
      "mins": 60,
      "summary": "Turn security into requirements and architecture choices: where to put the gateway, how to isolate tenants, and how to write abuse cases next to use cases.",
      "objectives": [
       "You can write security requirements and abuse cases for a feature",
       "You can place authentication, authorization and validation in the right layer",
       "You can isolate tenants and limit blast radius",
       "You can review an architecture diagram for security gaps"
      ]
     }
    ]
   },
   {
    "id": "sec-s4",
    "title": "DevSecOps & Security Testing",
    "topics": [
     {
      "id": "sec-sdlc",
      "title": "Secure SDLC & Shifting Left",
      "level": "Intermediate",
      "mins": 45,
      "summary": "Security is cheaper the earlier you do it. Learn what security work belongs in each stage, from idea to production.",
      "objectives": [
       "You can list the security activity for each stage of the life cycle",
       "You can explain why fixing early costs less",
       "You can set up security champions and a definition of done",
       "You can explain OWASP SAMM and Microsoft SDL at a high level"
      ]
     },
     {
      "id": "sec-supply-chain",
      "title": "Dependency & Supply Chain Security: SCA, SBOM & Signing",
      "level": "Advanced",
      "mins": 55,
      "summary": "Most of your app is code you did not write. Learn how to track, check and trust your packages, build tools and containers.",
      "objectives": [
       "You can scan NuGet and npm packages for known vulnerabilities",
       "You can explain typosquatting and dependency confusion",
       "You can produce an SBOM and explain why it matters",
       "You can lock versions, sign artifacts and protect the build pipeline"
      ]
     },
     {
      "id": "sec-pipeline",
      "title": "Security in CI/CD: SAST, DAST, Secret & IaC Scanning",
      "level": "Advanced",
      "mins": 60,
      "summary": "Let the pipeline catch problems before people do. Learn the scanning tools, where each one fits, and how to keep them useful and quiet.",
      "objectives": [
       "You can explain SAST, DAST, SCA, secret scanning and IaC scanning",
       "You can add security gates to a GitHub Actions or Azure DevOps pipeline",
       "You can triage findings and handle false positives",
       "You can protect the pipeline itself: secrets, permissions, runners"
      ]
     },
     {
      "id": "sec-code-review",
      "title": "Security Code Review",
      "level": "Advanced",
      "mins": 50,
      "summary": "Reading code the way an attacker would. Learn a repeatable way to review a change for security problems.",
      "objectives": [
       "You can follow untrusted data from entry point to dangerous sink",
       "You can use a security review checklist on a pull request",
       "You can spot the high-risk areas: auth, crypto, file, SQL, deserialization",
       "You can give review feedback that gets fixed"
      ]
     },
     {
      "id": "sec-pentest",
      "title": "Security Testing & Ethical Hacking Basics",
      "level": "Advanced",
      "mins": 60,
      "summary": "How professionals test systems with permission. Learn the phases of a penetration test, the tools testers use, and how to read their report.",
      "objectives": [
       "You can explain the phases of a penetration test and its rules of engagement",
       "You can describe what tools like Burp Suite, OWASP ZAP and nmap are for",
       "You can write security test cases for your own features",
       "You can read a pentest report and plan the fixes"
      ]
     },
     {
      "id": "sec-cloud-containers",
      "title": "Cloud & Container Security: IAM, Networks & Kubernetes",
      "level": "Advanced",
      "mins": 65,
      "summary": "The cloud is safe only if you configure it safely. Learn the shared responsibility model, identity, network isolation and how to harden containers.",
      "objectives": [
       "You can explain the shared responsibility model",
       "You can apply least privilege with cloud IAM and managed identities",
       "You can isolate networks and remove public access to data stores",
       "You can harden a Docker image and a Kubernetes deployment"
      ]
     }
    ]
   },
   {
    "id": "sec-s5",
    "title": "Operations, Compliance & AI Security",
    "topics": [
     {
      "id": "sec-monitoring-ir",
      "title": "Detection, Monitoring & Incident Response",
      "level": "Advanced",
      "mins": 60,
      "summary": "Assume something will go wrong one day. Learn how to notice an attack quickly and how to respond calmly with a plan.",
      "objectives": [
       "You can decide which security events to log and alert on",
       "You can explain what a SIEM does",
       "You can follow the incident response steps: prepare, detect, contain, remove, recover, learn",
       "You can write a simple incident runbook and a blameless review"
      ]
     },
     {
      "id": "sec-vuln-mgmt",
      "title": "Vulnerability Management: CVE, CVSS, Patching & Disclosure",
      "level": "Intermediate",
      "mins": 45,
      "summary": "New weaknesses are found every day. Learn how they are named and scored, how to decide what to patch first, and how to handle reports from researchers.",
      "objectives": [
       "You can explain CVE, CWE and CVSS",
       "You can prioritise fixes by real risk, not only by score",
       "You can set patching timelines and track them",
       "You can run a responsible disclosure process"
      ]
     },
     {
      "id": "sec-compliance",
      "title": "Compliance & Standards: ISO 27001, SOC 2, PCI DSS, GDPR & HIPAA",
      "level": "Intermediate",
      "mins": 50,
      "summary": "The rule books customers and regulators ask about. Learn what each standard covers and what it means for a developer day to day.",
      "objectives": [
       "You can say what each major standard is for and who needs it",
       "You can map common controls to your daily engineering work",
       "You can collect evidence without slowing the team down",
       "You can explain why compliance is not the same as security"
      ]
     },
     {
      "id": "sec-ai",
      "title": "AI & LLM Security: Prompt Injection, OWASP LLM Top 10 & Securing Agents",
      "level": "Expert",
      "mins": 60,
      "summary": "AI apps bring new kinds of attacks. Learn prompt injection, data leaks, unsafe tool use, and how to build guardrails around models and agents.",
      "objectives": [
       "You can explain direct and indirect prompt injection",
       "You can walk through the OWASP Top 10 for LLM applications",
       "You can limit what an agent and its tools are allowed to do",
       "You can threat model a RAG or agent system"
      ]
     }
    ]
   }
  ],
  "num": 3
 },
 {
  "id": "m5",
  "num": 4,
  "title": "Gen AI, Agentic AI & FDE Foundations",
  "short": "Gen AI & FDE",
  "tagline": "Understand how AI models work, build RAG and agent systems in .NET, and deliver them to real customers as a forward deployed engineer.",
  "accent": "#a78bfa",
  "sections": [
   {
    "id": "m5s1",
    "title": "Foundations",
    "topics": [
     {
      "id": "m5-llms",
      "title": "How LLMs & Transformers Work",
      "level": "Beginner",
      "mins": 50,
      "summary": "What a large language model really does (predict the next word, very well) and the transformer design that makes it possible.",
      "objectives": [
       "You can explain tokens, embeddings and context windows",
       "You can explain attention in plain words",
       "You can explain pre-training, fine-tuning and RLHF",
       "You can explain why models hallucinate and what temperature does"
      ]
     },
     {
      "id": "m5-prompting",
      "title": "Prompt Engineering Techniques",
      "level": "Beginner",
      "mins": 45,
      "summary": "How to ask a model so you get useful, reliable answers: roles, examples, step-by-step thinking and output formats.",
      "objectives": [
       "You can write a clear system prompt with role, task and constraints",
       "You can use zero-shot, few-shot and chain-of-thought prompting",
       "You can ask for structured output like JSON",
       "You can test and iterate on prompts in a repeatable way"
      ]
     },
     {
      "id": "m5-apis",
      "title": "LLM APIs, Structured Output & Tool Calling",
      "level": "Intermediate",
      "mins": 60,
      "summary": "Call models from .NET: chat requests, streaming, JSON schemas for guaranteed shape, and letting the model call your functions.",
      "objectives": [
       "You can call a chat model from C# with the provider SDK or Microsoft.Extensions.AI",
       "You can stream responses to a UI",
       "You can get typed JSON back with structured output",
       "You can define tools and handle tool-call round trips",
       "You can manage tokens, cost and rate limits"
      ]
     },
     {
      "id": "m5-finetune",
      "title": "Fine-Tuning vs RAG vs Prompting",
      "level": "Intermediate",
      "mins": 45,
      "summary": "Three ways to make a model know your stuff, and how to choose: change the prompt, give it documents, or train it.",
      "objectives": [
       "You can explain what fine-tuning changes and what it does not",
       "You can compare cost, speed and freshness of each approach",
       "You can decide which approach fits a business problem",
       "You can describe the steps of a fine-tuning job and LoRA"
      ]
     }
    ]
   },
   {
    "id": "m5s2",
    "title": "Retrieval & RAG",
    "topics": [
     {
      "id": "m5-vectors",
      "title": "Embeddings, Vector DBs & Semantic Search",
      "level": "Intermediate",
      "mins": 60,
      "summary": "Turn text into numbers that capture meaning, store them, and find \"things that mean the same\" instead of exact words.",
      "objectives": [
       "You can explain embeddings and cosine similarity",
       "You can create embeddings from .NET and store them",
       "You can compare vector databases (pgvector, Azure AI Search, Qdrant, Pinecone)",
       "You can explain ANN indexes like HNSW and their trade-offs"
      ]
     },
     {
      "id": "m5-rag",
      "title": "RAG Systems from Scratch",
      "level": "Intermediate",
      "mins": 60,
      "summary": "Retrieval-Augmented Generation: find the right documents, give them to the model, get grounded answers. Build one in C#.",
      "objectives": [
       "You can explain the ingest and query pipelines of RAG",
       "You can chunk documents and embed them",
       "You can retrieve top-k chunks and build a grounded prompt",
       "You can cite sources and reduce hallucinations"
      ]
     },
     {
      "id": "m5-enterprise-rag",
      "title": "Enterprise-Level RAG",
      "level": "Advanced",
      "mins": 75,
      "summary": "What changes when RAG serves a company: smarter chunking, hybrid search, reranking, permissions, evaluation and cost control.",
      "objectives": [
       "You can design chunking and metadata strategies for real documents",
       "You can combine keyword and vector search with reranking",
       "You can enforce document-level permissions in retrieval",
       "You can evaluate RAG quality with a test set",
       "You can handle updates, deletes and versioning of documents"
      ]
     },
     {
      "id": "m5-agentic-rag",
      "title": "Agentic RAG Systems",
      "level": "Advanced",
      "mins": 60,
      "summary": "RAG where the model decides what to search, checks its own results, and tries again when the answer is weak.",
      "objectives": [
       "You can explain query rewriting, routing and multi-step retrieval",
       "You can build a self-checking retrieval loop",
       "You can combine multiple data sources behind one agent",
       "You can set limits so the loop stops and stays affordable"
      ]
     }
    ]
   },
   {
    "id": "m5s3",
    "title": "Agents & Systems",
    "topics": [
     {
      "id": "m5-agents",
      "title": "Agentic AI Workflows",
      "level": "Intermediate",
      "mins": 60,
      "summary": "An agent is a model in a loop with tools and a goal. Learn the ReAct pattern, planning, memory and multi-agent setups.",
      "objectives": [
       "You can explain the think-act-observe loop",
       "You can build a simple tool-using agent in C#",
       "You can add short-term and long-term memory",
       "You can design multi-agent workflows and know when not to use them"
      ]
     },
     {
      "id": "m5-langchain",
      "title": "LangChain & LangGraph",
      "level": "Intermediate",
      "mins": 75,
      "summary": "The most used Python frameworks for chains and agents. Learn their core ideas and build a graph-based agent with state and checkpoints.",
      "objectives": [
       "You can build a chain with prompts, models and parsers",
       "You can build a LangGraph graph with nodes, edges and state",
       "You can add tools, memory and human-in-the-loop steps",
       "You can explain how these ideas map to Semantic Kernel in .NET"
      ]
     },
     {
      "id": "m5-mcp",
      "title": "MCP Integration",
      "level": "Advanced",
      "mins": 60,
      "summary": "The Model Context Protocol: a standard way to give AI tools, data and prompts. Build an MCP server in .NET and connect clients.",
      "objectives": [
       "You can explain MCP servers, clients, tools, resources and prompts",
       "You can build an MCP server in C#",
       "You can connect an MCP server to an agent or an AI app",
       "You can secure and test an MCP server"
      ]
     },
     {
      "id": "m5-fullstack",
      "title": "Full Stack Gen AI Systems (.NET + Angular)",
      "level": "Advanced",
      "mins": 90,
      "summary": "Put it all together: an Angular chat UI, a .NET API with streaming, RAG and tools, auth, and the pieces around it.",
      "objectives": [
       "You can design the architecture of a production AI app",
       "You can stream tokens from .NET to Angular",
       "You can add conversation history, auth and rate limits",
       "You can deploy and monitor the full stack"
      ]
     },
     {
      "id": "m5-llmops",
      "title": "Evaluation, Guardrails & Observability",
      "level": "Advanced",
      "mins": 60,
      "summary": "How to know your AI feature works and keeps working: test sets, automated grading, safety guardrails, tracing and cost tracking.",
      "objectives": [
       "You can build an evaluation set and score outputs",
       "You can use an LLM as a judge carefully",
       "You can add input and output guardrails",
       "You can trace every call and track cost per feature"
      ]
     }
    ]
   },
   {
    "id": "m5s4",
    "title": "Forward Deployed Engineering",
    "topics": [
     {
      "id": "m5-discovery",
      "title": "Customer Discovery & Solution Scoping",
      "level": "Intermediate",
      "mins": 45,
      "summary": "Before building, find the real problem. Interview users, map workflows, pick a first use case and write a scope the customer agrees with.",
      "objectives": [
       "You can run a discovery interview and ask good questions",
       "You can map a business workflow and spot where AI helps",
       "You can rank use cases by value and feasibility",
       "You can write a one-page scope with success metrics"
      ]
     },
     {
      "id": "m5-delivery",
      "title": "FDE Delivery: POV to Production",
      "level": "Expert",
      "mins": 60,
      "summary": "The full journey of a forward deployed engineer: proof of value, pilot, hardening, handover, and the people skills that make it work.",
      "objectives": [
       "You can plan and run a time-boxed proof of value",
       "You can turn a POV into a production system with security and monitoring",
       "You can manage stakeholders and expectations",
       "You can hand over to the customer team with docs and training"
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "fde",
  "title": "Forward Deployed Engineering",
  "short": "FDE",
  "tagline": "Build AI systems, ship them inside a client's walls, and defend every design choice with numbers. From your first prompt to a production rollout.",
  "accent": "#c6f432",
  "sections": [
   {
    "id": "fde-s1",
    "title": "LLM Engineering & Model Integration",
    "edge": "Turn a vague client ask into a working prototype, often in the first discovery session.",
    "topics": [
     {
      "id": "fde-transformers",
      "title": "Transformer Architecture: Attention, KV Cache & Mixture of Experts",
      "level": "Intermediate",
      "mins": 60,
      "summary": "How a language model turns text into its next token, and why the KV cache, mixture of experts and quantisation decide speed and cost. You learn to explain a slow first token and a high bill with numbers.",
      "objectives": [
       "You can explain tokens, embeddings, attention with query, key and value, and next-token prediction in plain words.",
       "You can describe what the KV cache saves and why long prompts still cost money and time.",
       "You can explain mixture of experts and quantisation and the trade-off each one makes.",
       "You can measure time to first token and tokens per second and link each to its cause.",
       "You can estimate memory needs for a self-hosted model in front of a client."
      ]
     },
     {
      "id": "fde-reasoning-models",
      "title": "Reasoning Models: o1-Style Thinking & Claude Extended Thinking",
      "level": "Intermediate",
      "mins": 50,
      "summary": "Reasoning models think in a private draft before they answer, and you pay for that draft. You learn when the thinking is worth it and how to prove it with a client's own cases.",
      "objectives": [
       "You can explain what thinking tokens are and how they are billed.",
       "You can decide which tasks need a reasoning model and which should go to a fast model.",
       "You can set a thinking budget or effort level, an output cap and timeouts for a reasoning call.",
       "You can write a goal-and-context prompt instead of a step-by-step script.",
       "You can compare cost per correct answer to show whether the extra thinking pays."
      ]
     },
     {
      "id": "fde-assistants-compare",
      "title": "ChatGPT, Claude, Copilot & Cursor: Strengths and When to Use Each",
      "level": "Beginner",
      "mins": 40,
      "summary": "Chat assistants, editor coding assistants and agentic coding tools are good at different jobs. You learn to pick by task and to respect what a client allows you to paste.",
      "objectives": [
       "You can tell chat assistants, editor assistants and agentic coding tools apart by what they see and do.",
       "You can choose a tool for research, drafting, data analysis, completion, refactoring, review and prototyping.",
       "You can ask the three privacy questions about training, retention and admin controls.",
       "You can state what may and may not be pasted into an assistant at a client site.",
       "You can write a context pack that gives an assistant what it needs for a codebase task."
      ]
     },
     {
      "id": "fde-nocode-tools",
      "title": "No-Code AI Tools: Bolt, Lovable, v0 & n8n",
      "level": "Beginner",
      "mins": 40,
      "summary": "Bolt, Lovable, v0 and n8n can turn an idea into a working demo in hours. You learn to use them for discovery, know their limits, and hand the result to engineers properly.",
      "objectives": [
       "You can explain what prompt-to-app, prompt-to-UI and workflow automation tools do.",
       "You can describe an n8n workflow in terms of triggers, nodes, credentials and self-hosting.",
       "You can name the four limits: security review, maintainability, lock-in and data leaving the client.",
       "You can decide when to stay with a no-code prototype and when to switch to real code.",
       "You can write a prototype brief and a handover note for an engineering team."
      ]
     },
     {
      "id": "fde-prompt-basics",
      "title": "Prompt Design Basics: Zero-Shot, Few-Shot, Role, Context, Format & Tone",
      "level": "Beginner",
      "mins": 45,
      "summary": "A good prompt is built from clear parts: role, task, context, format, tone, constraints and examples. You learn to assemble them and to improve a prompt by testing one change at a time.",
      "objectives": [
       "You can name the parts of a prompt and say what each one is for.",
       "You can choose between zero-shot and few-shot and pick good examples.",
       "You can use delimiters and ask for an exact output format.",
       "You can spot a vague task, missing context and conflicting instructions.",
       "You can test a prompt change on a small set of real inputs and compare scores."
      ]
     },
     {
      "id": "fde-prompt-reasoning",
      "title": "Reasoning Prompts: Chain-of-Thought, Tree of Thought, Self-Consistency & Reflection",
      "level": "Intermediate",
      "mins": 55,
      "summary": "Five ways to give a model room to think: step-by-step reasoning, voting, self-critique, branching and planning. You learn what each one costs and when it is worth it.",
      "objectives": [
       "You can explain chain-of-thought, self-consistency, reflection, tree of thought and plan-and-execute in plain words.",
       "You can write a self-consistency vote, a draft-critique-revise loop and a plan-and-execute loop in Python.",
       "You can estimate the extra calls and waiting time each technique adds.",
       "You can say how reasoning models change which technique you need.",
       "You can choose a technique for a task and defend the choice to a client with numbers."
      ]
     },
     {
      "id": "fde-prompt-systems",
      "title": "Prompt Chaining, System Prompt Architecture & Multi-Turn Design",
      "level": "Intermediate",
      "mins": 60,
      "summary": "How to turn one big prompt into a small system: a chain of single-job prompts with code checks between them, a structured system prompt, and a planned memory for long chats.",
      "objectives": [
       "You can split a task into a prompt chain and put a gate after every step.",
       "You can write a system prompt with identity, scope, rules, tools, output format, refusal behaviour and examples.",
       "You can keep prompts as versioned files in a prompts folder and test them.",
       "You can budget the context window and summarise or trim chat history in Python.",
       "You can decide when an assistant should ask a clarifying question or reset on a topic change."
      ]
     },
     {
      "id": "fde-prompt-injection",
      "title": "Prompt Injection Defence",
      "level": "Advanced",
      "mins": 60,
      "summary": "Prompt injection is text that should be data being obeyed as instructions. No prompt fully stops it, so you learn to build layers that keep the damage small and visible.",
      "objectives": [
       "You can explain direct and indirect prompt injection with a harmless example.",
       "You can explain why prompt wording alone cannot fully stop injection.",
       "You can build layered defences: data blocks, a tool permission gate, human approval and output validation.",
       "You can write a threat table and a red-team test plan for an assistant, with the client's permission.",
       "You can tell a client honestly what risk remains and what evidence you have."
      ]
     },
     {
      "id": "fde-structured-outputs",
      "title": "Function Calling & Structured Outputs: Pydantic, instructor & JSON Schema",
      "level": "Intermediate",
      "mins": 60,
      "summary": "How to make a model answer in a fixed shape that code can read, and how to let it ask for functions safely. One Pydantic model drives the schema, the validation and the retries.",
      "objectives": [
       "You can explain the difference between JSON in the prompt, JSON mode and schema-enforced output.",
       "You can write a Pydantic model, generate its JSON Schema and validate a model reply with it.",
       "You can write a tool-calling loop that validates arguments before running a function.",
       "You can use the instructor pattern with a response model and retries on validation errors.",
       "You can handle refusals, cut-off replies and business checks after parsing."
      ]
     },
     {
      "id": "fde-tokens-cost",
      "title": "Tokenization & Cost: BPE, tiktoken & Prompt Compression",
      "level": "Intermediate",
      "mins": 50,
      "summary": "Tokens are the unit of cost, limits and speed. You learn how BPE makes them, how to count them, how to forecast a bill and how to shrink prompts without losing quality.",
      "objectives": [
       "You can explain what a token is and how byte-pair encoding builds a vocabulary by merging pairs.",
       "You can count tokens with tiktoken and explain why counts differ by language and by model.",
       "You can estimate cost per request and per month from input, cached input and output tokens.",
       "You can compress a prompt by trimming, summarising, deduplicating and structuring context.",
       "You can show a client a cost forecast and prove that compression did not lower quality."
      ]
     },
     {
      "id": "fde-dspy",
      "title": "Few-Shot Optimisation & DSPy",
      "level": "Advanced",
      "mins": 55,
      "summary": "Why tuning prompts by hand stops working, and how DSPy picks instructions and examples from data. You learn signatures, modules, metrics, optimisers and how to avoid overfitting a prompt.",
      "objectives": [
       "You can explain why hand-tuned prompts do not scale and how example choice and order change results",
       "You can describe DSPy signatures, modules, metrics and optimisers in plain words",
       "You can split data into train, dev and test sets and spot an overfitted prompt",
       "You can write a small helper that picks few-shot examples by similarity",
       "You can decide when an optimiser is worth it and when a hand prompt is fine"
      ]
     },
     {
      "id": "fde-react-safety",
      "title": "ReAct, Safety Prompting & Responsible AI",
      "level": "Intermediate",
      "mins": 50,
      "summary": "The ReAct loop lets a model reason, call tools and observe results. This lesson adds the brakes: step limits, safety prompts and the responsible AI habits an FDE must bring to a client.",
      "objectives": [
       "You can build a ReAct loop with tools, a step cap and a safe hand-over",
       "You can write a safety system prompt with scope, refusal, uncertainty and source rules",
       "You can say which limits belong in the prompt and which must be enforced in code",
       "You can explain fairness, transparency, privacy, human oversight and accountability with project examples",
       "You can spot responsible AI red flags and raise them with a client"
      ]
     },
     {
      "id": "fde-multimodal",
      "title": "Multimodal Inputs, Document Understanding & Code Review Prompting",
      "level": "Intermediate",
      "mins": 55,
      "summary": "How to send images and PDFs to a model, where vision models go wrong, and how to build document extraction that checks its own totals. It also covers prompts that get a real code review from a model.",
      "objectives": [
       "You can send an image to a chat model as a base64 data URL",
       "You can name what vision models read well and where they make silent mistakes",
       "You can design a page-by-page extraction pipeline with a schema and total checks",
       "You can choose between OCR, native vision and plain text extraction for a document",
       "You can write a code review prompt that returns severity-ranked findings with evidence"
      ]
     },
     {
      "id": "fde-llm-apis",
      "title": "LLM APIs (OpenAI, Anthropic, Gemini) & Prompt Versioning",
      "level": "Intermediate",
      "mins": 60,
      "summary": "What the OpenAI, Anthropic and Gemini APIs share and where they differ, and how to hide them behind one thin wrapper. Then how to version prompts like code, with evaluation results, rollback and A/B tests.",
      "objectives": [
       "You can explain what is common across the main LLM APIs and what differs",
       "You can write a thin provider-neutral wrapper with one adapter per provider",
       "You can handle rate limits and errors with timeouts, backoff and sensible retries",
       "You can store prompts as versioned files linked to evaluation results and roll one back",
       "You can plan a fair A/B test between two prompt versions"
      ]
     },
     {
      "id": "fde-edge-prototype",
      "title": "FDE Edge: From a Vague Ask to a Working Prototype in One Session",
      "level": "Advanced",
      "mins": 60,
      "summary": "A step-by-step playbook for turning a vague client request into a working prototype in one session. You learn to pick a thin slice, demo honestly and leave with a scoped pilot.",
      "objectives": [
       "You can find the real task behind a vague ask and cut it to a thin slice",
       "You can prepare a starter kit that runs offline before a client meeting",
       "You can build a prompt, schema and small script on real client examples in the room",
       "You can handle demo failures honestly and record them as evaluation cases",
       "You can turn a prototype session into a one-page recap and a scoped pilot"
      ]
     }
    ]
   },
   {
    "id": "fde-s2",
    "title": "Backend & API Engineering",
    "weeks": 2,
    "edge": "Plug into messy, undocumented client stacks without waiting on their engineers.",
    "topics": [
     {
      "id": "fde-python-core",
      "title": "Core Python, File Handling & JSON",
      "level": "Beginner",
      "mins": 60,
      "summary": "The core of Python: variables, containers, slicing, functions and imports, plus reading and writing files and JSON. It is the toolkit for the first script you write at any client.",
      "objectives": [
       "You can pick the right container (list, tuple, dict or set) and use slicing and comprehensions on it",
       "You can read and write text, JSON and JSON Lines files safely with pathlib and with-blocks",
       "You can write functions and split code across modules with imports",
       "You can spot and fix the classic gotchas: mutable defaults, shared references and truthiness",
       "You can show a client what a data-cleaning script read, skipped and wrote"
      ]
     },
     {
      "id": "fde-python-oop",
      "title": "Python OOP, Errors, Decorators, Context Managers & Dataclasses",
      "level": "Beginner",
      "mins": 70,
      "summary": "Classes, exceptions, decorators, context managers and dataclasses: the five tools that turn a script into code you can leave with a client. You build a timer, a retry and a clean-up block.",
      "objectives": [
       "You can write classes with properties and inheritance, and explain duck typing",
       "You can handle errors with try/except/else/finally and raise your own exceptions with their cause",
       "You can write timing and retry decorators with functools.wraps",
       "You can build a context manager as a class and with contextlib",
       "You can explain to a client which failures are retried and how repeats are prevented"
      ]
     },
     {
      "id": "fde-python-typing",
      "title": "Type Hints & mypy",
      "level": "Intermediate",
      "mins": 55,
      "summary": "Type hints label what your code expects, and mypy checks those labels without running anything. You learn the everyday types, how to add checking to an old codebase, and why Pydantic guards the edges.",
      "objectives": [
       "You can annotate functions and variables, including values that may be None",
       "You can use Literal, TypedDict, Protocol and a simple generic",
       "You can run mypy, read its errors and fix the cause",
       "You can bring strict checking into an old codebase step by step",
       "You can explain where static types stop and run-time validation with Pydantic starts"
      ]
     },
     {
      "id": "fde-python-testing",
      "title": "pytest & Mocking API Calls",
      "level": "Intermediate",
      "mins": 65,
      "summary": "How to test AI code with pytest without ever calling the model: pass the client in and give tests a fake. You also learn which questions belong to unit tests and which need evals.",
      "objectives": [
       "You can write pytest tests with fixtures, parametrize, tmp_path and monkeypatch",
       "You can replace an API client with a fake or a Mock and check how it was called",
       "You can test retries and error paths without real waiting",
       "You can decide what to unit test in an LLM app and what needs an eval",
       "You can run tests in CI with no API key and explain the results to a client"
      ]
     },
     {
      "id": "fde-python-logging",
      "title": "Structured Logging",
      "level": "Intermediate",
      "mins": 55,
      "summary": "Structured logs are records with named fields that machines can search. You build a JSON logger, carry a request id through every line, and learn what to record for model calls and what must never be logged.",
      "objectives": [
       "You can set up Python logging with loggers, levels, handlers and a JSON formatter",
       "You can carry a correlation id through a request with contextvars",
       "You can log model, tokens, latency, cost and outcome for every LLM call",
       "You can keep secrets, personal data and client prompts out of logs",
       "You can show a client what is recorded, who can read it and how long it is kept"
      ]
     },
     {
      "id": "fde-python-async",
      "title": "Async Python: async/await & asyncio",
      "level": "Intermediate",
      "mins": 60,
      "summary": "Run many slow API calls at the same time on one thread with async, await and asyncio. Learn to cap the load, set timeouts and handle the calls that fail.",
      "objectives": [
       "You can explain the difference between concurrency and parallelism and how the event loop switches between tasks",
       "You can run many API calls together with asyncio.gather and measure the gain over a sequential loop",
       "You can cap concurrency with a semaphore, add timeouts and keep partial results when some calls fail",
       "You can spot code that blocks the event loop and fix it with an async client or asyncio.to_thread",
       "You can decide when asyncio, threads or processes is the right tool for a job"
      ]
     },
     {
      "id": "fde-python-env",
      "title": "Project Setup: venv, python-dotenv, Secrets Hygiene, Git & Project Structure",
      "level": "Beginner",
      "mins": 45,
      "summary": "Set up a Python project the way a client expects: a virtual environment, settings in a .env file, no secrets in Git and a folder layout another engineer can run.",
      "objectives": [
       "You can create a virtual environment, install packages and pin them in a requirements file",
       "You can load settings from a .env file with python-dotenv and fail fast when a key is missing",
       "You can keep keys and client data out of Git with .gitignore, .env.example and cleared notebook outputs",
       "You can respond correctly when a key leaks, starting with rotating it",
       "You can lay out a project and write a README that lets a client engineer run it from a fresh clone"
      ]
     },
     {
      "id": "fde-http-calls",
      "title": "HTTP Calls & Auth: requests, Status Codes, Pagination, API Keys & Key Rotation",
      "level": "Intermediate",
      "mins": 60,
      "summary": "Call any HTTP API with the requests library: timeouts, status codes, pagination and safe JSON parsing. Send API keys the right way and rotate them with no downtime.",
      "objectives": [
       "You can make GET and POST calls with a requests Session, timeouts and raise_for_status",
       "You can say what to do for each common status code, from 400 to 5xx",
       "You can fetch a full list through page, cursor or Link header pagination and prove it is complete",
       "You can parse a JSON response without crashing on a wrong shape or a missing field",
       "You can send keys and tokens in headers and rotate a key with an overlap"
      ]
     },
     {
      "id": "fde-retries-webhooks",
      "title": "Retries with Backoff & Jitter, and Webhooks Done Right",
      "level": "Advanced",
      "mins": 70,
      "summary": "Retry failed calls the safe way, with backoff, jitter, limits and idempotency keys. Receive webhooks that are verified, answered fast and never processed twice.",
      "objectives": [
       "You can decide which errors to retry and which to fail at once",
       "You can write a retry helper with exponential backoff, full jitter, a time budget and Retry-After support",
       "You can use an idempotency key to make a retried write safe",
       "You can verify a webhook signature with HMAC, a constant-time compare and a timestamp check",
       "You can build a webhook handler that answers fast and copes with duplicate and out-of-order events"
      ]
     },
     {
      "id": "fde-openai-sdk",
      "title": "OpenAI SDK: Chat Completions, Streaming & Client Configuration",
      "level": "Intermediate",
      "mins": 60,
      "summary": "Call chat models with the OpenAI Python SDK, stream the answer, and handle errors and rate limits. Configure the client with timeouts, retries and a base_url so the same code works through a client gateway, an Azure-style endpoint or a local server.",
      "objectives": [
       "You can make a chat completion call and read the text, finish reason and token usage",
       "You can stream a response and assemble the text safely",
       "You can tell retryable errors from non-retryable ones and handle rate limits",
       "You can configure timeout, retries and base_url for a gateway, an Azure-style endpoint or a local server",
       "You can explain why one shared client and a planned timeout budget matter in production"
      ]
     },
     {
      "id": "fde-anthropic-sdk",
      "title": "Anthropic SDK & Prompt Caching",
      "level": "Intermediate",
      "mins": 60,
      "summary": "Use the Anthropic Messages API and its content blocks, stop reasons and usage. Then cut cost and latency with prompt caching by putting the stable part of the prompt first and measuring cache hits.",
      "objectives": [
       "You can call the Messages API with a top-level system prompt and read content blocks, stop reason and usage",
       "You can stream a response with the SDK helper",
       "You can mark a cached prefix with cache_control and say what must stay identical for a hit",
       "You can compute total input and cache hit ratio from the usage fields",
       "You can lay out a prompt so the stable part comes first and explain when caching does not pay"
      ]
     },
     {
      "id": "fde-dspy-handson",
      "title": "DSPy Hands-On: Automatic Prompt Compilation & Optimisation",
      "level": "Advanced",
      "mins": 75,
      "summary": "Build a ticket router in DSPy from start to finish: signature, module, labelled data, metric, optimiser, and a before-and-after comparison on held-out examples. Learn what a compile costs and the mistakes that make scores lie.",
      "objectives": [
       "You can configure a model in DSPy and write a signature and a module for a real task",
       "You can build a small labelled set and split it into train, dev and held-out sets",
       "You can write a metric and run an optimiser to compile demonstrations",
       "You can compare a program before and after compiling and judge whether the difference is real",
       "You can save and load a compiled program and estimate the cost of an optimisation run"
      ]
     },
     {
      "id": "fde-edge-client-stacks",
      "title": "FDE Edge: Plugging into Messy, Undocumented Client Stacks",
      "level": "Advanced",
      "mins": 70,
      "summary": "A method for integrating with old, undocumented client systems when their engineers are busy. Start read-only, capture real payloads with permission, and hide the mess behind a tested adapter.",
      "objectives": [
       "You can list what to ask a client for on day one of an integration",
       "You can find the system of record and capture real requests through approved channels",
       "You can write a thin adapter that turns a messy legacy payload into a clean validated type",
       "You can write contract tests and keep a field glossary that others can trust",
       "You can protect a flaky legacy endpoint with timeouts, retries and a circuit breaker"
      ]
     }
    ]
   },
   {
    "id": "fde-s3",
    "title": "Retrieval Systems & Vector Intelligence",
    "weeks": 3,
    "edge": "Recommend the right retrieval design for \"make our documents searchable,\" backed by evaluation numbers.",
    "topics": [
     {
      "id": "fde-embeddings",
      "title": "Embeddings & Cosine Similarity: text-embedding-3, sentence-transformers & bge",
      "level": "Beginner",
      "mins": 50,
      "summary": "Embeddings turn text into lists of numbers so a computer can compare meaning. You learn cosine similarity by hand and how to choose between hosted and local embedding models.",
      "objectives": [
       "You can explain what an embedding is and why similar meaning gives similar vectors",
       "You can work out cosine similarity by hand and code a top-k search in plain Python",
       "You can call a hosted embedding API and a local sentence-transformers model, with batching and caching",
       "You can choose an embedding model for a client by quality, cost, privacy and latency"
      ]
     },
     {
      "id": "fde-vector-dbs",
      "title": "Vector Databases: Pinecone, ChromaDB & FAISS",
      "level": "Intermediate",
      "mins": 55,
      "summary": "A vector database finds the nearest vectors fast, even among millions. You compare FAISS, ChromaDB and Pinecone and learn how to pick one for a prototype and for production.",
      "objectives": [
       "You can explain why exact search is slow at scale and how HNSW and IVF speed it up",
       "You can add, filter, query and delete records in ChromaDB and build a FAISS index",
       "You can use metadata filters, namespaces and stable ids to keep an index clean and tenants apart",
       "You can choose between a library, an embedded database and a managed service and defend the choice with measured recall and latency"
      ]
     },
     {
      "id": "fde-chunking",
      "title": "Chunking Strategies & Their Impact on Quality",
      "level": "Intermediate",
      "mins": 50,
      "summary": "How you cut documents into chunks decides what a retrieval system can find. You learn the main chunking strategies and how to measure which one works on real questions.",
      "objectives": [
       "You can explain what goes wrong when chunks are too small or too large",
       "You can write a recursive splitter with overlap and a heading-aware splitter in Python",
       "You can keep source, page and heading metadata on every chunk and handle tables and PDFs with care",
       "You can build a small test set and compare chunking setups with hit rate and MRR"
      ]
     },
     {
      "id": "fde-langchain-lcel",
      "title": "LangChain: LCEL, Chains, Retrievers & Prompt Templates",
      "level": "Intermediate",
      "mins": 55,
      "summary": "LangChain gives standard building blocks for LLM apps and joins them with the LCEL pipe syntax. You build a retrieval chain, get structured output, and learn when plain Python is the better choice.",
      "objectives": [
       "You can name the core LangChain pieces: chat models, prompt templates, output parsers and runnables",
       "You can build an LCEL chain and run it with invoke, stream, batch and async",
       "You can build a retrieval chain with a retriever, RunnableParallel and RunnablePassthrough",
       "You can return typed data from a model with a Pydantic schema",
       "You can debug a chain step by step and decide when a framework is worth using"
      ]
     },
     {
      "id": "fde-rag-pipeline",
      "title": "End-to-End RAG Pipeline: Stuffing vs Map-Reduce vs Refine & Lost in the Middle",
      "level": "Intermediate",
      "mins": 60,
      "summary": "This lesson joins loading, chunking, embedding, retrieval and generation into one RAG pipeline. You learn stuffing, map-reduce and refine, the lost-in-the-middle effect, citations and how to say \"not found\".",
      "objectives": [
       "You can describe every step of a RAG pipeline and the design choice at each one",
       "You can choose between stuffing, map-reduce and refine by cost, speed and quality",
       "You can order context so the strongest chunks sit at the start and end of the prompt",
       "You can make a RAG system cite its sources and reply \"not found\" when the documents do not hold the answer",
       "You can find whether a wrong answer comes from retrieval or from generation"
      ]
     },
     {
      "id": "fde-rag-retrievers",
      "title": "Parent-Document Retriever & Contextual Compression",
      "level": "Advanced",
      "mins": 55,
      "summary": "Search small pieces of text but give the model the bigger passage they came from, then trim away what the question does not need. You learn what each technique costs and when it is worth it.",
      "objectives": [
       "You can explain why small chunks search well and big chunks answer well",
       "You can build a parent-child index with an id map and return each parent once",
       "You can describe sentence-window retrieval and when it fits better than fixed parents",
       "You can compare extractive, embedding and LLM compression by cost, latency and risk",
       "You can show with numbers whether a technique helped or cut needed text"
      ]
     },
     {
      "id": "fde-ragas",
      "title": "RAGAS Evaluation: Faithfulness, Answer Relevancy & Context Recall",
      "level": "Advanced",
      "mins": 60,
      "summary": "RAG has two halves, retrieval and answer writing, and each needs its own score. You learn the four main RAGAS metrics, how to build a real test set, and how to read the scores to decide what to fix.",
      "objectives": [
       "You can explain faithfulness, answer relevancy, context recall and context precision in plain words",
       "You can say which inputs each metric needs, including when a ground truth answer is required",
       "You can build and version a test set of 30 to 100 real questions with expert answers",
       "You can read a score pattern and decide whether to fix retrieval or generation",
       "You can spot-check an LLM judge by hand and track scores over time"
      ]
     },
     {
      "id": "fde-hybrid-search",
      "title": "Hybrid Search: BM25, HyDE, RRF & Alpha-Weighting",
      "level": "Advanced",
      "mins": 65,
      "summary": "Vector search misses exact codes and names, and keyword search misses different wording. You learn BM25, two ways to merge the result lists, the HyDE trick, and how to tune the mix on a test set.",
      "objectives": [
       "You can explain where pure vector search and pure keyword search each fail",
       "You can write a BM25 scorer and explain term frequency, IDF and length normalisation",
       "You can merge result lists with reciprocal rank fusion and with alpha-weighted scores",
       "You can describe HyDE and say when it helps and when it hurts",
       "You can tune alpha on a labelled test set and confirm it on held-out questions"
      ]
     },
     {
      "id": "fde-reranking",
      "title": "Cross-Encoder Reranking & Evaluating Hybrid vs Pure-Vector Baselines",
      "level": "Advanced",
      "mins": 65,
      "summary": "A cross-encoder reranker reads the question and each candidate together and puts the best chunks on top. You learn the retrieve-many, rerank-few pattern and how to prove its value against simpler baselines.",
      "objectives": [
       "You can explain why a cross-encoder is more accurate and slower than a bi-encoder",
       "You can add a reranking stage and choose how many candidates fit the latency budget",
       "You can compute recall at k, MRR and nDCG by hand and in Python",
       "You can compare pure vector, hybrid and hybrid plus rerank in one results table",
       "You can judge informally whether a difference is real and state the cost per query"
      ]
     },
     {
      "id": "fde-edge-retrieval",
      "title": "FDE Edge: \"Make Our Documents Searchable\", Backed by Evaluation Numbers",
      "level": "Advanced",
      "mins": 50,
      "summary": "Turn the vague request \"make our documents searchable\" into a measured project. You learn to scope it, collect 50 real questions, run a baseline, compare designs and recommend one on a single page.",
      "objectives": [
       "You can turn a vague search request into six concrete scoping questions",
       "You can collect 50 real questions with expected sources and run a baseline in a day",
       "You can compare two or three designs on quality, latency and cost and recommend one",
       "You can tell a client, with evidence, when the data is the problem",
       "You can agree an acceptance threshold with a named client owner before the comparison"
      ]
     }
    ]
   },
   {
    "id": "fde-s4",
    "title": "Advanced Retrieval & Model Specialization",
    "weeks": 3,
    "edge": "Answer \"fine-tune, RAG or local?\" with a cost and quality trade-off, not an opinion.",
    "topics": [
     {
      "id": "fde-query-rewriting",
      "title": "Query Rewriting & Multi-Hop Retrieval",
      "level": "Advanced",
      "mins": 60,
      "summary": "Users type vague questions, not search queries. Learn to rewrite them, merge the results of several queries, and chain searches when one is not enough.",
      "objectives": [
       "You can explain why raw user questions make poor search queries",
       "You can write a standalone-question rewriter that uses chat history",
       "You can merge and de-duplicate multi-query results with Reciprocal Rank Fusion",
       "You can build a multi-hop retrieval loop with clear stop conditions",
       "You can measure whether a rewrite step is worth its cost"
      ]
     },
     {
      "id": "fde-self-correcting-rag",
      "title": "Self-Correcting RAG: CRAG, Self-RAG & Agentic RAG",
      "level": "Advanced",
      "mins": 60,
      "summary": "Plain RAG never checks its own work. Learn how CRAG, Self-RAG and agentic RAG grade what they retrieve and what they write, and when the extra cost is worth it.",
      "objectives": [
       "You can explain CRAG, Self-RAG and agentic RAG at the level of ideas",
       "You can build a grade-then-decide pipeline with a hard loop limit",
       "You can sketch a retrieve, grade, rewrite and generate graph in LangGraph",
       "You can count the extra model calls each check adds",
       "You can decide when plain RAG is enough"
      ]
     },
     {
      "id": "fde-lora",
      "title": "Fine-Tuning with LoRA, QLoRA, Adapters & Prefix Tuning",
      "level": "Advanced",
      "mins": 75,
      "summary": "Fine-tune a model by training a tiny set of extra weights and leaving the rest frozen. Learn LoRA, QLoRA, adapters and prefix tuning, and the Hugging Face tools that run them.",
      "objectives": [
       "You can explain how full fine-tuning differs from parameter-efficient fine-tuning",
       "You can describe how LoRA works and work out how many weights it trains",
       "You can set up QLoRA with BitsAndBytesConfig, LoraConfig and get_peft_model",
       "You can prepare a chat dataset with a held-back evaluation split",
       "You can spot overfitting and decide whether to merge an adapter"
      ]
     },
     {
      "id": "fde-finetune-pipeline",
      "title": "Fine-Tuning Pipelines: Axolotl, Rented GPUs & Weights & Biases",
      "level": "Advanced",
      "mins": 70,
      "summary": "Turn a one-off fine-tune into a repeatable pipeline: a config file, a rented GPU, tracked runs and a run log the client can audit.",
      "objectives": [
       "You can write an Axolotl-style YAML config for a QLoRA run",
       "You can pick a rented GPU by VRAM and estimate the cost of a run",
       "You can read loss curves in Weights & Biases and spot overfitting",
       "You can set up checkpoints and resume an interrupted run",
       "You can explain to a client where their data may and may not be processed"
      ]
     },
     {
      "id": "fde-distillation-rl",
      "title": "Knowledge Distillation, RLHF & DPO",
      "level": "Expert",
      "mins": 60,
      "summary": "A big teacher model can train a small, cheap student, and a model can learn taste from pairs of better and worse answers. You learn distillation, RLHF and DPO, and the licence limits and risks that come with them.",
      "objectives": [
       "You can explain knowledge distillation, soft labels and when a small student model pays off",
       "You can build a teacher-labelled JSONL dataset with filtering and spot-checks",
       "You can describe RLHF and say why DPO is simpler to run",
       "You can write a preference dataset and set up a DPO run with the trl library",
       "You can name the licence limits and the risks of reward hacking and biased preferences"
      ]
     },
     {
      "id": "fde-local-models",
      "title": "Local Deployment: Ollama, GGUF Quantisation, Llama 3, Phi-3 & Mistral",
      "level": "Intermediate",
      "mins": 60,
      "summary": "Run open models on hardware you control with Ollama. You learn what quantisation and GGUF are, how much memory a model needs, and how to test quality after shrinking it.",
      "objectives": [
       "You can explain when a local model is the right choice and what it costs the client",
       "You can pull, run and customise a model with Ollama and a Modelfile",
       "You can call a local model through the native API and the OpenAI-compatible endpoint",
       "You can estimate memory from parameter count and quantisation level",
       "You can test a quantised model against a baseline before you recommend it"
      ]
     },
     {
      "id": "fde-model-selection",
      "title": "Model Selection & Cost-Performance Trade-offs",
      "level": "Advanced",
      "mins": 55,
      "summary": "Choose a model with a method, not a favourite. You measure quality, speed and cost per task on the client's own test set and pick the cheapest model that passes.",
      "objectives": [
       "You can build a benchmark that compares models on accuracy, latency and cost per task",
       "You can read a quality-cost curve and pick the cheapest model that passes the bar",
       "You can design a router or cascade with a validation check and a fallback",
       "You can apply filters for data residency, licence, context length, rate limits and vendor risk",
       "You can plan re-testing for when models or prices change"
      ]
     },
     {
      "id": "fde-edge-finetune-rag-local",
      "title": "FDE Edge: \"Fine-Tune, RAG or Local?\" Answered with Numbers",
      "level": "Advanced",
      "mins": 60,
      "summary": "Answer the question every client asks: fine-tune, RAG or local? You name the gap, test the options on one test set, cost them over twelve months and write a recommendation with risks.",
      "objectives": [
       "You can tell a knowledge gap from a behaviour gap, a cost or privacy gap and a prompt problem",
       "You can compare a prompt baseline, RAG, a fine-tuned small model and a local model on one test set",
       "You can calculate 12-month total cost of ownership for each option",
       "You can work out the break-even volume between a hosted API and a self-hosted GPU",
       "You can write a one-page decision memo with risks and review triggers"
      ]
     }
    ]
   },
   {
    "id": "fde-s5",
    "title": "Agentic & Multi-Agent Systems",
    "weeks": 4,
    "edge": "Map a business process into an agent workflow with human approval gates where the business needs control.",
    "topics": [
     {
      "id": "fde-agent-architecture",
      "title": "Agent Architecture: ReAct Loop, Planner-Executor & the Tool Arbiter Pattern",
      "level": "Intermediate",
      "mins": 60,
      "summary": "An agent is a model in a loop with tools, memory and a stop rule. Learn the ReAct loop, planner-executor, and the Tool Arbiter gate that keeps every tool call checked, limited and logged.",
      "objectives": [
       "You can explain the five parts of an agent and when a workflow is the better choice",
       "You can write a ReAct loop with a step limit and errors returned as data",
       "You can sketch a planner-executor design that re-plans when a step fails",
       "You can build a Tool Arbiter with an allow-list, argument checks, a budget, approval and an audit log",
       "You can tell a client what the agent can do at worst and what stops it"
      ]
     },
     {
      "id": "fde-agent-tools",
      "title": "Agent Tools: Function Calling, MCP, Web Search with Tavily & Parallel Tool Calls",
      "level": "Intermediate",
      "mins": 60,
      "summary": "Tools are how a model acts on the world, and their design decides how well it behaves. Learn function calling in detail, parallel tool calls, web search with Tavily, and the Model Context Protocol.",
      "objectives": [
       "You can design a tool with a clear name, description, typed arguments and small results",
       "You can write the function-calling loop and answer every tool call id",
       "You can run parallel tool calls with asyncio.gather and handle partial failure",
       "You can explain MCP hosts, clients, servers, and what tools, resources and prompts are",
       "You can give a client a tool inventory that shows what the assistant can touch"
      ]
     },
     {
      "id": "fde-langgraph",
      "title": "LangGraph: State Machines, Checkpointing & Human-in-the-Loop",
      "level": "Advanced",
      "mins": 75,
      "summary": "LangGraph builds agents as graphs of state, nodes and edges. Checkpoints let a run pause for human approval, resume later and survive a crash.",
      "objectives": [
       "You can describe an agent as a graph with state, nodes, edges and a tool cycle",
       "You can build a tool-calling agent with StateGraph and a prebuilt ToolNode",
       "You can add a checkpointer and a thread id so runs keep their state",
       "You can pause a run before a risky action with interrupt and resume it with a decision",
       "You can decide when a graph is worth it and show a client where a human must approve"
      ]
     },
     {
      "id": "fde-crewai",
      "title": "CrewAI: Role-Based Teams, Sequential vs Hierarchical",
      "level": "Intermediate",
      "mins": 50,
      "summary": "CrewAI organises agents as a team with roles and tasks, run in order or under a manager. Learn to build a crew and to judge honestly when more agents help and when they only add cost.",
      "objectives": [
       "You can define agents with a role, goal, backstory and tools, and group them into a crew",
       "You can choose between the sequential and hierarchical process for a given job",
       "You can keep hand-offs between agents structured and validated",
       "You can name the costs of multi-agent designs: more calls, harder debugging and error build-up",
       "You can compare CrewAI with LangGraph and defend the number of agents with measurements"
      ]
     },
     {
      "id": "fde-n8n",
      "title": "Agentic RAG in Workflows & n8n Automation",
      "level": "Intermediate",
      "mins": 55,
      "summary": "Workflow tools such as n8n are the glue around an AI model: triggers, routing, posting, logging and alerts. Build an agentic RAG flow and prepare it for a client IT review.",
      "objectives": [
       "You can explain n8n triggers, nodes, expressions, credentials and error workflows",
       "You can design an agentic RAG flow where the agent searches again or says it does not know",
       "You can decide which parts belong on the canvas and which belong in code",
       "You can version, test and secure a workflow across dev, test and prod",
       "You can hand a workflow to a client with a runbook that answers their IT team's questions"
      ]
     },
     {
      "id": "fde-agent-memory",
      "title": "Agent Memory: Short-Term, Long-Term & Episodic",
      "level": "Advanced",
      "mins": 60,
      "summary": "A model remembers nothing between calls, so agent memory is code you write. Learn to build short-term, long-term and episodic memory, and to keep it private and safe.",
      "objectives": [
       "You can explain why agents forget and name the three kinds of memory",
       "You can build a short-term buffer with trimming and a rolling summary",
       "You can build long-term memory with a write policy, a per-user filter, update and delete",
       "You can log past runs and reuse similar ones as examples",
       "You can answer a client's questions on isolation, retention, deletion and memory poisoning"
      ]
     },
     {
      "id": "fde-multi-agent",
      "title": "Multi-Agent Orchestration: Supervisor, Peer-to-Peer & Fault Isolation",
      "level": "Advanced",
      "mins": 60,
      "summary": "When to split work across several agents, and how to coordinate them. The focus is fault isolation: one failing agent must not sink the whole run.",
      "objectives": [
       "You can decide when several agents are worth their cost",
       "You can build a supervisor that routes, delegates and merges",
       "You can build a hand-off flow with an allow-list and a cap",
       "You can add per-agent timeouts, retries, circuit breakers and fallbacks with asyncio",
       "You can trace a run across agents and show a client how failures are contained"
      ]
     },
     {
      "id": "fde-agent-eval",
      "title": "Evaluating Agents: RAGAS, DeepEval, PromptFoo & Trajectory Evaluation",
      "level": "Advanced",
      "mins": 60,
      "summary": "Agents must be tested on the path they took, not only on the final answer. Learn trajectory evaluation, where RAGAS, DeepEval and PromptFoo fit, and how to run it all in CI.",
      "objectives": [
       "You can explain why final-answer scoring is not enough for agents",
       "You can write test cases with expected tool calls and check them in code",
       "You can choose between RAGAS, DeepEval and PromptFoo for a given job",
       "You can use an LLM judge with a rubric and calibrate it against human labels",
       "You can report task success, cost and latency per task and gate releases in CI"
      ]
     },
     {
      "id": "fde-agent-guardrails",
      "title": "Agent Safety: Guardrails AI, Injection Defence, PII Scrubbing & Output Filtering",
      "level": "Advanced",
      "mins": 65,
      "summary": "Layers of defence around an agent: input checks, tool gates and output checks. Covers prompt injection defence, PII scrubbing, output filtering and measuring false alarms.",
      "objectives": [
       "You can design input checks, tool gates and output checks around an agent",
       "You can defend an agent that reads untrusted content against prompt injection",
       "You can scrub emails, phone numbers and card numbers with a Luhn check, reversibly",
       "You can build an output filter chain that fails closed",
       "You can measure a guardrail's recall and false positive rate for a client"
      ]
     },
     {
      "id": "fde-edge-agent-workflow",
      "title": "FDE Edge: Mapping a Business Process to an Agent Workflow with Approval Gates",
      "level": "Expert",
      "mins": 75,
      "summary": "The FDE method for turning a real business process into an agent workflow. Walk the process, sort the steps, automate the safe ones first and place approval gates where a person must decide.",
      "objectives": [
       "You can map a real process as a swimlane with times and failure points",
       "You can sort steps into rules, model judgments and human decisions",
       "You can choose which steps to automate first and where approval gates go",
       "You can build a workflow that pauses at a gate and resumes after the decision",
       "You can plan fallbacks, an audit trail and before-and-after measures for a client"
      ]
     }
    ]
   },
   {
    "id": "fde-s6",
    "title": "Cloud & DevOps",
    "weeks": 4,
    "edge": "Show uptime, cost and latency numbers that turn pilots into renewals.",
    "topics": [
     {
      "id": "fde-fastapi",
      "title": "FastAPI: Async Endpoints, SSE Streaming, Auth Middleware & Rate Limiting",
      "level": "Intermediate",
      "mins": 70,
      "summary": "FastAPI is the usual front door for an AI back end. Learn typed endpoints, async without blocking, streaming model text with SSE, auth as a dependency and rate limiting with slowapi.",
      "objectives": [
       "You can build an endpoint with Pydantic request and response models and an auth dependency",
       "You can explain what blocks the event loop and choose between async def and def",
       "You can stream model tokens with an async generator and StreamingResponse, and report a failure inside the stream",
       "You can set up slowapi with a limiter, a key function and shared storage",
       "You can show a client who may call the API and how it behaves under load"
      ]
     },
     {
      "id": "fde-docker",
      "title": "Docker & docker-compose: API + ChromaDB + Redis, and Slim Images",
      "level": "Intermediate",
      "mins": 60,
      "summary": "A container image is what you hand to the client. Learn to write a slim, multi-stage, non-root Dockerfile and run the API with ChromaDB and Redis using Docker Compose.",
      "objectives": [
       "You can explain images, containers, layers and why instruction order matters for the build cache",
       "You can write a multi-stage Dockerfile with a slim base and a non-root user",
       "You can run an API, ChromaDB and Redis together with volumes, a network, healthchecks and depends_on",
       "You can keep secrets out of images and check an image for them",
       "You can answer a client security review with image size, scan results and a patch plan"
      ]
     },
     {
      "id": "fde-cicd",
      "title": "GitHub Actions CI/CD, Prompt Regression & Secrets Across Environments",
      "level": "Advanced",
      "mins": 75,
      "summary": "A pipeline tests and ships every change the same way. Learn GitHub Actions, a prompt regression gate that blocks quality drops, and how to handle secrets and approvals across staging and production.",
      "objectives": [
       "You can read and write a GitHub Actions workflow with triggers, jobs, caching and a matrix",
       "You can write a prompt regression script that fails the build when the eval score drops",
       "You can set up staging and production environments with separate secrets, variables and an approval",
       "You can explain why OIDC is safer than a stored cloud key",
       "You can plan and practise a rollback of code, prompt and model together"
      ]
     },
     {
      "id": "fde-kubernetes",
      "title": "Kubernetes: Deployments, Services, Resource Limits, HPA, Helm & Ingress",
      "level": "Advanced",
      "mins": 90,
      "summary": "Kubernetes keeps containers running and scales them across machines. Learn deployments, services, resource limits, probes, autoscaling that fits LLM services, ingress and Helm, and when it is too much.",
      "objectives": [
       "You can write a Deployment, Service and HPA and explain what each field does",
       "You can set requests, limits and probes and say what happens when each is exceeded or fails",
       "You can explain why CPU is a poor autoscaling signal for an LLM proxy and name better ones",
       "You can expose a service with an Ingress and TLS, and package it as a Helm chart with rollbacks",
       "You can tell a client when Kubernetes is the right choice and when a simpler service is enough"
      ]
     },
     {
      "id": "fde-terraform",
      "title": "Terraform: Infrastructure as Code, Reproducible Environments & State",
      "level": "Advanced",
      "mins": 70,
      "summary": "Describe cloud infrastructure in files so staging and production are built the same way every time. Learn the plan and apply cycle and how to keep Terraform state safe.",
      "objectives": [
       "You can explain why infrastructure as code beats clicking in a console",
       "You can read a Terraform plan and spot a destroy or a replace",
       "You can set up remote, locked state and say what must never be done to it",
       "You can build staging and production from the same code with different variables",
       "You can detect drift, import existing resources and tear things down safely"
      ]
     },
     {
      "id": "fde-aws",
      "title": "AWS for AI Apps: EC2, ECS Fargate, ECR, S3, RDS & Secrets Management",
      "level": "Advanced",
      "mins": 75,
      "summary": "The handful of AWS services behind a typical AI app, and how they fit together. Learn the network, the permissions and how to handle secrets so a client's security review passes.",
      "objectives": [
       "You can name the AWS building blocks of an AI service and the job of each",
       "You can choose between ECS on Fargate and EC2 for a workload",
       "You can sketch a reference architecture with subnets, security groups and roles",
       "You can inject a secret into an ECS task by reference and plan for rotation",
       "You can list where the money goes and name the Azure and GCP equivalents"
      ]
     },
     {
      "id": "fde-inference-cost",
      "title": "Spot Instances, Auto-Scaling & the Cost of Always-On Inference",
      "level": "Advanced",
      "mins": 60,
      "summary": "A GPU costs the same idle or busy, so utilisation decides your bill. Learn auto-scaling, scale to zero, spot instances and how to build a monthly cost model a client can trust.",
      "objectives": [
       "You can explain the always-on problem and compute cost per request from utilisation",
       "You can choose an auto-scaling signal for a model server and account for cold starts",
       "You can decide which workloads belong on spot instances and which do not",
       "You can build a monthly cost model that compares GPUs with a hosted API",
       "You can present cost scenarios and a break-even point to a client"
      ]
     },
     {
      "id": "fde-observability",
      "title": "Observability: LangSmith Tracing, Cost & Latency Dashboards, Correlation IDs",
      "level": "Advanced",
      "mins": 70,
      "summary": "See inside an LLM app with logs, metrics and traces. Learn to trace each step of a request, follow it across services with a correlation ID, and build the dashboards clients ask for.",
      "objectives": [
       "You can explain logs, metrics and traces and what a trace of one LLM request contains",
       "You can add a correlation ID to a FastAPI service with contextvars and JSON logs",
       "You can trace functions with the LangSmith traceable decorator and name alternatives",
       "You can compute p50 and p95 latency and cost per customer from log records",
       "You can plan sampling, redaction and data residency for traces with a client"
      ]
     },
     {
      "id": "fde-load-slo",
      "title": "Load Testing with Locust, SLOs & Alerting",
      "level": "Advanced",
      "mins": 60,
      "summary": "Load test an AI service with Locust to find what breaks first under real traffic. Then turn the results into SLOs, an error budget and alerts that wake a person only when users are hurt.",
      "objectives": [
       "You can explain why rate limits, queueing, tail latency and cost make AI services need their own load tests",
       "You can write a Locust file with weighted tasks, run it headless and read the results",
       "You can measure time to first token on a streaming endpoint",
       "You can set SLOs for an LLM app and work out the error budget and burn rate",
       "You can give a client a one-page capacity finding with the first limit and the overload behaviour"
      ]
     },
     {
      "id": "fde-llmops",
      "title": "LLMOps: Guardrails, Moderation, DeepEval in CI & PromptFoo Regression",
      "level": "Expert",
      "mins": 75,
      "summary": "Model output changes from run to run, and the model itself can change under you. Learn to test with evaluations and thresholds, guard every request, and release prompt and model changes in safe stages.",
      "objectives": [
       "You can explain why tests become evaluations with thresholds when output is not deterministic",
       "You can version prompt, model, retrieval index and code together under one release id",
       "You can add a moderation check and reason about guardrail false positives and latency",
       "You can write a DeepEval test for CI and a PromptFoo regression config",
       "You can release with a golden set, shadow traffic and a canary, and catch drift with a nightly run"
      ]
     },
     {
      "id": "fde-edge-numbers",
      "title": "FDE Edge: Uptime, Cost & Latency Numbers That Turn Pilots into Renewals",
      "level": "Advanced",
      "mins": 45,
      "summary": "A pilot is renewed on evidence. Learn the six numbers a buyer cares about, how to collect them from day one, and how to put them on one honest page each week.",
      "objectives": [
       "You can name the six numbers a buyer uses to judge a pilot and what each one answers",
       "You can set an honest baseline with the client before go-live",
       "You can build weekly report numbers from logs, including cost per completed task and break-even volume",
       "You can report a bad week openly with cause, fix and time to fix",
       "You can turn weekly numbers into a renewal case: value delivered, cost to run and next-phase plan"
      ]
     }
    ]
   },
   {
    "id": "fde-s7",
    "title": "Forward Deployed Engineering",
    "weeks": 6,
    "topics": [
     {
      "id": "fde-problem-framing",
      "title": "Discovery: The Stated Problem vs the Actual Problem, and Scoping Under Constraints",
      "level": "Intermediate",
      "mins": 50,
      "summary": "Clients ask for a solution, such as a chatbot, when the real pain is something else. Learn to find the actual problem, map the people involved, and scope a thin slice with an agreed success number.",
      "objectives": [
       "You can explain what a forward deployed engineer does and why the stated problem is only a clue",
       "You can run discovery by asking why, shadowing the work and walking the last three real cases",
       "You can map sponsor, users, blockers, IT, security and legal with what each gains and loses",
       "You can cut a thin slice that fits a fixed budget and date, and say no without harming the relationship",
       "You can write a scope statement with success metrics, out-of-scope items and assumptions"
      ]
     },
     {
      "id": "fde-artefacts",
      "title": "Consulting Artefacts: PRD-Lite, Statement of Work & Architecture Decision Records",
      "level": "Intermediate",
      "mins": 50,
      "summary": "Three short documents carry most client engagements: a PRD-lite, a statement of work and architecture decision records. Learn what goes in each, how to get real sign-off, and how to keep them current.",
      "objectives": [
       "You can write a one or two page PRD-lite with goals, non-goals, user stories and success metrics",
       "You can outline a statement of work with testable acceptance criteria, assumptions, change control and exclusions",
       "You can write an architecture decision record with context, decision, alternatives and consequences",
       "You can define acceptance for an AI feature as a score on a frozen test set",
       "You can get written sign-off and keep the documents updated as the work changes"
      ]
     },
     {
      "id": "fde-data-access",
      "title": "Data Access in Systems You Don't Control: Legacy DBs, Read Replicas, CDC & Schema Archaeology",
      "level": "Advanced",
      "mins": 75,
      "summary": "Client data sits in old, firewalled databases that you do not control. Learn to get access the approved way, read without loading production, choose between batch, polling and CDC, and decode an undocumented schema into a data dictionary.",
      "objectives": [
       "You can write a least-privilege, read-only data access request and follow the client's approved path",
       "You can explain jump hosts, VPNs, allow-lists, scheduled exports and why you read from a replica",
       "You can compare nightly batch, timestamp polling and change data capture and pick one for a use case",
       "You can profile an unknown schema for row counts, null rates, distinct values, keys and magic values",
       "You can produce a data dictionary and explain the load and risk of your access to a database administrator"
      ]
     },
     {
      "id": "fde-pii-masking",
      "title": "PII Identification & Masking at Extraction",
      "level": "Advanced",
      "mins": 75,
      "summary": "Personal data should be masked inside the client's environment, before the first copy is made. Learn to find it, mask it with the right method for each column, and prove with a leak test that nothing slipped through.",
      "objectives": [
       "You can tell direct identifiers, indirect identifiers and sensitive data apart",
       "You can find personal data using column names, patterns, sampling and NER tools",
       "You can choose between redaction, keyed hashing, tokenisation, format-preserving masks and generalisation",
       "You can build a masking step with regex detectors, a Luhn check and HMAC pseudonyms",
       "You can run a canary leak test and explain pseudonymisation versus anonymisation to a privacy officer"
      ]
     },
     {
      "id": "fde-private-deployment",
      "title": "Private Deployment: VPC-Only, Private Endpoints & Air-Gapped Inference",
      "level": "Expert",
      "mins": 60,
      "summary": "How to run AI systems inside a client's own network, from private endpoints to fully air-gapped sites. You learn the four isolation levels and the proof security teams ask for.",
      "objectives": [
       "You can explain the four levels of isolation and pick the lowest one that meets a client's data rules",
       "You can design a VPC-only system with private subnets, private endpoints, egress control and private DNS",
       "You can prepare an offline install bundle of packages, images and model weights for an air-gapped site",
       "You can say what a client gives up with more isolation and plan upgrades and capacity around it",
       "You can bring the evidence that proves to a security team that no data leaves the boundary"
      ]
     },
     {
      "id": "fde-enterprise-auth",
      "title": "Enterprise Auth: SSO, SAML, OIDC, Service Principals & RBAC",
      "level": "Advanced",
      "mins": 60,
      "summary": "How to plug an AI app into a client's single sign-on instead of building a login. Covers SAML, OIDC, machine identities, roles, token checks and permission-aware retrieval.",
      "objectives": [
       "You can explain SAML and OIDC in plain words and say which one a client is likely to ask for",
       "You can describe the authorization code flow with PKCE and the client credentials flow for machines",
       "You can validate a JWT in Python against a JWKS with issuer, audience, expiry and a pinned algorithm",
       "You can map identity provider groups to roles and enforce a role in a FastAPI dependency",
       "You can carry document-level permissions into retrieval so users only get what they may open"
      ]
     },
     {
      "id": "fde-security-review",
      "title": "Why the Client's Security Team Rejects Your First Architecture",
      "level": "Expert",
      "mins": 50,
      "summary": "Why enterprise security teams reject most first designs, and how to pass the review. You learn the ten usual reasons, the documents reviewers need, and a self-check to run first.",
      "objectives": [
       "You can name the ten common reasons a security team rejects an AI architecture and the fix for each",
       "You can draw a data flow diagram with trust boundaries and build an access matrix",
       "You can answer a security questionnaire honestly, with evidence, without overclaiming",
       "You can run a pre-review self-check and bring a list of known gaps with a plan",
       "You can work with the security team early and handle findings, compensating controls and risk acceptance"
      ]
     },
     {
      "id": "fde-throughput",
      "title": "Inference Serving & Throughput Planning Under SLAs",
      "level": "Expert",
      "mins": 60,
      "summary": "How to turn an SLA into a number of GPUs or a rate limit, and how to keep latency under control at peak. Covers batching, queueing, load shedding and load tests.",
      "objectives": [
       "You can explain continuous batching and why it raises throughput but affects latency",
       "You can calculate GPUs or rate limits from peak traffic, token counts and a p95 target, with headroom",
       "You can explain why latency explodes as utilisation nears 100% and choose a safe target",
       "You can design overload behaviour with a queue limit, load shedding, priorities and fallbacks",
       "You can plan a load test that proves the capacity plan and present the result to a client"
      ]
     },
     {
      "id": "fde-vector-scale",
      "title": "Vector Search at 10M+ Documents",
      "level": "Expert",
      "mins": 75,
      "summary": "At 10 million vectors and more, memory, recall, filtering, updates and cost all start to hurt. Learn the memory arithmetic, the index and quantisation choices, and how to measure recall and swap indexes safely.",
      "objectives": [
       "You can estimate index memory and cost from vectors, dimensions and bytes per number",
       "You can choose between HNSW, IVF, quantised and disk-based indexes and explain the trade",
       "You can measure recall@k against exact search on a sample of real questions",
       "You can design filtering and multi-tenancy that still return correct results at scale",
       "You can run a blue-green re-index when the embedding model changes"
      ]
     },
     {
      "id": "fde-fleet-rollout",
      "title": "Model Versioning, Staged Rollout & Fleet-Wide Observability",
      "level": "Expert",
      "mins": 70,
      "summary": "An AI version is model, prompt, index, code and config pinned together. Learn to record it, roll it out in stages with automatic rollback, and track many client sites on one dashboard.",
      "objectives": [
       "You can write a release manifest that pins model, prompt, index, code and config with a hash",
       "You can plan a staged rollout with shadow mode, a canary and rings",
       "You can route a canary by a stable user hash and write rollback rules tied to metrics",
       "You can keep a fleet inventory and detect config drift across client sites",
       "You can fit a release into a client's change process and defend it with evidence"
      ]
     },
     {
      "id": "fde-token-economics",
      "title": "Cost Modelling & the Token Economics Conversation with a CTO",
      "level": "Advanced",
      "mins": 60,
      "summary": "Work out what one request, one task and one user really cost, and which levers move that number. Then explain it to a CTO with value, range, risks and a budget guardrail.",
      "objectives": [
       "You can compute cost per request, per task and per user per month from token counts and prices",
       "You can run scenarios and a sensitivity table to find the lever that matters most",
       "You can compare paying per token with self-hosting over 12 to 36 months",
       "You can build budget caps and alerts into a product",
       "You can brief a CTO on value per task, unit cost, levers, risks and guardrails"
      ]
     },
     {
      "id": "fde-data-law",
      "title": "Data Protection Law: India's DPDP Act, GDPR & Data Residency",
      "level": "Advanced",
      "mins": 65,
      "summary": "The basics of the GDPR and India's DPDP Act that an engineer needs, and what they mean for prompts, logs, embeddings and backups. General information, not legal advice.",
      "objectives": [
       "You can explain controller and processor, and Data Fiduciary and Data Principal, in plain words",
       "You can turn purpose limitation, data minimisation and retention into design rules",
       "You can tell data residency from data sovereignty and ask a provider the right questions",
       "You can write a data inventory for an AI system and run a retention sweep",
       "You can plan a deletion that reaches the vector store, caches, logs and backups"
      ]
     },
     {
      "id": "fde-governance",
      "title": "AI Governance: Audit Logging, Model Cards, Retention & Human-in-the-Loop Gates",
      "level": "Advanced",
      "mins": 60,
      "summary": "The four things you build so a client can prove what its AI did: an audit log, a system card, a retention table and human approval gates.",
      "objectives": [
       "You can list what one audit log entry must record for an AI request",
       "You can build and verify an append-only log with a hash chain in Python",
       "You can write a system card and a retention table for a client system",
       "You can design a human approval gate and measure whether it is a rubber stamp",
       "You can say what NIST AI RMF, ISO/IEC 42001 and the EU AI Act are in one line each"
      ]
     },
     {
      "id": "fde-ai-incidents",
      "title": "Incident Response for Live AI Failures",
      "level": "Expert",
      "mins": 60,
      "summary": "How to prepare for and handle a live AI failure: stop the harm first, find the cause with traces, and tell the client the truth on a schedule.",
      "objectives": [
       "You can recognise the six common kinds of AI incident",
       "You can build a kill switch with a safe-mode fallback in Python",
       "You can run the steps from detect to blameless review in the right order",
       "You can write a runbook and an honest incident update for a client",
       "You can say which evidence to keep and who decides on regulatory notification"
      ]
     },
     {
      "id": "fde-stakeholders",
      "title": "Presenting to a Hostile Panel & Defending Your Design to Client Architects",
      "level": "Advanced",
      "mins": 45,
      "summary": "How to prepare for a tough client panel, answer hard questions without bluffing, and defend a design to architects with evidence.",
      "objectives": [
       "You can explain why review panels turn hostile and why it is rarely personal",
       "You can prepare for a panel by mapping concerns and pre-meeting the hardest critic",
       "You can answer objections with the listen, restate, evidence, check loop",
       "You can defend a design with rejected alternatives, trade-offs, numbers and an exit plan",
       "You can write a follow-up email that records decisions, owners and dates"
      ]
     }
    ]
   },
   {
    "id": "fde-s8",
    "title": "Electives (Self-Paced): AI System Design & Focused DSA",
    "topics": [
     {
      "id": "fde-el-system-design",
      "title": "AI System Design Essentials: Load Balancing, Caching, Databases, Consistency & Queues",
      "level": "Intermediate",
      "mins": 75,
      "summary": "A fast tour of the building blocks around a model: load balancers, caches, databases, replicas, consistency and queues. Each one is tied to a real AI system.",
      "objectives": [
       "You can explain load balancing, caching, sharding, replication and queues in plain words",
       "You can say why streaming answers need care at the load balancer",
       "You can write a cache-aside helper with a TTL and name the risks of a semantic cache",
       "You can design async document ingestion with retries and a dead-letter queue",
       "You can state a consistency choice for each part of a RAG service"
      ]
     },
     {
      "id": "fde-el-capacity",
      "title": "Resilience & Capacity: Rate Limiting, Retries, Circuit Breakers & Capacity Estimation",
      "level": "Advanced",
      "mins": 75,
      "summary": "Keep a system alive when a dependency is slow, and size it with a sum you can defend. Covers rate limits, retries, circuit breakers and capacity estimation for AI workloads.",
      "objectives": [
       "You can implement a token bucket and limit by LLM tokens as well as by requests",
       "You can add retries with backoff and jitter without causing a retry storm",
       "You can explain the closed, open and half-open states of a circuit breaker",
       "You can estimate QPS, storage, bandwidth, token throughput and GPU count step by step",
       "You can state your assumptions out loud in an interview or client review"
      ]
     },
     {
      "id": "fde-el-cases-storage",
      "title": "Case Studies: URL Shortener & Key-Value Store",
      "level": "Advanced",
      "mins": 80,
      "summary": "Two classic designs walked the interview way. A URL shortener teaches ids, redirects and caching; a key-value store teaches consistent hashing, replication and quorums.",
      "objectives": [
       "You can walk a design from requirements and estimates to trade-offs",
       "You can generate short codes with base62 and choose between 301 and 302",
       "You can build a consistent hash ring with virtual nodes",
       "You can choose N, R and W and explain what each setting survives",
       "You can compare last-write-wins with versioned conflict handling"
      ]
     },
     {
      "id": "fde-el-cases-social",
      "title": "Case Studies: News Feed Fan-Out, Chat & Notifications",
      "level": "Advanced",
      "mins": 80,
      "summary": "Three designs about getting one message to many people: a news feed, a chat system and a notification service. Learn the main choice in each and where it breaks.",
      "objectives": [
       "You can choose between fan-out on write, fan-out on read and the hybrid",
       "You can page a timeline with cursors instead of offsets",
       "You can design chat message ids, ordering, receipts and presence",
       "You can build a notification dispatcher with preferences, de-duplication and retries",
       "You can state the delivery guarantee you offer and the evidence for it"
      ]
     },
     {
      "id": "fde-el-cases-search",
      "title": "Case Study: Search & Autocomplete",
      "level": "Advanced",
      "mins": 80,
      "summary": "How search finds ten results in millions of documents, and how autocomplete guesses your query as you type. Includes BM25, sharding, hybrid search and a top-k trie.",
      "objectives": [
       "You can build an inverted index with tokenising, stemming and BM25 scoring",
       "You can explain scatter-gather search over shards and why deep paging is costly",
       "You can combine keyword and vector results with rank fusion",
       "You can build a trie that returns the top-k suggestions for a prefix",
       "You can plan offline popularity updates, client debouncing and safety filters for autocomplete"
      ]
     },
     {
      "id": "fde-el-dsa-linear",
      "title": "Focused DSA in Python I: Arrays, Strings, Two Pointers, Sliding Window, Hashing, Prefix Sums, Stacks & Queues",
      "level": "Intermediate",
      "mins": 75,
      "summary": "A Python refresher on the patterns behind most list and string interview questions: two pointers, sliding window, hashing, prefix sums, stacks, queues and monotonic structures. One solved problem per pattern, with its cost.",
      "objectives": [
       "You can spot which pattern a list or string question is asking for from the clues in its wording.",
       "You can write two pointers, fixed and variable sliding windows, and prefix-sum solutions in Python.",
       "You can use dict, set, Counter and deque in place of slow list operations.",
       "You can explain why a monotonic stack or deque runs in O(n) time.",
       "You can state the time and space cost of each solution out loud."
      ]
     },
     {
      "id": "fde-el-dsa-structures",
      "title": "Focused DSA in Python II: Linked Lists, Trees, BSTs, Heaps, Tries & Union-Find",
      "level": "Intermediate",
      "mins": 80,
      "summary": "A Python refresher on linked lists, binary trees, BSTs, heaps, tries and union-find. You learn which question each structure answers fast and solve one clean problem with each.",
      "objectives": [
       "You can reverse a linked list, detect a cycle and merge two sorted lists.",
       "You can traverse a binary tree with recursion, with your own stack, and level by level.",
       "You can insert into, search and validate a binary search tree.",
       "You can use heapq for top-k and for merging k sorted lists, including the negate trick for a max-heap.",
       "You can build a trie and a union-find and say what each operation costs."
      ]
     },
     {
      "id": "fde-el-dsa-algorithms",
      "title": "Focused DSA in Python III: Backtracking, Binary Search on Answer, Sorting, Graphs & Dynamic Programming",
      "level": "Advanced",
      "mins": 90,
      "summary": "A Python refresher on backtracking, binary search on the answer, sorting patterns, graph algorithms and dynamic programming. You learn to recognise each family and to explain its design and cost.",
      "objectives": [
       "You can write backtracking solutions for subsets, permutations and combination sum, with pruning.",
       "You can solve a minimum-feasible-value problem with binary search on the answer.",
       "You can run BFS, DFS, topological sort and Dijkstra on a graph stored as a dict.",
       "You can design a dynamic programming solution by naming the state, the transition and the base case.",
       "You can give the time and space cost of each algorithm with the variables defined."
      ]
     },
     {
      "id": "fde-el-complexity",
      "title": "Complexity Analysis Under Questioning",
      "level": "Advanced",
      "mins": 60,
      "summary": "Big-O rebuilt from first principles, so you can defend it when someone asks why. You count steps in loops and recursion, learn the Python lines that hide a loop, and practise answering pushback.",
      "objectives": [
       "You can work out the time cost of loops, nested loops and recursive code by counting steps.",
       "You can tell worst-case, average-case and amortised cost apart and say which one you mean.",
       "You can give space complexity including the recursion stack.",
       "You can spot Python operations that hide a loop, such as list membership, slicing and string building.",
       "You can answer follow-up questions by naming variables, stating assumptions and explaining trade-offs."
      ]
     }
    ]
   }
  ],
  "num": 5
 },
 {
  "id": "m6",
  "num": 6,
  "title": "Elective Deep Dives: Networks, OS & Optimization",
  "short": "Electives",
  "tagline": "The computer science underneath it all: networks, operating systems and performance tuning.",
  "accent": "#ffb020",
  "sections": [
   {
    "id": "m6s1",
    "title": "Computer Networks",
    "topics": [
     {
      "id": "m6-osi-tcpip",
      "title": "OSI & TCP/IP Models",
      "level": "Beginner",
      "mins": 45,
      "summary": "The layers a message passes through from your app to the wire and back. A mental map for every networking topic.",
      "objectives": [
       "You can name the OSI layers and what each does",
       "You can map the TCP/IP model to the OSI model",
       "You can trace an HTTP request down and up the layers",
       "You can explain encapsulation and headers"
      ]
     },
     {
      "id": "m6-ip-dns-dhcp",
      "title": "IP, DNS & DHCP",
      "level": "Beginner",
      "mins": 45,
      "summary": "How devices get addresses, how names like google.com become numbers, and how your laptop joins a network.",
      "objectives": [
       "You can explain IPv4, IPv6, subnets and NAT",
       "You can explain the DNS lookup steps and record types",
       "You can explain how DHCP hands out addresses",
       "You can use ping, nslookup and traceroute"
      ]
     },
     {
      "id": "m6-tcp-udp",
      "title": "TCP vs UDP & the Handshake",
      "level": "Intermediate",
      "mins": 50,
      "summary": "Reliable ordered delivery (TCP) versus fast and loose (UDP), and the three-way handshake that starts every connection.",
      "objectives": [
       "You can explain the three-way handshake and connection close",
       "You can explain sequence numbers, ACKs and retransmission",
       "You can explain flow control and congestion control",
       "You can decide when UDP is the better choice"
      ]
     },
     {
      "id": "m6-http-https-tls",
      "title": "HTTP, HTTPS & TLS",
      "level": "Intermediate",
      "mins": 55,
      "summary": "The language of the web: methods, status codes, headers, cookies, and how TLS makes it private.",
      "objectives": [
       "You can explain HTTP methods, status codes and headers",
       "You can explain cookies, sessions and caching headers",
       "You can explain the TLS handshake and certificates",
       "You can read a request in the browser dev tools"
      ]
     },
     {
      "id": "m6-http2-http3-websockets",
      "title": "HTTP/2, HTTP/3 & WebSockets",
      "level": "Advanced",
      "mins": 50,
      "summary": "Newer protocols that make pages faster, and WebSockets for two-way real-time communication.",
      "objectives": [
       "You can explain multiplexing and header compression in HTTP/2",
       "You can explain QUIC and why HTTP/3 uses UDP",
       "You can explain how a WebSocket upgrade works",
       "You can compare WebSockets, SSE and long polling"
      ]
     },
     {
      "id": "m6-cdn-caching",
      "title": "CDNs & Web Caching",
      "level": "Intermediate",
      "mins": 45,
      "summary": "Serve content from a server near the user. Edge caching, cache headers, invalidation and what to put on a CDN.",
      "objectives": [
       "You can explain how a CDN routes a user to a nearby edge",
       "You can set Cache-Control, ETag and Expires correctly",
       "You can purge and version cached assets",
       "You can decide what should and should not go through a CDN"
      ]
     },
     {
      "id": "m6-network-security",
      "title": "Network Security Basics",
      "level": "Intermediate",
      "mins": 50,
      "summary": "Firewalls, VPNs, common attacks (DDoS, man-in-the-middle, spoofing) and the basics of keeping traffic safe.",
      "objectives": [
       "You can explain firewalls, security groups and VPNs",
       "You can explain DDoS, MITM and DNS spoofing and their defences",
       "You can explain symmetric vs asymmetric encryption",
       "You can explain zero trust in simple words"
      ]
     }
    ]
   },
   {
    "id": "m6s2",
    "title": "Operating Systems",
    "topics": [
     {
      "id": "m6-processes-threads",
      "title": "Processes & Threads",
      "level": "Beginner",
      "mins": 50,
      "summary": "A process is a running program; a thread is one line of work inside it. How the OS creates, switches and ends them.",
      "objectives": [
       "You can explain process vs thread and what each owns",
       "You can explain context switching and its cost",
       "You can explain process states and the lifecycle",
       "You can relate this to Task and ThreadPool in .NET"
      ]
     },
     {
      "id": "m6-cpu-scheduling",
      "title": "CPU Scheduling",
      "level": "Intermediate",
      "mins": 45,
      "summary": "How the OS decides which task gets the CPU next: FCFS, SJF, round robin, priority and multilevel queues.",
      "objectives": [
       "You can explain each scheduling algorithm with a timeline",
       "You can compute waiting and turnaround time",
       "You can explain preemption and starvation",
       "You can explain how this affects server latency"
      ]
     },
     {
      "id": "m6-memory-management",
      "title": "Memory Management & Virtual Memory",
      "level": "Intermediate",
      "mins": 55,
      "summary": "How programs get memory, how virtual addresses map to real ones, paging, page faults and thrashing.",
      "objectives": [
       "You can explain virtual vs physical memory",
       "You can explain paging, page tables and TLB",
       "You can explain page replacement (LRU, FIFO) and thrashing",
       "You can relate this to the .NET garbage collector and memory limits"
      ]
     },
     {
      "id": "m6-concurrency",
      "title": "Concurrency, Locks & Deadlocks",
      "level": "Advanced",
      "mins": 60,
      "summary": "When many threads touch the same data: race conditions, mutex, semaphore, and the four conditions of deadlock.",
      "objectives": [
       "You can explain race conditions and critical sections",
       "You can use lock, Mutex, SemaphoreSlim and Interlocked in C#",
       "You can explain the deadlock conditions and how to prevent them",
       "You can explain producer-consumer and reader-writer problems"
      ]
     },
     {
      "id": "m6-file-systems-io",
      "title": "File Systems & I/O",
      "level": "Intermediate",
      "mins": 45,
      "summary": "How files are stored and found on disk, blocking vs non-blocking I/O, and why async I/O matters for servers.",
      "objectives": [
       "You can explain inodes, directories and permissions",
       "You can explain buffered vs direct I/O",
       "You can explain blocking, non-blocking and async I/O",
       "You can explain why async I/O helps web servers scale"
      ]
     },
     {
      "id": "m6-linux",
      "title": "Linux Essentials for Developers",
      "level": "Beginner",
      "mins": 60,
      "summary": "The commands and ideas you need to run .NET apps in containers and on servers: files, permissions, processes, logs and networking tools.",
      "objectives": [
       "You can move around the file system and manage files",
       "You can manage permissions, users and processes",
       "You can read logs with grep, tail and journalctl",
       "You can write a small shell script",
       "You can inspect ports and network connections"
      ]
     }
    ]
   },
   {
    "id": "m6s3",
    "title": "Optimizations",
    "topics": [
     {
      "id": "m6-dotnet-performance",
      "title": ".NET Performance: GC, Span, async",
      "level": "Advanced",
      "mins": 70,
      "summary": "Make .NET code fast: how the garbage collector works, avoiding allocations with Span and ArrayPool, and async that actually scales.",
      "objectives": [
       "You can explain GC generations and server vs workstation GC",
       "You can cut allocations with Span, stackalloc and ArrayPool",
       "You can write async code that does not block threads",
       "You can benchmark with BenchmarkDotNet"
      ]
     },
     {
      "id": "m6-sql-optimization",
      "title": "SQL Query Optimization",
      "level": "Advanced",
      "mins": 60,
      "summary": "Deep dive on slow queries: execution plans, statistics, parameter sniffing, index tuning and query rewrites.",
      "objectives": [
       "You can read an execution plan and find the costly operator",
       "You can fix parameter sniffing and stale statistics",
       "You can rewrite queries to use indexes",
       "You can use the Query Store and missing index hints wisely"
      ]
     },
     {
      "id": "m6-angular-optimization",
      "title": "Angular Performance",
      "level": "Advanced",
      "mins": 55,
      "summary": "Deep dive on fast Angular: bundle analysis, change detection, image optimisation, SSR and hydration.",
      "objectives": [
       "You can analyse and shrink the bundle",
       "You can fix change detection hot spots",
       "You can use NgOptimizedImage and preloading",
       "You can enable SSR with hydration and measure Core Web Vitals"
      ]
     },
     {
      "id": "m6-profiling-tools",
      "title": "Profiling & Benchmarking Tools",
      "level": "Advanced",
      "mins": 50,
      "summary": "The tools that show where time goes: dotnet-trace, dotnet-counters, PerfView, browser performance tab, k6 and BenchmarkDotNet.",
      "objectives": [
       "You can capture and read a CPU and memory profile",
       "You can find a memory leak",
       "You can run a load test and read p95 latency",
       "You can set a performance budget and check it in CI"
      ]
     }
    ]
   }
  ]
 }
];
