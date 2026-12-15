// NexLearn content — Forward Deployed Engineering, section: Electives (Self-Paced): AI System Design & Focused DSA (part 8a)
// Lessons: fde-el-system-design, fde-el-capacity, fde-el-cases-storage, fde-el-cases-social, fde-el-cases-search
window.CONTENT = window.CONTENT || {};

/* ------------------------------------------------------------------ */
/* fde-el-system-design — AI System Design Essentials                  */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-el-system-design'] = {
  hook: `Most AI demos break on their first busy Monday, and the model is almost never the part that breaks.`,
  intro: `<p>An AI product is a normal software system with a model in the middle. Around the model sit the same parts every large system has: something that spreads traffic across servers, something that remembers answers, places to store data, and a way to do slow work in the background. <span class="term">System design</span> is the skill of choosing and joining these parts so the whole thing stays fast and stays up.</p>
<p>This lesson is a fast tour of six ideas: <strong>load balancing</strong>, <strong>caching and CDNs</strong>, <strong>databases</strong> (SQL, NoSQL and where vectors fit), <strong>sharding and replication</strong>, <strong>consistency</strong> (and the CAP theorem), and <strong>message queues</strong>. For each one you get the plain idea and then how it shows up in an AI system such as a document assistant.</p>
<p>It is a tour, not the full course. The <strong>System Design module of NexLearn</strong> has a full lesson on each of these topics. Use this page to get interview-ready quickly and to see the AI angle, then go there when you need depth.</p>
<p>As a forward deployed engineer you will draw these boxes on a whiteboard in front of a client architect in your first week. They will not ask "which model?". They will ask "what happens when 2,000 people use it at 9 am?".</p>`,
  realLife: {
    title: 'The restaurant on a Friday night',
    body: `<p>Picture a busy restaurant. A host at the door sends each new group to the waiter with the fewest tables. That host is a <strong>load balancer</strong>. The kitchen keeps popular sauces ready in pots so nobody cooks them from zero for each plate. That is a <strong>cache</strong>. The pantry and its stock list are the <strong>database</strong>. Orders go on paper tickets on a rail, and cooks take them one by one. If the grill is busy the tickets wait, but no order is lost. That rail is a <strong>queue</strong>. A ticket nobody can read goes on a spike for the manager. That spike is a <strong>dead-letter queue</strong>.</p>
<p><strong>At a client site:</strong> a team at an insurer built a claims document assistant. The pilot with 20 users was perfect. On rollout day 2,000 claims handlers logged in. Uploads of 200-page files timed out, because the app parsed each file inside the web request. Long answers stopped half way, because the load balancer closed any connection that went quiet for a minute. Nothing was wrong with the model. The fix was plain system design: move parsing to a queue with background workers, raise the idle timeout for streaming routes, and cache the most common lookups. The second rollout was boring, which is what you want.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Six building blocks, in plain words</h4>
<p>Almost every large system is built from the same few blocks. Learn what each one is for, and most architecture drawings stop looking scary.</p>
<table><thead><tr><th>Block</th><th>What it does</th><th>In an AI system</th></tr></thead><tbody>
<tr><td>Load balancer</td><td>Shares incoming requests across many servers</td><td>Spreads chat requests across API servers and model servers</td></tr>
<tr><td>Cache</td><td>Keeps a copy of a slow result so the next ask is fast</td><td>Stores embeddings, search results and repeated answers</td></tr>
<tr><td>CDN</td><td>Serves files from a server close to the user</td><td>Delivers the web app, images and public documents</td></tr>
<tr><td>Database</td><td>Keeps data safe on disk and lets you query it</td><td>Users, chats, document records and vectors</td></tr>
<tr><td>Replica and shard</td><td>Copies of data, and slices of data</td><td>Keeps search alive when a server dies; splits a huge index</td></tr>
<tr><td>Queue</td><td>Holds jobs until a worker is free</td><td>Parses and embeds uploaded files in the background</td></tr>
</tbody></table>
<h4>Load balancer</h4>
<p>A <span class="term">load balancer</span> stands in front of a group of identical servers. Each request goes to one of them. If a server dies, the balancer stops sending it work. Users see one address and never know how many servers are behind it.</p>
<h4>Cache and CDN</h4>
<p>A <span class="term">cache</span> is a fast, small store for results you have already worked out. Reading memory takes far less time than asking a database or a model. A <span class="term">CDN</span> (content delivery network) is a cache spread around the world. It keeps copies of your files in many cities, so a user in Mumbai is not waiting on a server in Virginia.</p>
<h4>Databases</h4>
<p>A <span class="term">SQL</span> database stores rows in tables with fixed columns and lets you join tables. <span class="term">NoSQL</span> is a loose name for everything else: key-value stores, document stores and wide-column stores. A <span class="term">vector store</span> holds embeddings (lists of numbers that capture meaning) and finds the nearest ones. RAG, which means answering from retrieved documents, needs one.</p>
<h4>Replication and sharding</h4>
<p><span class="term">Replication</span> means keeping the same data on several machines, so one can fail. <span class="term">Sharding</span> means cutting the data into slices and putting each slice on a different machine, so no single machine has to hold everything.</p>
<h4>Queue</h4>
<p>A <span class="term">message queue</span> is a waiting line for jobs. One part of the system drops a message in. Another part, a <span class="term">worker</span>, picks it up later. The sender does not wait. This is called <span class="term">asynchronous</span> work, or async for short.</p>
<div class="callout tip">A quick way to place each block: if the user is waiting for it, keep it on the request path and make it fast. If the user is not waiting for it, put it on a queue.</div>
<h4>Consistency, in one picture</h4>
<p>You change your profile photo. For a few seconds a friend still sees the old one. The copies of the data did not all update at the same moment. <span class="term">Consistency</span> is about how soon every reader sees the newest write. Sometimes a short delay is fine. Sometimes, as with a bank balance or an access permission, it is not.</p>` },
    { name: 'Intermediate', body: `<h4>Load balancing: how the choice is made</h4>
<ul>
<li><strong>Round robin:</strong> take turns. Simple, and fair only when every request costs about the same.</li>
<li><strong>Least connections:</strong> send the request to the server with the fewest open connections. Better when requests last a long time.</li>
<li><strong>Weighted:</strong> bigger servers get a larger share.</li>
<li><strong>Hashing:</strong> hash the user id or IP address so the same user lands on the same server.</li>
</ul>
<p>A <span class="term">health check</span> is a small request the balancer sends every few seconds, for example to <code>/healthz</code>. A server that fails several checks in a row is taken out of the pool until it passes again. Make the check honest: a model server that is still loading its weights is not ready yet.</p>
<p><span class="term">Sticky sessions</span> pin a user to one server, usually with a cookie. They are needed only when a server keeps user state in its own memory. A better design keeps chat history in a shared store, so any server can serve any user.</p>
<div class="callout warn"><strong>Streaming needs care.</strong> An LLM answer is often streamed token by token over one long connection (server-sent events, or SSE). Three things go wrong. Round robin loads servers unevenly, because some connections last 2 seconds and others 90, so prefer least connections. A proxy that buffers the response makes the stream arrive in one lump, so turn buffering off for that route. And many balancers close a connection that is idle for about a minute, so check the idle timeout and send a small keep-alive message while the model is thinking. On deploys, let open streams finish (this is called connection draining).</div>
<h4>Caching: cache-aside and TTL</h4>
<p><span class="term">Cache-aside</span> is the most common pattern. The app looks in the cache. On a <em>hit</em> it returns the value. On a <em>miss</em> it reads the database, saves the result in the cache, and returns it. A <span class="term">TTL</span> (time to live) is how long an entry may live before it is thrown away. A short TTL gives fresher data and more misses. Redis is the usual tool. The first code block shows the pattern.</p>
<h4>Semantic cache for LLM answers</h4>
<p>An exact-match cache rarely hits for chat, because people word the same question in many ways. A <span class="term">semantic cache</span> embeds the question and returns a stored answer if an earlier question is close enough in meaning. It can save real money and time. It also has sharp risks:</p>
<ul>
<li><strong>Wrong match.</strong> "Refund limit for gold cards" and "refund limit for silver cards" look almost the same to a similarity score. The code shows this.</li>
<li><strong>Stale answer.</strong> The source document changed, and the cache still serves the old answer.</li>
<li><strong>Leak.</strong> One user gets an answer built from documents only another user may see. Always put the tenant and the permission scope in the cache key.</li>
</ul>
<p>Use it for public, slow-changing questions such as an FAQ. Keep it off for personal or account-specific answers.</p>
<h4>CDN</h4>
<p>Put static files (the web app bundle, images, public PDFs) behind a CDN. Do not cache per-user AI answers there. A CDN can still pass a stream through untouched, so check its buffering and timeout settings as well.</p>
<h4>Queues for document ingestion</h4>
<p>Parsing, chunking and embedding a large file can take minutes. So the upload API saves the file, puts a small message on a queue, and answers "accepted" at once. Workers do the slow part. A failed job is retried a few times. A job that keeps failing is moved to a <span class="term">dead-letter queue</span> (DLQ), a parking place where a person can inspect it, so one bad file does not block the line. The second code block runs this flow.</p>
<div class="callout tip"><strong>Coming from C#?</strong> In the code, <code>dict[str, tuple[float, str]]</code> is like <code>Dictionary&lt;string, (double, string)&gt;</code>, <code>str | None</code> is like <code>string?</code>, and <code>deque</code> plays the part of <code>Queue&lt;T&gt;</code>. In production .NET you would reach for <code>IDistributedCache</code> and a queue client library; the pattern is the same.</div>` },
    { name: 'Expert', body: `<h4>SQL, NoSQL and where vectors fit</h4>
<table><thead><tr><th>Store</th><th>Good at</th><th>Typical AI use</th></tr></thead><tbody>
<tr><td>SQL (PostgreSQL, SQL Server)</td><td>Joins, transactions, strict schema</td><td>Users, tenants, permissions, document records, audit trail</td></tr>
<tr><td>Key-value (Redis, DynamoDB)</td><td>Very fast lookup by one key</td><td>Sessions, rate-limit counters, caches</td></tr>
<tr><td>Document (MongoDB)</td><td>Flexible nested records</td><td>Chat transcripts, parsed document trees</td></tr>
<tr><td>Vector index</td><td>Nearest-neighbour search on embeddings</td><td>RAG retrieval</td></tr>
</tbody></table>
<p>Vectors can live inside your SQL database (the pgvector extension for PostgreSQL is a common choice) or in a dedicated vector database. Keeping them in SQL means one system to run and easy filtering by tenant and permission. A dedicated store earns its place when the index is very large or search traffic is heavy. The default to defend: start with one database, and split only when a measurement tells you to.</p>
<h4>Sharding and replication</h4>
<p>With <strong>leader-follower replication</strong>, writes go to one leader and are copied to followers that serve reads. The copy takes time. This delay is called <span class="term">replication lag</span>. A user who uploads a file and then reads from a follower may not see it yet. Fix that by reading your own writes from the leader for a short time. For sharding, pick the shard key with care. Sharding by tenant keeps one client's data together and makes isolation easy to explain. Its weak point is the one huge tenant that becomes a hot shard.</p>
<h4>Consistency and CAP in practice</h4>
<p>The <span class="term">CAP theorem</span> says that when the network splits (a <em>partition</em>), a distributed store must give up one of two things. It can stay <em>consistent</em> and refuse some requests, or stay <em>available</em> and risk serving old data. Partitions are rare but real, so the true question is what each feature should do on a bad day. On a good day the trade is latency against consistency.</p>
<ul>
<li><strong>Choose consistency</strong> for permissions, billing and "delete this document". A removed permission must take effect at once.</li>
<li><strong>Choose availability</strong> (eventual consistency) for the search index, analytics and feeds. A new file that becomes searchable 30 seconds late is fine, if you say so.</li>
</ul>
<h4>Queues: the fine print</h4>
<p>Most queues promise <span class="term">at-least-once</span> delivery, so a message can arrive twice. Workers must be <span class="term">idempotent</span>: doing the same job twice gives the same result as doing it once. Use a stable document id and "insert or replace" for chunks. Retry with a growing delay, and send errors that can never succeed (a corrupt file) straight to the DLQ. Put an alarm on DLQ size and on queue depth. In an <span class="term">event-driven</span> design, services publish events such as "document.uploaded" and other services react. This keeps services apart, but the flow is harder to trace, so pass a correlation id along with every event.</p>
<div class="callout idea">Failure modes interviewers like: a cache stampede (a hot key expires and a thousand requests hit the database at once), a poison message that crashes every worker that takes it, and a "ready" health check on a model server that has not finished loading.</div>
<h4>In front of the client</h4>
<p>A client architect will ask: "What happens at peak, and what happens when one part dies?" Do not answer with product names. Walk the request path on one drawing and give each box a number and a failure story. Bring these:</p>
<ul>
<li><strong>Peak load you designed for</strong>, in requests per second and tokens per minute, and the load test that proves it.</li>
<li><strong>p95 latency</strong> (95 of 100 requests are faster than this), split into retrieval time, time to first token and total time.</li>
<li><strong>Freshness:</strong> "a new document is searchable within N minutes", measured from queue age.</li>
<li><strong>Cache hit rate</strong> and the rule for what is never cached.</li>
<li><strong>The DLQ count</strong> and who looks at it each morning.</li>
</ul>
<p>Say your consistency choices out loud: "Permissions are checked against the leader on every request. The index is eventually consistent, up to one minute behind." Clients trust a clear limit more than a vague promise.</p>` }
  ],
  flow: {
    title: 'One question through a RAG service',
    steps: [
      { title: 'Arrive', desc: 'The request reaches the load balancer, which picks a healthy API server using least connections.' },
      { title: 'Check limits and cache', desc: 'The server checks who the user is, then looks for a cached answer keyed by tenant and permission scope.' },
      { title: 'Retrieve', desc: 'On a miss it embeds the question and asks the vector index for the nearest chunks the user is allowed to see.' },
      { title: 'Generate', desc: 'Chunks and question go to the model. Tokens stream back over one long connection.' },
      { title: 'Save', desc: 'The chat turn is written to the database. The answer goes into the cache with a TTL if it is safe to share.' },
      { title: 'Ingest in the background', desc: 'Meanwhile, uploaded files wait on a queue. Workers parse, chunk and embed them without slowing any chat.' },
      { title: 'Park failures', desc: 'A file that fails three times moves to the dead-letter queue, an alarm fires, and a person takes a look.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Cache-aside with TTL, and a semantic cache sketch (runs as is, similarity is a stub)', code: `import time

class TTLCache:
    """Cache-aside helper. Every entry expires ttl_seconds after it is set."""
    def __init__(self, ttl_seconds: float, clock=time.monotonic):
        self.ttl = ttl_seconds
        self.clock = clock                      # passed in so tests can fake time
        self.store: dict[str, tuple[float, str]] = {}   # key -> (expires_at, value)

    def get(self, key: str) -> str | None:
        hit = self.store.get(key)
        if hit is None:
            return None
        expires_at, value = hit
        if self.clock() >= expires_at:          # too old: treat it as a miss
            del self.store[key]
            return None
        return value

    def set(self, key: str, value: str) -> None:
        self.store[key] = (self.clock() + self.ttl, value)

def slow_db_lookup(doc_id: str) -> str:
    return "text of " + doc_id                  # stands in for a slow database call

def get_document(cache: TTLCache, doc_id: str) -> tuple[str, str]:
    value = cache.get(doc_id)                   # 1. look in the cache first
    if value is not None:
        return value, "hit"
    value = slow_db_lookup(doc_id)              # 2. miss: read the source of truth
    cache.set(doc_id, value)                    # 3. save it for the next caller
    return value, "miss"

def similarity(a: str, b: str) -> float:
    """STUB: share of words in common. A real system compares embedding vectors."""
    wa, wb = set(a.lower().split()), set(b.lower().split())
    return len(wa & wb) / len(wa | wb)

class SemanticCache:
    """Returns a stored LLM answer when a new question is close enough to an old one."""
    def __init__(self, threshold: float):
        self.threshold = threshold
        self.entries: list[tuple[str, str, str]] = []   # (tenant, question, answer)

    def get(self, tenant: str, question: str) -> str | None:
        best_score, best_answer = 0.0, None
        for owner, old_question, answer in self.entries:
            if owner != tenant:                 # never share answers across tenants
                continue
            score = similarity(question, old_question)
            if score > best_score:
                best_score, best_answer = score, answer
        return best_answer if best_score >= self.threshold else None

    def set(self, tenant: str, question: str, answer: str) -> None:
        self.entries.append((tenant, question, answer))

fake_now = [0.0]
cache = TTLCache(ttl_seconds=60, clock=lambda: fake_now[0])
print(get_document(cache, "doc-7")[1])    # miss
print(get_document(cache, "doc-7")[1])    # hit
fake_now[0] = 61.0                        # 61 seconds later the entry has expired
print(get_document(cache, "doc-7")[1])    # miss

sem = SemanticCache(threshold=0.75)
sem.set("bank-a", "what is the refund limit for gold cards", "Gold: 500 per month")
print(sem.get("bank-a", "what is the refund limit for gold cards please"))  # Gold: 500 per month
print(sem.get("bank-b", "what is the refund limit for gold cards"))         # None (other tenant)
# The risk: one changed word, same shape of sentence, score 0.78, WRONG answer served.
print(sem.get("bank-a", "what is the refund limit for silver cards"))       # Gold: 500 per month` },
    { lang: 'python', title: 'Async document ingestion: a queue worker with retries and a dead-letter list (runs as is)', code: `from collections import deque

MAX_ATTEMPTS = 3

def parse_and_index(msg: dict) -> int:
    """Pretend to parse, chunk and embed one file. Returns the number of chunks."""
    if msg["name"].endswith(".corrupt"):
        raise ValueError("file cannot be parsed")       # will never succeed
    if msg["name"] == "scan.pdf" and msg["attempts"] < 2:
        raise TimeoutError("OCR service timed out")     # fails once, then works
    return 10 + len(msg["name"])

def run_worker(queue: deque, dead_letters: list, done: dict) -> None:
    while queue:
        msg = queue.popleft()
        if msg["id"] in done:               # idempotent: a repeated message does no harm
            print("skip ", msg["name"], "(already indexed)")
            continue
        msg["attempts"] += 1
        try:
            done[msg["id"]] = parse_and_index(msg)
            print("ok   ", msg["name"], "on attempt", msg["attempts"])
        except Exception as err:
            if msg["attempts"] >= MAX_ATTEMPTS:
                # Stop retrying. Park it where a human can look at it.
                dead_letters.append({"id": msg["id"], "name": msg["name"], "error": str(err)})
                print("DEAD ", msg["name"], "after", msg["attempts"], "attempts")
            else:
                queue.append(msg)           # back of the line (a real queue adds a delay)
                print("retry", msg["name"], "-", err)

# The upload API only does this: save the file, put a small message on the queue,
# and answer the user at once with "accepted". The slow work happens here, later.
queue = deque()
for name in ["policy.pdf", "scan.pdf", "broken.corrupt", "policy.pdf"]:
    doc_id = "doc-" + name                  # same file -> same id -> safe to repeat
    queue.append({"id": doc_id, "name": name, "attempts": 0})

dead_letters: list = []
done: dict = {}
run_worker(queue, dead_letters, done)
print("indexed:", sorted(done))
print("dead-letter list:", dead_letters)
# Prints, in order:
#   ok    policy.pdf on attempt 1
#   retry scan.pdf - OCR service timed out
#   retry broken.corrupt - file cannot be parsed
#   skip  policy.pdf (already indexed)
#   ok    scan.pdf on attempt 2
#   retry broken.corrupt - file cannot be parsed
#   DEAD  broken.corrupt after 3 attempts
#   indexed: ['doc-policy.pdf', 'doc-scan.pdf']
#   dead-letter list: [{'id': 'doc-broken.corrupt', 'name': 'broken.corrupt',
#                       'error': 'file cannot be parsed'}]` },
    { lang: 'text', title: 'Reference architecture for a RAG service', code: `                        Users (browser, Teams, mobile)
                                   |
                      [ CDN ]  static web app, images
                                   |
                   [ Load balancer ]  least connections, health checks,
                                   |  long idle timeout on streaming routes
              +--------------------+--------------------+
              |                                         |
        [ API server 1 ]        ...             [ API server N ]     (stateless)
              |
   +----------+-----------+-------------+----------------+
   |                      |             |                |
[ Redis ]           [ SQL database ]  [ Vector index ]  [ Model endpoint ]
 cache, sessions,    users, tenants,   chunks +          hosted API or
 rate-limit counts   permissions,      embeddings,       own GPU servers
 (TTL on all keys)   chats, doc rows   filter by tenant  (streams tokens)
                     leader + replicas

Upload path (async):
  API server --> [ Object storage ] raw file
             --> [ Queue ] message: {doc_id, tenant, path}
                     |
              [ Ingestion workers ]  parse -> chunk -> embed -> write
                     |                                   |
              on 3 failures                     SQL doc row = "ready"
                     v                           + vectors in the index
           [ Dead-letter queue ] --> alarm --> a person checks

Consistency choices to say out loud:
  permissions, deletes   -> read from the SQL leader (strong)
  search index           -> eventual, new files visible within N minutes
  cache                  -> never holds per-user answers without a scope key` }
  ],
  pitfalls: [
    `Doing slow work inside the web request. Parsing and embedding a big file there causes timeouts. Accept the upload, queue the job, and show a status.`,
    `Leaving default timeouts and buffering on streaming routes. Answers get cut off or arrive in one lump. Test a 90-second answer through every proxy in the path.`,
    `Using a semantic cache for personal or permission-bound answers. A near match can serve one user's answer to another. Scope the key by tenant and permission, or do not cache.`,
    `Workers that are not idempotent. Queues deliver some messages twice, so a file ends up with double chunks. Use a stable document id and replace, do not append.`,
    `Retrying forever with no dead-letter queue. One corrupt file loops for days and blocks other jobs. Cap the attempts and park the failure.`,
    `Adding a separate database for every need on day one. Each extra system is one more thing to secure, back up and explain to the client. Start small and split when a number says so.`
  ],
  quiz: [
    { q: 'A chat API streams answers that last from 2 to 90 seconds. Which load balancing choice fits best?', options: ['Round robin, because every request costs the same', 'Least connections, because requests differ a lot in length', 'Sticky sessions, because streams must return to one server', 'Random choice, because it avoids any need for health checks'], answer: 1, why: 'When connections last very different times, taking turns loads servers unevenly. Least connections looks at what each server is doing right now.' },
    { q: 'In cache-aside, what does the app do on a cache miss?', options: ['Returns an error and asks the user to try again in a moment', 'Waits until another request has filled the cache entry', 'Reads the source of truth, saves the result, and returns it', 'Writes an empty value so the next read becomes a cache hit'], answer: 2, why: 'On a miss the app goes to the database (or model), saves the result in the cache with a TTL, and returns it.' },
    { q: 'Which is the most serious risk of a semantic cache in a multi-tenant assistant?', options: ['It uses a little more memory than an exact-match cache would', 'It can only hold answers that are shorter than one sentence', 'It makes every first request slower than a call with no cache', 'It may serve an answer built from data the asker may not see'], answer: 3, why: 'A near match can cross a tenant or permission line unless the key includes that scope. Memory and speed costs are small next to a data leak.' },
    { q: 'An upload API must handle 300-page files. What should it do when a file arrives?', options: ['Store the file, queue a job, and reply at once with a status id', 'Parse and embed the file first, then reply when all is indexed', 'Reject any file that cannot be parsed in under thirty seconds', 'Send the file to the model directly and skip the index entirely'], answer: 0, why: 'Slow work belongs on a queue. The user gets a fast reply and can check the status while workers do the parsing and embedding.' },
    { q: 'A network split cuts the permissions database leader off from some servers. What should a permission check on those servers do?', options: ['Allow all requests until the network is whole again', 'Use the answer that the semantic cache thinks is closest', 'Refuse or fail the request instead of trusting old data', 'Skip the check, since retrieval filters by tenant anyway'], answer: 2, why: 'For permissions you choose consistency over availability. Serving from stale data could show a document to someone whose access was removed.' },
    { q: 'Why must an ingestion worker be idempotent?', options: ['Because queues deliver messages in a random order every time', 'Because the same message can be delivered more than once', 'Because the dead-letter queue only accepts idempotent jobs', 'Because embedding models return new vectors on each call'], answer: 1, why: 'At-least-once delivery means duplicates happen. Doing the job twice must leave the same result as doing it once.' }
  ],
  takeaways: [
    `An AI system is a normal distributed system around a model. Most outages come from the normal parts.`,
    `Streaming changes load balancing: prefer least connections, switch off buffering, check idle timeouts, drain connections on deploy.`,
    `Cache-aside with a TTL is the default. A semantic cache saves money but can serve wrong, stale or leaked answers, so scope it tightly.`,
    `Keep users, permissions and document records in SQL. Put vectors in the same database until size or load forces a dedicated store.`,
    `CAP in practice is a per-feature choice: consistency for permissions and deletes, eventual consistency for the search index.`,
    `Slow work goes on a queue with idempotent workers, capped retries and a dead-letter queue that someone watches.`
  ],
  interview: [
    { q: 'Design the high-level architecture of a document question-answering service.', a: `<p>Start with requirements: who uses it, how many, how fresh the documents must be, and what must never leak. Then draw two paths. The <strong>query path</strong>: load balancer, stateless API servers, permission check, cache lookup, vector retrieval with a tenant filter, model call with streaming, save the turn. The <strong>ingestion path</strong>: upload to object storage, message on a queue, workers that parse, chunk and embed, a dead-letter queue for failures. Name the consistency choice for each store and finish with the numbers you would measure: p95 latency, freshness and cost per question.</p>` },
    { q: 'When would you not use a semantic cache?', a: `<p>When answers depend on who is asking (account data, permission-bound documents), when the source changes often, or when a wrong answer is costly, as in medical or financial guidance. In those cases a near match is a risk with little gain. Use it for public, stable questions, with the tenant in the key, a TTL, and a way to clear entries when a source document changes.</p>` },
    { q: 'How do you choose between SQL with a vector extension and a dedicated vector database?', a: `<p>Start from operations and filtering. One database means one backup, one security review, and filters on tenant and permission in the same query. Move to a dedicated store when the index grows past what the database serves within your latency target, or when search load starts to hurt transactional work. Decide with a load test on real data, not on a feature list.</p>` },
    { q: 'Explain CAP to a non-specialist and say what you chose.', a: `<p>If the link between two data centres breaks, each side must either stop answering or risk answering with old data. You cannot have both. I choose per feature. Permission checks stop and show an error, because a wrong "yes" is a breach. Search keeps answering from its last copy, because a slightly old index is only a small inconvenience.</p>` }
  ],
  checklist: [
    `Draw the query path and the ingestion path as two separate flows on one page`,
    `Set idle timeouts and buffering for every proxy on the streaming route, then test a 90-second answer`,
    `Add an honest health check that fails while the model or index is still loading`,
    `Write down what is cached, its TTL, its key scope, and what is never cached`,
    `Move parsing and embedding to a queue and return a status id from the upload API`,
    `Make workers idempotent with a stable document id and insert-or-replace writes`,
    `Cap retries, add a dead-letter queue, and alarm on its size and on queue age`,
    `State the consistency choice for permissions, deletes and the search index`,
    `Load test at the agreed peak and record p95 latency and freshness`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-el-capacity — Resilience & Capacity                             */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-el-capacity'] = {
  hook: `A model API slows down for ten minutes. Whether your app has a small hiccup or a three-hour outage depends on four small pieces of code you wrote months before.`,
  intro: `<p>Two questions decide whether a system survives real use. First: <em>what does it do when something it depends on is slow or down?</em> That is <span class="term">resilience</span>. Second: <em>how big must it be to carry the load?</em> That is <span class="term">capacity</span>.</p>
<p>For resilience you will learn five guards: <strong>rate limiting</strong> (how much each caller may use), <strong>timeouts</strong> (how long you wait), <strong>retries</strong> with backoff and jitter (how you try again without making things worse), <strong>circuit breakers</strong> (when you stop trying for a while), and <strong>bulkheads</strong> (how you stop one failure from sinking everything).</p>
<p>For capacity you will learn the step-by-step sum that interviewers and client architects expect: from daily users to requests per second, then storage, bandwidth, and the numbers that are special to AI systems: tokens per second, embedding storage and GPU count.</p>
<p>LLM apps make both topics sharper. A model call is slow, costs money per token, and the provider limits you by tokens as well as by requests. A careless retry loop can burn through a day's quota in minutes.</p>`,
  realLife: {
    title: 'The fuse box and the party budget',
    body: `<p>Your house has a fuse box. When a faulty kettle draws too much power, one fuse trips and the kitchen sockets go off. The rest of the house stays on, and the wires do not catch fire. After you unplug the kettle, you flip the switch back. A <strong>circuit breaker</strong> in software does the same job, and separate circuits per room are <strong>bulkheads</strong>. Capacity planning is like planning food for a party: you guess the guests, the slices per guest, and add extra for the hungry hour. You say your guesses out loud so someone can correct them.</p>
<p><strong>At a client site:</strong> a bank ran an internal assistant for 6,000 staff. One afternoon the model provider answered slowly. Each layer of the bank's app retried three times: the web app, the API, and the model client. One slow call became up to 27 calls. The assistant hit its tokens-per-minute limit, every user got errors, and the outage lasted long after the provider had recovered. The fix was not a bigger quota. It was retries in one layer only, with backoff and jitter, a circuit breaker with a clear "busy, try again shortly" message, and a per-user token limit. The team also brought a one-page capacity estimate to the next review, so the quota request was based on a sum and not on a feeling.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Five guards, in pictures</h4>
<table><thead><tr><th>Guard</th><th>Picture</th><th>What it protects</th></tr></thead><tbody>
<tr><td>Rate limit</td><td>A ticket gate that lets in so many people per minute</td><td>Your service and your budget from any one heavy caller</td></tr>
<tr><td>Timeout</td><td>Hanging up after the phone rings 20 seconds</td><td>Your threads and connections from waiting forever</td></tr>
<tr><td>Retry</td><td>Calling back a little later, not at once</td><td>Users from short, passing faults</td></tr>
<tr><td>Circuit breaker</td><td>A fuse that trips and is reset later</td><td>A sick dependency from more load, and you from slow failures</td></tr>
<tr><td>Bulkhead</td><td>Walls inside a ship, so one leak floods one room</td><td>Healthy features from a broken one</td></tr>
</tbody></table>
<h4>Why "just try again" is dangerous</h4>
<p>A <span class="term">retry</span> means sending a failed request again. One retry by one user is harmless. But when a service is slow, <em>every</em> caller fails at the same time, and every caller retries at the same time. The sick service now gets double or triple its normal load at the worst moment. This is a <span class="term">retry storm</span>. Good retries wait longer each time (<span class="term">backoff</span>) and add a random wait (<span class="term">jitter</span>) so callers do not all come back together.</p>
<h4>What capacity estimation is</h4>
<p><span class="term">Capacity estimation</span> is a rough sum, done on paper, that tells you how big a system must be. It is sometimes called a back-of-the-envelope estimate. You do not need exact numbers. You need the right size class: is it 10 requests per second or 10,000? Is it 50 gigabytes or 50 terabytes? The answer changes the whole design.</p>
<p>The key unit is <span class="term">QPS</span>, queries per second, also written RPS for requests per second. There are 86,400 seconds in a day. For quick sums, people round that to 100,000.</p>
<div class="callout tip">A handy shortcut: 1 million requests per day is about 12 per second. So 400,000 per day is about 5 per second, and 100 million per day is about 1,200 per second.</div>
<h4>Average and peak</h4>
<p>Traffic is not flat. An office tool is busy at 9 am and quiet at night. You size for the <span class="term">peak</span>, the busiest moment, not the average. A common first guess is that peak is 2 to 5 times the average. Ask the client for their real pattern as soon as you can.</p>
<h4>What is different for AI</h4>
<p>Normal web apps count requests. LLM apps must also count <span class="term">tokens</span>, the small pieces of text a model reads and writes. Providers set limits in tokens per minute, you pay per token, and a GPU can only produce so many tokens per second. One user who pastes a 100-page document uses more capacity than a hundred users who ask short questions.</p>` },
    { name: 'Intermediate', body: `<h4>Rate limiting algorithms</h4>
<table><thead><tr><th>Algorithm</th><th>How it works</th><th>Watch out</th></tr></thead><tbody>
<tr><td>Fixed window</td><td>Count requests per clock minute</td><td>A burst at the end of one minute plus the start of the next gives double the limit</td></tr>
<tr><td>Sliding window log</td><td>Keep the time of each request; count those in the last 60 seconds</td><td>Exact, but stores one entry per request</td></tr>
<tr><td>Sliding window counter</td><td>Blend this window's count with a share of the last window's</td><td>Close to exact, very little memory</td></tr>
<tr><td>Token bucket</td><td>A bucket refills at a steady rate; each request takes a token</td><td>Allows short bursts up to the bucket size, by design</td></tr>
</tbody></table>
<p>The <span class="term">token bucket</span> is the most used, because it needs two numbers per caller (tokens left, last refill time) and it allows a small burst. Do not mix up its "tokens" with LLM tokens. In a real system the counters live in a shared store such as Redis, so every API server sees the same count. A refused request gets HTTP status <code>429 Too Many Requests</code>, with a <code>Retry-After</code> header that says how long to wait.</p>
<h4>Limit by tokens, not only by requests</h4>
<p>Model providers usually publish two kinds of limit: requests per minute and tokens per minute. Your own limits should mirror that. Keep one bucket for calls and one for LLM tokens per user or per tenant. Estimate the cost before the call (prompt tokens plus the maximum output), and correct it afterwards with the real usage the API reports. The first code block does the two-bucket check.</p>
<h4>Retries done right</h4>
<ul>
<li><strong>Retry only what can succeed later:</strong> timeouts, 429 and 5xx errors. A 400 "bad request" will fail every time.</li>
<li><strong>Exponential backoff:</strong> wait 1 second, then 2, then 4, up to a cap.</li>
<li><strong>Jitter:</strong> wait a random time between zero and that value, so callers spread out.</li>
<li><strong>A small cap:</strong> 2 or 3 attempts. Respect <code>Retry-After</code> when the server sends it.</li>
<li><strong>One layer only:</strong> if three layers each try 3 times, one user action becomes 27 calls.</li>
</ul>
<h4>Circuit breaker states</h4>
<ul>
<li><strong>Closed:</strong> calls pass. Failures are counted.</li>
<li><strong>Open:</strong> after too many failures, calls are refused at once for a rest period. The user gets a fast fallback instead of a slow error.</li>
<li><strong>Half-open:</strong> after the rest, one trial call is let through. Success closes the circuit. Failure opens it again.</li>
</ul>
<h4>Timeouts and bulkheads</h4>
<p>Every network call needs a timeout. For streaming, set two: time to first token, and total time. A <span class="term">bulkhead</span> gives each dependency or tenant its own limited pool (connections, worker slots, concurrency). If document ingestion hangs, it can use up only its own slots, and chat keeps working.</p>
<div class="callout tip"><strong>Coming from C#?</strong> In .NET you would use the Polly library for retry, circuit breaker and timeout policies, and <code>System.Threading.RateLimiting</code> has a <code>TokenBucketRateLimiter</code>. In Python, the <code>tenacity</code> library is a common choice for retries. The classes in the code tab show what those libraries do inside.</div>` },
    { name: 'Expert', body: `<h4>Capacity estimation, step by step</h4>
<p>Worked example: a document assistant for a client. Say each assumption out loud before you use it.</p>
<ol>
<li><strong>Users to requests.</strong> 50,000 daily users × 8 questions = 400,000 requests per day.</li>
<li><strong>Average QPS.</strong> 400,000 ÷ 86,400 ≈ 4.6 per second.</li>
<li><strong>Peak QPS.</strong> Office traffic bunches up. Assume peak = 3 × average ≈ 14 per second.</li>
<li><strong>Tokens.</strong> Each request sends about 3,000 input tokens (system prompt, retrieved chunks, question) and gets 400 back. At peak: 14 × 3,000 ≈ 42,000 input tokens per second, and about 5,600 output tokens per second. Per minute that is about 2.5 million input tokens. Compare this with the provider's tokens-per-minute quota. Per day it is 400,000 × 3,400 ≈ 1.36 billion tokens, which you multiply by the current price list.</li>
<li><strong>Storage.</strong> 20,000 new documents per day × 0.5 MB ≈ 10 GB per day, about 3.5 TB per year, before replicas and backups.</li>
<li><strong>Embedding storage.</strong> 40 chunks per document gives 800,000 vectors per day. A 1,024-dimension vector of 4-byte floats is about 4 KB. That is about 3 GB per day and about 1.1 TB per year, before index overhead. Approximate-search indexes often need much of this in memory, so this number drives the server size.</li>
<li><strong>Bandwidth.</strong> 10 GB of uploads per day is under 1 megabit per second on average. Text answers are tiny. Bandwidth matters for video, not here. Say so and move on.</li>
<li><strong>GPUs</strong> (only if you host the model). GPUs = peak output tokens per second ÷ tokens per second one GPU gives <em>in your own load test</em>, rounded up, plus one spare. If a test showed 1,500, then 5,600 ÷ 1,500 → 4, plus a spare = 5.</li>
</ol>
<p>The third code block is this sum as a calculator, so you can change one assumption and see the rest move.</p>
<div class="callout warn">Never quote a tokens-per-second figure for a GPU from memory. It changes with the model, the hardware, the batch size and the prompt length. Measure it, or label it clearly as a placeholder.</div>
<h4>Trade-offs and failure modes</h4>
<ul>
<li><strong>Retry amplification.</strong> Use a retry budget: for example, retries may add at most 10% extra calls. Past that, fail fast.</li>
<li><strong>Deadlines.</strong> Pass the remaining time down the call chain. A service should not start a 20-second model call when the user's request has 2 seconds left.</li>
<li><strong>Breaker scope.</strong> One breaker per dependency and region. A single global breaker turns one bad region into a full outage.</li>
<li><strong>Load shedding.</strong> When the queue is full, refuse new low-priority work early. A quick "busy" is kinder than a 60-second wait that ends in an error.</li>
<li><strong>Fairness.</strong> Per-tenant limits stop one team's batch job from starving everyone else.</li>
</ul>
<h4>In front of the client</h4>
<p>In an interview or a client design review, the question is: "How did you size this, and what happens when the model provider has a bad hour?" Bring one page with three parts:</p>
<ul>
<li><strong>The assumption table</strong>, each line marked "from client data" or "our guess". Ask them to correct the guesses. A wrong sum with stated assumptions is easy to fix. A right sum with hidden assumptions cannot be checked.</li>
<li><strong>The peak numbers:</strong> QPS, tokens per minute against the quota, storage per year, and the headroom you kept (for example 30%).</li>
<li><strong>The bad-hour plan:</strong> timeout values, retry cap, breaker thresholds, the message users see, and the result of a test where you made the dependency fail on purpose.</li>
</ul>
<p>Expect "what if usage doubles?". Answer by pointing at the line of the table that breaks first, usually the token quota or the vector index memory, and say what you would do about it.</p>` }
  ],
  flow: {
    title: 'A model call that defends itself',
    steps: [
      { title: 'Check the rate limit', desc: 'Two token buckets are checked: calls per second and LLM tokens per minute. If either is empty, reply 429 with a wait time.' },
      { title: 'Ask the circuit breaker', desc: 'If the breaker for this model endpoint is open, skip the call and return the fallback at once.' },
      { title: 'Call with a timeout', desc: 'Send the request with a limit on time to first token and on total time, inside the bulkhead for this dependency.' },
      { title: 'Classify the failure', desc: 'A timeout, 429 or 5xx can be retried, and the breaker counts it. A 400 is your own mistake: fail at once and do not retry.' },
      { title: 'Back off with jitter', desc: 'Wait a random time up to 1, 2, then 4 seconds. Stop after the cap. Only this layer retries.' },
      { title: 'Trip or recover', desc: 'Too many failures open the breaker. After the rest period one trial call decides whether it closes again.' },
      { title: 'Record real usage', desc: 'On success, correct the token bucket with the usage the API reports and log latency for the capacity sheet.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Token bucket, with a second bucket for LLM tokens (runs as is)', code: `import time

class TokenBucket:
    """A bucket holds up to 'capacity' tokens and refills at 'rate' tokens per second.
    Each request must take tokens out. An empty bucket means: rejected (HTTP 429)."""
    def __init__(self, rate: float, capacity: float, clock=time.monotonic):
        self.rate = rate
        self.capacity = capacity
        self.clock = clock
        self.tokens = capacity              # start full, so a short burst is allowed
        self.last = clock()

    def _refill(self) -> None:
        now = self.clock()
        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)
        self.last = now

    def has(self, cost: float) -> bool:
        self._refill()
        return self.tokens >= cost

    def take(self, cost: float) -> None:
        self.tokens -= cost

    def wait_seconds(self, cost: float) -> float:
        """How long until 'cost' tokens are there. Send it as a Retry-After hint."""
        self._refill()
        return max(0.0, (cost - self.tokens) / self.rate)

def admit(requests: TokenBucket, llm_tokens: TokenBucket, estimated_tokens: int) -> bool:
    """LLM apps need two limits: calls per second AND model tokens per minute.
    Check both first, then take from both, so a refusal costs the user nothing."""
    if requests.has(1) and llm_tokens.has(estimated_tokens):
        requests.take(1)
        llm_tokens.take(estimated_tokens)
        return True
    return False

now = [0.0]                                 # a fake clock we can move by hand
clock = lambda: now[0]
per_user_requests = TokenBucket(rate=1.0, capacity=3, clock=clock)            # 1 per second, burst 3
per_user_tokens = TokenBucket(rate=6000 / 60, capacity=6000, clock=clock)     # 6,000 tokens per minute

print([admit(per_user_requests, per_user_tokens, 500) for _ in range(5)])
# [True, True, True, False, False]   the burst of 3 is used up
now[0] = 2.0                                # two seconds pass: 2 request tokens come back
print(admit(per_user_requests, per_user_tokens, 500))     # True
print(admit(per_user_requests, per_user_tokens, 5000))    # False: only about 4,200 model tokens left
print(round(per_user_tokens.wait_seconds(5000), 1))       # 8.0 seconds until that big call fits` },
    { lang: 'python', title: 'Circuit breaker: closed, open, half-open (runs as is)', code: `import time

class CircuitOpenError(Exception):
    """Raised when the breaker refuses to call the dependency at all."""

class CircuitBreaker:
    def __init__(self, failure_threshold: int = 3, reset_timeout: float = 30.0,
                 clock=time.monotonic):
        self.failure_threshold = failure_threshold
        self.reset_timeout = reset_timeout
        self.clock = clock
        self.state = "closed"               # closed = calls flow as normal
        self.failures = 0
        self.opened_at = 0.0

    def call(self, fn, *args):
        if self.state == "open":
            if self.clock() - self.opened_at < self.reset_timeout:
                raise CircuitOpenError("failing fast, dependency is resting")
            self.state = "half-open"        # time is up: let one trial call through
        try:
            result = fn(*args)
        except Exception:
            self._on_failure()
            raise
        self._on_success()
        return result

    def _on_success(self) -> None:
        self.failures = 0
        self.state = "closed"

    def _on_failure(self) -> None:
        self.failures += 1
        # A failed trial call, or too many failures in a row, opens the circuit.
        if self.state == "half-open" or self.failures >= self.failure_threshold:
            self.state = "open"
            self.opened_at = self.clock()

now = [0.0]
healthy = [False]

def call_model(prompt: str) -> str:
    if not healthy[0]:
        raise TimeoutError("model API timed out")
    return "answer to " + prompt

breaker = CircuitBreaker(failure_threshold=3, reset_timeout=30.0, clock=lambda: now[0])

def attempt() -> str:
    try:
        return breaker.call(call_model, "hi")
    except CircuitOpenError:
        return "fallback (no call made)"
    except TimeoutError:
        return "failed (call made)"

print([attempt() for _ in range(4)], breaker.state)
# 3 x 'failed (call made)', then 'fallback (no call made)'. State: open
now[0] = 31.0                               # the rest time has passed
print(attempt(), breaker.state)             # failed (call made) open   <- trial failed, open again
now[0] = 62.0
healthy[0] = True                           # the provider has recovered
print(attempt(), breaker.state)             # answer to hi closed` },
    { lang: 'python', title: 'Capacity calculator for a document assistant (runs as is)', code: `SECONDS_PER_DAY = 86_400

def estimate(a: dict) -> dict:
    requests_per_day = a["daily_users"] * a["questions_per_user"]
    avg_qps = requests_per_day / SECONDS_PER_DAY
    peak_qps = avg_qps * a["peak_factor"]

    raw_gb_day = a["docs_per_day"] * a["avg_doc_mb"] / 1024
    vectors_day = a["docs_per_day"] * a["chunks_per_doc"]
    # one vector = dims x 4 bytes (float32). Index overhead comes on top of this.
    vector_gb_day = vectors_day * a["embedding_dims"] * 4 / 1024**3

    in_tok_s = peak_qps * a["input_tokens"]
    out_tok_s = peak_qps * a["output_tokens"]
    # GPUs only matter if you host the model yourself. Round up, then add spares.
    gpus = -(-out_tok_s // a["gpu_output_tokens_per_sec"])       # ceiling division

    upload_mbps = raw_gb_day * 1024 * 8 / SECONDS_PER_DAY        # megabits per second
    answer_mbps = peak_qps * a["answer_kb"] * 8 / 1024
    return {
        "requests per day": requests_per_day,
        "average QPS": round(avg_qps, 1),
        "peak QPS": round(peak_qps, 1),
        "raw documents, GB per day": round(raw_gb_day, 1),
        "raw documents, TB per year": round(raw_gb_day * 365 / 1024, 2),
        "new vectors per day": vectors_day,
        "embeddings, GB per day": round(vector_gb_day, 2),
        "embeddings, TB per year": round(vector_gb_day * 365 / 1024, 2),
        "input tokens per second at peak": round(in_tok_s),
        "output tokens per second at peak": round(out_tok_s),
        "GPUs at peak (self-hosted)": int(gpus),
        "upload bandwidth, Mbps average": round(upload_mbps, 2),
        "answer bandwidth, Mbps at peak": round(answer_mbps, 2),
    }

# Every number below is an ASSUMPTION. Say each one out loud and replace it
# with the client's real figure as soon as you have it.
assumptions = {
    "daily_users": 50_000,
    "questions_per_user": 8,
    "peak_factor": 3,               # busiest hour compared with the average
    "docs_per_day": 20_000,
    "avg_doc_mb": 0.5,
    "chunks_per_doc": 40,
    "embedding_dims": 1024,
    "input_tokens": 3_000,          # system prompt + retrieved chunks + question
    "output_tokens": 400,
    "answer_kb": 2,
    "gpu_output_tokens_per_sec": 1_500,   # MEASURE this in your own load test
}

for name, value in estimate(assumptions).items():
    print(name + ":", value)
# requests per day: 400000 | average QPS: 4.6 | peak QPS: 13.9
# raw documents: 9.8 GB per day, 3.48 TB per year
# embeddings: 800000 new vectors, 3.05 GB per day, 1.09 TB per year
# tokens per second at peak: 41667 in, 5556 out | GPUs at peak: 4
# bandwidth: 0.93 Mbps uploads (average), 0.22 Mbps answers (peak)` }
  ],
  pitfalls: [
    `Retrying in every layer. Three layers with three attempts each turn one request into 27. Pick one layer to own retries and make the others fail fast.`,
    `Retrying at once with no jitter. All clients come back at the same instant and knock the service down again. Add backoff and a random wait.`,
    `Limiting only requests for an LLM app. One user with huge prompts can use the whole tokens-per-minute quota. Keep a token budget per user or tenant as well.`,
    `Sizing for the average. The system then fails every morning at 9. Size for the peak and keep headroom.`,
    `Hiding assumptions in a capacity estimate. Nobody can correct what they cannot see. List each assumption and mark where it came from.`,
    `No timeout on model calls. A hung call holds a connection and a worker until everything is stuck. Set limits for first token and for total time.`
  ],
  quiz: [
    { q: 'Why add jitter (a random wait) to retry backoff?', options: ['It makes each single retry finish faster than before', 'It stops many clients from retrying at the same time', 'It hides the retry from the rate limiter on the server', 'It lets a client skip the wait when the queue is short'], answer: 1, why: 'Without jitter, clients that failed together retry together and hit the service in waves. A random wait spreads them out.' },
    { q: 'A circuit breaker is open and its rest period has just ended. What happens to the next call?', options: ['It is refused, and the full rest period starts once more', 'It passes, and the breaker closes before the result', 'It passes as a trial, and its result decides the state', 'It is queued until ten further calls are also waiting'], answer: 2, why: 'That is the half-open state: one trial call goes through. Success closes the circuit, failure opens it again.' },
    { q: 'A system gets 2 million requests per day. Peak is 4 times the average. About what peak QPS should you design for?', options: ['About 23 per second', 'About 92 per second', 'About 230 per second', 'About 920 per second'], answer: 1, why: '2,000,000 ÷ 86,400 is about 23 per second on average. Four times that is about 92 per second.' },
    { q: 'Why does an LLM app need a limit on tokens as well as on requests?', options: ['Because a single request can be tiny or very large in cost', 'Because token limits replace the need for any timeouts', 'Because providers bill by request and never by token', 'Because tokens are counted only for streamed responses'], answer: 0, why: 'Requests differ hugely in size. Providers limit and bill by tokens, so one giant prompt can use the capacity of hundreds of small ones.' },
    { q: 'Which error is the best candidate for an automatic retry?', options: ['400 Bad Request, as the body may fix itself later', '401 Unauthorized, as the key may start to work', '404 Not Found, as the path may appear on retry', '503 Service Unavailable, as the fault may pass'], answer: 3, why: 'A 503, like a timeout or a 429, is often temporary. The other three will fail the same way until someone changes the request.' },
    { q: 'You store 800,000 new vectors per day, each with 1,024 dimensions as 4-byte floats. Roughly how much raw vector data is that per day?', options: ['About 3 megabytes', 'About 30 megabytes', 'About 3 gigabytes', 'About 30 gigabytes'], answer: 2, why: 'Each vector is 1,024 × 4 = 4,096 bytes, about 4 KB. 800,000 × 4 KB is about 3.2 million KB, which is about 3 GB.' }
  ],
  takeaways: [
    `Rate limit by calls and by LLM tokens. The token bucket is the default algorithm and allows short bursts.`,
    `Retry only temporary errors, a few times, with exponential backoff and jitter, in one layer only.`,
    `A circuit breaker has three states: closed, open and half-open. It turns slow failures into fast fallbacks.`,
    `Timeouts and bulkheads keep one stuck dependency from using up everything.`,
    `Capacity sum: daily users → requests per day → average QPS → peak QPS → storage, bandwidth, tokens per second, embedding storage, GPUs.`,
    `State every assumption out loud. The method and the size class matter more than the last digit.`
  ],
  interview: [
    { q: 'Estimate the capacity for a document assistant with 50,000 daily users.', a: `<p>State assumptions first: 8 questions per user per day, peak 3 times average, 3,000 input and 400 output tokens per question. That gives 400,000 requests per day, about 4.6 QPS on average and about 14 at peak. Tokens at peak are about 42,000 in and 5,600 out per second, or roughly 2.5 million input tokens per minute to check against the quota. Then storage: documents per day times size, and vectors per day times 4 KB each. End with what breaks first if usage doubles.</p>` },
    { q: 'Compare token bucket and sliding window rate limiting.', a: `<p>A token bucket refills at a steady rate and lets a caller burst up to the bucket size. It stores two numbers per caller. A sliding window counts requests in the last N seconds, which gives a smoother, stricter limit. The log form is exact but stores every request time. The counter form blends two fixed windows and is nearly exact with little memory. Choose the bucket when short bursts are fine, and a sliding window when the limit must hold over any period.</p>` },
    { q: 'What is a retry storm and how do you prevent it?', a: `<p>When a service slows down, all its callers fail and retry together, which multiplies the load just when the service is weakest. Prevent it with exponential backoff and jitter, a low attempt cap, retries in a single layer, a retry budget, respect for Retry-After, and a circuit breaker that stops calls while the dependency recovers.</p>` },
    { q: 'How do you size GPUs for a self-hosted model?', a: `<p>Work out peak output tokens per second from peak QPS and average answer length. Measure tokens per second for one GPU in a load test with your model, your prompt sizes and the concurrency you expect, while watching latency targets. Divide, round up, and add spare capacity for a failed node and for growth. I would not quote a per-GPU figure without a test.</p>` }
  ],
  checklist: [
    `Write the assumption table and mark each line as client data or your guess`,
    `Compute average and peak QPS and peak tokens per minute, then compare with the provider quota`,
    `Estimate document and embedding storage for one year, including replicas`,
    `Add per-user or per-tenant limits for both calls and LLM tokens`,
    `Set timeouts for time to first token and total time on every model call`,
    `Put retries in one layer with a cap, exponential backoff and jitter`,
    `Wrap each dependency in its own circuit breaker with a clear fallback message`,
    `Give ingestion and chat separate worker pools so one cannot starve the other`,
    `Run a failure test where the model endpoint is slow or down, and record what users saw`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-el-cases-storage — Case Studies: URL Shortener & Key-Value Store */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-el-cases-storage'] = {
  hook: `Two of the most asked design questions look tiny: make a link shorter, and store a value under a key. Both hide almost every big idea in distributed systems.`,
  intro: `<p>A <span class="term">case study</span> in system design is a full walk through one system, the way an interviewer expects it: requirements, rough estimates, the API, the data model, the architecture, one or two deep dives, and the trade-offs. The order matters as much as the content. People who start drawing boxes before they ask what the system must do usually design the wrong thing.</p>
<p>This lesson walks two classics. The <strong>URL shortener</strong> turns a long web address into a short one and sends visitors to the right place. It teaches id generation, read-heavy caching and abuse control. The <strong>distributed key-value store</strong> saves a value under a key across many machines. It teaches partitioning, replication, quorums and what to do when copies disagree.</p>
<p>Why should a forward deployed engineer care? Because the same ideas sit under the tools you deploy. The session store behind a chat assistant is a key-value store. The cache in front of your vector search is one too. A client architect who asks "what happens to in-flight chats when a cache node dies?" is asking a key-value store question.</p>`,
  realLife: {
    title: 'Coat check tickets and three notebooks',
    body: `<p>At a coat check you hand over a big coat and get a small numbered ticket. Later the ticket gets your coat back. A URL shortener is a coat check for web addresses: the short code is the ticket, and the long URL is the coat. Now picture three friends who each keep a notebook of the group's shared shopping list. When you change the list, you tell at least two of them. When you read it, you ask at least two and trust the newest entry. Even if one friend is asleep, the list still works, and any two friends you ask will include one who heard the latest change. That is a <strong>quorum</strong>.</p>
<p><strong>At a client site:</strong> a logistics firm sent parcel tracking links by SMS. The long links were cut off on older phones, so the team built a small shortener. In week two, short codes were plain counters, and someone noticed that changing the last character showed another customer's tracking page. The fix had two parts: codes that cannot be guessed, and a permission check on the page itself. The same client later asked why their chat assistant "forgot" conversations during a deploy. Sessions lived in one cache node with no replica. Moving them to a replicated key-value store with a quorum setting fixed it, and the FDE could explain exactly which failures it now survived.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>The interview walk, in seven steps</h4>
<ol>
<li><strong>Requirements:</strong> what it must do (functional) and how well (non-functional: speed, uptime, scale).</li>
<li><strong>Estimates:</strong> requests per second and storage, as a rough sum.</li>
<li><strong>API:</strong> the few calls the outside world makes.</li>
<li><strong>Data model:</strong> what you store and how you look it up.</li>
<li><strong>Architecture:</strong> the boxes and arrows.</li>
<li><strong>Deep dives:</strong> the one or two hard parts.</li>
<li><strong>Trade-offs:</strong> what you gave up and why.</li>
</ol>
<h4>URL shortener: what it is</h4>
<p>You give it <code>https://example.com/a/very/long/path?with=many&amp;parts=1</code>. It gives back something like <code>https://sho.rt/2blNmw</code>. When someone opens the short link, the service looks up the code and sends the browser to the long address. That sending is called a <span class="term">redirect</span>.</p>
<p>Two facts shape the design. It is <strong>read-heavy</strong>: a link is made once and opened many times. And a redirect must be <strong>fast</strong>, because it sits in front of every click.</p>
<h4>Where the short code comes from</h4>
<p>The simplest way: give every new link the next number from a counter (1, 2, 3 ...) and write that number in <span class="term">base62</span>. Base62 is a way of writing numbers with 62 symbols: the digits 0-9, the letters a-z and the letters A-Z. Because there are so many symbols, big numbers become short. Seven base62 characters can name about 3.5 trillion links.</p>
<h4>Key-value store: what it is</h4>
<p>A <span class="term">key-value store</span> is the simplest database there is. It has two main calls: <code>put(key, value)</code> saves a value, and <code>get(key)</code> reads it back. It is like a giant dictionary. A <em>distributed</em> one spreads that dictionary over many machines, called <span class="term">nodes</span>, so it can hold more data than one machine and can keep working when a machine fails.</p>
<h4>Two questions every distributed store must answer</h4>
<ul>
<li><strong>Which node holds this key?</strong> This is <span class="term">partitioning</span>.</li>
<li><strong>What if that node dies?</strong> You keep copies on other nodes. This is <span class="term">replication</span>. The number of copies is the <span class="term">replication factor</span>, written N. A common value is 3.</li>
</ul>
<div class="callout tip">In an interview, spend the first few minutes only on requirements and numbers. Ask "how many new links per month?" and "must a read always see the latest write?" before you draw anything.</div>
<div class="callout idea"><strong>Coming from C#?</strong> A key-value store is a <code>Dictionary&lt;string, byte[]&gt;</code> that lives on many servers. All the hard parts come from the words "many servers".</div>` },
    { name: 'Intermediate', body: `<h4>URL shortener, the interview way</h4>
<p><strong>Requirements.</strong> Create a short link; redirect; optional custom alias and expiry; click counts. Redirects in tens of milliseconds, very high uptime.</p>
<p><strong>Estimates</strong> (assumptions said out loud). 100 million new links per month ÷ about 2.6 million seconds ≈ 40 writes per second. With 100 reads per write, about 4,000 redirects per second. At 500 bytes per record over 5 years: 6 billion records, about 3 TB. Seven base62 characters (3.5 trillion) are plenty.</p>
<p><strong>API.</strong> <code>POST /api/v1/links</code> with the long URL, and <code>GET /{code}</code> which redirects.</p>
<p><strong>Data model.</strong> One table: <code>code</code> (primary key), <code>long_url</code>, <code>owner_id</code>, <code>created_at</code>, <code>expires_at</code>. Lookups are always by code, so a key-value store or a sharded SQL table both work.</p>
<h4>Deep dive: id generation</h4>
<table><thead><tr><th>Way</th><th>Good</th><th>Bad</th></tr></thead><tbody>
<tr><td>Counter + base62</td><td>No collisions, shortest codes</td><td>Easy to guess the next link; one counter is a bottleneck</td></tr>
<tr><td>Counter ranges</td><td>Each app server takes a block of ids, no shared hot spot</td><td>Still guessable in order</td></tr>
<tr><td>Hash of the URL, first 7 characters</td><td>Same URL gives the same code</td><td>Collisions: you must check and try again</td></tr>
<tr><td>Random code + uniqueness check</td><td>Hard to guess</td><td>One extra lookup on every create</td></tr>
</tbody></table>
<h4>Deep dive: 301 or 302?</h4>
<div class="compare"><div><h5>301 Moved Permanently</h5><p>Browsers may remember it and skip your server next time. Less load. But you lose click counts, and changing or removing the link later is hard.</p></div><div><h5>302 Found (temporary)</h5><p>Every click comes to your server. More load. But you can count clicks, expire links and block bad ones at once.</p></div></div>
<p>Most shorteners that offer analytics or takedown choose 302.</p>
<h4>Caching, analytics, abuse</h4>
<ul>
<li><strong>Caching:</strong> a small share of links gets most clicks. Keep hot codes in a cache with cache-aside and a TTL.</li>
<li><strong>Analytics:</strong> never write to the main database during a redirect. Drop a click event on a queue and count later.</li>
<li><strong>Abuse:</strong> short links hide where they lead, so they attract spam and phishing. Rate limit link creation, allow only http and https targets, check targets against a blocklist, and keep a fast takedown path.</li>
</ul>
<h4>Key-value store: partitioning with consistent hashing</h4>
<p>The naive way, <code>hash(key) % number_of_nodes</code>, breaks when you add a node: almost every key moves. <span class="term">Consistent hashing</span> places nodes and keys on a ring of hash values. A key belongs to the first node clockwise from it. Adding a node moves only the keys in one arc. Each real node is placed at many points, called <span class="term">virtual nodes</span>, which evens out the load. The second code block shows that adding a fourth node moves about a quarter of the keys.</p>` },
    { name: 'Expert', body: `<h4>Replication and quorums: N, R, W</h4>
<p>Each key is stored on N nodes: the first N different nodes clockwise on the ring. A write is confirmed when W of them answer. A read asks R of them and takes the newest value. The rule to remember:</p>
<p><strong>If R + W &gt; N, every read set overlaps the latest write set in at least one node.</strong></p>
<table><thead><tr><th>N, W, R</th><th>Behaviour</th></tr></thead><tbody>
<tr><td>3, 2, 2</td><td>Balanced. Survives one node down for reads and writes.</td></tr>
<tr><td>3, 3, 1</td><td>Fast reads, but a write fails if any replica is down.</td></tr>
<tr><td>3, 1, 1</td><td>Fastest and most available. Reads may be stale.</td></tr>
</tbody></table>
<p>This is <span class="term">tunable consistency</span>: the caller picks R and W per request. Stores in the Dynamo family, such as Cassandra, expose this as consistency levels.</p>
<h4>When copies disagree</h4>
<ul>
<li><strong>Last-write-wins (LWW):</strong> keep the value with the highest timestamp. Simple. But clocks on different machines differ, and of two writes made at the same moment, one is silently lost.</li>
<li><strong>Version vectors (vector clocks):</strong> each value carries a small counter per node. The store can tell "B came after A" from "A and B happened side by side". For the second case it keeps both and lets the application merge them.</li>
</ul>
<p>LWW is fine for a cache or "last seen" time. It is not fine for a shopping cart or a counter.</p>
<h4>Failure detection and repair</h4>
<ul>
<li><strong>Gossip:</strong> every node now and then tells a few random nodes what it knows about who is alive. News spreads without a central monitor.</li>
<li><strong>Hinted handoff:</strong> if a replica is down, another node keeps the write with a hint and passes it on later. Counting that stand-in towards W (a "sloppy quorum") keeps writes available, but the overlap promise is weaker until the hint is delivered.</li>
<li><strong>Read repair:</strong> a read that sees an old copy writes the newest one back. The third code block shows it.</li>
<li><strong>Anti-entropy:</strong> replicas compare hash trees (Merkle trees) of their data in the background and sync only the parts that differ.</li>
</ul>
<h4>Storage engine in brief</h4>
<div class="compare"><div><h5>Log-structured (LSM tree)</h5><p>Writes go to an append-only log and an in-memory table, then are flushed to sorted files that are merged later (compaction). Very fast writes. A read may check several files, so Bloom filters are used to skip files that cannot hold the key.</p></div><div><h5>B-tree</h5><p>Data lives in fixed-size pages that are updated in place. Reads are steady and fast. Writes do more random disk work. Most relational databases use it.</p></div></div>
<div class="callout warn">Deleting in a quorum store is a write of a marker called a tombstone. If you simply removed the key, a replica that missed the delete would bring the value back during repair.</div>
<h4>In front of the client</h4>
<p>The interviewer or client architect will ask: "Can a read ever return old data, and can a confirmed write ever be lost?" Answer with the three numbers. "N is 3, W is 2, R is 2. One node can fail with no lost writes and no stale reads. With two nodes down we refuse writes rather than accept ones we might lose." Then say what you use for conflicts and why that is safe for <em>their</em> data.</p>
<p>Evidence to bring: the result of a test where you stopped a node under load (errors seen, time to recover), p99 read and write latency at each consistency level, and how many keys moved when a node was added. For the shortener, bring redirect p95 latency, cache hit rate, and the takedown time for a reported link.</p>` }
  ],
  flow: {
    title: 'A write and a read in a quorum key-value store (N=3, W=2, R=2)',
    steps: [
      { title: 'Hash the key', desc: 'The key is hashed to a point on the ring. Any node can take the request and act as coordinator.' },
      { title: 'Find the replicas', desc: 'Walking clockwise from that point, the first three different real nodes are the owners of the key.' },
      { title: 'Write to all, wait for W', desc: 'The coordinator sends the new version to all three and confirms to the client when two have answered.' },
      { title: 'A replica misses it', desc: 'The third node was down. Another node keeps a hint and hands the write over when it comes back.' },
      { title: 'Read from R', desc: 'A read asks replicas and waits for two answers. Since 2 + 2 is more than 3, at least one answer is the latest version.' },
      { title: 'Pick the newest', desc: 'Versions are compared. The newest wins, or side-by-side versions are returned for the app to merge.' },
      { title: 'Repair', desc: 'Any replica that answered with an old version gets the newest one written back, so copies drift together again.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Base62 encode and decode with a round-trip test (runs as is)', code: `import string

# 62 characters: 0-9, a-z, A-Z. All are safe in a URL without escaping.
ALPHABET = string.digits + string.ascii_lowercase + string.ascii_uppercase
BASE = len(ALPHABET)                         # 62
INDEX = {ch: i for i, ch in enumerate(ALPHABET)}

def encode(number: int) -> str:
    """Turn a non-negative whole number (the database id) into a short code."""
    if number < 0:
        raise ValueError("id must not be negative")
    if number == 0:
        return ALPHABET[0]
    chars = []
    while number > 0:
        number, remainder = divmod(number, BASE)   # peel off the last base-62 digit
        chars.append(ALPHABET[remainder])
    return "".join(reversed(chars))

def decode(code: str) -> int:
    """Turn a short code back into the id. Rejects characters outside the alphabet."""
    number = 0
    for ch in code:
        if ch not in INDEX:
            raise ValueError("bad character in short code")
        number = number * BASE + INDEX[ch]
    return number

print(encode(0), encode(61), encode(62), encode(125))   # 0 Z 10 21
print(encode(2_000_000_000))                            # 2blNmw
print(decode("2blNmw"))                                 # 2000000000

# Round trip: decode(encode(n)) must give n back for every id.
for n in [0, 1, 61, 62, 3843, 3844, 10**12, 62**7 - 1]:
    assert decode(encode(n)) == n
print("round trip ok")

# How many links fit in 7 characters? 62 to the power 7.
print(62**7)                                            # 3521614606208 (about 3.5 trillion)` },
    { lang: 'python', title: 'Consistent hash ring with virtual nodes (runs as is)', code: `import bisect
import hashlib

def ring_position(text: str) -> int:
    """A stable hash: the same text gives the same number on every machine and run.
    (Python's built-in hash() changes between runs, so it is no use here.)"""
    return int.from_bytes(hashlib.md5(text.encode("utf-8")).digest()[:8], "big")

class HashRing:
    def __init__(self, virtual_nodes: int = 100):
        self.virtual_nodes = virtual_nodes
        self.positions: list[int] = []           # sorted points on the ring
        self.owner: dict[int, str] = {}          # point -> real node name

    def add_node(self, node: str) -> None:
        # Each real node gets many points, so its load is spread around the ring.
        for i in range(self.virtual_nodes):
            pos = ring_position(node + "#" + str(i))
            self.owner[pos] = node
            bisect.insort(self.positions, pos)

    def remove_node(self, node: str) -> None:
        self.positions = [p for p in self.positions if self.owner[p] != node]
        self.owner = {p: n for p, n in self.owner.items() if n != node}

    def get_nodes(self, key: str, replicas: int = 1) -> list[str]:
        """Walk clockwise from the key. The first 'replicas' DIFFERENT real nodes own it."""
        start = bisect.bisect_right(self.positions, ring_position(key))
        found: list[str] = []
        for step in range(len(self.positions)):
            node = self.owner[self.positions[(start + step) % len(self.positions)]]
            if node not in found:
                found.append(node)
                if len(found) == replicas:
                    break
        return found

ring = HashRing(virtual_nodes=100)
for name in ["node-a", "node-b", "node-c"]:
    ring.add_node(name)

keys = ["user:" + str(i) for i in range(10_000)]
before = {k: ring.get_nodes(k)[0] for k in keys}
share = {n: sum(1 for v in before.values() if v == n) for n in ["node-a", "node-b", "node-c"]}
print(share)        # {'node-a': 3279, 'node-b': 3130, 'node-c': 3591}  about a third each

ring.add_node("node-d")
after = {k: ring.get_nodes(k)[0] for k in keys}
moved = sum(1 for k in keys if before[k] != after[k])
print("moved:", moved, "of", len(keys))      # moved: 2527 of 10000  (about a quarter)
# Every key that moved went to the NEW node. Nothing shuffled between old nodes.
print(all(after[k] == "node-d" for k in keys if before[k] != after[k]))   # True
print(ring.get_nodes("user:42", replicas=3))  # ['node-b', 'node-a', 'node-c']` },
    { lang: 'python', title: 'Quorum reads and writes with versions and read repair, a toy (runs as is)', code: `class Replica:
    def __init__(self, name: str):
        self.name = name
        self.up = True
        self.data: dict[str, tuple[int, str]] = {}      # key -> (version, value)

class QuorumStore:
    """N replicas. A write needs W answers, a read needs R answers.
    If R + W > N, every read set shares at least one replica with the last write set."""
    def __init__(self, n: int, r: int, w: int):
        self.replicas = [Replica("replica-" + str(i)) for i in range(n)]
        self.r, self.w = r, w

    def put(self, key: str, value: str) -> int:
        alive = [rep for rep in self.replicas if rep.up]
        if len(alive) < self.w:
            raise RuntimeError("write refused: fewer than W replicas answered")
        # New version = highest version any live replica has seen, plus one.
        version = max(rep.data.get(key, (0, ""))[0] for rep in alive) + 1
        for rep in alive:                              # replicas that are down miss this write
            rep.data[key] = (version, value)
        return version

    def get(self, key: str) -> tuple[int, str]:
        alive = [rep for rep in self.replicas if rep.up]
        if len(alive) < self.r:
            raise RuntimeError("read refused: fewer than R replicas answered")
        asked = alive[: self.r]                        # ask only R replicas
        answers = [rep.data.get(key, (0, "")) for rep in asked]
        newest = max(answers)                          # highest version wins
        for rep in asked:                              # read repair: fix stale copies
            if rep.data.get(key, (0, "")) < newest:
                rep.data[key] = newest
                print("  read repair on", rep.name)
        return newest

store = QuorumStore(n=3, r=2, w=2)
a, b, c = store.replicas

print(store.put("cart:9", "1 book"))         # 1   (all three replicas have version 1)
a.up = False                                 # replica-0 goes down
print(store.put("cart:9", "2 books"))        # 2   (W=2 is still met by replica-1 and replica-2)
a.up = True                                  # replica-0 is back, but holds the OLD value
print(a.data["cart:9"])                      # (1, '1 book')
print(store.get("cart:9"))                   # asks replica-0 and replica-1, repairs replica-0
#   read repair on replica-0
# (2, '2 books')
b.up = False
c.up = False                                 # only one replica left
try:
    store.put("cart:9", "3 books")
except RuntimeError as err:
    print(err)                               # write refused: fewer than W replicas answered` }
  ],
  pitfalls: [
    `Drawing boxes before asking for requirements and numbers. You may design for the wrong scale. Spend the first minutes on questions and a rough sum.`,
    `Short codes that can be guessed, used for private pages. A counter in base62 lets anyone walk through all links. Use random codes, and protect the target page itself.`,
    `Choosing 301 and then wanting click counts or takedown. Browsers may cache it and never call you again. Use 302 when you need control.`,
    `Using hash(key) % node_count to place keys. Adding one node moves nearly every key and empties your cache. Use consistent hashing.`,
    `Believing R + W > N makes conflicts impossible. Two clients can still write at the same moment. You still need versions and a merge rule.`,
    `Trusting timestamps for last-write-wins on data that matters. Server clocks drift, and the "later" write may be the older one.`
  ],
  quiz: [
    { q: 'Why would a URL shortener choose a 302 redirect over a 301?', options: ['A 302 is always faster for the browser than a 301', 'A 302 keeps clicks coming to the server, for counts and control', 'A 302 makes the short code harder for others to guess', 'A 302 lets the browser cache the target page for a much longer time'], answer: 1, why: 'A 301 may be cached by the browser, so later clicks skip your server. A 302 brings every click back, which allows analytics, expiry and takedown.' },
    { q: 'What is the main weakness of short codes made from a plain counter in base62?', options: ['Two different links will often get the same code', 'The codes grow too long after a few million links', 'Anyone can guess other valid codes by counting', 'Base62 codes are not safe to place inside a URL'], answer: 2, why: 'Counter ids never collide and stay short, but they come in order, so the next and previous codes are easy to guess.' },
    { q: 'A store has N = 3 replicas. Which setting guarantees that a read overlaps the latest confirmed write?', options: ['W = 1 and R = 1', 'W = 1 and R = 2', 'W = 2 and R = 1', 'W = 2 and R = 2'], answer: 3, why: 'The overlap rule is R + W > N. Only 2 + 2 = 4 is greater than 3. The other three add up to 3 or less.' },
    { q: 'You add a fourth node to a consistent hash ring that had three. Roughly what share of keys moves?', options: ['Nearly all of the keys', 'About three quarters', 'About one quarter', 'None of the keys at all'], answer: 2, why: 'Only keys in the arcs taken over by the new node move, about 1 in 4. With hash-modulo placement nearly all keys would move.' },
    { q: 'Two clients update the same key at the same moment on different replicas. What does last-write-wins do?', options: ['Keeps one value by timestamp and silently drops the other', 'Keeps both values and asks the application to merge', 'Rejects both writes and returns an error to each client', 'Merges the two values field by field into a new one'], answer: 0, why: 'LWW picks the higher timestamp and discards the rest with no warning. Keeping both for a merge is what version vectors allow.' },
    { q: 'Why do log-structured (LSM) storage engines handle heavy write loads well?', options: ['They keep every key in memory and never touch the disk', 'They update each record in place inside a fixed page', 'They append writes in order and sort and merge later', 'They skip the write-ahead log to save one disk write'], answer: 2, why: 'Appending is the cheapest disk operation. The sorting and merging (compaction) happens later in the background.' }
  ],
  takeaways: [
    `Walk every design in the same order: requirements, estimates, API, data model, architecture, deep dives, trade-offs.`,
    `A URL shortener is a read-heavy lookup by key. Base62 of a unique id gives short codes; random codes are harder to guess.`,
    `301 saves load but gives up control. 302 keeps analytics, expiry and takedown.`,
    `Consistent hashing with virtual nodes moves only a small share of keys when nodes change.`,
    `N copies, W write answers, R read answers. R + W > N gives overlap; lower values trade freshness for speed and uptime.`,
    `Conflicts need a rule: last-write-wins for throwaway data, versions and merging for data that matters.`
  ],
  interview: [
    { q: 'Design a URL shortener.', a: `<p>Requirements: create, redirect, optional alias and expiry, click counts; redirects fast and always up. Estimates: for 100 million links a month, about 40 writes and 4,000 reads per second, about 3 TB over five years. API: POST to create, GET on the code to redirect. Data: one table keyed by code. Ids: unique id in base62, or random 7 characters with a uniqueness check when codes must not be guessable. Reads go through a cache. Clicks go to a queue for analytics. Use 302 so links can expire and be taken down. Add rate limits and target checks against abuse.</p>` },
    { q: 'What do N, R and W mean, and how do you choose them?', a: `<p>N is how many replicas hold each key. W is how many must confirm a write. R is how many must answer a read. If R + W is greater than N, a read always sees at least one copy of the latest confirmed write. N=3, W=2, R=2 is the balanced default. Lower R or W for speed and availability when stale reads are fine, as in a cache. Raise them when correctness matters more than uptime.</p>` },
    { q: 'Why consistent hashing, and what are virtual nodes for?', a: `<p>With hash-modulo placement, changing the node count moves nearly every key. On a hash ring a key belongs to the next node clockwise, so adding or removing a node only moves the keys next to it. Virtual nodes place each machine at many points on the ring. That evens out the load, and spreads the work across all nodes when one joins or leaves.</p>` },
    { q: 'How does a Dynamo-style store handle a node that is down for ten minutes?', a: `<p>Gossip marks the node as unreachable. Writes still succeed if W other replicas answer, and another node may hold hints for the missing one (hinted handoff). When the node returns, hints are replayed, reads fix old copies they notice (read repair), and a background comparison using Merkle trees catches the rest.</p>` }
  ],
  checklist: [
    `Ask for functional and non-functional requirements before drawing anything`,
    `Write the estimate: writes per second, reads per second, storage for five years`,
    `Define the API and the data model in a few lines each`,
    `Choose an id scheme and say whether codes may be guessable`,
    `Decide 301 or 302 and give the reason in one sentence`,
    `Add a cache on the read path and a queue for click analytics`,
    `List abuse controls: creation rate limit, target checks, takedown path`,
    `State N, R and W for the key-value store and which failures they survive`,
    `Name the conflict rule and check it is safe for the data in question`,
    `Test by stopping one node under load and record errors and recovery time`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-el-cases-social — Case Studies: News Feed, Chat & Notifications */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-el-cases-social'] = {
  hook: `When a star with 50 million followers posts one photo, should the system do 50 million writes now, or 50 million small reads later? That one choice shapes the whole design.`,
  intro: `<p>This lesson walks three designs that interviewers love, because each one is about getting a message from one person to many people, fast.</p>
<p>A <strong>news feed</strong> (also called a timeline) shows you recent posts from the people you follow. The hard part is <span class="term">fan-out</span>: one post must reach many readers. A <strong>chat</strong> system delivers messages between people in real time, in the right order, and tells you when they were delivered and read. A <strong>notification</strong> service sends short alerts by push, email, SMS or inside the app, without sending the same alert twice and without annoying people who opted out.</p>
<p>For each one you will see requirements, rough estimates, the main design choice and its trade-offs. The same shapes turn up in AI work all the time. An assistant that streams answers is a chat system. "Your report is ready" is a notification. A page of AI-written insights for each manager is a feed. When a client asks for any of these, you will already know where it breaks.</p>`,
  realLife: {
    title: 'The newspaper round, the phone call and the school office',
    body: `<p>A paper boy who drops a newspaper at every door each morning is doing <strong>fan-out on write</strong>: the work is done when the paper is printed, and readers just open the door. A newsstand where each reader walks over and picks what they want is <strong>fan-out on read</strong>: nothing is delivered ahead, and the work happens when someone asks. A phone call is <strong>chat</strong>: a line stays open in both directions. And a school office that sends a note home by letter, by text and by a notice on the board, checking each family's wishes first and making sure nobody gets the same note three times, is a <strong>notification service</strong>.</p>
<p><strong>At a client site:</strong> a hospital group added an assistant that reminded patients about appointments by SMS. During a provider slowdown, the sending job timed out, although the SMS had in fact gone out. The job retried. Some patients got the same reminder four times, and a few who had opted out of SMS got one as well, because the preference check lived in a different service that the retry path skipped. Nobody was harmed, but trust dropped and the SMS bill tripled that day. The fix was a de-duplication key on every send, the preference check placed inside the dispatcher where no path can skip it, and a retry queue with a cap. Messaging rules also have a legal side in many countries. That is general information, not legal advice: confirm consent and opt-out rules with the client's compliance team.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>News feed: two ways to build a timeline</h4>
<div class="compare"><div><h5>Fan-out on write (push)</h5><p>When someone posts, copy the post's id into a ready-made list for every follower. Opening the feed is then one fast read. The cost is paid at post time.</p></div><div><h5>Fan-out on read (pull)</h5><p>Store each post once. When you open the feed, fetch recent posts from everyone you follow and merge them. Posting is cheap. Opening the feed is slow.</p></div></div>
<p>People read feeds far more often than they post, so push is the usual default. It has one famous weak spot, the <span class="term">celebrity problem</span>: an account with millions of followers would cause millions of writes for each post. The answer is a <span class="term">hybrid</span>: push for normal accounts, pull for the few huge ones, and merge the two when the feed is opened.</p>
<h4>Chat: keeping a line open</h4>
<p>Normal web traffic is "ask, answer, hang up". Chat needs the server to speak first: "you have a new message". A <span class="term">WebSocket</span> is a connection that starts as a normal web request and then stays open, so both sides can send at any time. Each phone or browser holds one open WebSocket to a chat server.</p>
<p>Three small words you will hear:</p>
<ul>
<li><strong>Sent:</strong> the server has stored your message.</li>
<li><strong>Delivered:</strong> the other person's device has received it.</li>
<li><strong>Read:</strong> the other person has opened it.</li>
</ul>
<p><span class="term">Presence</span> is the green dot that shows who is online.</p>
<h4>Notifications: four channels</h4>
<table><thead><tr><th>Channel</th><th>Goes through</th><th>Good for</th></tr></thead><tbody>
<tr><td>Push</td><td>The phone maker's push service (Apple's APNs, Google's FCM)</td><td>Timely alerts to app users</td></tr>
<tr><td>Email</td><td>An email sending provider</td><td>Longer content, receipts</td></tr>
<tr><td>SMS</td><td>An SMS gateway</td><td>Urgent items, one-time codes; costs money per message</td></tr>
<tr><td>In-app</td><td>Your own database and app</td><td>A bell icon with a history</td></tr>
</tbody></table>
<p>A <span class="term">notification service</span> is one shared system every team sends through. It checks what each user agreed to receive, fills in a <span class="term">template</span> (a message with blanks such as the user's name), and hands the message to the right channel.</p>
<div class="callout tip">All three systems share one habit: accept the message quickly, put the slow delivery work on a queue, and track what happened to it.</div>
<h4>Rough sizes to say out loud</h4>
<p>For a feed with 10 million daily users who each open it 10 times, that is 100 million feed reads per day, about 1,200 per second. If each user posts twice a day and has 200 followers on average, fan-out on write makes 20 million × 200 = 4 billion timeline inserts per day, about 46,000 per second. Reads are simple; the write fan-out is where the machines go.</p>` },
    { name: 'Intermediate', body: `<h4>Feed: what is stored and how it is paged</h4>
<p>A timeline cache holds only <strong>post ids</strong>, newest first, capped at a few hundred per user. Post text and media are fetched from a separate post store and cache. Inactive users may get no ready-made timeline at all; it is built when they come back.</p>
<p><strong>Pagination with cursors.</strong> "Page 2" by offset (skip 20, take 20) breaks in a feed: new posts arrive at the top, everything shifts, and the reader sees repeats. A <span class="term">cursor</span> is a marker for "the last item I saw", such as its id. The next page is "20 items older than this cursor". It stays correct while new posts arrive, and the database can jump straight to the place. The first code block shows a hybrid feed with a cursor.</p>
<p><strong>Ranking.</strong> A feed may be sorted by time, or by a score that mixes how new a post is, how close you are to the author, and how much reaction it has. The usual shape is two steps: gather a few hundred candidates cheaply, then score and sort them.</p>
<h4>Chat: ids, order and receipts</h4>
<ul>
<li><strong>Routing.</strong> A shared store maps each user to the chat server that holds their socket. The sender's server stores the message, then passes it to the recipient's server.</li>
<li><strong>Order.</strong> Never sort by the clock on a phone. The server gives each message an id that only goes up within a conversation, and clients sort by it.</li>
<li><strong>No duplicates.</strong> The client attaches its own random id to each message. If the network drops and the client sends again, the server sees the same id and stores it once.</li>
<li><strong>Receipts.</strong> "Delivered" and "read" are small messages that travel back the same way. Keep one "read up to message X" marker per person, not a flag on every message.</li>
<li><strong>Offline.</strong> If the recipient has no open socket, the message waits in storage and a push notification is sent.</li>
</ul>
<h4>Notification service: the pipeline</h4>
<ol>
<li>A service calls the notification API with an event id, a user, a template name and data.</li>
<li><strong>Preferences:</strong> has the user allowed this type on this channel? Is it inside their quiet hours?</li>
<li><strong>De-duplication:</strong> has this event already been sent to this user on this channel?</li>
<li><strong>Rate limit:</strong> for example, at most a few marketing messages per user per day.</li>
<li><strong>Template:</strong> render the text in the user's language.</li>
<li><strong>Queue per channel:</strong> workers call the provider, with capped retries and backoff.</li>
<li><strong>Tracking:</strong> record queued, sent, delivered or failed, using the provider's status callbacks.</li>
</ol>
<p>The second code block runs steps 2 to 7 in miniature.</p>
<div class="callout warn">A retry after a timeout is the classic source of duplicate notifications: the first try may have worked. Use one stable key per event, user and channel, check it before sending, and pass it to the provider as an idempotency key if the provider supports one.</div>
<div class="callout tip"><strong>Coming from C#?</strong> The WebSocket layer here is what SignalR gives you in ASP.NET Core, including the fallback to other transports. In the Python code, <code>defaultdict(list)</code> is a dictionary that creates an empty list the first time a key is used, and <code>heapq.merge</code> merges sorted sequences without loading them all at once.</div>` },
    { name: 'Expert', body: `<h4>Feed trade-offs at scale</h4>
<ul>
<li><strong>Where is the line?</strong> The celebrity threshold is a tuning number. Too low, and every feed read must pull from many accounts. Too high, and one post floods the fan-out queue. Watch fan-out queue lag and feed read latency, and move the line with data.</li>
<li><strong>Fan-out is async.</strong> Posts go to a queue and workers fill timelines in batches. So followers see a post seconds apart, which is an eventual-consistency choice. Authors should always see their own post at once (read your own writes).</li>
<li><strong>Deletes and blocks.</strong> Ids already pushed to timelines are not hunted down. They are filtered out at read time when the post is fetched.</li>
<li><strong>Cursors and ranking.</strong> A ranked feed has no stable order, so the cursor must point into a saved snapshot of that session's ranking, or accept small shifts.</li>
</ul>
<h4>Chat internals</h4>
<ul>
<li><strong>Connection servers are stateful.</strong> Each holds many thousands of open sockets, so deploys must drain them slowly, and clients must reconnect with backoff and jitter or a restart causes a reconnect storm.</li>
<li><strong>Sync after reconnect.</strong> The client says "my last id in this conversation was X" and the server sends what came after. This is why per-conversation ids that only go up matter more than exact time.</li>
<li><strong>Group chats.</strong> For small groups, deliver a copy per member. For very large groups, store the message once and let members read from the group's log, the same push-or-pull trade as the feed.</li>
<li><strong>Presence is costly.</strong> Clients send heartbeats, and the server stores "online" with a short TTL. Telling every contact about every change is a fan-out problem, so send presence only to people who are looking at it right now.</li>
<li><strong>Storage.</strong> Chat is write-heavy and read by conversation in id order. Partition by conversation id and sort by message id. Wide-column stores are a common fit.</li>
</ul>
<h4>Notification trade-offs</h4>
<ul>
<li><strong>At-least-once plus de-duplication</strong> is the practical target. Exactly-once delivery to a phone cannot be promised, because the last hop is outside your control.</li>
<li><strong>Priority lanes.</strong> A one-time login code must not wait behind a million marketing emails. Use separate queues and worker pools.</li>
<li><strong>The de-duplication window.</strong> Keys are kept with a TTL, long enough to cover every retry.</li>
<li><strong>"Delivered" is not "seen".</strong> A provider's delivered status means it reached the device or mailbox. Be exact about which one you report.</li>
<li><strong>Bad addresses.</strong> Remove push tokens and email addresses the provider reports as invalid, or you pay to send into the void and hurt your sender reputation.</li>
</ul>
<h4>In front of the client</h4>
<p>A client architect will ask: "Can a user get the same message twice, and can a message be lost without anyone knowing?" The honest answer has numbers. Bring:</p>
<ul>
<li><strong>Duplicate rate and loss rate</strong> from a test where you killed a worker mid-send and made the provider time out.</li>
<li><strong>Delivery latency</strong> at p95 per channel, and for a feed, the fan-out lag at peak.</li>
<li><strong>The opt-out proof:</strong> one diagram showing that every send path passes the preference check, plus the log entry of a blocked send.</li>
<li><strong>The cost line:</strong> messages per day per channel at the expected volume, since SMS is billed per message.</li>
</ul>
<p>In an interview, say the trade in one sentence before you draw: "Feeds are read far more than written, so I pay at write time, except for huge accounts, which I merge at read time."</p>` }
  ],
  flow: {
    title: 'One notification from event to delivery receipt',
    steps: [
      { title: 'Event arrives', desc: 'A service calls the notification API with an event id, the user, a template name and the data to fill in.' },
      { title: 'Check preferences', desc: 'The dispatcher looks up what this user allows on each channel, and their quiet hours. Blocked sends are logged and dropped.' },
      { title: 'De-duplicate', desc: 'A key made of event id, user and channel is checked. If it was already sent, stop here.' },
      { title: 'Rate limit and render', desc: 'Per-user caps are applied, then the template is filled in with the name and language of the user.' },
      { title: 'Queue per channel', desc: 'The message goes on the queue for its channel and priority. Urgent codes have their own fast lane.' },
      { title: 'Send with retries', desc: 'A worker calls the provider. On a timeout it retries with backoff, up to a cap, always with the same key.' },
      { title: 'Track delivery', desc: 'The provider reports back. The status moves from sent to delivered or failed, and dead addresses are removed.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Hybrid fan-out with in-memory timelines and cursor paging (runs as is)', code: `import heapq
from collections import defaultdict
from itertools import count, islice

CELEBRITY_LIMIT = 3            # tiny for the demo; real systems use a far larger number
post_ids = count(1)            # ids only go up, so a bigger id means a newer post

followers = defaultdict(set)   # author -> the people who follow them
following = defaultdict(set)   # user   -> the authors they follow
posts_by = defaultdict(list)   # author -> their own post ids, oldest first
timeline = defaultdict(list)   # user   -> post ids pushed to them, oldest first
text = {}                      # post id -> (author, text)

def follow(user: str, author: str) -> None:
    followers[author].add(user)
    following[user].add(author)

def is_celebrity(author: str) -> bool:
    return len(followers[author]) >= CELEBRITY_LIMIT

def publish(author: str, body: str) -> int:
    pid = next(post_ids)
    text[pid] = (author, body)
    posts_by[author].append(pid)
    if not is_celebrity(author):
        # Fan-out on WRITE: copy the id into every follower's ready-made timeline.
        for user in followers[author]:
            timeline[user].append(pid)
    # Celebrity: do nothing more. Millions of copies would be too slow.
    return pid

def read_feed(user: str, limit: int = 3, cursor: int | None = None):
    """Fan-out on READ for celebrities only, merged with the ready-made timeline.
    cursor = the last post id the client saw. We return posts OLDER than that."""
    sources = [reversed(timeline[user])]
    sources += [reversed(posts_by[a]) for a in following[user] if is_celebrity(a)]
    newest_first = heapq.merge(*sources, reverse=True)       # each source is newest first
    if cursor is not None:
        newest_first = (pid for pid in newest_first if pid < cursor)
    page = list(islice(newest_first, limit))
    next_cursor = page[-1] if len(page) == limit else None
    return [(pid,) + text[pid] for pid in page], next_cursor

for fan in ["ana", "ben", "cy", "dee"]:
    follow(fan, "star")                    # star has 4 followers: a celebrity
follow("ana", "ben")
follow("ana", "cy")

publish("ben", "lunch")          # id 1, pushed to ana
publish("star", "new album")     # id 2, NOT pushed to anyone
publish("cy", "rain again")      # id 3, pushed to ana
publish("star", "tour dates")    # id 4, NOT pushed
publish("ben", "dinner")         # id 5, pushed to ana

print(timeline["ana"])                       # [1, 3, 5]  only the pushed posts
page1, cur = read_feed("ana")
print(page1, cur)
# [(5, 'ben', 'dinner'), (4, 'star', 'tour dates'), (3, 'cy', 'rain again')] 3
page2, cur = read_feed("ana", cursor=cur)
print(page2, cur)
# [(2, 'star', 'new album'), (1, 'ben', 'lunch')] None` },
    { lang: 'python', title: 'Notification dispatcher: preferences, de-duplication, retry queue, tracking (runs as is)', code: `from collections import deque

MAX_ATTEMPTS = 3
TEMPLATES = {"order_shipped": "Hi {name}, your order {order_id} is on its way."}

# What each user agreed to receive, per channel. Missing means "no".
preferences = {
    "u1": {"email": True, "sms": False, "name": "Ana"},
    "u2": {"email": True, "sms": True, "name": "Ben"},
}
sent_keys: set[str] = set()       # de-duplication memory (a real one expires entries)
delivery_log: list[tuple] = []    # delivery tracking: what happened to each message
retry_queue: deque = deque()
sms_calls = [0]

def send(channel: str, user: str, body: str) -> None:
    """Stands in for a provider API. The SMS provider fails on its first call."""
    if channel == "sms":
        sms_calls[0] += 1
        if sms_calls[0] == 1:
            raise ConnectionError("sms provider timeout")

def dispatch(event: dict) -> str:
    user, channel = event["user"], event["channel"]
    prefs = preferences.get(user, {})
    if not prefs.get(channel, False):
        return "skipped (user opted out)"
    # Same event + user + channel must never be delivered twice.
    key = event["event_id"] + ":" + user + ":" + channel
    if key in sent_keys:
        return "skipped (duplicate)"
    body = TEMPLATES[event["template"]].format(name=prefs["name"], **event["data"])
    try:
        send(channel, user, body)
    except ConnectionError:
        event["attempts"] = event.get("attempts", 0) + 1
        if event["attempts"] >= MAX_ATTEMPTS:
            delivery_log.append((key, "failed"))
            return "failed (gave up)"
        retry_queue.append(event)             # a real queue would wait before retrying
        return "queued for retry"
    sent_keys.add(key)                        # mark as sent only AFTER the send worked
    delivery_log.append((key, "sent"))
    return "sent: " + body

def shipped(event_id: str, user: str, channel: str) -> dict:
    return {"event_id": event_id, "user": user, "channel": channel,
            "template": "order_shipped", "data": {"order_id": "A17"}}

print(dispatch(shipped("evt-1", "u1", "email")))   # sent: Hi Ana, your order A17 is on its way.
print(dispatch(shipped("evt-1", "u1", "email")))   # skipped (duplicate)
print(dispatch(shipped("evt-1", "u1", "sms")))     # skipped (user opted out)
print(dispatch(shipped("evt-2", "u2", "sms")))     # queued for retry
while retry_queue:
    print(dispatch(retry_queue.popleft()))         # sent: Hi Ben, your order A17 is on its way.
print(delivery_log)
# [('evt-1:u1:email', 'sent'), ('evt-2:u2:sms', 'sent')]` },
    { lang: 'text', title: 'Architecture sketch: feed, chat and notifications sharing one backbone', code: `FEED
  post --> [ Post service ] --> post store (the post, saved once)
                 |
                 +--> [ Fan-out queue ] --> [ Fan-out workers ]
                                              normal author : push id to each
                                                              follower's timeline cache
                                              huge author   : skip (pulled at read)
  open feed --> [ Feed service ] = timeline cache (ids)
                                   + recent ids of followed huge authors
                                   --> merge, rank, fetch posts, return page + cursor

CHAT
  phone A ==WebSocket==> [ Chat server 1 ]        [ Chat server 2 ] <==WebSocket== phone B
                               |    ^                    ^
                    store msg  |    | route by           |
                               v    | user -> server map |
                     [ Message store ]  ---------------->+
                     partition: conversation id          |
                     sort: message id                    |
                               |                         |
            B offline? --------+--> [ Notification API ] (push: "new message")

NOTIFICATIONS
  any service --> [ Notification API ]
                      | preferences + quiet hours
                      | de-dup key = event : user : channel
                      | rate limit, template
                      v
        [ push queue ]   [ email queue ]   [ sms queue ]   [ in-app store ]
              |                |                |
          workers          workers          workers       retry with backoff,
              |                |                |          then dead-letter queue
           APNs/FCM      email provider    SMS gateway
              |                |                |
              +------ status callbacks ---------+--> [ Delivery tracking ]` }
  ],
  pitfalls: [
    `Using fan-out on write for every account. One post from a huge account floods the queue and delays everyone else. Use the hybrid and watch fan-out lag.`,
    `Paging a feed by offset. New posts shift the list and users see repeats or gaps. Page with a cursor based on the last item seen.`,
    `Ordering chat messages by the phone's clock. Clocks are wrong and can be changed. Let the server assign ids that only go up within a conversation.`,
    `Marking a notification as sent before the provider call succeeds. A crash in between loses the message silently. Record "sent" only after success, and de-duplicate retries by key.`,
    `Putting the preference check in the caller instead of the dispatcher. Some path will skip it. Make it impossible to send without passing the check.`,
    `One queue for all notification types. A marketing blast then delays login codes. Give urgent messages their own queue and workers.`
  ],
  quiz: [
    { q: 'Why does a hybrid feed pull posts from huge accounts at read time instead of pushing them?', options: ['Pushing one post to millions of timelines is too slow and costly', 'Posts from huge accounts must always be shown above all others', 'Pull is the only way to keep a feed sorted by the time of posting', 'Huge accounts post so rarely that a ready timeline is not needed'], answer: 0, why: 'Fan-out on write does one insert per follower. For an account with millions of followers that is millions of writes per post, so those posts are merged in at read time.' },
    { q: 'A feed uses offset paging. While a user reads page 1, five new posts arrive. What happens on page 2?', options: ['The user sees the five new posts at the top of page 2', 'The user sees five posts again that were on page 1', 'The server returns an error, as the offset is now invalid', 'Nothing changes, as offsets ignore newly added posts'], answer: 1, why: 'New posts push everything down by five. "Skip 20" now skips the five new ones plus only 15 old ones, so five old posts repeat. A cursor avoids this.' },
    { q: 'What is the safest way to order messages inside one chat conversation?', options: ['By the send time taken from the clock of each phone', 'By the order in which each device happens to get them', 'By a server-assigned id that only increases per conversation', 'By the length of the message, with ties broken by sender name'], answer: 2, why: 'Device clocks differ and arrival order varies per device. An increasing id from the server gives every client the same order.' },
    { q: 'A send to the SMS provider times out. What must the retry carry to avoid a duplicate SMS?', options: ['A fresh random id, so the provider treats it as new', 'A higher priority, so it overtakes the first attempt', 'A shorter text, so the provider can process it faster', 'The same stable key that the first attempt used'], answer: 3, why: 'The first attempt may have succeeded. A stable key lets your service, and a provider that supports idempotency keys, recognise the repeat.' },
    { q: 'Where should the check of notification preferences live?', options: ['In each service that asks for a notification to be sent', 'In the mobile app, after the notification has arrived', 'In the central dispatcher that every send passes through', 'In the template, as a condition around the message text'], answer: 2, why: 'If every caller must remember the check, one will forget. In the dispatcher, no send path can skip it.' },
    { q: 'Why is showing presence (the online dot) costly at scale?', options: ['Each status change may need to reach many contacts', 'Each heartbeat must be stored for ever for audit use', 'Each online user needs a second WebSocket for status', 'Each status must be approved by the other user first'], answer: 0, why: 'A change in the status of one user is a small fan-out to everyone who can see them. Systems limit it to contacts who are looking right now.' }
  ],
  takeaways: [
    `Fan-out on write makes reads fast; fan-out on read makes writes cheap. The hybrid pushes for normal accounts and pulls for huge ones.`,
    `Timelines store ids only, are capped, and are paged with cursors, not offsets.`,
    `Chat keeps a WebSocket open per device, routes by a user-to-server map, and orders by server-assigned ids.`,
    `Sent, delivered and read are three different facts. Track each one for what it really is.`,
    `A notification service is a pipeline: preferences, de-duplication, rate limit, template, queue per channel, retries, tracking.`,
    `Aim for at-least-once delivery plus de-duplication. Retries without a stable key create duplicates.`
  ],
  interview: [
    { q: 'Design a news feed.', a: `<p>Requirements: post, follow, see a feed of recent posts, fast reads, a short delay before followers see a post is acceptable. Estimates: reads far outnumber posts, and fan-out multiplies writes by the average follower count. Design: a post store, a fan-out queue with workers that push post ids into capped per-user timeline caches, and a feed service that merges the cached timeline with recent posts from followed huge accounts, ranks, fetches the posts and returns a page with a cursor. Trade-offs: the celebrity threshold, eventual consistency of fan-out, and filtering deleted posts at read time.</p>` },
    { q: 'How do you guarantee message order and no duplicates in chat?', a: `<p>The server assigns each message an id that only increases within its conversation, and clients sort by it. The client also attaches its own unique id to each message it sends. If it resends after a network drop, the server finds that id and does not store the message twice. After a reconnect, the client asks for everything after its last known id.</p>` },
    { q: 'Design a notification service that never spams users.', a: `<p>One API in front, a dispatcher that every send passes through, and a queue per channel. The dispatcher checks preferences and quiet hours, de-duplicates on a key of event, user and channel, applies per-user rate limits, and renders the template. Workers send with capped retries and backoff and reuse the same key. Urgent messages get their own lane. Provider callbacks update delivery status and remove dead addresses. I would say plainly that delivery is at-least-once with de-duplication, not exactly-once.</p>` },
    { q: 'How do you scale WebSocket connections?', a: `<p>Run many connection servers behind a load balancer, each holding many open sockets, and keep everything except the sockets in shared stores. A shared map of user to server lets any server route a message. Use heartbeats to detect dead connections. Drain connections slowly on deploy, and make clients reconnect with backoff and jitter so a restart does not cause a reconnect storm.</p>` }
  ],
  checklist: [
    `Write the requirements and a rough estimate of reads, writes and fan-out per second`,
    `Choose push, pull or hybrid for the feed and name the threshold you will tune`,
    `Store only ids in timelines, cap their length, and page with a cursor`,
    `Assign message ids on the server and sort by them on every client`,
    `Attach a client-made id to each chat message so resends are stored once`,
    `Place the preference check and de-duplication inside the dispatcher`,
    `Create separate queues for urgent and bulk notifications`,
    `Cap retries, back off between them, and reuse the same key each time`,
    `Record sent, delivered and failed per message from provider callbacks`,
    `Test a provider timeout and a worker crash, then count duplicates and losses`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-el-cases-search — Case Study: Search & Autocomplete             */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-el-cases-search'] = {
  hook: `A search box must find the right ten results out of a billion documents, and its little helper must guess your words before you finish typing them. Neither one ever reads the documents at query time.`,
  intro: `<p>Search looks like magic and is really bookkeeping. The trick is to do the reading ahead of time. Long before anyone types a query, the system reads every document and builds an <span class="term">inverted index</span>: a giant list that says, for each word, which documents contain it. Answering a query is then a quick lookup and some scoring.</p>
<p><span class="term">Autocomplete</span>, also called typeahead, is the list of suggestions that appears under the box while you type. It is a different system with a different goal: for the few letters typed so far, return the most popular completions, fast enough to keep up with your fingers.</p>
<p>This lesson walks both designs the interview way. For search: ingest, the inverted index, tokenising and stemming, ranking with a formula called BM25, pagination, freshness, sharding, and how keyword search joins with vector search. For autocomplete: a trie with the top answers stored at each node, the simpler prefix table, offline popularity updates, client-side tricks, personalisation and safety filters.</p>
<p>For a forward deployed engineer this is daily work. Every RAG system (answering from retrieved documents) is a search system with a model on top. When answers are bad, the cause is usually that search found the wrong text.</p>`,
  realLife: {
    title: 'The index at the back of the book',
    body: `<p>To find "volcano" in a thick textbook you do not read every page. You turn to the index at the back, which lists each word and its page numbers. An inverted index is that same thing for millions of documents. Autocomplete is like a helpful librarian who hears you say "vol..." and offers "volcano? volleyball? volume?", naming first the ones most people ask for.</p>
<p><strong>At a client site:</strong> a manufacturer wanted an assistant for 300,000 maintenance documents. The first build used vector search only. It handled "why is the pump making noise" well and failed on "XK-4471-B torque setting", because a part number has no meaning for an embedding to catch. Engineers typed part numbers all day and lost trust in a week. The FDE added a keyword index with BM25, fused its results with the vector results, and filtered every query by the user's site permissions. On a test set of 150 real questions collected from the engineers, the share of questions with the right document in the top five rose sharply, and that before-and-after table, not the architecture drawing, was what won the client's sign-off.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Search: read first, answer later</h4>
<p>A search system has two halves that run at different times.</p>
<ul>
<li><strong>Indexing (ahead of time):</strong> collect documents, cut them into words, and build the index.</li>
<li><strong>Querying (when you type):</strong> cut the query into words the same way, look each one up, score the matching documents, and return the best few.</li>
</ul>
<p>Collecting documents is called <span class="term">ingest</span>. For the web it is done by a <span class="term">crawler</span>, a program that follows links from page to page. Inside a company it usually means connectors that read from file shares, wikis and ticket systems, with the owner's permission.</p>
<h4>The inverted index</h4>
<p>A normal table goes from document to words: "document 7 contains refund, policy, items". An <span class="term">inverted index</span> turns that around: "refund appears in documents 1 and 3". The list of documents for one word is called a <span class="term">postings list</span>.</p>
<table><thead><tr><th>Term</th><th>Postings (document: count)</th></tr></thead><tbody>
<tr><td>refund</td><td>d1: 1, d3: 2</td></tr>
<tr><td>shipp</td><td>d2: 2</td></tr>
<tr><td>item</td><td>d1: 1, d2: 1</td></tr>
</tbody></table>
<h4>Tokenising and stemming</h4>
<p><span class="term">Tokenising</span> means cutting text into words, called tokens or terms. Then the words are cleaned: made lower case, and very common words such as "the" and "of" (<span class="term">stop words</span>) are often dropped. <span class="term">Stemming</span> cuts a word down to its root, so "refunds", "refunded" and "refund" all become "refund". Stems are not always real words ("shipping" may become "shipp"). That is fine, as long as documents and queries are treated the same way.</p>
<h4>Ranking</h4>
<p>Finding matching documents is easy. Putting the best one first is the real job, and it is called <span class="term">ranking</span>. Two simple ideas carry most of the weight: a document that uses the query word more often is probably more about it, and a rare word (such as "torque") tells you more than a common one (such as "setting").</p>
<h4>Autocomplete: what it must do</h4>
<ul>
<li><strong>Fast.</strong> Suggestions must appear almost as you type. A common target is around 100 milliseconds end to end.</li>
<li><strong>Top-k by popularity.</strong> Show the 5 to 10 completions people search most. "Top-k" just means "the best k items".</li>
<li><strong>By prefix.</strong> A <span class="term">prefix</span> is the start of a word or phrase: "ref" is a prefix of "refund".</li>
<li><strong>Safe.</strong> Never suggest something offensive, or something private that one person once typed.</li>
</ul>
<div class="callout tip">Search and autocomplete are separate systems. Search answers "which documents match?". Autocomplete answers "which past queries start like this?". Autocomplete is built from the log of queries, not from the documents.</div>` },
    { name: 'Intermediate', body: `<h4>Search, the interview way</h4>
<p><strong>Requirements.</strong> Full-text search over the document set; results in a few hundred milliseconds; new documents searchable within minutes; users see only what they may see.</p>
<p><strong>Estimates</strong> (assumptions). 100 million documents × 5 KB of text ≈ 500 GB of text, with an index of a similar order of size. 1,000 queries per second at peak. Those two numbers already say: more than one machine, so shards and replicas.</p>
<h4>Ranking with BM25</h4>
<p><span class="term">BM25</span> is the standard keyword scoring formula, the default in engines built on Lucene, such as Elasticsearch and OpenSearch. For each query term it multiplies two parts:</p>
<ul>
<li><strong>How rare the term is</strong> (inverse document frequency, IDF). Rare terms score higher.</li>
<li><strong>How often it appears in this document</strong> (term frequency, TF), with two corrections. Repeats help less and less: the tenth mention adds far less than the second. And long documents are scaled down, because they contain more of every word.</li>
</ul>
<p>Two knobs control it: <code>k1</code> (how quickly repeats stop helping, often 1.2 to 2) and <code>b</code> (how strongly length is corrected, often 0.75). The first code block is a working inverted index with BM25 in about 50 lines.</p>
<h4>Pagination and freshness</h4>
<p>Page 1 is cheap. Page 500 is not: the engine must find and sort the first 5,000 hits to throw away 4,990. Cap how deep users can page, and use a cursor ("results after this one") for exports.</p>
<p>For <span class="term">freshness</span>, new documents are written into small new index pieces called <span class="term">segments</span>, which become searchable after a short refresh delay and are merged into bigger ones in the background. Updating a document means adding the new version and marking the old one deleted.</p>
<h4>Autocomplete: two data structures</h4>
<div class="compare"><div><h5>Trie with top-k at each node</h5><p>A <span class="term">trie</span> is a tree where each step down is one more letter. Walking "r", "e", "f" lands on the node for "ref". If each node already stores its top-k completions, a lookup costs only as many steps as the prefix has letters. Uses a lot of memory.</p></div><div><h5>Prefix table</h5><p>A plain key-value table: the key is the prefix, the value is the ready top-k list. "re" → [...], "ref" → [...]. Very simple to store in a key-value store, shard and replicate. You limit prefix length to keep it small.</p></div></div>
<p>Both are built <strong>offline</strong>. A batch job counts queries from the logs every hour or day, often giving recent days more weight, builds a fresh structure, and swaps it in. Suggestions do not need to be correct to the second. The second code block builds the trie and tests it against a slow, obviously correct version.</p>
<h4>Client-side tricks</h4>
<ul>
<li><strong>Debouncing:</strong> wait until the user pauses for a short time (often 150 to 300 ms) before sending a request, so "refund" is one or two calls and not six.</li>
<li><strong>Cancel stale requests:</strong> drop the answer for "re" if the user has already typed "refu".</li>
<li><strong>Cache:</strong> keep recent prefixes in the browser, and let a CDN cache the answers for short, common prefixes.</li>
</ul>
<div class="callout tip"><strong>Coming from C#?</strong> In the code, <code>defaultdict(dict)</code> is a <code>Dictionary</code> that creates an empty inner dictionary on first use, <code>Counter</code> counts items like a <code>GroupBy</code> with <code>Count</code>, and a sort key of <code>(-count, phrase)</code> is like <code>OrderByDescending(count).ThenBy(phrase)</code>.</div>` },
    { name: 'Expert', body: `<h4>Sharding the index</h4>
<p>The common layout is <strong>document partitioning</strong>: each shard holds a slice of the documents and a complete small index for them. A query goes to <em>every</em> shard (scatter), each returns its own top-k, and a coordinator merges them (gather). This is simple and writes touch one shard. The costs: every query hits all shards, so the slowest shard sets your latency, and deep pages get worse, because each shard must return offset + size hits. Replicas of each shard add read capacity and survive node loss.</p>
<div class="callout warn">Each shard computes term rarity from its own documents. With small or uneven shards, the same document can score differently depending on where it lives. Keep shards similar in size, or use the engine's option for global statistics when ranking looks odd.</div>
<h4>Combining keyword and vector search</h4>
<table><thead><tr><th></th><th>Keyword (BM25)</th><th>Vector</th></tr></thead><tbody>
<tr><td>Strong at</td><td>Exact words: part numbers, names, error codes</td><td>Meaning: different words, same idea</td></tr>
<tr><td>Weak at</td><td>Synonyms and loose wording</td><td>Rare exact strings, short codes</td></tr>
</tbody></table>
<p><span class="term">Hybrid search</span> runs both and merges the two lists. Their scores are on different scales, so a common method ignores scores and uses rank only: <span class="term">Reciprocal Rank Fusion</span> (RRF) gives each document the sum of 1 / (k + its rank) over the lists, with k often 60. A reranker model can then reorder the top results. Apply permission filters <em>inside</em> both searches, not after, or a page of ten results may shrink to three.</p>
<h4>Autocomplete at scale</h4>
<ul>
<li><strong>Size.</strong> Example: 10 million daily users × 10 searches × about 4 requests per search after debouncing = 400 million requests per day, about 4,600 per second on average. Answers are tiny and highly cacheable.</li>
<li><strong>Scaling.</strong> The whole structure usually fits in memory. Replicate it for traffic. If it outgrows one machine, shard by prefix range, balancing by traffic and not by letter count (far more queries start with "s" than with "x").</li>
<li><strong>Updating.</strong> Top-k lists stored at nodes are costly to change in place, because one count change touches every node along the path and may bring in a phrase the list never held. So rebuild offline and swap whole versions. A small real-time layer can add trending queries on top.</li>
<li><strong>Personalisation.</strong> Merge the global list with the user's own recent searches, held in a small per-user store. Keep personal suggestions private to that user.</li>
<li><strong>Safety.</strong> Filter at build time <em>and</em> at serving time, so a newly blocked phrase disappears without a rebuild. Require a minimum number of different users before a query can be suggested, so one person's private search never shows up for others.</li>
</ul>
<h4>In front of the client</h4>
<p>The client architect will ask: "How do we know search is good, and how do we know it respects our permissions?" Bring measurements on <em>their</em> queries:</p>
<ul>
<li><strong>A golden set:</strong> 100 to 200 real questions with the documents that should be found, written with the client's experts.</li>
<li><strong>Quality numbers:</strong> recall@k (how often the right document is in the top k), shown for keyword only, vector only and hybrid, side by side.</li>
<li><strong>Speed and freshness:</strong> p95 query latency, and minutes from "document saved" to "document searchable".</li>
<li><strong>A permission test:</strong> the same query run as two users with different access, with different results, plus proof that suggestions never reveal titles a user may not see.</li>
</ul>
<p>In an interview, state the split early: "I will build the index offline and keep the query path to a lookup, a score and a merge."</p>` }
  ],
  flow: {
    title: 'From a new document to a ranked result',
    steps: [
      { title: 'Ingest', desc: 'A crawler or connector fetches the document with its metadata and access list, and puts it on an indexing queue.' },
      { title: 'Tokenise and normalise', desc: 'Text is cut into terms, lower-cased, stop words are dropped, and each term is stemmed to its root.' },
      { title: 'Write postings', desc: 'For each term, the document id and count are added to the postings list of that term in a new index segment.' },
      { title: 'Refresh', desc: 'After a short delay the new segment becomes searchable. Small segments are merged in the background.' },
      { title: 'Query arrives', desc: 'The query text goes through the same tokenising and stemming as the documents did.' },
      { title: 'Scatter and score', desc: 'Every shard looks up the terms, applies the permission filter, scores matches with BM25 and returns its top-k.' },
      { title: 'Gather and fuse', desc: 'The coordinator merges shard results, fuses them with vector search results by rank, and reranks the top few.' },
      { title: 'Return a page', desc: 'The best ten are returned with a cursor for the next page. The query is logged for the autocomplete build.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Inverted index with tokenising, stemming and BM25 scoring (runs as is)', code: `import math
import re
from collections import Counter, defaultdict

STOP_WORDS = {"a", "an", "the", "of", "to", "in", "is", "and", "for", "on"}

def stem(word: str) -> str:
    """A very rough stemmer: cut common endings. Real ones (Porter, Snowball) do far more."""
    for ending in ("ing", "ed", "s"):
        if word.endswith(ending) and len(word) - len(ending) >= 3:
            return word[: -len(ending)]
    return word

def tokenize(text: str) -> list[str]:
    words = re.findall(r"[a-z0-9]+", text.lower())
    return [stem(w) for w in words if w not in STOP_WORDS]

class InvertedIndex:
    def __init__(self, k1: float = 1.5, b: float = 0.75):
        self.k1, self.b = k1, b
        self.postings = defaultdict(dict)     # term -> {doc_id: times the term appears}
        self.doc_len: dict[str, int] = {}

    def add(self, doc_id: str, text: str) -> None:
        terms = tokenize(text)
        self.doc_len[doc_id] = len(terms)
        for term, freq in Counter(terms).items():
            self.postings[term][doc_id] = freq

    def search(self, query: str, top_k: int = 3) -> list[tuple[str, float]]:
        n_docs = len(self.doc_len)
        avg_len = sum(self.doc_len.values()) / n_docs
        scores: dict[str, float] = defaultdict(float)
        for term in tokenize(query):
            docs = self.postings.get(term, {})
            if not docs:
                continue
            # Rare terms count more: idf is high when few documents hold the term.
            idf = math.log(1 + (n_docs - len(docs) + 0.5) / (len(docs) + 0.5))
            for doc_id, tf in docs.items():
                # BM25: repeats help less and less, and long documents are scaled down.
                norm = 1 - self.b + self.b * self.doc_len[doc_id] / avg_len
                scores[doc_id] += idf * tf * (self.k1 + 1) / (tf + self.k1 * norm)
        ranked = sorted(scores.items(), key=lambda item: (-item[1], item[0]))
        return [(doc_id, round(score, 3)) for doc_id, score in ranked[:top_k]]

index = InvertedIndex()
index.add("d1", "Refund policy for damaged items")
index.add("d2", "Shipping times and shipping costs for large items")
index.add("d3", "How to request a refund: refunds are paid in five days")
index.add("d4", "Store opening hours")

print(tokenize("Refunds for damaged items"))    # ['refund', 'damag', 'item']
print(dict(index.postings["refund"]))           # {'d1': 1, 'd3': 2}
print(index.search("refunds"))                  # [('d3', 0.848), ('d1', 0.776)]
print(index.search("shipping costs"))           # [('d2', 2.776)]
print(index.search("damaged item refund"))      # [('d1', 2.901), ('d3', 0.848), ('d2', 0.651)]` },
    { lang: 'python', title: 'Autocomplete trie with top-k stored at every node, tested against brute force (runs as is)', code: `class TrieNode:
    def __init__(self):
        self.children: dict[str, "TrieNode"] = {}
        self.top: list[tuple[int, str]] = []    # best k (count, phrase) under this node

class Autocomplete:
    """Built OFFLINE from a full table of phrase -> search count, then only read.
    Every node keeps its own top-k list, so a lookup never walks the subtree."""
    def __init__(self, counts: dict[str, int], k: int = 3, blocked: set[str] | None = None):
        self.k = k
        self.root = TrieNode()
        blocked = blocked or set()
        for phrase, n in counts.items():
            if phrase in blocked:               # unsafe suggestions never enter the trie
                continue
            self._insert(phrase, n)

    def _insert(self, phrase: str, n: int) -> None:
        node = self.root
        for ch in phrase:
            node = node.children.setdefault(ch, TrieNode())
            node.top.append((n, phrase))
            # Highest count first; ties in A-Z order. Keep only the best k.
            node.top.sort(key=lambda item: (-item[0], item[1]))
            del node.top[self.k:]

    def suggest(self, prefix: str) -> list[str]:
        node = self.root
        for ch in prefix.lower():
            node = node.children.get(ch)
            if node is None:
                return []                       # nobody has searched anything like this
        return [phrase for _, phrase in node.top]

def brute_force(counts: dict[str, int], prefix: str, k: int) -> list[str]:
    """The slow, obviously right answer. Used to test the trie."""
    matches = [(n, p) for p, n in counts.items() if p.startswith(prefix)]
    matches.sort(key=lambda item: (-item[0], item[1]))
    return [p for _, p in matches[:k]]

counts = {
    "refund": 900, "refund policy": 700, "refund status": 700, "refurbished": 150,
    "return label": 400, "reset password": 950, "receipt": 300, "red shoes": 80,
    "rude word": 500,
}
ac = Autocomplete(counts, k=3, blocked={"rude word"})

print(ac.suggest("re"))       # ['reset password', 'refund', 'refund policy']
print(ac.suggest("ref"))      # ['refund', 'refund policy', 'refund status']
print(ac.suggest("refu"))     # ['refund', 'refund policy', 'refund status']
print(ac.suggest("ru"))       # []  the blocked phrase is never suggested
print(ac.suggest("xyz"))      # []

# Check every prefix of every phrase against the slow version.
safe = {p: n for p, n in counts.items() if p != "rude word"}
for phrase in safe:
    for end in range(1, len(phrase) + 1):
        assert ac.suggest(phrase[:end]) == brute_force(safe, phrase[:end], 3)
print("trie matches brute force on every prefix")` },
    { lang: 'text', title: 'Architecture sketch: search and autocomplete', code: `SEARCH: indexing path (offline, minutes)
  sources (files, wiki, tickets)            with the owner's permission
        |
  [ Crawler / connectors ] --> [ Indexing queue ] --> [ Indexers ]
                                                        tokenise, stem,
                                                        build postings + vectors
                                                              |
                         +------------------+-----------------+
                         v                  v                 v
                    [ Shard 1 ]        [ Shard 2 ]  ...   [ Shard N ]
                    + replicas         + replicas         + replicas
                    (each: inverted index, vector index, access lists)

SEARCH: query path (milliseconds)
  user --> [ Search API ] --> scatter to all shards
                                each: filter by permission, BM25 top-k, vector top-k
                          <-- gather, fuse by rank (RRF), rerank top results
                          --> page of results + cursor
                          --> query log

AUTOCOMPLETE: build path (offline, hourly or daily)
  query log --> [ Aggregation job ]  count per query, recent days weigh more,
                                     drop rare, private and blocked queries
            --> [ Builder ]          trie or prefix table with top-k per prefix
            --> new version --> swap in on all suggestion servers

AUTOCOMPLETE: serve path (target: about 100 ms end to end)
  keystrokes --> debounce in the browser --> [ CDN cache for short prefixes ]
             --> [ Suggestion servers ]  in-memory lookup: prefix -> top-k
                   + merge user's recent searches (personal, private)
                   + serving-time blocklist check
             --> 5 to 10 suggestions` }
  ],
  pitfalls: [
    `Tokenising queries differently from documents. If documents are stemmed and queries are not, "refunds" finds nothing. Use the same analysis chain on both sides.`,
    `Using vector search alone for text full of codes and names. Part numbers and error codes need exact matching. Add a keyword index and fuse the results.`,
    `Filtering by permission after ranking. The page may come back half empty, and counts can leak what exists. Filter inside the search.`,
    `Allowing unlimited deep paging. Page 5,000 forces every shard to sort a huge list. Cap the depth and offer a cursor.`,
    `Updating autocomplete counts live on every query. It is costly and easy to game. Aggregate offline, rebuild, and swap versions.`,
    `Building suggestions from raw query logs with no filter. Private or offensive queries can end up in front of everyone. Require a minimum number of users per query and apply a blocklist.`
  ],
  quiz: [
    { q: 'What does an inverted index map?', options: ['Each document to the full list of the terms inside it', 'Each term to the list of documents that contain it', 'Each user to the list of queries they have typed', 'Each query to the one document that answers it best'], answer: 1, why: 'It is "inverted" because it goes from term to documents, like the index at the back of a book, which lets a query jump straight to matching documents.' },
    { q: 'In BM25, a term appears 2 times in document A and 20 times in document B of the same length. How do the scores for that term compare?', options: ['B scores exactly ten times as much as A does', 'B scores higher than A, but far less than ten times', 'A and B score the same, as both contain the term', 'A scores higher, as BM25 punishes repeated terms'], answer: 1, why: 'BM25 makes repeats count less and less (term frequency saturation). More mentions still help, but each extra one adds little.' },
    { q: 'Why does a trie node store its own top-k completions?', options: ['So a lookup need not search the whole subtree below it', 'So the trie uses less memory than a plain prefix table', 'So popularity counts can be changed live at low cost', 'So unsafe suggestions are filtered out automatically'], answer: 0, why: 'With the list stored at the node, a lookup is just a walk down the prefix. The price is more memory and costly updates, which is why the trie is rebuilt offline.' },
    { q: 'What does debouncing do in an autocomplete client?', options: ['Sends one request per key press, but in parallel', 'Caches every suggestion list on the server side', 'Waits for a short pause in typing before it sends', 'Sorts the suggestions again inside the browser'], answer: 2, why: 'Debouncing waits until the user stops typing for a moment, so fast typing produces one or two requests and not one per letter.' },
    { q: 'An engineer searches for the part number "XK-4471-B". Which search type is most likely to find the exact document?', options: ['Vector search, since it understands what the code means', 'Keyword search, since it matches the exact string', 'Neither one, since codes cannot be put in an index', 'Autocomplete, since it knows the most popular codes'], answer: 1, why: 'Embeddings capture meaning, and a part number has little. Exact term matching is what keyword search is for, which is why hybrid search exists.' },
    { q: 'An index is split into 10 shards by document. A user asks for results 991 to 1,000. How many hits must each shard return to the coordinator?', options: ['Its best 10 hits', 'Its best 100 hits', 'Its best 1,000 hits', 'All of its matching hits'], answer: 2, why: 'The coordinator cannot know which shard holds the hits ranked 991 to 1,000, so each shard must send its top offset + size, which is 1,000.' }
  ],
  takeaways: [
    `Search does the reading ahead of time. Query time is a lookup in the inverted index, a score and a merge.`,
    `Tokenise, normalise and stem documents and queries in exactly the same way.`,
    `BM25 rewards rare terms and repeated terms, with less and less gain per repeat and a correction for long documents.`,
    `Shard by document, scatter the query to all shards, gather and merge. Deep pages and the slowest shard are the costs.`,
    `Hybrid search fuses keyword and vector results by rank. Keyword finds exact strings; vectors find meaning.`,
    `Autocomplete is built offline from query logs as prefix → top-k, served from memory, debounced on the client and filtered for safety.`
  ],
  interview: [
    { q: 'Design a search system for 100 million documents.', a: `<p>Requirements: full-text search, results in a few hundred milliseconds, new documents searchable within minutes, permission-aware. Estimate: about 500 GB of text, 1,000 queries per second at peak, so several shards with replicas. Indexing path: connectors, a queue, indexers that tokenise, stem and write segments. Query path: analyse the query the same way, scatter to all shards, filter by permission, score with BM25, gather and merge, return a page with a cursor. Deep dives: freshness through segment refresh, deep paging limits, and hybrid fusion with vector search. Measure with a golden set and recall@k.</p>` },
    { q: 'Design autocomplete for a search box.', a: `<p>Requirements: top 5 to 10 completions by popularity for a prefix, in about 100 ms, safe. Data: a trie with top-k stored at each node, or a prefix-to-list table in a key-value store. Build it offline from aggregated query logs with a time decay and swap versions. Serve from memory behind replicas, with CDN caching for short prefixes. On the client, debounce, cancel stale requests and cache. Add personal recent searches per user, a blocklist checked at build and at serving time, and a minimum number of users before a query can appear.</p>` },
    { q: 'Explain BM25 in simple terms.', a: `<p>It scores a document for a query by adding up a score per query term. Each term's score is its rarity across all documents times how often it appears in this document. Two corrections make it work well: repeats give less and less extra credit, controlled by k1, and long documents are scaled down, controlled by b. It needs no training and is a strong baseline that is hard to beat for exact wording.</p>` },
    { q: 'Trie or prefix table for autocomplete?', a: `<p>A trie with cached top-k gives lookups in time equal to the prefix length and shares storage between prefixes, but it is a custom in-memory structure you must build, ship and replicate yourself. A prefix table is just keys and values, so any key-value store can hold, shard and replicate it, at the cost of storing each list separately and capping prefix length. For most teams the prefix table is the simpler first choice.</p>` }
  ],
  checklist: [
    `Collect 100 to 200 real queries with expected documents before tuning anything`,
    `Define one analysis chain (tokenise, lower-case, stop words, stemming) and use it for documents and queries`,
    `Build the keyword index and check a few postings lists by hand`,
    `Measure recall@k for keyword, vector and hybrid search on the golden set`,
    `Apply permission filters inside the search and test with two users of different access`,
    `Cap paging depth and provide a cursor for long result lists`,
    `Measure the time from document saved to document searchable`,
    `Build autocomplete offline from query logs and swap versions without downtime`,
    `Add debouncing, request cancelling and caching in the client`,
    `Filter suggestions with a blocklist and a minimum-users rule, at build time and at serving time`
  ]
};
