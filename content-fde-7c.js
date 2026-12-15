// NexLearn content - Forward Deployed Engineering (file 7c)
// Lessons: fde-vector-scale, fde-fleet-rollout, fde-token-economics, fde-data-law
window.CONTENT = window.CONTENT || {};

/* ------------------------------------------------------------------ */
/* fde-vector-scale                                                    */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-vector-scale'] = {
  hook: `A vector search that feels instant with 100,000 documents can need 70 GB of memory at 10 million. The code did not change. Only the arithmetic did.`,
  intro: `<p>A <span class="term">vector</span> is a list of numbers that stands for the meaning of a piece of text. An embedding model turns each chunk of a document into one vector. <span class="term">Vector search</span> finds the stored vectors that are closest to the vector of a question. It is the "find the right pages" step of most retrieval systems.</p>
<p>With a small pilot, almost any setup works. You can even compare the question with every stored vector, one by one. At 10 million vectors and more, six things start to hurt at the same time: <strong>memory</strong>, <strong>index build time</strong>, <strong>recall</strong> (how many of the true best results you really get back), <strong>filtering</strong>, <strong>updates</strong> and <strong>cost</strong>.</p>
<p>This lesson gives you the arithmetic and the design choices. You will size memory with one multiplication, pick an index type on purpose, shrink vectors without wrecking quality, keep tenants apart, and swap in a new index without downtime. Above all you will learn to <em>measure</em> recall, so you can show a client the trade you made instead of hoping.</p>`,
  realLife: {
    title: 'From a bookshelf to a national library',
    body: `<p>At home you find a book by walking along one shelf and reading every spine. That is exact search, and it is fine for 200 books. A national library has millions. Nobody reads every spine. The library uses a catalogue, floors, sections and shelf codes to send you to the right corner fast. You might miss one good book on another floor, but you get nine of the best ten in a minute instead of a month. Those sections also cost something: floor space, staff, and a big re-shelving job whenever the system changes. A vector index is that catalogue.</p>
<p><strong>At a client site:</strong> an insurer ran a pilot on 200,000 chunks from claim files. Search was fast and the demo went well. Then the full archive arrived: 40 million chunks. The index no longer fit in the memory of the server they had bought. The first build ran for most of a day. And a search limited to one region often came back with three results instead of ten, because the filter ran after the search and threw most hits away. No line of code was wrong. The team fixed it with arithmetic and design: smaller stored vectors, a filter the index understood, and a measured recall number the client could sign off.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Exact search and why it stops working</h4>
<p><span class="term">Exact search</span> (also called brute force or flat search) compares the question with every stored vector. It is always right. It is also slow when there are millions of vectors, because the work grows with every document you add.</p>
<p>So large systems use <span class="term">approximate nearest neighbour</span> search, or ANN. An ANN <span class="term">index</span> is an extra structure, like the library catalogue, that lets the search look at a small part of the data. The price is that it can miss some true matches.</p>
<h4>Recall: the word for "how much did we miss"</h4>
<p><span class="term">Recall@k</span> answers one question: of the true best k results, how many did the fast search return? If exact search says the best 10 are A to J, and your index returns 9 of those, recall@10 is 0.9.</p>
<h4>The memory arithmetic</h4>
<p>Learn this one line. It is the most useful sum in the lesson:</p>
<p><strong>memory = number of vectors x dimensions x bytes per number</strong></p>
<p>A <span class="term">dimension</span> is one number in the vector. A normal decimal number (a 32-bit float) takes 4 bytes.</p>
<table><thead><tr><th>Vectors</th><th>Dimensions</th><th>Bytes each</th><th>Raw size</th></tr></thead><tbody>
<tr><td>100,000</td><td>1,536</td><td>4</td><td>about 0.6 GB</td></tr>
<tr><td>10 million</td><td>1,536</td><td>4</td><td>about 61 GB</td></tr>
<tr><td>10 million</td><td>768</td><td>4</td><td>about 31 GB</td></tr>
<tr><td>10 million</td><td>1,536</td><td>1</td><td>about 15 GB</td></tr>
</tbody></table>
<p>That is only the vectors. The index adds more on top, and you usually keep more than one copy. Many indexes want all of this in RAM (fast working memory), which is the expensive kind.</p>
<h4>What breaks at scale</h4>
<ul>
<li><strong>Memory:</strong> the vectors no longer fit in one machine's RAM.</li>
<li><strong>Build time:</strong> making the index takes hours, so every mistake costs a day.</li>
<li><strong>Recall:</strong> settings that were fine for a small set now miss good results.</li>
<li><strong>Filtering:</strong> "only this customer's documents" becomes slow or returns too few hits.</li>
<li><strong>Updates:</strong> adding, changing and deleting documents wears the index down.</li>
<li><strong>Cost:</strong> memory, copies and re-embedding all show up on the bill.</li>
</ul>
<div class="callout tip">Count <strong>chunks</strong>, not documents. Ten million vectors may be only 300,000 documents, because each one is cut into many chunks. Always ask the client for page counts, then do the sum.</div>` },
    { name: 'Intermediate', body: `<h4>The main index types</h4>
<table><thead><tr><th>Index</th><th>Picture</th><th>Good</th><th>Cost</th></tr></thead><tbody>
<tr><td><strong>HNSW</strong></td><td>A web of links between near vectors, with a few long "motorway" links on top</td><td>Fast, high recall</td><td>Memory hungry, slow to build, deletes are awkward</td></tr>
<tr><td><strong>IVF</strong></td><td>Vectors sorted into cells around centre points; search looks in a few cells</td><td>Little extra memory, quicker build</td><td>Recall depends on how many cells you probe; needs a training step</td></tr>
<tr><td><strong>Disk-based</strong></td><td>Small compressed vectors in RAM, full ones on a fast SSD (DiskANN is a known design)</td><td>Far less RAM</td><td>Slower per query, needs fast disks</td></tr>
</tbody></table>
<p>HNSW stands for Hierarchical Navigable Small World. IVF stands for inverted file. Each has a knob that trades speed for recall at query time: <code>ef_search</code> for HNSW, <code>nprobe</code> for IVF. Higher means more work and better recall.</p>
<h4>Quantisation: store smaller numbers</h4>
<p><span class="term">Quantisation</span> means storing each vector in fewer bytes.</p>
<ul>
<li><strong>Scalar quantisation:</strong> each 4-byte float becomes a 1-byte integer. Four times smaller, usually a small recall loss.</li>
<li><strong>Product quantisation (PQ):</strong> cut the vector into pieces and replace each piece with a 1-byte code from a small learned table. A 6,144-byte vector can become 96 bytes. Much more loss.</li>
<li><strong>Binary quantisation:</strong> one bit per dimension. Tiny, and rough.</li>
</ul>
<p>The common fix for the loss is <span class="term">rescoring</span>: fetch more candidates than you need with the small vectors, then re-rank those few with the full vectors kept on disk.</p>
<h4>Shorter vectors</h4>
<p>Some embedding models are trained so the first part of the vector still works alone (often called Matryoshka embeddings, after the nesting dolls). Several providers offer a setting for the output size. Halving the dimensions halves the memory. Only do it with a model that supports it, and measure quality after.</p>
<h4>Filtering: before or after?</h4>
<div class="compare"><div><h5>Post-filter</h5><p>Search first, then drop hits that fail the filter. Simple, but a narrow filter can leave you with 2 results when you asked for 10.</p></div><div><h5>Pre-filter</h5><p>Find the matching documents first, then search only among them. Always returns the right set, but can be slow unless the index supports filters during the search.</p></div></div>
<p>Many engines now filter <em>during</em> the graph walk. Check how yours does it, and test with your narrowest real filter.</p>
<h4>Measure recall yourself</h4>
<p>Take a few hundred real questions. Run exact search for the true top k. Run your index. Count the overlap. The second code block does this on toy data.</p>
<div class="callout warn">Recall measured on a small test index tells you little about the full one. Measure again at full size, with real filters switched on.</div>` },
    { name: 'Expert', body: `<h4>Shards and replicas</h4>
<p>A <span class="term">shard</span> is one slice of the index on its own machine. A query goes to every shard and the results are merged, so the slowest shard sets your response time. A <span class="term">replica</span> is a full copy of a shard. Replicas add query capacity and survive a machine failure. They also multiply memory: 3 replicas means 3 times the RAM bill.</p>
<h4>Multi-tenancy</h4>
<p>A <span class="term">tenant</span> is one customer or business unit whose data must stay apart.</p>
<table><thead><tr><th></th><th>Index per tenant</th><th>Shared index + tenant filter</th></tr></thead><tbody>
<tr><td>Isolation</td><td>Strong; a bug cannot cross tenants</td><td>Depends on every query carrying the filter</td></tr>
<tr><td>Deleting a tenant</td><td>Drop the index</td><td>Delete millions of rows, then compact</td></tr>
<tr><td>Many small tenants</td><td>Heavy overhead per index</td><td>Cheap</td></tr>
<tr><td>Noisy neighbour</td><td>Contained</td><td>One large tenant slows the rest</td></tr>
</tbody></table>
<p>A common middle path: large tenants get their own index, small ones share, and the tenant id is set by server code from the login, never taken from the request text.</p>
<h4>Keeping the index fresh</h4>
<ul>
<li><strong>Upserts</strong> (insert or update) arrive all day. Graph indexes accept them, but quality drifts over time.</li>
<li><strong>Deletes</strong> are often only marked (a tombstone) and cleaned up later by compaction. Until then they waste memory and can slow searches.</li>
<li><strong>IVF centres</strong> were trained on old data. If the content changes a lot, cells become lopsided and recall drops.</li>
<li><strong>A new embedding model</strong> means every vector must be made again. Vectors from two models cannot be compared, so never mix them in one index.</li>
</ul>
<p>The safe way to do any big change is a <span class="term">blue-green swap</span>: build the new index beside the old one, write new documents to both, check recall and answer quality on the new one, then move an alias (a name that points at an index) in one step. Keep the old index for a few days so rollback is one more alias move.</p>
<h4>Hybrid at scale</h4>
<p>Hybrid search runs keyword search and vector search and fuses the two lists. The keyword index is cheap and lives well on disk. Both sides must apply the same filters and the same tenant rule, and both must be rebuilt in the same swap, or the two lists disagree about what exists.</p>
<h4>The cost model</h4>
<p>Monthly cost is roughly: RAM for vectors and index, times replicas; plus disk for full vectors and backups; plus query compute; plus embedding new text. Add the one-off cost of re-embedding everything when the model changes, and the double memory during a blue-green build.</p>
<div class="callout idea">Most savings come from three questions: can the vectors be smaller, can the full copy live on disk, and do we truly need this many replicas?</div>
<h4>In front of the client</h4>
<p>The client will ask: "What will this cost at full size, and does the cheaper option give worse answers?" Do not answer with opinions. Bring one page with the memory sum for two or three plans, recall@10 for each plan measured against exact search on a few hundred of <em>their</em> questions, the p95 response time at their expected load, and how long a full rebuild takes. Then say the trade in one sentence: "Plan B costs a quarter of plan A and loses two points of recall, which did not change any answer in our test set." That is a decision a client can sign.</p>` }
  ],
  flow: {
    title: 'Sizing and running a 10M+ vector index',
    steps: [
      { title: 'Count chunks', desc: 'Turn documents into a chunk count. Multiply by dimensions and bytes to get the raw memory.' },
      { title: 'Pick the index', desc: 'HNSW for speed and recall if RAM allows, IVF or a disk-based index when memory is tight.' },
      { title: 'Shrink the vectors', desc: 'Try scalar quantisation or shorter dimensions, with rescoring from full vectors on disk.' },
      { title: 'Design filters and tenants', desc: 'Decide per-tenant or shared index, and make sure filters run inside the search.' },
      { title: 'Measure recall', desc: 'Compare the index with exact search on a sample of real questions, at full size.' },
      { title: 'Shard and replicate', desc: 'Split across machines for size, add copies for load and failure. Recompute the cost.' },
      { title: 'Keep it fresh', desc: 'Upsert and delete daily, compact often, and watch recall on a schedule.' },
      { title: 'Swap blue-green', desc: 'For a new model or new settings, build beside the old index, verify, then move the alias.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Memory and cost estimator for N vectors (runs as is)', code: `# Memory and cost estimator for a vector index. Standard library only.
# The price below is an EXAMPLE. Put in your own provider's current price.
from dataclasses import dataclass

GIB = 1024 ** 3
EXAMPLE_USD_PER_GIB_RAM_MONTH = 5.00   # example only, not a real quote

# Bytes used to store ONE dimension of ONE vector.
BYTES_PER_DIM = {
    "float32": 4.0,    # full precision
    "int8": 1.0,       # scalar quantisation: one byte per dimension
    "binary": 1 / 8,   # binary quantisation: one bit per dimension
}

@dataclass
class Plan:
    name: str
    vectors: int
    dims: int
    store: str = "float32"   # a key of BYTES_PER_DIM, or "pq"
    pq_bytes: int = 0        # bytes per vector when store is "pq"
    hnsw_m: int = 16         # graph links per vector; 0 means no graph
    replicas: int = 1

    def vector_bytes(self) -> float:
        if self.store == "pq":
            return self.vectors * self.pq_bytes
        return self.vectors * self.dims * BYTES_PER_DIM[self.store]

    def graph_bytes(self) -> float:
        # Rule of thumb for HNSW: about 2 * M neighbour ids of 4 bytes each.
        return self.vectors * self.hnsw_m * 2 * 4

    def ram_gib(self) -> float:
        headroom = 1.2   # 20% extra for ids, metadata pointers and the allocator
        total = (self.vector_bytes() + self.graph_bytes()) * headroom
        return total * self.replicas / GIB

N = 10_000_000
plans = [
    Plan("1536d float32 + HNSW", N, 1536),
    Plan("1536d int8 + HNSW", N, 1536, store="int8"),
    Plan("768d float32 + HNSW (shortened)", N, 768),
    Plan("1536d PQ 96 bytes + IVF", N, 1536, store="pq", pq_bytes=96, hnsw_m=0),
    Plan("1536d binary + HNSW", N, 1536, store="binary"),
    Plan("1536d int8 + HNSW, 3 replicas", N, 1536, store="int8", replicas=3),
]

print(f"{'plan':<34}{'RAM GiB':>9}{'example USD/month':>19}")
for p in plans:
    gib = p.ram_gib()
    usd = gib * EXAMPLE_USD_PER_GIB_RAM_MONTH
    print(f"{p.name:<34}{gib:>9.1f}{usd:>19,.0f}")

# Printed:
# plan                                RAM GiB  example USD/month
# 1536d float32 + HNSW                   70.1                350
# 1536d int8 + HNSW                      18.6                 93
# 768d float32 + HNSW (shortened)        35.8                179
# 1536d PQ 96 bytes + IVF                 1.1                  5
# 1536d binary + HNSW                     3.6                 18
# 1536d int8 + HNSW, 3 replicas          55.8                279
# The small plans still need the full vectors on disk for rescoring.` },
    { lang: 'python', title: 'Recall@k: approximate search checked against brute force (runs as is)', code: `# Recall@k check: compare an approximate search with exact (brute force) search.
# Toy data and a tiny IVF index, standard library only, so it runs anywhere.
import random

random.seed(7)
DIMS, N, N_LISTS, K = 16, 3000, 30, 10

def rand_vec() -> list[float]:
    return [random.random() * 2 - 1 for _ in range(DIMS)]

def dot(a: list[float], b: list[float]) -> float:
    return sum(x * y for x, y in zip(a, b))

docs = [rand_vec() for _ in range(N)]
queries = [rand_vec() for _ in range(50)]

def exact_top_k(q: list[float]) -> list[int]:
    # Ground truth: score every document. Slow, but always right.
    return sorted(range(N), key=lambda i: dot(q, docs[i]), reverse=True)[:K]

# Build a tiny IVF index: pick centre points, then put each doc in its nearest cell.
centroids = docs[:N_LISTS]
cells: list[list[int]] = [[] for _ in range(N_LISTS)]
for i, d in enumerate(docs):
    best = max(range(N_LISTS), key=lambda c: dot(d, centroids[c]))
    cells[best].append(i)

def ivf_top_k(q: list[float], nprobe: int) -> tuple[list[int], int]:
    # Approximate: only look inside the nprobe cells closest to the query.
    order = sorted(range(N_LISTS), key=lambda c: dot(q, centroids[c]), reverse=True)
    candidates = [i for c in order[:nprobe] for i in cells[c]]
    top = sorted(candidates, key=lambda i: dot(q, docs[i]), reverse=True)[:K]
    return top, len(candidates)

truth = [exact_top_k(q) for q in queries]

print("nprobe  recall@10  docs scanned per query")
for nprobe in (1, 3, 6, 12, 30):
    hits, scanned = 0, 0
    for q, true_ids in zip(queries, truth):
        got, n_scanned = ivf_top_k(q, nprobe)
        hits += len(set(got) & set(true_ids))
        scanned += n_scanned
    recall = hits / (K * len(queries))
    print(f"{nprobe:>6}  {recall:>9.2f}  {scanned // len(queries):>10}")

# Printed (the seed makes it repeatable):
# nprobe  recall@10  docs scanned per query
#      1       0.27         125
#      3       0.51         333
#      6       0.72         636
#     12       0.91        1230
#     30       1.00        3000
# More cells probed = better recall and more work. Random toy data is a hard
# case; real text clusters better. On a real system, do the same check with
# your own questions and your engine's exact (flat) search as the truth.` },
    { lang: 'text', title: 'Re-index runbook: blue-green swap', code: `RE-INDEX RUNBOOK (blue = live index, green = new index)

WHEN TO USE
  New embedding model, new chunking, new index settings, or a worn-out index.

0. BEFORE YOU START
   [ ] Change ticket approved by the client; date agreed outside busy hours
   [ ] Memory and disk checked: blue and green live side by side (about 2x)
   [ ] Baseline saved from blue: recall@10, answer-quality score, p95 latency
   [ ] Embedding cost and time for the full set estimated and approved

1. BUILD GREEN
   [ ] Create green with the new settings. Never write new-model vectors to blue
   [ ] Backfill from the source of truth (the document store), in batches
   [ ] Record progress by document id so a failed job can resume

2. DUAL WRITE
   [ ] Send every new upsert and delete to BOTH blue and green
   [ ] Replay changes that arrived during the backfill, in order

3. VERIFY GREEN (do not skip)
   [ ] Counts match: documents and chunks, per tenant
   [ ] Deleted documents are absent from green
   [ ] Recall@10 against exact search on the sample question set
   [ ] Answer-quality evaluation set: no worse than the baseline
   [ ] Filters and tenant isolation tests pass
   [ ] p95 latency at expected load

4. SWAP
   [ ] Point the alias at green in one step (queries must embed with the
       same model that built green: switch both together)
   [ ] Watch errors, latency, empty-result rate for the agreed period

5. ROLLBACK (if any check fails)
   [ ] Point the alias and the query embedding model back to blue
   [ ] Blue is still current because dual write never stopped

6. CLEAN UP (after the agreed number of days)
   [ ] Stop dual write, delete blue, update the version record and the bill` }
  ],
  pitfalls: [
    'Sizing by document count. The index holds chunks. Ask for page counts, estimate chunks per page, then do the memory sum.',
    'Trusting recall from the pilot. A setting that gave 0.98 on 200,000 vectors can give much less on 40 million. Measure again at full size.',
    'Filtering after the search with a narrow filter. You ask for 10 results and get 2. Use an index that filters during the search, or search only the matching set.',
    'Mixing vectors from two embedding models in one index. The numbers are not comparable, so results turn to noise. Build a new index and swap.',
    'Forgetting that replicas and blue-green builds multiply memory. Three replicas is three times the RAM; a swap needs room for two indexes for a while.',
    'Taking the tenant id from the request body or the prompt. Set it in server code from the signed-in user, and test that one tenant can never see another.'
  ],
  quiz: [
    { q: 'You store 20 million vectors of 1,024 dimensions as 4-byte floats. Roughly how much raw vector memory is that, before any index overhead?', options: ['About 8 GB, since quantisation is applied by default', 'About 20 GB, one kilobyte for each stored vector', 'About 82 GB, from vectors x dimensions x bytes', 'About 330 GB, since each float needs 16 bytes'], answer: 2, why: '20,000,000 x 1,024 x 4 bytes is about 82 billion bytes. The index and replicas come on top of that.' },
    { q: 'A search with the filter "region = North" asks for 10 results but often returns only 2. What is the most likely cause?', options: ['The filter is applied after the search has picked its top hits', 'The embedding model has too many dimensions for this index', 'The index has too many replicas, so results get lost in merging', 'The vectors were stored as 1-byte integers and lost detail'], answer: 0, why: 'Post-filtering drops hits that fail the filter. If few of the top hits are in the North region, few are left.' },
    { q: 'What does recall@10 = 0.9 mean for an approximate index?', options: ['Nine of every ten queries finish inside the time limit that was set', 'Ninety percent of all stored documents can be reached by the search', 'The top result is the correct answer for 90% of the test questions', 'On average it returns 9 of the 10 results that exact search would'], answer: 3, why: 'Recall@k compares the approximate top k with the true top k from exact search and reports the overlap.' },
    { q: 'The client moves to a new embedding model. What is the safe way to update a live index?', options: ['Re-embed documents in place, a few thousand each night, in the same index', 'Build a second index with the new model, verify it, then switch an alias', 'Keep the old vectors and only use the new model to embed the questions', 'Add the new vectors beside the old ones and let the ranking sort it out'], answer: 1, why: 'Vectors from different models cannot be compared. A separate index plus an alias switch avoids mixing them and makes rollback simple.' },
    { q: 'Why is HNSW often replaced or combined with quantisation at very large sizes?', options: ['It cannot return more than ten results for a query', 'It gives lower recall than every other index type', 'It only works when all vectors have 768 dimensions', 'It keeps full vectors and a link graph in memory'], answer: 3, why: 'HNSW is fast and accurate, but it holds the vectors and many links per vector in RAM, which gets expensive at scale.' },
    { q: 'A platform has 4 very large tenants and 3,000 tiny ones. Which design usually fits best?', options: ['One index per tenant for all 3,004, to keep every design choice the same', 'One shared index for all, with the tenant id read from the user prompt', 'Own indexes for the large tenants, a shared filtered index for the small', 'One index per tenant, but only one replica shared across all tenants'], answer: 2, why: 'Thousands of tiny indexes carry heavy overhead, while large tenants benefit from isolation. A mixed design gets both, with the tenant id set by server code.' }
  ],
  takeaways: [
    'Memory is vectors x dimensions x bytes per number. Do this sum before any design meeting.',
    'Every approximate index trades recall for speed and memory. HNSW is fast and hungry, IVF is lighter, disk-based indexes save the most RAM.',
    'Quantisation and shorter dimensions cut memory by 2 to 30 times or more. Rescore with full vectors to win back quality.',
    'Filters must work inside the search. Test with the narrowest real filter and check you still get k results.',
    'A new embedding model means a new index. Build beside the old one, verify, then swap an alias.',
    'Recall is a number you measure against exact search on real questions, at full size, on a schedule.'
  ],
  checklist: [
    'Count chunks, not documents, and write down the growth per month',
    'Compute raw memory as vectors x dimensions x bytes for two or three plans',
    'Choose the index type and write down why',
    'Test scalar quantisation or shorter dimensions with rescoring switched on',
    'Measure recall@10 against exact search on a few hundred real questions',
    'Run the narrowest real filter and confirm you still get k results',
    'Prove tenant isolation with a test that tries to read another tenant',
    'Write the re-index runbook and rehearse the alias swap and the rollback',
    'Give the client one page: plans, memory, recall, latency, monthly cost'
  ],
  interview: [
    { q: 'How would you size a vector index for 50 million chunks?', a: `<p>Start with the sum: vectors x dimensions x bytes per number. For 50 million vectors at 1,024 dimensions and 4 bytes that is about 205 GB raw, before the index, replicas and headroom. Then I look at the levers: scalar quantisation (4 times smaller), shorter dimensions if the model supports it, product quantisation with rescoring, or a disk-based index. I pick two or three plans, measure recall against exact search on real questions, and choose the cheapest plan that keeps answer quality.</p>` },
    { q: 'Compare HNSW and IVF.', a: `<p>HNSW is a layered graph of links between near vectors. It gives fast searches with high recall, but it keeps vectors and links in memory, builds slowly, and handles deletes with tombstones. IVF sorts vectors into cells around trained centre points and searches a few cells. It has little memory overhead and builds faster, but recall depends on how many cells you probe, and the centres can go stale when the data shifts. IVF is often combined with product quantisation for very large sets.</p>` },
    { q: 'What is the difference between pre-filtering and post-filtering?', a: `<p>Post-filtering runs the vector search first and then removes results that fail the filter, so a narrow filter can leave fewer than k results. Pre-filtering finds the allowed set first and searches inside it, which is correct but can be slow or can break a graph search if the index is not built for it. Modern engines filter during the search. For a very narrow filter, exact search over the small matching set is often the best choice.</p>` },
    { q: 'How do you change the embedding model on a live system with no downtime?', a: `<p>Blue-green. Build a new index with the new model beside the live one, send new writes to both, replay changes made during the backfill, then verify counts, recall, answer quality, filters and latency. Switch the alias and the query embedding model together. Keep the old index for a few days so rollback is one switch back.</p>` },
    { q: 'A client says search quality dropped over six months with no code change. Where do you look?', a: `<p>I check for index wear first: many deletes waiting for compaction, a graph built long ago with heavy churn since, or IVF centres trained on old content. Then data drift: new document types or languages. Then I measure recall against exact search on a fresh sample of real questions and compare with the number recorded at launch. If recall is fine, the problem is upstream, in chunking or content, not in the index.</p>` }
  ]
};

/* ------------------------------------------------------------------ */
/* fde-fleet-rollout                                                   */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-fleet-rollout'] = {
  hook: `"We changed nothing" is almost never true in an AI system. The model, the prompt, the index or a setting moved, and nobody wrote it down.`,
  intro: `<p>In normal software, a <span class="term">version</span> is the code you shipped. In an AI system that is only one part of five. The answer a user sees also depends on the <strong>model</strong>, the <strong>prompt</strong>, the <strong>retrieval index</strong> (the searchable store of the client's documents) and the <strong>config</strong> (settings such as temperature or how many passages to fetch). Change any one and the behaviour changes.</p>
<p>So a real AI version is all five, pinned together and recorded. <span class="term">Pinned</span> means fixed to one exact value, not "whatever is newest". This lesson shows how to record that set in a small file called a <span class="term">release manifest</span>.</p>
<p>Then comes the risky part: putting a new version in front of users. A <span class="term">staged rollout</span> does it in small, watched steps, with a rule that pulls the change back by itself when numbers go wrong. And because a forward deployed team often runs the same product at many client sites, you also need to see the whole <span class="term">fleet</span> (all your deployments together) on one screen: which site runs what, how healthy it is, and what it costs.</p>`,
  realLife: {
    title: 'The new recipe in a restaurant chain',
    body: `<p>A restaurant chain wants to change its most popular sauce. It does not switch all 300 kitchens on Monday. First the head chef cooks the new sauce next to the old one and tastes both, without serving it. Then one kitchen serves it to a few tables. Then one city. If complaints rise, that city goes back to the old recipe the same evening, because the old recipe card is still on the wall. Head office also keeps a board that shows which recipe card each kitchen is using, so nobody has to phone 300 chefs to find out.</p>
<p><strong>At a client site:</strong> a team ran a document assistant for a bank and pointed the code at a model name that always meant "the newest". One week the provider moved that name to a newer model. Answers got longer, and a downstream program that read the answers started to fail. Nobody had deployed anything, so nobody knew where to look. It took two days to find. After that, the team pinned a dated model name, wrote every release into a manifest with a hash, and sent each new version to 5% of users first, with a rule that rolled it back if quality or speed dropped.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>What is in a version</h4>
<table><thead><tr><th>Part</th><th>Example</th><th>What happens if it changes silently</th></tr></thead><tbody>
<tr><td>Model</td><td>A model name with a date in it</td><td>Tone, length and accuracy shift</td></tr>
<tr><td>Prompt</td><td>The instruction text, version 12</td><td>The assistant follows different rules</td></tr>
<tr><td>Retrieval index</td><td>Which documents, how they were cut, which embedding model</td><td>Different passages are found</td></tr>
<tr><td>Code</td><td>A commit id from source control</td><td>Different steps run</td></tr>
<tr><td>Config</td><td>Temperature, number of passages, output limit</td><td>Answers get longer, shorter or more random</td></tr>
</tbody></table>
<p>Write these five down together and give the set one name, such as "release 41". Now "what is running at this site?" has a one-word answer.</p>
<h4>Models change under you</h4>
<p>Model providers bring out new models and switch off old ones. Switching off is called <span class="term">deprecation</span>, and providers publish the dates. Many also offer two kinds of names: a dated name that always means the same model, and a short name (an <span class="term">alias</span>) that moves to the newest one. In production, use the dated name. Then you choose the day you move, after you have tested.</p>
<h4>Staged rollout, in three pictures</h4>
<ul>
<li><strong>Shadow mode:</strong> the new version gets a copy of real questions and writes answers that no user sees. You compare them with the old answers. Zero risk to users.</li>
<li><strong>Canary:</strong> a small share of real users, say 5%, get the new version. The name comes from the canary birds miners carried to warn of bad air. A few users feel a problem before everyone does.</li>
<li><strong>Rings:</strong> you widen step by step. Your own team first, then one friendly department or tenant, then a quarter of users, then all.</li>
</ul>
<h4>Rollback</h4>
<p>A <span class="term">rollback</span> means going back to the last good version. It is only quick if the old version is still there and its manifest is on file. Good teams write rollback rules in advance: "if errors pass 2%, go back", and let the system do it without waiting for a meeting.</p>
<div class="callout tip">A new version is not finished when it is deployed. It is finished when it has run for the agreed time at 100% and the old one has been retired on purpose.</div>
<h4>A fleet</h4>
<p>When the same product runs at many client sites, you have a fleet. Each site may be on a different release, for good reasons. The danger is not knowing which.</p>` },
    { name: 'Intermediate', body: `<h4>The release manifest and its hash</h4>
<p>A manifest is a small JSON file that lists the five parts. A <span class="term">hash</span> is a short fingerprint computed from the file's content. Same content, same hash. Change one setting, and the hash changes. Stamp the hash on every log line and every answer record. When a user complains, you can tell exactly which combination produced the answer.</p>
<h4>Moving to a new model, step by step</h4>
<ol>
<li>Read the provider's deprecation notice and put the shut-off date in the team calendar.</li>
<li>Run your evaluation set (your fixed list of test questions with expected results) on the new model. Prompts tuned for one model often need changes for the next.</li>
<li>Make a new manifest. Run it in shadow mode on real traffic.</li>
<li>Canary, then rings, with rollback rules switched on.</li>
</ol>
<h4>Who gets the canary?</h4>
<p>Pick by a <span class="term">stable hash</span> of the user id: turn the id into a number from 0 to 99, and send numbers below 5 to the canary. The same user always gets the same side, so their experience does not flip between two versions. When you raise 5% to 25%, the first group stays in. The first code block does this.</p>
<div class="callout warn"><strong>Coming from C#?</strong> Python's built-in <code>hash()</code> on text gives a different number each time the program starts, just as <code>string.GetHashCode()</code> does in modern .NET. Neither is safe for routing. Use a real hash such as SHA-256 from <code>hashlib</code>.</div>
<h4>Feature flags</h4>
<p>A <span class="term">feature flag</span> is a switch you can flip without a new deployment. Use flags to turn a new prompt or tool on for one tenant, and keep one "kill switch" flag that sends everyone back to the stable version at once.</p>
<h4>Rollback rules tied to numbers</h4>
<table><thead><tr><th>Metric</th><th>Example rule</th></tr></thead><tbody>
<tr><td>Error rate</td><td>Never above 2%</td></tr>
<tr><td>p95 response time</td><td>At most 25% slower than stable</td></tr>
<tr><td>Quality score on sampled answers</td><td>Not below 0.90</td></tr>
<tr><td>Cost per request</td><td>At most 30% above stable</td></tr>
<tr><td>Thumbs-down rate</td><td>At most 1.5 times stable</td></tr>
</tbody></table>
<p>p95 means 95 of 100 requests were at least this fast. Two details matter. A clear failure rolls back at once. A pass needs enough requests first, because 40 requests prove nothing. The second code block has both.</p>
<h4>Ring by ring or tenant by tenant</h4>
<p>In a product with many tenants, rings are often tenants. Start with the tenant who asked for the change, not the one with the strictest rules.</p>` },
    { name: 'Expert', body: `<h4>Running a fleet</h4>
<p>With many sites you need a <span class="term">version inventory</span>: one record per site with the release name, the manifest hash it <em>should</em> run, the hash it <em>reports</em>, and when it last reported. The third code block shows one.</p>
<p><span class="term">Config drift</span> is when the running system no longer matches the record. It starts innocently: someone raises a timeout on site during an incident and never writes it back. Six months later the same release behaves differently at two clients. Detect drift by having each site compute its own manifest hash at start-up and on a timer, and compare it with the inventory. A mismatch is an alert.</p>
<h4>One dashboard, four columns</h4>
<ul>
<li><strong>Health:</strong> uptime, error rate, p95 response time.</li>
<li><strong>Quality:</strong> evaluation score, share of grounded answers, user feedback.</li>
<li><strong>Cost:</strong> spend per day and per request.</li>
<li><strong>Version:</strong> release, hash, model shut-off date, days since last report.</li>
</ul>
<h4>On-prem sites that report less</h4>
<p>Some clients run the system in their own data centre with no outbound connection, or allow only a small summary to leave. Respect that. Agree with the client exactly which fields leave the site: counts and scores, never prompts or documents. If nothing can leave live, agree a weekly export file through their approved channel. On the dashboard, show the <em>age</em> of each site's data, so a green light from three weeks ago is not read as healthy today.</p>
<h4>Failure modes of staged rollouts</h4>
<ul>
<li><strong>Too little traffic:</strong> at 1% of a small site, a canary can run for days before it has enough requests to judge. Widen the share or lengthen the window.</li>
<li><strong>Slow signals:</strong> errors show in seconds, quality shows in hours, business results in weeks. Do not promote on the fast signals alone.</li>
<li><strong>Shadow blind spots:</strong> shadow mode cannot test actions with side effects, such as sending an email. Stub those out.</li>
<li><strong>Coupled parts:</strong> a new embedding model needs a new index. Roll them as one release, never separately.</li>
<li><strong>Provider-side change:</strong> even a pinned model sits behind a service that changes. Run a small evaluation on a schedule to catch it.</li>
</ul>
<h4>Change management with the client</h4>
<p>Large clients have a formal process for changes, often a review meeting called a change advisory board, fixed change windows, and freeze periods (for example, a retailer before a holiday season). Plan around them. For each release give the client: what changes and why, the evaluation results, the rollout steps, the rollback rule, and who is on call.</p>
<div class="callout idea">Rollback speed is the real measure of release safety. If going back takes one flag flip, you can afford to ship small changes often.</div>
<h4>In front of the client</h4>
<p>The question you will hear is: "If this new version is worse, how many of our users see it, and for how long?" Answer with numbers you have agreed in advance: "5% of users, for at most 30 minutes, then it rolls back by itself on these five rules." Bring the manifest for the release, the before-and-after evaluation scores, the last real rollback you did and how long it took, and the fleet view showing their site matches the record. A client who can see the brakes will let you drive faster.</p>` }
  ],
  flow: {
    title: 'A new version, from manifest to full rollout',
    steps: [
      { title: 'Pin and record', desc: 'Write model, prompt, index, code commit and config into a release manifest and compute its hash.' },
      { title: 'Evaluate offline', desc: 'Run the fixed evaluation set on the new manifest and compare with the stable release.' },
      { title: 'Shadow', desc: 'Feed a copy of real traffic to the new version. Users see nothing. Compare answers, speed and cost.' },
      { title: 'Canary', desc: 'Send a small percent of users, chosen by a stable hash, to the new version.' },
      { title: 'Check the rules', desc: 'Compare canary and stable metrics. Roll back on any broken rule; wait if traffic is too low.' },
      { title: 'Widen ring by ring', desc: 'Grow to more users or more tenants in steps, checking the same rules each time.' },
      { title: 'Update the fleet record', desc: 'Record the new release per site and confirm the reported hash matches.' },
      { title: 'Retire the old version', desc: 'After the agreed soak time, remove the old release and note it in the change log.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Release manifest with a hash, and a canary router (runs as is)', code: `# A release manifest with a hash, and a canary router. Standard library only.
import hashlib
import json

MODEL = "your-model-name-with-date"   # take a current dated name from the provider's docs

manifest = {
    "release": "claims-assistant-41",
    "model": MODEL,
    "prompt_version": "answer-v12",
    "index": {"name": "claims-2026-11", "embedding_model": "your-embedding-model", "chunking": "v3"},
    "code_commit": "9f2c1ab",
    "config": {"temperature": 0, "top_k": 8, "max_output_tokens": 600},
}

def manifest_hash(m: dict) -> str:
    # sort_keys gives the same text for the same content, whatever the key order.
    canonical = json.dumps(m, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()[:12]

def bucket(user_id: str, salt: str) -> int:
    # A stable number from 0 to 99 for this user. Do NOT use the built-in hash():
    # for text it changes on every program start, so users would jump between versions.
    digest = hashlib.sha256((salt + ":" + user_id).encode("utf-8")).hexdigest()
    return int(digest[:8], 16) % 100

def route(user_id: str, canary_percent: int, salt: str = "release-41") -> str:
    return "canary" if bucket(user_id, salt) < canary_percent else "stable"

print("manifest hash:", manifest_hash(manifest))

# Changing one small setting gives a different hash, so drift is easy to see.
changed = json.loads(json.dumps(manifest))
changed["config"]["top_k"] = 10
print("after top_k change:", manifest_hash(changed))

users = ["user-" + str(i) for i in range(10_000)]
for percent in (5, 25):
    n = sum(route(u, percent) == "canary" for u in users)
    print(f"canary {percent}%: {n} of {len(users)} users")

# The same user always lands on the same side, and stays in when the percent grows.
print("user-42 at 5%:", route("user-42", 5), "| at 25%:", route("user-42", 25))
in_5 = {u for u in users if route(u, 5) == "canary"}
in_25 = {u for u in users if route(u, 25) == "canary"}
print("everyone in the 5% group is also in the 25% group:", in_5 <= in_25)

# Printed:
# manifest hash: e94dfb68820f
# after top_k change: 82150fc9b0b0
# canary 5%: 494 of 10000 users
# canary 25%: 2580 of 10000 users
# user-42 at 5%: stable | at 25%: stable
# everyone in the 5% group is also in the 25% group: True
# (Your two hashes will differ if you change MODEL or any other value.)` },
    { lang: 'python', title: 'Rollback rule check: canary against stable (runs as is)', code: `# Automatic rollback check: compare canary numbers with the stable version.
from dataclasses import dataclass

@dataclass
class Rule:
    metric: str
    kind: str      # "max_ratio": canary / stable must stay under limit
                   # "min_abs":   canary must stay above limit
                   # "max_abs":   canary must stay under limit
    limit: float

RULES = [
    Rule("error_rate", "max_abs", 0.02),          # never above 2% errors
    Rule("p95_latency_ms", "max_ratio", 1.25),    # at most 25% slower than stable
    Rule("grounded_score", "min_abs", 0.90),      # judged answer quality, 0 to 1
    Rule("cost_per_request", "max_ratio", 1.30),  # at most 30% more expensive
    Rule("thumbs_down_rate", "max_ratio", 1.50),
]
MIN_REQUESTS = 500   # below this, the numbers are too noisy to trust

def check(stable: dict, canary: dict) -> tuple[str, list[str]]:
    broken = []
    for r in RULES:
        value = canary[r.metric]
        if r.kind == "max_abs" and value > r.limit:
            broken.append(f"{r.metric}={value} is above {r.limit}")
        elif r.kind == "min_abs" and value < r.limit:
            broken.append(f"{r.metric}={value} is below {r.limit}")
        elif r.kind == "max_ratio" and value > stable[r.metric] * r.limit:
            broken.append(f"{r.metric}={value} is more than {r.limit}x stable ({stable[r.metric]})")
    # A hard failure rolls back at any sample size. A pass needs enough traffic first.
    if broken:
        return "ROLLBACK", broken
    if canary["requests"] < MIN_REQUESTS:
        return "WAIT", [f"only {canary['requests']} canary requests, need {MIN_REQUESTS}"]
    return "PROMOTE", []

stable = {"requests": 48_000, "error_rate": 0.004, "p95_latency_ms": 2100,
          "grounded_score": 0.94, "cost_per_request": 0.011, "thumbs_down_rate": 0.030}

good = {"requests": 2_400, "error_rate": 0.005, "p95_latency_ms": 2250,
        "grounded_score": 0.95, "cost_per_request": 0.012, "thumbs_down_rate": 0.028}
bad = dict(good, p95_latency_ms=3400, grounded_score=0.86)
early = dict(good, requests=120)

for name, canary in (("good", good), ("bad", bad), ("early", early)):
    decision, reasons = check(stable, canary)
    print(name, "->", decision)
    for reason in reasons:
        print("   ", reason)

# Printed:
# good -> PROMOTE
# bad -> ROLLBACK
#     p95_latency_ms=3400 is more than 1.25x stable (2100)
#     grounded_score=0.86 is below 0.9
# early -> WAIT
#     only 120 canary requests, need 500` },
    { lang: 'json', title: 'Fleet inventory: one record per client site', code: `{
  "generated_at": "2026-12-15T06:00:00Z",
  "product": "claims-assistant",
  "latest_release": "claims-assistant-41",
  "sites": [
    {
      "site": "insurer-north",
      "hosting": "cloud",
      "release": "claims-assistant-41",
      "expected_manifest_hash": "e94dfb68820f",
      "reported_manifest_hash": "e94dfb68820f",
      "drift": false,
      "rollout": {"stage": "canary", "percent": 25},
      "model_shutoff_date": "2027-09-30",
      "last_report": "2026-12-15T05:55:00Z",
      "health": {"error_rate": 0.004, "p95_latency_ms": 2100},
      "quality": {"grounded_score": 0.94, "thumbs_down_rate": 0.03},
      "cost": {"usd_per_request": 0.011, "usd_month_to_date": 1840.5}
    },
    {
      "site": "bank-central",
      "hosting": "cloud",
      "release": "claims-assistant-40",
      "expected_manifest_hash": "5b1e77a0c9d2",
      "reported_manifest_hash": "a03c4f9e1b76",
      "drift": true,
      "drift_note": "hash mismatch since 2026-12-09, timeout raised on site during an incident",
      "rollout": {"stage": "full", "percent": 100},
      "model_shutoff_date": "2027-03-31",
      "last_report": "2026-12-15T05:58:00Z",
      "health": {"error_rate": 0.006, "p95_latency_ms": 2600},
      "quality": {"grounded_score": 0.93, "thumbs_down_rate": 0.035},
      "cost": {"usd_per_request": 0.013, "usd_month_to_date": 3120.0}
    },
    {
      "site": "hospital-onprem",
      "hosting": "on-prem, no live connection",
      "release": "claims-assistant-39",
      "expected_manifest_hash": "c7d2e61f0a48",
      "reported_manifest_hash": "c7d2e61f0a48",
      "drift": false,
      "rollout": {"stage": "full", "percent": 100},
      "model_shutoff_date": null,
      "last_report": "2026-11-29T00:00:00Z",
      "report_channel": "weekly summary file through the client's approved export",
      "fields_allowed_to_leave": ["counts", "error_rate", "p95_latency_ms", "grounded_score"],
      "health": {"error_rate": 0.003, "p95_latency_ms": 4100},
      "quality": {"grounded_score": 0.91, "thumbs_down_rate": null},
      "cost": null
    }
  ]
}` }
  ],
  pitfalls: [
    'Pointing production at a model name that means "newest". The provider moves it and your behaviour changes with no deployment. Pin a dated name.',
    'Versioning only the code. A prompt edit or a re-built index is a release too. Put all five parts in the manifest.',
    'Choosing canary users at random on every request. The same user flips between versions. Route by a stable hash of the user id.',
    'Promoting a canary after a handful of requests. Set a minimum sample size, and wait for the slow quality signals, not only errors.',
    'Fixing a setting by hand on a client site and not recording it. That is how config drift starts. Compare reported and expected hashes.',
    'Reading an old report from an on-prem site as "healthy now". Show the age of every number on the dashboard.'
  ],
  quiz: [
    { q: 'Which list best describes one "version" of an AI system?', options: ['The code commit only, since the rest is data', 'The model name and the prompt text, no more', 'Model, prompt, index, code and config together', 'The build number of the container image used'], answer: 2, why: 'The answer a user sees depends on all five parts, so all five must be pinned and recorded as one release.' },
    { q: 'Why route canary users by a stable hash of the user id instead of a random pick per request?', options: ['So each user stays on one version and results can be compared', 'So the canary group changes on every request and spreads the risk', 'Because random numbers are too slow to compute for each request', 'Because a hash lets the model see which users are in the canary'], answer: 0, why: 'A stable hash keeps a user on the same side every time, which gives a steady experience and clean numbers per group.' },
    { q: 'A canary has served 60 requests with zero errors and good scores. The minimum sample is 500. What should the rollout system do?', options: ['Promote now, because there has not been one single error so far', 'Roll back, because the canary is taking too long to finish', 'Wait, because 60 requests are too few to trust the numbers', 'Raise the canary straight to 100% to gather traffic faster'], answer: 2, why: 'A pass needs enough traffic. With 60 requests a 1 to 2% problem could easily show zero failures by luck.' },
    { q: 'What is config drift in a fleet of client deployments?', options: ['A slow rise in the price charged by the model provider over months', 'The running settings at a site no longer match the recorded release', 'Users at different sites asking different kinds of questions', 'The embedding model producing longer vectors as it gets older'], answer: 1, why: 'Drift is a gap between what is recorded and what is actually running, usually from an unrecorded manual change.' },
    { q: 'What can shadow mode NOT tell you about a new version?', options: ['Whether its answers differ from the stable version on real questions', 'How its response time and cost compare on real traffic', 'Whether it throws errors on inputs the test set never had', 'How real users react when they read and act on its answers'], answer: 3, why: 'In shadow mode users never see the new answers, so there is no feedback or behaviour to measure. That needs a canary.' },
    { q: 'An on-prem hospital site may only send a weekly summary file. How should the fleet dashboard treat it?', options: ['Hide the site, since its data is incomplete', 'Show its last numbers with their age made clear', 'Copy the numbers from a similar cloud site', 'Mark it green until a problem is reported'], answer: 1, why: 'The site is still part of the fleet. Showing how old each number is stops stale data being read as current health.' }
  ],
  takeaways: [
    'A version is model + prompt + index + code + config, pinned together in a manifest with a hash.',
    'Pin dated model names. Move to a new model on a day you choose, after re-running your evaluation.',
    'Roll out in stages: shadow, canary, rings. Pick canary users with a stable hash.',
    'Write rollback rules as numbers before the release, and let the system act on them.',
    'In a fleet, keep an inventory per site and alert when the reported hash differs from the expected one.',
    'Fit releases into the client\'s change process, and bring evidence: scores, steps, rollback rule.'
  ],
  checklist: [
    'Write a release manifest with model, prompt, index, code commit and config',
    'Compute the manifest hash and stamp it on every log line and answer record',
    'Pin a dated model name and put its shut-off date in the calendar',
    'Run the evaluation set on the new release and save the scores',
    'Run shadow mode on real traffic before any user sees the new version',
    'Route the canary by a stable hash of the user id',
    'Set rollback rules and a minimum sample size before the canary starts',
    'Test the kill switch and time how long a rollback takes',
    'Update the fleet inventory and check for hash mismatches',
    'Send the client release notes with scores, steps and the rollback plan'
  ],
  interview: [
    { q: 'What do you version in an LLM application, and how?', a: `<p>Five things as one unit: the model (a dated name, not a moving alias), the prompt, the retrieval index (documents, chunking and embedding model), the code commit, and the config. I write them into a release manifest, hash it, and attach the hash to every log line and stored answer. That lets me reproduce any answer and spot drift.</p>` },
    { q: 'Describe a safe rollout for a new model version.', a: `<p>First the offline evaluation set. Then shadow mode: real traffic, answers hidden, compare quality, speed and cost. Then a canary at a few percent, chosen by a stable hash of the user id, with automatic rollback rules on error rate, response time, quality score, cost and user feedback, plus a minimum sample size. Then wider rings, often tenant by tenant. The old release stays ready until the new one has run at 100% for the agreed time.</p>` },
    { q: 'How do you handle a provider deprecating the model you use?', a: `<p>I track shut-off dates in the fleet inventory so they are visible months ahead. I treat the move as a normal release: test the replacement on the evaluation set, adjust prompts if needed, shadow, canary, rings. Sites that are slow to change, such as on-prem clients with long change windows, start first on the calendar because they need the most lead time.</p>` },
    { q: 'You manage 30 client deployments. How do you know what is running where?', a: `<p>A version inventory with one record per site: release, expected manifest hash, reported hash, rollout stage, last report time, and headline health, quality and cost numbers. Each site computes its own hash and reports it. A mismatch raises a drift alert. For sites that cannot report live, we agree a summary export with the client and show the age of the data.</p>` }
  ]
};

/* ------------------------------------------------------------------ */
/* fde-token-economics                                                 */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-token-economics'] = {
  hook: `A CTO does not ask "how many tokens?". A CTO asks "what does one finished task cost, what is it worth, and what stops the bill from doubling?"`,
  intro: `<p>Every call to a language model is metered. You pay for the text you send in and the text that comes out, counted in <span class="term">tokens</span> (small pieces of text, roughly three quarters of an English word each). A pilot with twenty users costs almost nothing. The same feature with twenty thousand users can be a real line in the budget, and somebody senior will ask you to explain it.</p>
<p><span class="term">Unit economics</span> means working out the cost and the value of <em>one unit</em>: one request, one finished task, one user for one month. Once you know the unit, the total is just multiplication, and every saving idea can be tested on paper before you build it.</p>
<p>This lesson gives you the cost formula, the levers that move it, a simple way to forecast, and a script for the conversation with a client's CTO (chief technology officer, the person who owns the technology budget). <strong>Every price in this lesson is an example.</strong> Real prices change often. Always take current numbers from the provider's price page before you show a figure to a client.</p>`,
  realLife: {
    title: 'The taxi meter and the delivery firm',
    body: `<p>A taxi meter charges for distance and for waiting time. One short ride tells you little. A delivery firm with 200 vans needs to know the cost <em>per parcel delivered</em>: fuel, plus the failed first attempts, plus the long rural routes that cost five times the average. With that one number the owner can price the service, spot waste, and decide whether to buy vans or keep renting them. Tokens are the fuel. The task is the parcel.</p>
<p><strong>At a client site:</strong> a retailer's support assistant cost very little in the pilot. Three months after launch the monthly bill was many times the forecast. The team found three causes. The whole chat history was re-sent on every turn, so long chats cost far more than short ones. A retry loop called the model up to four times when a tool timed out. And a small group of heavy users made up a large share of all spend. The fix was not a cheaper model. It was a history summary, a retry limit, a per-user budget, and a one-page cost model the CTO could read in two minutes.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>What you pay for</h4>
<p>Providers publish a price per one million tokens. There are usually separate prices for:</p>
<ul>
<li><strong>Input tokens:</strong> everything you send: instructions, chat history, documents you fetched, the question.</li>
<li><strong>Output tokens:</strong> what the model writes. These usually cost several times more per token than input.</li>
<li><strong>Cached input tokens:</strong> a repeated start of the prompt that the provider has kept ready from a recent call. These are billed at a lower price.</li>
</ul>
<h4>Cost per request, with example prices</h4>
<p>Say input costs 3.00 and output costs 15.00 per million tokens (examples only). One request sends 6,000 tokens and gets 500 back.</p>
<table><thead><tr><th>Part</th><th>Sum</th><th>Cost</th></tr></thead><tbody>
<tr><td>Input</td><td>6,000 x 3.00 / 1,000,000</td><td>0.0180</td></tr>
<tr><td>Output</td><td>500 x 15.00 / 1,000,000</td><td>0.0075</td></tr>
<tr><td><strong>Model total</strong></td><td></td><td><strong>0.0255</strong></td></tr>
</tbody></table>
<p>Notice that the input is most of the cost here, even though output is five times dearer per token. In retrieval systems you send a lot and get a little back.</p>
<h4>From request to task to user</h4>
<ul>
<li><strong>Cost per task:</strong> one finished job, such as "answer this customer". A task may take more than one request, plus some retries.</li>
<li><strong>Cost per user per month:</strong> cost per task times the number of tasks a user does in a month.</li>
<li><strong>Monthly total:</strong> cost per user times the number of active users.</li>
</ul>
<p>If a task costs 0.044 and a user does 120 tasks a month, that user costs about 5.29 a month. With 2,000 users the feature costs about 10,600 a month. Three multiplications, and you have a budget line.</p>
<h4>Cost is half the story</h4>
<p>A number means nothing without the value beside it. If each task saves a claims handler four minutes, and a minute of their time costs the firm 0.50 (an example), each task is worth 2.00 and costs 0.044. That comparison is what a CTO wants to see first.</p>
<div class="callout tip">Always quote cost per <strong>task</strong>, not per token and not per request. A task is something the business recognises and can count.</div>
<div class="callout warn">Never put a price in a client document without the words "example" or "as of this date, from the provider's price page". Prices move, and an old number in a slide becomes a promise.</div>` },
    { name: 'Intermediate', body: `<h4>The full cost of one request</h4>
<p>The model call is only one line. Add the others:</p>
<table><thead><tr><th>Part</th><th>What drives it</th></tr></thead><tbody>
<tr><td>Fresh input tokens</td><td>Instructions, history, retrieved passages</td></tr>
<tr><td>Cached input tokens</td><td>How much of the prompt start repeats exactly</td></tr>
<tr><td>Output tokens</td><td>Answer length, and hidden thinking in reasoning models</td></tr>
<tr><td>Retrieval</td><td>Embedding the question, the search itself</td></tr>
<tr><td>Reranking</td><td>A second model that re-orders passages, often priced per call</td></tr>
<tr><td>Tool calls</td><td>Each tool step is usually another model call, plus any paid service the tool uses</td></tr>
<tr><td>Retries</td><td>Timeouts, rate limits, answers that failed a check</td></tr>
</tbody></table>
<p>The first code block turns this into a small model with scenarios and a sensitivity table.</p>
<h4>The levers</h4>
<table><thead><tr><th>Lever</th><th>How it saves</th><th>What to watch</th></tr></thead><tbody>
<tr><td>Smaller model</td><td>Lower price per token</td><td>Quality on hard cases</td></tr>
<tr><td>Routing</td><td>Easy requests go to a small model, hard ones to a big one</td><td>The router must be accurate</td></tr>
<tr><td>Caching</td><td>Repeated prompt starts billed cheaper; repeated questions answered from a store</td><td>Keep the stable part first; stale answers</td></tr>
<tr><td>Shorter prompts</td><td>Fewer passages, summarised history</td><td>Losing the fact that mattered</td></tr>
<tr><td>Output limits</td><td>A cap on answer length</td><td>Answers cut off mid-sentence</td></tr>
<tr><td>Batching</td><td>Many providers discount jobs that can wait hours</td><td>Only for work nobody is waiting on</td></tr>
<tr><td>Fine-tuned small model</td><td>A small model trained on your task</td><td>Training, testing and upkeep cost</td></tr>
<tr><td>Self-hosting</td><td>You pay for machines, not tokens</td><td>Idle machines still cost money</td></tr>
</tbody></table>
<h4>Find out which lever matters</h4>
<p>A <span class="term">sensitivity table</span> changes one input at a time and shows how far the cost moves. In the example model, 50% more input tokens raises task cost by 32%, while 50% more output tokens raises it by only 13%. So for that feature, trimming the prompt beats shortening the answer.</p>
<h4>Cost caps and alerts in the product</h4>
<ul>
<li>Tag every call with tenant, user and feature, so spend can be split.</li>
<li>Set a monthly budget per tenant and a daily limit per user.</li>
<li>Alert at 80%, switch to a cheaper mode at 90%, stop with a clear message at 100%.</li>
<li>Always set a maximum output length and a maximum number of agent steps.</li>
</ul>
<p>The second code block is a small budget guard.</p>
<div class="callout idea"><strong>Coming from C#?</strong> The Python <code>@dataclass(frozen=True)</code> in the code is close to a C# <code>record</code>: fields declared once, read-only, and <code>replace(x, field=value)</code> works like a C# <code>with</code> expression.</div>` },
    { name: 'Expert', body: `<h4>Averages lie</h4>
<p>Token use is lopsided. Most requests are small and a few are huge. Report the middle value (p50) and the high value (p95, the level 95 of 100 requests stay under), not only the average. Do the same for users: a small group often makes most of the spend.</p>
<h4>Where costs grow faster than traffic</h4>
<ul>
<li><strong>Agents:</strong> every step re-sends the growing history. Ten steps can cost far more than ten times one step. Caching and history summaries flatten this.</li>
<li><strong>Reasoning models:</strong> hidden thinking is billed as output tokens. A short visible answer can hide a large output bill.</li>
<li><strong>Long chats:</strong> turn 30 carries turns 1 to 29.</li>
<li><strong>Retries inside retries:</strong> your code retries, the library retries, the tool retries.</li>
</ul>
<h4>Build or buy, over 12 to 36 months</h4>
<div class="compare"><div><h5>Buy (pay per token)</h5><p>No fixed cost. Cost follows use. Newer models arrive without work from you. Risks: price changes, rate limits, model retirement, data leaving your network.</p></div><div><h5>Build (self-host or fine-tune)</h5><p>Fixed cost for machines and people, low extra cost per request. Pays off only at high, steady use. Risks: idle hardware, staff time, falling behind on quality.</p></div></div>
<p>A quick test with example numbers: a GPU server rented at 2.50 an hour costs about 1,825 a month if it runs all the time. At 0.028 per request, that money buys about 65,000 API requests. Below that volume the API is cheaper before you even count engineers. Above it, check whether the self-hosted model is good enough and whether traffic is steady enough to keep the machine busy.</p>
<h4>Forecasting</h4>
<p>Build three cases, low, base and high, from three inputs: active users, tasks per user, cost per task. Then add two things that change over time. Use per user tends to rise as people trust the tool. Prices change too: over the last few years the price for a given quality level has mostly fallen, but new top models can cost more, and nobody can promise next year's price. Show the forecast with prices held flat, and name the price as a risk, not a saving.</p>
<h4>Lock-in</h4>
<p><span class="term">Lock-in</span> means switching provider would be expensive. Reduce it with a thin layer of your own code between the product and the provider, prompts kept in files, and an evaluation set that can score any model. Then "we can move in two weeks" is a fact you can show.</p>
<div class="callout warn">A cost cut that lowers answer quality is not a saving. Re-run the evaluation set after every lever, and show the CTO both numbers side by side.</div>
<h4>In front of the client</h4>
<p>Talk to a CTO in this order:</p>
<ol>
<li><strong>Value per task.</strong> "Each handled claim saves about four minutes."</li>
<li><strong>Unit cost and its range.</strong> "A task costs about 0.04, and 95% of tasks stay under 0.15."</li>
<li><strong>The total.</strong> "At 2,000 users that is about 10,600 a month in the base case."</li>
<li><strong>The levers.</strong> "Caching is already on. Routing could cut a further third."</li>
<li><strong>The risks.</strong> "Provider price changes, and dependence on one provider."</li>
<li><strong>The guardrail.</strong> "A cap per tenant, alerts at 80%, and a cheaper mode at 90%."</li>
</ol>
<p>The question you will get is: "What is the worst month I could see?" Bring the high case, the cap that makes it the true ceiling, and last month's real numbers from the usage logs, not estimates.</p>` }
  ],
  flow: {
    title: 'From one request to a budget the CTO will sign',
    steps: [
      { title: 'Measure real usage', desc: 'Log input, cached and output tokens, tool calls and retries for every request, tagged by tenant and feature.' },
      { title: 'Cost one request', desc: 'Multiply tokens by current prices and add retrieval, reranking and tool costs.' },
      { title: 'Cost one task', desc: 'Multiply by requests per task and add the retry rate. Report the middle value and the p95.' },
      { title: 'Scale up', desc: 'Multiply by tasks per user and active users for low, base and high cases.' },
      { title: 'Run sensitivity', desc: 'Change one input at a time to find which lever moves the cost most.' },
      { title: 'Pull the levers', desc: 'Apply caching, shorter prompts, routing and limits. Re-measure quality after each.' },
      { title: 'Set guardrails', desc: 'Budgets per tenant, alerts, a cheaper mode and a hard cap, built into the product.' },
      { title: 'Brief the CTO', desc: 'One page: value per task, unit cost and range, total, levers, risks, guardrail.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Unit-cost model with scenarios and a sensitivity table (runs as is)', code: `# Unit-cost model for one AI feature. Standard library only.
# EVERY PRICE HERE IS AN EXAMPLE. Replace them with your provider's current prices.
from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Prices:                       # example USD per one million tokens
    input_per_m: float = 3.00
    cached_input_per_m: float = 0.30
    output_per_m: float = 15.00
    rerank_per_call: float = 0.002  # example USD per rerank call
    retrieval_per_call: float = 0.0005

@dataclass(frozen=True)
class Scenario:
    name: str
    input_tokens: int               # prompt + retrieved text, per request
    cached_share: float             # part of the input served from the prompt cache
    output_tokens: int
    requests_per_task: float        # an agent may need several calls for one task
    retry_rate: float               # extra calls caused by errors and timeouts
    tasks_per_user_month: int

def cost_per_request(s: Scenario, p: Prices) -> float:
    cached = s.input_tokens * s.cached_share
    fresh = s.input_tokens - cached
    tokens = (fresh * p.input_per_m + cached * p.cached_input_per_m
              + s.output_tokens * p.output_per_m) / 1_000_000
    return tokens + p.rerank_per_call + p.retrieval_per_call

def cost_per_task(s: Scenario, p: Prices) -> float:
    return cost_per_request(s, p) * s.requests_per_task * (1 + s.retry_rate)

def cost_per_user_month(s: Scenario, p: Prices) -> float:
    return cost_per_task(s, p) * s.tasks_per_user_month

prices = Prices()
base = Scenario("base", 6000, 0.0, 500, 1.5, 0.05, 120)
scenarios = [
    replace(base, name="low (short questions)", input_tokens=3000, output_tokens=300),
    base,
    replace(base, name="high (long documents)", input_tokens=14000, output_tokens=900,
            requests_per_task=2.5),
    replace(base, name="base + prompt cache", cached_share=0.6),
]

print(f"{'scenario':<24}{'per request':>12}{'per task':>10}{'user/month':>12}")
for s in scenarios:
    print(f"{s.name:<24}{cost_per_request(s, prices):>12.4f}"
          f"{cost_per_task(s, prices):>10.4f}{cost_per_user_month(s, prices):>12.2f}")

# Sensitivity: change ONE input by +50% and see how much the task cost moves.
print()
print("input changed by +50%       task cost change")
base_cost = cost_per_task(base, prices)
for field in ("input_tokens", "output_tokens", "requests_per_task", "retry_rate"):
    bumped = replace(base, **{field: getattr(base, field) * 1.5})
    change = cost_per_task(bumped, prices) / base_cost - 1
    print(f"{field:<28}{change:>+10.1%}")

# Printed (example prices, example USD):
# scenario                 per request  per task  user/month
# low (short questions)         0.0160    0.0252        3.02
# base                          0.0280    0.0441        5.29
# high (long documents)         0.0580    0.1523       18.27
# base + prompt cache           0.0183    0.0288        3.45
# input changed by +50%       task cost change
# input_tokens                    +32.1%
# output_tokens                   +13.4%
# requests_per_task               +50.0%
# retry_rate                       +2.4%` },
    { lang: 'python', title: 'A budget guardrail: allow, alert, degrade, block (runs as is)', code: `# A budget guardrail: decide what the product does as a tenant's spend grows.
from dataclasses import dataclass

@dataclass
class Budget:
    tenant: str
    monthly_cap_usd: float
    spent_usd: float = 0.0

    def decide(self, next_request_estimate_usd: float) -> str:
        after = self.spent_usd + next_request_estimate_usd
        share = after / self.monthly_cap_usd
        if share >= 1.0:
            return "BLOCK: cap reached, show a clear message and alert the owner"
        if share >= 0.9:
            return "DEGRADE: use the smaller model and shorter answers"
        if share >= 0.8:
            return "ALERT: allow, and warn the tenant admin once"
        return "ALLOW"

    def record(self, actual_cost_usd: float) -> None:
        # Always record the real cost from the provider's usage numbers.
        self.spent_usd += actual_cost_usd

budget = Budget("north-region-claims", monthly_cap_usd=2000.0)
for spent in (900.0, 1650.0, 1850.0, 1999.99):
    budget.spent_usd = spent
    print(f"spent {spent:>8.2f} ->", budget.decide(next_request_estimate_usd=0.03))

# Printed:
# spent   900.00 -> ALLOW
# spent  1650.00 -> ALERT: allow, and warn the tenant admin once
# spent  1850.00 -> DEGRADE: use the smaller model and shorter answers
# spent  1999.99 -> BLOCK: cap reached, show a clear message and alert the owner
#
# In a real product, keep spent_usd in a shared store (a database or cache),
# because many servers handle requests for the same tenant at once.` },
    { lang: 'text', title: 'One-page CTO brief template', code: `AI FEATURE COST BRIEF                       Feature: ______________________
Prepared by: ______________   Date: __________   Prices as of: __________
(All prices are from the provider's public price page on the date above.)

1. VALUE PER TASK
   One task is: _________________________________ (for example: one claim summarised)
   Value per task: ______  How we measured it: _______________________________
   (time saved x staff cost, or tickets avoided x cost per ticket)

2. UNIT COST
   Cost per task, typical (p50): ______     high (p95): ______
   Made up of: model input ____%  model output ____%  retrieval/rerank ____%
               tool calls ____%  retries ____%
   Source: real usage logs from ________ to ________ (____ tasks)

3. MONTHLY TOTAL (prices held flat)
                 active users   tasks/user   cost/task   monthly cost
   Low case      ____________   __________   _________   ____________
   Base case     ____________   __________   _________   ____________
   High case     ____________   __________   _________   ____________

4. LEVERS (what we can still do)
   Already on:  ______________________________________________
   Next:        ____________________  expected saving ____%  quality risk: ______
   Later:       ____________________  expected saving ____%  quality risk: ______

5. RISKS
   Provider price change:  what a +____% change does to the base case: ______
   Dependence on one provider:  time to switch: ______  evidence: ______________
   Usage growth beyond the high case:  covered by the cap in section 6
   Model retirement date: __________  plan: _____________________________

6. BUDGET GUARDRAIL (built into the product)
   Monthly cap per tenant: ______   Alert at ____%   Cheaper mode at ____%
   At the cap the user sees: _________________________________________
   Who gets the alert: ______________________

7. BUILD OR BUY (12 to 36 months)
   Today: ______________   Volume at which we would look again: ____________

DECISION ASKED FOR TODAY: __________________________________________________` }
  ],
  pitfalls: [
    'Quoting cost per token or per request. The business counts tasks. Convert to cost per finished task and per user per month.',
    'Forecasting from the average. A few long requests and heavy users drive the bill. Show the p50 and the p95, and cap the tail.',
    'Forgetting the costs around the model: retrieval, reranking, tool calls and retries. Log them all per request.',
    'Showing a price in a slide with no date and no "example" label. Prices change and the slide becomes a promise you cannot keep.',
    'Cutting cost without re-checking quality. Every lever can hurt answers. Re-run the evaluation set after each change.',
    'Building a forecast on the hope that prices will fall. Hold prices flat in the plan and list price change as a risk.'
  ],
  quiz: [
    { q: 'With example prices of 2.00 per million input tokens and 10.00 per million output tokens, what does a request with 10,000 input and 1,000 output tokens cost?', options: ['0.012, since only the output tokens are billed', '0.030, from 0.020 of input plus 0.010 of output', '0.120, since each token is billed at the output price', '0.300, from 0.200 of input plus 0.100 of output'], answer: 1, why: '10,000 x 2.00 / 1,000,000 = 0.020 and 1,000 x 10.00 / 1,000,000 = 0.010. Together 0.030.' },
    { q: 'Which unit should lead a cost conversation with a CTO?', options: ['Price per million tokens for each model', 'Total tokens used in the last month', 'Cost and value of one finished task', 'Average number of tokens per request'], answer: 2, why: 'A task is something the business recognises and can value. Tokens are an internal detail.' },
    { q: 'Why can a ten-step agent task cost much more than ten single requests?', options: ['Providers charge a fee for each step after the first one', 'The model slows down, and billing is by seconds of use', 'Output tokens become more expensive with each step taken', 'Each step sends the growing history again as input tokens'], answer: 3, why: 'The conversation so far is re-sent on every step, so input tokens pile up as the task goes on.' },
    { q: 'A sensitivity table shows +50% input tokens raises task cost by 32%, and +50% output tokens raises it by 13%. What should you try first?', options: ['Reduce what is sent: fewer passages, shorter history', 'Set a much lower cap on the length of the answer', 'Move to a self-hosted model to avoid token prices', 'Raise the retry limit so fewer tasks fail outright'], answer: 0, why: 'Input tokens move the cost most in this feature, so trimming the prompt gives the biggest saving.' },
    { q: 'When does self-hosting a model usually beat paying per token?', options: ['When traffic is low and comes in rare bursts', 'When the team has no machine learning engineers', 'When volume is high and steady enough to keep machines busy', 'When the newest top model is needed the day it is released'], answer: 2, why: 'Self-hosting is a fixed cost. It only pays off when the machines are busy most of the time.' },
    { q: 'What is the safest way to treat future price changes in a forecast?', options: ['Assume prices halve every year, as they have fallen before', 'Hold prices flat and list price change as a named risk', 'Leave prices out so the forecast cannot be proved wrong', 'Assume prices double, so the budget is always high enough'], answer: 1, why: 'Nobody can promise future prices. A flat-price forecast with the risk stated is honest and easy to update.' }
  ],
  takeaways: [
    'Cost per request = tokens x prices, plus retrieval, reranking, tool calls and retries.',
    'Quote cost per task and per user per month, next to the value of a task.',
    'Report a range (p50 and p95), because a few long requests and heavy users drive the bill.',
    'Run a sensitivity table before choosing a lever, and re-check quality after pulling it.',
    'Build the guardrail into the product: tags, budgets, alerts, a cheaper mode and a hard cap.',
    'Every price is an example until you have read today\'s price page. Say so on the slide.'
  ],
  checklist: [
    'Log input, cached and output tokens, tool calls and retries for every request',
    'Tag each call with tenant, user and feature',
    'Compute cost per request, per task and per user per month from real logs',
    'Report the p50 and the p95 cost per task',
    'Build low, base and high forecasts with prices held flat',
    'Run a sensitivity table and pick the top two levers',
    'Re-run the evaluation set after every cost change',
    'Add a budget per tenant with alert, cheaper-mode and block levels',
    'Fill in the one-page CTO brief with dated prices and real usage numbers'
  ],
  interview: [
    { q: 'How do you estimate the cost of an LLM feature before launch?', a: `<p>I define the task, then measure real token counts on a sample: input, cached input and output per request, requests per task, and the retry rate. I multiply by current prices and add retrieval, reranking and tool costs to get cost per task. Then tasks per user and active users give low, base and high monthly cases. I show the p50 and p95, not only the average, and I state the date of the prices.</p>` },
    { q: 'The bill is three times the forecast. What do you check?', a: `<p>First I split spend by tenant, user and feature to see where it sits. Then the usual causes: chat history re-sent in full, more retrieved passages than planned, retry loops, agent tasks with many steps, hidden reasoning tokens billed as output, and a few heavy users. I compare real requests per task and tokens per request with the forecast inputs, fix the largest gap, and add a cap so it cannot happen silently again.</p>` },
    { q: 'Name the main levers for cutting LLM cost and one risk of each.', a: `<p>A smaller model (weaker on hard cases). Routing easy requests to a small model (router mistakes). Prompt caching and answer caching (stale answers, and the stable part must come first). Shorter prompts (dropping the key fact). Output limits (cut-off answers). Batch mode for work that can wait (not for live users). A fine-tuned small model (training and upkeep). Self-hosting (idle hardware). After each one I re-run the evaluation set.</p>` },
    { q: 'How would you explain build versus buy for model hosting to a CTO?', a: `<p>Buying is a variable cost that follows use, with no fixed cost and quick access to new models. Building is a fixed cost for machines and people that only pays off at high, steady volume, and only if the self-hosted model is good enough for the task. I show the break-even volume with today's numbers, the risks on each side such as price changes or idle hardware, and the volume at which we should look at the question again.</p>` }
  ]
};

/* ------------------------------------------------------------------ */
/* fde-data-law                                                        */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-data-law'] = {
  hook: `"Delete everything you hold about me" is one sentence from a customer. In an AI system it touches the database, the vector index, the logs, the backups and the model provider.`,
  intro: `<p><strong>First, a plain warning.</strong> This lesson is general information, not legal advice. Laws differ by country and change over time. Before you make any decision for a real client, confirm it with the client's lawyers (often called counsel) or their compliance team. Your job is to know enough to ask the right questions and to build what they decide.</p>
<p><span class="term">Data protection law</span> is the set of rules for how organisations may collect, use, store and share information about people. Two laws come up again and again in forward deployed work. The <span class="term">GDPR</span> is the European Union's General Data Protection Regulation, which has applied since 25 May 2018. India's <span class="term">Digital Personal Data Protection Act, 2023</span> (the DPDP Act) was passed in August 2023, and the detailed Rules under it were notified later, with start dates spread over time.</p>
<p>Why should an engineer care? Because the law's questions are engineering questions. <em>Where</em> is the data stored? <em>Who</em> else receives it? <em>How long</em> is it kept? <em>Can</em> it be deleted? In an AI system, personal data hides in new places: prompts, logs, embeddings, caches and backups. The lawyer writes the policy. You are the one who knows where the data really goes.</p>`,
  realLife: {
    title: 'The parcel locker and the hospital pilot',
    body: `<p>Think of a parcel locker company. Shops put parcels in, customers take them out. The shop decides what is sent and to whom. The locker company only stores and hands over, under the shop's instructions. If a locker is broken into, the locker company must tell the shop fast, and the shop must deal with its customers. The locker company may not open parcels to see what sells well, and it may not keep parcels for ever. In data protection terms, the shop is the one in charge of the data, and the locker company is working on its behalf. On most projects, your client is the shop and you are the locker.</p>
<p><strong>At a client site:</strong> a hospital group in Europe piloted an assistant that summarised patient letters. Security review looked fine: the database was in the right country and encrypted. Then the client's data protection officer asked two questions. Where do the prompts go? And where do the debug logs go? The prompts went to a model endpoint in another region, and full prompts, with patient names, were being copied to a logging service in a third country. Nobody had planned that. The pilot paused for three weeks while the team moved to an in-region endpoint, masked names in logs, set a 14-day log retention, and wrote a data inventory. That inventory is now the first thing the team makes on every project.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>The core words (GDPR terms)</h4>
<ul>
<li><span class="term">Personal data</span>: any information about a person who can be identified, directly or indirectly. A name, an email, an account number, a voice recording, a chat message that mentions someone.</li>
<li><span class="term">Processing</span>: almost anything you do with it: collect, store, read, search, send, delete.</li>
<li><span class="term">Controller</span>: the organisation that decides <em>why</em> and <em>how</em> personal data is processed. Usually your client.</li>
<li><span class="term">Processor</span>: an organisation that processes the data <em>on behalf of</em> the controller, under its instructions. Often you, and the model provider.</li>
<li><span class="term">Data subject</span>: the person the data is about.</li>
</ul>
<h4>The big ideas</h4>
<table><thead><tr><th>Idea</th><th>In plain words</th><th>What it means for your build</th></tr></thead><tbody>
<tr><td>Lawful basis</td><td>You need a legal reason to process. The GDPR lists six: consent, contract, legal obligation, vital interests, public task, legitimate interests</td><td>The client names the basis for each use. You do not guess it</td></tr>
<tr><td>Purpose limitation</td><td>Data collected for one stated purpose is not freely reused for another</td><td>Support chats are not automatically training data</td></tr>
<tr><td>Data minimisation</td><td>Use only the data the purpose needs</td><td>Do not send the whole customer record when the question needs two fields</td></tr>
<tr><td>Storage limitation</td><td>Do not keep it longer than needed</td><td>Every store has a retention period and a delete job</td></tr>
<tr><td>Security</td><td>Protect it</td><td>Encryption, access control, masked logs</td></tr>
<tr><td>Accountability</td><td>Be able to show that you follow the rules</td><td>Written records, such as a data inventory</td></tr>
</tbody></table>
<h4>Rights of the person</h4>
<p>Under the GDPR, people can ask to see their data (access), fix it (rectification), have it deleted (erasure), limit its use, receive a copy they can take elsewhere (portability), and object to some uses. There are also protections around decisions made only by a machine that have a serious effect on them. The organisation normally has one month to respond.</p>
<div class="callout tip">Each right is a feature request in disguise. "Access" means you can find all data about one person. "Erasure" means you can delete it everywhere. Design for both from day one.</div>
<h4>Why the role matters</h4>
<p>The controller answers to the people and to the regulator. The processor must follow the controller's written instructions, keep the data safe, and may not use it for its own purposes. If you start deciding what the data is used for, you may be acting as a controller, with all the duties that brings.</p>` },
    { name: 'Intermediate', body: `<h4>Three more GDPR duties</h4>
<ul>
<li><strong>Breach notification:</strong> after a personal data breach, the controller must tell the supervisory authority (the regulator) without undue delay and, where feasible, within 72 hours of becoming aware, unless the breach is unlikely to put people at risk. A processor must tell the controller without undue delay.</li>
<li><strong>Cross-border transfers:</strong> sending personal data outside the EU needs a legal route. The main ones are an <span class="term">adequacy decision</span> (the EU has judged that country's protection good enough) or safeguards such as <span class="term">standard contractual clauses</span>, a fixed set of contract terms.</li>
<li><strong>Data protection impact assessment (DPIA):</strong> a written study of the risks, done <em>before</em> starting processing that is likely to be high risk for people. New technology on sensitive data at scale is a common trigger.</li>
</ul>
<h4>India's DPDP Act: the same ideas, different words</h4>
<table><thead><tr><th>GDPR</th><th>DPDP Act</th></tr></thead><tbody>
<tr><td>Data subject</td><td>Data Principal</td></tr>
<tr><td>Controller</td><td>Data Fiduciary</td></tr>
<tr><td>Processor</td><td>Data Processor</td></tr>
<tr><td>Supervisory authority</td><td>Data Protection Board of India</td></tr>
</tbody></table>
<p>Key points of the Act, in general terms:</p>
<ul>
<li><strong>Scope:</strong> personal data in digital form, including data collected on paper and digitised later. It also reaches processing outside India that is connected to offering goods or services to people in India.</li>
<li><strong>Consent and notice:</strong> processing rests on consent, or on a short list the Act calls "certain legitimate uses". Consent must be free, specific, informed, unconditional and unambiguous, given by a clear action. A notice saying what data and for what purpose must come with or before the request. Withdrawing consent must be as easy as giving it.</li>
<li><strong>Rights:</strong> access to information about one's data, correction and erasure, grievance redressal (a way to complain and be answered), and the right to nominate another person to act for you.</li>
<li><strong>Children:</strong> a child is anyone under 18, and a parent's verifiable consent is needed, with limited exceptions.</li>
<li><strong>Significant Data Fiduciaries:</strong> organisations the government names, based on factors such as the volume and sensitivity of data. They get extra duties: a Data Protection Officer based in India, an independent data auditor, and periodic impact assessments.</li>
<li><strong>The Board:</strong> looks into breaches and complaints and can impose large money penalties. A breach must be reported to the Board and to each affected person.</li>
<li><strong>Cross-border:</strong> the Act lets data leave India unless the government restricts transfer to a country it names. Other Indian laws with stricter rules, such as sector rules, still apply.</li>
</ul>
<div class="callout warn">The DPDP Rules were notified in November 2025 with phased start dates: some parts at once, the consent manager framework after one year, and most day-to-day duties after about eighteen months. Check the current status on the Ministry of Electronics and IT website, and ask the client's counsel which duties apply today.</div>
<h4>The Fiduciary stays responsible</h4>
<p>Under the Act, the Data Fiduciary remains responsible for what a processor does on its behalf, and may use a processor only under a valid contract. So your client will, rightly, pass duties down to you in writing.</p>` },
    { name: 'Expert', body: `<h4>Residency is not sovereignty</h4>
<div class="compare"><div><h5>Data residency</h5><p>Where the data physically sits and is processed: which country, which cloud region. You can check it in the configuration.</p></div><div><h5>Data sovereignty</h5><p>Whose laws apply to the data and who can be ordered to hand it over. A provider based in another country may be subject to that country's legal demands even for data stored locally.</p></div></div>
<p>A third term, <span class="term">data localisation</span>, means a law that requires certain data to stay in the country. Clients in banking, health and government often have such rules on top of the general law.</p>
<h4>Where personal data hides in an AI system</h4>
<table><thead><tr><th>Place</th><th>Question to answer</th></tr></thead><tbody>
<tr><td>Prompts and answers</td><td>Which region processes them? Does the provider keep them, and for how long?</td></tr>
<tr><td>Logs and traces</td><td>Are full prompts logged? Is the logging service in another country?</td></tr>
<tr><td>Embeddings</td><td>Treat them as personal data when the source text was. They are made from it, and text can sometimes be partly rebuilt from them</td></tr>
<tr><td>Caches</td><td>Prompt caches and answer caches hold copies too</td></tr>
<tr><td>Backups</td><td>Where are they stored, and when do old ones expire?</td></tr>
<tr><td>Test and evaluation sets</td><td>Were they copied from production with real names?</td></tr>
</tbody></table>
<h4>Model providers and sub-processors</h4>
<p>A <span class="term">sub-processor</span> is a company your processor uses in turn: the model provider's cloud host, for example. Under the GDPR a processor needs the controller's authorisation to add one. Ask every provider for its list. Check whether a "regional" endpoint keeps <em>processing</em> in the region or only storage, whether requests can be routed globally, and what is kept for abuse monitoring.</p>
<h4>Retention and deletion</h4>
<p>Set a retention period for each store, and run a sweep that deletes what is past its date (the third code block). Deleting one person's data from a retrieval system needs a map from person or document to every chunk. Then: delete the source, delete the chunks and vectors by id, clear caches, and let backups expire on their schedule. Many vector indexes only mark deletions at first and remove them at compaction, so confirm when the bytes are really gone. Keep a legal hold flag for data a court or regulator says must be kept.</p>
<h4>Training on client data</h4>
<p>Fine-tuning on personal data is a new purpose, and data inside trained weights cannot simply be deleted on request. Prefer retrieval over training for personal data. Many business API terms say the provider does not train on your data by default, but never rely on memory: read the current terms and get it into the contract.</p>
<div class="callout warn">Never copy production data into a test set, a notebook or a prompt playground without the client's approval. Each copy is a new store that needs an owner, a region and a delete date.</div>
<h4>In front of the client</h4>
<p>The data protection officer will ask: "Show me every place our customers' data goes, who can see it, and how you delete it." Bring the data inventory (the first code block), a diagram with regions marked, the provider's data processing terms and sub-processor list, your retention table, and proof of one test deletion traced through the index, caches and logs. If you do not know an answer, say so and find out. A confident guess on a legal question is the one mistake that ends client trust.</p>` }
  ],
  flow: {
    title: 'One deletion request through an AI system',
    steps: [
      { title: 'Request arrives', desc: 'A person asks the client to erase their data. The client checks who they are and logs the request with a due date.' },
      { title: 'Client decides', desc: 'The client, as controller or Data Fiduciary, confirms what must be erased and what the law requires them to keep.' },
      { title: 'Find the data', desc: 'Use the data inventory and the id map to list every record, document, chunk and log entry for that person.' },
      { title: 'Delete at the source', desc: 'Remove the records and documents from the main stores, unless a legal hold applies.' },
      { title: 'Delete derived copies', desc: 'Remove chunks and vectors by id, clear caches, and delete or mask matching log entries.' },
      { title: 'Tell the processors', desc: 'Pass the instruction to each processor and sub-processor that holds a copy, and collect their confirmation.' },
      { title: 'Let backups age out', desc: 'Backups expire on their schedule. Make sure a restore re-applies the deletion list.' },
      { title: 'Record the proof', desc: 'Store what was deleted, where and when, so the client can answer the person and a regulator.' }
    ]
  },
  code: [
    { lang: 'json', title: 'Data inventory: one record per data store (record-of-processing style)', code: `{
  "system": "patient-letter-assistant",
  "controller": "the client (hospital group)",
  "processors": ["our firm (build and run)", "model provider", "cloud host"],
  "reviewed_by": "client data protection officer",
  "reviewed_on": "2026-12-01",
  "stores": [
    {
      "name": "source documents",
      "data": ["patient name", "date of birth", "letter text (health data)"],
      "purpose": "summarise letters for treating clinicians",
      "legal_ground": "named by the client's counsel, see decision record 14",
      "location": "cloud region in the client's country",
      "who_can_access": ["clinicians (own patients)", "two named support engineers"],
      "retention": "as long as the client's records policy says",
      "delete_method": "delete by document id"
    },
    {
      "name": "vector index",
      "data": ["embeddings of letter chunks", "chunk text", "document id", "patient id"],
      "purpose": "find the right passages for a question",
      "location": "same region as source documents",
      "retention": "same as its source document",
      "delete_method": "delete by document id, then compaction; verified weekly"
    },
    {
      "name": "prompts and answers at the model provider",
      "data": ["retrieved passages", "the question", "the answer"],
      "purpose": "produce the summary",
      "location": "in-region endpoint (confirmed in the provider contract)",
      "provider_retention": "per contract, see provider terms dated 2026-10-15",
      "used_for_training": false,
      "sub_processors": "provider's published list, reviewed 2026-11-20"
    },
    {
      "name": "application logs and traces",
      "data": ["user id", "document ids", "token counts", "masked prompt text"],
      "purpose": "debugging and cost tracking",
      "location": "same region",
      "retention": "14 days",
      "delete_method": "automatic expiry"
    },
    {
      "name": "backups",
      "data": ["copies of source documents and index"],
      "location": "second site in the same country",
      "retention": "35 days, then overwritten",
      "delete_method": "expiry; restores re-apply the deletion list"
    }
  ],
  "cross_border_transfers": "none",
  "open_questions": ["evaluation set still contains 40 real letters: replace with synthetic ones"]
}` },
    { lang: 'text', title: 'Questions to ask the model provider and the client', code: `QUESTIONS FOR THE MODEL PROVIDER (get answers in writing)

Location
  [ ] In which regions are prompts and answers PROCESSED, not only stored?
  [ ] Can requests be routed to another region under load? Can we turn that off?
Retention
  [ ] Do you keep prompts and answers? For how long? For what purpose?
  [ ] Is there a no-retention option, and what does it need from us?
  [ ] Where do prompt caches, uploaded files and fine-tuning data live?
Use of our data
  [ ] Is our data used to train or improve your models? Is that in the contract?
  [ ] Which of your staff can read our data, and under what controls?
Sub-processors
  [ ] Who are your sub-processors? How will you tell us about new ones?
Incidents and deletion
  [ ] How fast will you tell us about a breach, and through which contact?
  [ ] How do we delete data on request, and how do you confirm it is gone?
Contract
  [ ] Do you offer a data processing agreement and transfer terms we can sign?

QUESTIONS FOR THE CLIENT (ask the compliance team, not only the project sponsor)

Roles and law
  [ ] Who is the controller / Data Fiduciary? Are we a processor on this project?
  [ ] Which laws and sector rules apply (GDPR, DPDP Act, banking or health rules)?
  [ ] What is the legal ground for each use of the data? Who signed that off?
Data
  [ ] Which data is personal? Is any of it about health, children or finances?
  [ ] Must any data stay in one country? Does that include logs and backups?
  [ ] May we use real data in test and evaluation, or only masked or synthetic?
Lifecycle
  [ ] What is the retention period for each store?
  [ ] How do deletion and access requests reach us, and what is our deadline?
  [ ] Are there legal holds we must respect?
Process
  [ ] Is an impact assessment needed before go-live? Who owns it?
  [ ] Who do we call if we suspect a breach, at any hour?
  [ ] Who approves a new sub-processor or a new region?

This list is general information, not legal advice. The client's counsel decides.` },
    { lang: 'python', title: 'Retention sweep: find records past their retention date (runs as is)', code: `# Retention sweep: find records that are past their retention date.
# Standard library only. The retention periods are EXAMPLES; the client's
# compliance team sets the real ones.
from dataclasses import dataclass
from datetime import date, timedelta

RETENTION_DAYS = {          # example policy, per kind of data
    "chat_log": 30,
    "trace": 14,
    "uploaded_document": 365,
    "embedding": 365,       # lives exactly as long as its source document
}

@dataclass
class Record:
    record_id: str
    kind: str
    created: date
    legal_hold: bool = False   # a lawyer has said: keep this, do not delete

def expires_on(r: Record) -> date:
    return r.created + timedelta(days=RETENTION_DAYS[r.kind])

def sweep(records: list[Record], today: date) -> tuple[list[Record], list[Record]]:
    to_delete, held = [], []
    for r in records:
        if r.kind not in RETENTION_DAYS:
            # No rule is a finding, not a reason to keep data for ever.
            raise ValueError("no retention rule for kind: " + r.kind)
        if expires_on(r) <= today:
            (held if r.legal_hold else to_delete).append(r)
    return to_delete, held

records = [
    Record("log-001", "chat_log", date(2026, 11, 1)),
    Record("log-002", "chat_log", date(2026, 12, 10)),
    Record("trace-07", "trace", date(2026, 11, 28)),
    Record("doc-310", "uploaded_document", date(2025, 10, 2)),
    Record("emb-310-4", "embedding", date(2025, 10, 2)),
    Record("doc-411", "uploaded_document", date(2025, 6, 1), legal_hold=True),
]

today = date(2026, 12, 15)   # fixed here so the output is the same on every run
to_delete, held = sweep(records, today)

print("past retention, delete:")
for r in to_delete:
    print("  ", r.record_id, r.kind, "expired", expires_on(r).isoformat())
print("past retention, kept for legal hold:")
for r in held:
    print("  ", r.record_id, r.kind, "expired", expires_on(r).isoformat())

# Printed:
# past retention, delete:
#    log-001 chat_log expired 2026-12-01
#    trace-07 trace expired 2026-12-12
#    doc-310 uploaded_document expired 2026-10-02
#    emb-310-4 embedding expired 2026-10-02
# past retention, kept for legal hold:
#    doc-411 uploaded_document expired 2026-06-01
#
# Coming from C#? date + timedelta(days=30) is DateOnly.AddDays(30),
# and the tuple return is like returning (toDelete, held) from a method.` }
  ],
  pitfalls: [
    'Checking only where the database lives. Prompts, logs, caches, embeddings and backups hold personal data too, often in other regions.',
    'Logging full prompts to a third-party service by default. Mask personal data in logs and keep them for days, not for ever.',
    'Treating embeddings as harmless numbers. If the source text was personal data, handle the vectors the same way and delete them with it.',
    'Reusing production chats to fine-tune or to build test sets without asking. That is a new purpose and needs the client\'s decision.',
    'Confusing residency with sovereignty. Data stored in-country can still be within reach of another country\'s law through the provider.',
    'Answering a legal question with a confident guess. Say "I will confirm with your counsel" and then do it.'
  ],
  quiz: [
    { q: 'A bank decides to offer a loan assistant and hires your firm to build and run it under the bank\'s instructions. In GDPR terms, who is who?', options: ['Your firm is the controller and the bank is the data subject', 'The bank is the controller and your firm is a processor', 'Both are processors and the model provider is the controller', 'The bank is the processor and its customers are controllers'], answer: 1, why: 'The bank decides why and how the data is used, so it is the controller. Your firm acts on its behalf, so it is a processor.' },
    { q: 'Support chats were collected to answer customer questions. A team now wants to use them to fine-tune a sales model. Which principle is most directly in play?', options: ['Purpose limitation: a new use needs its own review first', 'Data portability: the chats must be exported to customers', 'Breach notification: the regulator must be told in 72 hours', 'Data residency: the chats must move to another cloud region'], answer: 0, why: 'Data gathered for one stated purpose is not freely reusable for another. The client must decide whether the new use is allowed.' },
    { q: 'A client\'s data is stored in an in-country cloud region run by a provider based abroad. What is the most accurate statement?', options: ['Residency and sovereignty are both fully settled by the storage region', 'Neither is met, because the provider is a foreign company', 'Residency is met, but sovereignty questions may still remain', 'Sovereignty is met, but residency depends on the provider\'s home'], answer: 2, why: 'Residency is about where data sits. Sovereignty is about whose laws can reach it, which can include the provider\'s home country.' },
    { q: 'Under the GDPR, what must a processor do when it discovers a personal data breach?', options: ['Tell the affected people directly within one month', 'Wait for its own full investigation, then report', 'Report it only if the controller asks about it', 'Tell the controller without undue delay'], answer: 3, why: 'The processor informs the controller without undue delay. The controller then handles the regulator and the affected people.' },
    { q: 'How does India\'s DPDP Act approach sending personal data outside India?', options: ['All personal data must stay on servers inside India', 'Each transfer needs approval from the Board first', 'Transfers are allowed unless a country is restricted', 'Transfers are allowed only to European Union states'], answer: 2, why: 'The Act permits transfers except to countries the government restricts by notification. Stricter sector laws can still apply.' },
    { q: 'A patient\'s letter is deleted from the document store on request. What else must the deletion cover in a retrieval system?', options: ['Nothing more, since vectors are numbers and not personal data', 'Only the provider\'s copy, since the client keeps no other one', 'Its chunks and vectors, caches and logs, with backups ageing out', 'Only the prompt template, since it may mention the patient'], answer: 2, why: 'Derived copies hold the same personal data. Chunks, vectors, caches and logs must be cleared, and backups expire on schedule.' }
  ],
  takeaways: [
    'This is general information, not legal advice. The client\'s counsel decides; you build what they decide.',
    'Controller (Data Fiduciary in India) decides why and how. Processor acts on its instructions. Know which one you are.',
    'Purpose limitation, data minimisation and storage limitation turn into design rules: send less, keep less, reuse nothing without asking.',
    'The DPDP Act uses consent with clear notice, gives people rights, and has Rules that start in phases. Check the current status.',
    'Residency is where data sits. Sovereignty is whose law reaches it. Ask about both.',
    'Deletion must reach chunks, vectors, caches, logs and processors, and you must be able to prove it.'
  ],
  checklist: [
    'Ask the client which laws and sector rules apply and who their counsel is',
    'Confirm in writing whether you are a processor on this project',
    'Draw the data flow with every store and every region marked',
    'Write the data inventory and have the client\'s compliance team review it',
    'Get the provider\'s answers on regions, retention, training use and sub-processors',
    'Mask personal data in logs and set a short log retention',
    'Store document and person ids with every chunk so deletion by id works',
    'Schedule the retention sweep and alert when it fails',
    'Run one test deletion end to end and keep the proof',
    'Agree the breach contact and the deadline for telling the client'
  ],
  interview: [
    { q: 'What is the difference between a controller and a processor, and why does it matter to an engineer?', a: `<p>The controller decides why and how personal data is processed and answers to the people and the regulator. The processor handles the data on the controller's behalf and under its instructions. As an engineer at a processor, I may not reuse client data for my own purposes, I must tell the client quickly about a breach, and I need their authorisation before adding a sub-processor such as a new model provider. In India's DPDP Act the matching terms are Data Fiduciary and Data Processor.</p>` },
    { q: 'How would you handle a "delete my data" request in a RAG system?', a: `<p>The client validates the request and tells us what to erase. I use the id map to find every document and chunk for that person, delete the source records, delete chunks and vectors by id, clear prompt and answer caches, remove or mask log entries, and pass the instruction to any processor holding a copy. Backups expire on their schedule and restores re-apply the deletion list. I confirm that index compaction has really removed the data and record the proof. This only works if document and person ids were stored with every chunk from the start.</p>` },
    { q: 'Explain data residency versus data sovereignty.', a: `<p>Residency is where data is physically stored and processed, such as a named cloud region. Sovereignty is about which country's laws apply and who can compel access. Data can sit in one country while the provider is subject to another country's legal demands. Clients with strict needs may ask for in-region processing, keys they hold themselves, or a self-hosted model. This is general information; the client's counsel decides what is required.</p>` },
    { q: 'What do you ask a model provider before sending client personal data to it?', a: `<p>Where prompts are processed and stored, and whether routing can leave the region. What is retained, for how long, and whether a no-retention option exists. Whether the data is used for training, in contract language. Who the sub-processors are. How breaches are reported and how deletion works. And whether they offer a data processing agreement and transfer terms. I want the answers in writing, with a date, and I pass them to the client's compliance team.</p>` },
    { q: 'What should an engineer know about India\'s DPDP Act?', a: `<p>In general terms: it covers digital personal data, calls the person a Data Principal and the deciding organisation a Data Fiduciary, rests on consent with a clear notice or a short list of legitimate uses, gives rights to access, correction, erasure and grievance redressal, adds duties for Significant Data Fiduciaries, and is enforced by the Data Protection Board of India. Transfers abroad are allowed unless the government restricts a country. The Rules were notified in November 2025 with phased start dates, so I would check the current status and confirm the details with counsel.</p>` }
  ]
};
