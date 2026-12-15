// NexLearn content — Forward Deployed Engineering (file 7d)
// Topics: fde-governance, fde-ai-incidents, fde-stakeholders
window.CONTENT = window.CONTENT || {};

/* ------------------------------------------------------------------ */
/* fde-governance — AI Governance: Audit Logging, Model Cards,         */
/* Retention & Human-in-the-Loop Gates                                 */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-governance'] = {
  hook: `One day someone will ask "why did your AI do that to this customer on 3 March?" The answer is either in a record you can prove nobody edited, or it does not exist.`,
  intro: `<p><span class="term">AI governance</span> is the set of rules, records and checks that let an organisation show three things: what its AI system is allowed to do, what it really did, and who is responsible. It sounds like a job for lawyers. Day to day, most of it is engineering work that you will build.</p>
<p>This lesson covers the four pieces you will be asked for at almost every client. An <span class="term">audit log</span> is a record of who did what and when. A <span class="term">model card</span> (and its bigger sibling, the <span class="term">system card</span>) is a short document that says what the system is for and where it fails. A <span class="term">retention policy</span> says how long each kind of data is kept and how it is deleted. A <span class="term">human-in-the-loop gate</span> is a step where a person must approve before the system does something that matters.</p>
<p>None of these make the model smarter. They make the system <em>defensible</em>: when something goes wrong, or when an auditor walks in, the client can show what happened instead of guessing. In banks, hospitals and insurers, a system that cannot do this does not go live, however good its answers are.</p>
<p>One note before we start. This lesson is general information, not legal advice. Which laws and rules apply to a client is a question for the client's counsel or compliance team. Your job is to build the evidence they need.</p>`,
  realLife: {
    title: 'The ship\'s logbook and the pharmacy counter',
    body: `<p>A ship keeps a logbook. The pages are bound and numbered, and entries are written in ink, one after another. You may add a new line. You may not tear out a page, and if you try, the missing page number shows. That is an audit log: you can only add to it, and changes are easy to spot. Now think of a pharmacy counter. The doctor writes the prescription, but a pharmacist looks at it before any medicine is handed over. That pause, with a trained person who can say no, is a human-in-the-loop gate.</p>
<p><strong>At a client site:</strong> you build a claims assistant for an insurer. It reads a claim, finds the policy wording, and proposes "pay" or "decline". Six months later a customer complains that their claim was declined unfairly. The compliance team asks you five questions: which model version answered, which prompt version was live, which policy paragraphs the system retrieved, what it proposed, and which adjuster approved it. A team with a proper audit log answers in twenty minutes with one request id. A team without one spends three weeks reading application logs, and still cannot prove that nothing was changed afterwards. The second team usually loses the client's trust, even if the assistant was right.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>What governance means day to day</h4>
<p>Governance is being able to answer a small set of questions, quickly and with proof.</p>
<table>
<thead><tr><th>Someone asks</th><th>What answers it</th></tr></thead>
<tbody>
<tr><td>What did the system do, and who was involved?</td><td>Audit log</td></tr>
<tr><td>What is this system for, and where does it fail?</td><td>Model card and system card</td></tr>
<tr><td>How long do you keep our data, and how is it deleted?</td><td>Retention policy</td></tr>
<tr><td>Can it take a serious action with no person checking?</td><td>Human-in-the-loop gate</td></tr>
</tbody>
</table>
<h4>The four pieces in one line each</h4>
<ul>
<li><strong>Audit log.</strong> A diary the system writes about itself: who asked, when, which model and prompt version answered, what documents it read, what it said, and what a person approved. You can add lines but not change old ones.</li>
<li><strong>Model card.</strong> A one or two page fact sheet for a model: what it is meant for, what it is not meant for, how it was tested and what risks are known. A <span class="term">system card</span> does the same for the whole system you built around the model: prompts, document sources, tools and human checks.</li>
<li><strong>Retention policy.</strong> A table that lists each kind of data (prompts, answers, logs, embeddings) with how long it lives and how it is removed. An <span class="term">embedding</span> is a list of numbers that stands for a piece of text, used for search.</li>
<li><strong>Human-in-the-loop gate.</strong> A stop sign in the flow. The system prepares an action, then waits for a person to approve, change or reject it.</li>
</ul>
<h4>Which actions need a gate?</h4>
<p>Not every answer needs a person. A gate belongs in front of <span class="term">consequential actions</span>: actions that touch someone's money, access, legal position, health or job. A simple test: is it hard to undo, and would a person be upset to learn a machine did it alone?</p>
<div class="callout tip">Summarising a document is low risk. Sending a refund, unlocking an account, mailing a legal notice, suggesting a dose, or rejecting a job applicant is not. Draw the line with the client in writing before you build.</div>
<h4>Three names you will hear</h4>
<p>Clients will mention frameworks. Know what each one is.</p>
<table>
<thead><tr><th>Name</th><th>What it is</th><th>Kind</th></tr></thead>
<tbody>
<tr><td>NIST AI RMF</td><td>A risk management framework from the US standards body NIST. It is organised around four functions: Govern, Map, Measure, Manage.</td><td>Voluntary guidance</td></tr>
<tr><td>ISO/IEC 42001</td><td>An international standard for an "AI management system": the policies, roles and processes an organisation runs to manage its AI.</td><td>Standard that an organisation can be certified against</td></tr>
<tr><td>EU AI Act</td><td>A European Union law that sets duties by risk level. Some uses are banned, "high-risk" uses carry the heaviest duties, and some uses must be transparent.</td><td>Law, with duties phased in over several years</td></tr>
</tbody>
</table>
<p>Whether any of these applies to a given system, and how, is for the client's counsel to decide. The four pieces in this lesson are the kind of evidence all three ask for.</p>` },
    { name: 'Intermediate', body: `<h4>What one audit entry holds</h4>
<p>Write one entry per event, not one per request. A single request can produce several: the model call, a proposed action, a human decision. Tie them together with a <span class="term">request id</span>, a unique label that travels through every step.</p>
<ul>
<li><strong>Who:</strong> the user id, or the service name if a program acted.</li>
<li><strong>When:</strong> a timestamp in UTC, the shared world clock, so time zones cannot confuse the order.</li>
<li><strong>With which:</strong> the exact model version and the prompt version. "The latest" is not a version.</li>
<li><strong>What it retrieved:</strong> ids and versions of the documents, or pieces of documents (chunks), it read.</li>
<li><strong>What it answered or proposed:</strong> the text, or a pointer to it.</li>
<li><strong>What a human approved:</strong> who, the decision, any edit, and the reason.</li>
</ul>
<h4>Tamper evidence: append-only plus a hash chain</h4>
<p><span class="term">Append-only</span> means you can add entries at the end but never change or remove old ones. To prove that, we use a <span class="term">hash</span>: a short fingerprint computed from data. Change one character of the data and the fingerprint changes completely. In a <span class="term">hash chain</span>, every entry stores the fingerprint of the entry before it. Edit an old entry and its fingerprint no longer matches what the next entry recorded, so the break is visible. The first code block builds and tests this in about seventy lines.</p>
<h4>Access to logs, and their privacy</h4>
<p>An audit log holds what users typed and what the system read. That often includes personal data. So the log needs at least the same protection as the source data.</p>
<ul>
<li>Limit who can read it, by role. Record every read of the log as well.</li>
<li>Split it in two: a small chained log of ids, versions and hashes, and a separate content store for full prompts and answers with tighter access.</li>
<li>Mask secrets and card numbers before writing, not after.</li>
</ul>
<h4>Model card and system card contents</h4>
<p>Both follow the same headings: intended use, out-of-scope use, limits, a training data summary, evaluation results, known risks, and a contact. As a forward deployed engineer you rarely trained the model, so you link the provider's model card and write the system card yourself. The second code block is a template.</p>
<h4>Retention: one row per data store</h4>
<table>
<thead><tr><th>Data</th><th>Question to settle</th><th>How it is deleted</th></tr></thead>
<tbody>
<tr><td>Prompts and outputs</td><td>How long are they needed for support and evaluation?</td><td>Scheduled delete job</td></tr>
<tr><td>Audit log</td><td>How long must decisions stay provable?</td><td>Whole old segments expire by policy</td></tr>
<tr><td>Embeddings</td><td>Do they go when the source document goes?</td><td>Delete by document id in the vector index</td></tr>
<tr><td>Caches and backups</td><td>Are they inside the policy?</td><td>Short expiry; backup rotation</td></tr>
<tr><td>Provider side</td><td>What does the model provider keep, and for how long?</td><td>Per contract; check the current terms</td></tr>
</tbody>
</table>
<div class="callout warn">A deletion that skips embeddings, caches or backups is not a deletion. List every place a copy can live, then test the delete job with a real document id.</div>
<div class="callout idea"><strong>Coming from C#?</strong> <code>hashlib.sha256(data).hexdigest()</code> is the Python cousin of <code>SHA256.HashData(bytes)</code> plus <code>Convert.ToHexString</code>. <code>json.dumps(obj, sort_keys=True)</code> gives a stable key order; with <code>System.Text.Json</code> you must control property order yourself before hashing.</div>` },
    { name: 'Expert', body: `<h4>What a hash chain does not give you</h4>
<p>A chain is <strong>tamper-evident</strong>, not tamper-proof. It shows that an entry changed. It cannot stop the change. And a person who can rewrite the whole file can recompute every hash, giving a chain that verifies perfectly. Three defences close that gap:</p>
<ul>
<li><strong>Anchor the head.</strong> On a schedule, copy the latest hash to a place the log writer cannot change: another team's system, or write-once storage (often called WORM, "write once, read many").</li>
<li><strong>Use a key.</strong> Compute the fingerprint with a secret key (an HMAC) or sign it, with the key held in a separate key service.</li>
<li><strong>Verify on a schedule.</strong> A chain nobody checks proves nothing. Run verification daily and alert on failure.</li>
</ul>
<p>At scale, a chain needs one strict order, so many writers need one service that hands out the order, or one chain per partition. Hashing depends on exact bytes, so fix the rules for key order, number format and text encoding across services.</p>
<h4>Append-only versus the right to delete</h4>
<p>Retention says "delete after 90 days". The audit log says "never change". Both can hold if personal content never enters the chain. Log a pointer and a hash; keep the content in a store with its own delete job. Some teams also use <span class="term">crypto-shredding</span>: encrypt the content with its own key and destroy the key when the content must go. And when a dispute starts, the client may order a <span class="term">legal hold</span>, which pauses deletion for the affected records. Your delete jobs must be able to honour that.</p>
<h4>Gates that are real, not a rubber stamp</h4>
<p>People tend to trust a machine's suggestion. This is <span class="term">automation bias</span>. A reviewer who clicks "approve" two hundred times a day stops reading. Design against it:</p>
<ul>
<li><strong>Show the evidence, not only the verdict:</strong> the proposed action, the source passages, what the checks said, and what will change if approved.</li>
<li><strong>Make approving cost a thought:</strong> ask for a reason on high-value items, and allow edit as well as approve or reject.</li>
<li><strong>Seed test cases:</strong> mix in known-wrong proposals and count how many reviewers catch.</li>
<li><strong>Protect attention:</strong> cap the queue per person and route only the risky cases to people.</li>
</ul>
<table>
<thead><tr><th>Signal</th><th>Likely meaning</th></tr></thead>
<tbody>
<tr><td>Override rate near zero, reviews take seconds</td><td>Rubber stamp, or the gate sits on the wrong actions</td></tr>
<tr><td>Override rate very high</td><td>The model is not good enough; people are doing the work</td></tr>
</tbody>
</table>
<p>The <span class="term">override rate</span> is the share of proposals a reviewer rejected or edited. Track it per reviewer, per action type and per week.</p>
<h4>In front of the client</h4>
<p>The risk officer will ask: <strong>"Show me one decision from last month, end to end, and prove the record was not changed."</strong> Do it live. Take a request id, pull the chain of entries, open the approval record, and run the verification against the anchored hash. Bring four numbers: the share of consequential actions that passed a gate (it should be all of them), the override rate, the catch rate on seeded cases, and the date of the last successful deletion test. If they ask "are we compliant with the EU AI Act?", do not answer yes or no. Say which evidence you produce and that their counsel maps it to the law.</p>` }
  ],
  flow: {
    title: 'One consequential request, from question to provable record',
    steps: [
      { title: 'Request arrives', desc: 'The system gives the request a unique id and logs who asked and when (UTC).' },
      { title: 'Model call is logged', desc: 'An entry records the model version, prompt version and the ids of the documents that were retrieved.' },
      { title: 'Action is proposed', desc: 'The system decides the action is consequential (for example a refund) and logs the proposal instead of running it.' },
      { title: 'Human gate', desc: 'A reviewer sees the proposal, the evidence and the check results, then approves, edits or rejects with a reason.' },
      { title: 'Decision is logged', desc: 'The approval record is saved and a chained entry points to it. Only now does the action run.' },
      { title: 'Chain is anchored', desc: 'On a schedule, the latest hash is copied to storage that the log writer cannot change.' },
      { title: 'Verify and review', desc: 'A daily job re-checks the chain. Weekly, the team looks at override rates and seeded-case catch rates.' },
      { title: 'Retention runs', desc: 'Delete jobs remove expired prompts, outputs and embeddings. The chain keeps only pointers and hashes.' }
    ]
  },
  code: [
    { lang: 'python', title: 'An append-only audit log with a hash chain, and a verifier (standard library, runs as is)', code: `import hashlib
import json
import tempfile
from datetime import datetime, timezone
from pathlib import Path

GENESIS = "0" * 64  # the "previous hash" used by the very first entry


def hash_entry(body: dict) -> str:
    # Sorted keys and fixed separators: the same data always gives the
    # same bytes, so it always gives the same hash.
    raw = json.dumps(body, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


class AuditLog:
    def __init__(self, path: str):
        self.path, self.seq, self.last_hash = path, 0, GENESIS
        if Path(path).exists():  # carry on an existing chain
            with open(path, encoding="utf-8") as f:
                for line in f:
                    rec = json.loads(line)
                    self.seq, self.last_hash = rec["seq"], rec["hash"]

    def append(self, actor: str, action: str, **details) -> None:
        body = {
            "seq": self.seq + 1,
            "ts": datetime.now(timezone.utc).isoformat(),
            "actor": actor,      # who: a user id or a service name
            "action": action,    # what happened
            "details": details,  # model, prompt version, document ids...
            "prev_hash": self.last_hash,
        }
        rec = dict(body, hash=hash_entry(body))
        with open(self.path, "a", encoding="utf-8") as f:  # "a": add at the end only
            f.write(json.dumps(rec) + "\\n")
        self.seq, self.last_hash = rec["seq"], rec["hash"]


def verify(path: str) -> tuple[bool, str]:
    prev, count = GENESIS, 0
    with open(path, encoding="utf-8") as f:
        for line in f:
            rec = json.loads(line)
            body = {k: v for k, v in rec.items() if k != "hash"}
            if rec["seq"] != count + 1 or rec["prev_hash"] != prev:
                return False, "chain broken at seq " + str(rec["seq"])
            if hash_entry(body) != rec["hash"]:
                return False, "entry changed at seq " + str(rec["seq"])
            prev, count = rec["hash"], count + 1
    return True, "ok: " + str(count) + " entries"


log_file = Path(tempfile.mkdtemp()) / "audit.jsonl"
log = AuditLog(str(log_file))
# Log ids, versions and hashes. Keep full prompts and answers in a separate
# store with its own access rules and retention period.
log.append("svc:claims-assistant", "llm_call", request_id="req-1", user="u-204",
           model="your-model-name", prompt_version="triage-v7",
           retrieved=["policy-88#p3"], answer_sha256="9f2c...")
log.append("svc:claims-assistant", "action_proposed", request_id="req-1",
           proposal="refund", amount=180)
log.append("u-311", "action_approved", request_id="req-1", reason="matches policy")
print(verify(str(log_file))[1])   # ok: 3 entries

# Someone edits the amount in entry 2 with a text editor.
text = log_file.read_text(encoding="utf-8")
log_file.write_text(text.replace('"amount": 180', '"amount": 980'), encoding="utf-8")
print(verify(str(log_file))[1])   # entry changed at seq 2` },
    { lang: 'text', title: 'System card template (link the provider\'s model card, write this part yourself)', code: `SYSTEM CARD
===========
System name:        <for example: Claims Triage Assistant>
Version / date:     <system version>  /  <date of this card>
Owner and contact:  <team name, a named person, an email or channel>

1. INTENDED USE
   What it does:    <one or two sentences, in plain words>
   Who uses it:     <roles, for example: claims adjusters, not customers>
   Decisions it supports: <for example: proposes pay / decline / refer>

2. OUT OF SCOPE (do not use it for)
   - <for example: fraud accusations, medical advice, final decisions>

3. MODEL(S)
   Model and version:   <exact pinned version, never "latest">
   Provider model card: <link>
   Training data summary:
     - Base model: see the provider's card (we did not train it).
     - Fine-tuning by us: <none / what data, from when, how many examples>

4. DATA THE SYSTEM READS AT RUN TIME
   Sources:       <document stores, databases, tools it can call>
   Personal data: <yes/no, which kinds, who approved the use>

5. EVALUATION RESULTS
   Test set:   <name, size, date, who labelled it>
   Results:    <metric = value, for each metric the client agreed>
   By group:   <results split by product, language or customer type>
   Not tested: <say plainly what you did not measure>

6. LIMITS
   - <for example: weak on handwritten forms; English and Spanish only>

7. RISKS AND WHAT REDUCES THEM
   Risk: <wrong decline>   Reduced by: <human gate on every decline>
   Risk: <data leak>       Reduced by: <per-user access filter on search>

8. HUMAN OVERSIGHT
   Actions that need approval: <list>
   Who approves:               <role>
   Override rate, last 30 days: <value>

9. LOGGING AND RETENTION
   Audit log: <where, who can read it, how it is verified>
   Retention: <prompts N days, outputs N days, logs N years, embeddings
               deleted with their source document>

10. CHANGE HISTORY
   <date>  <what changed: model, prompt, sources>  <who approved>` },
    { lang: 'json', title: 'One approval record for a human-in-the-loop gate', code: `{
  "approval_id": "apr-000412",
  "request_id": "req-7f3a91",
  "created_at": "2026-11-03T09:14:22Z",
  "risk_category": "money",
  "action": {
    "type": "refund",
    "target": "claim-55021",
    "amount": 180.0,
    "currency": "EUR",
    "reversible": true
  },
  "proposed_by": {
    "system": "claims-assistant",
    "system_version": "1.8.2",
    "model": "your-model-name",
    "prompt_version": "triage-v7"
  },
  "shown_to_reviewer": {
    "summary": "Customer was charged twice for the same repair.",
    "evidence": [
      { "doc_id": "policy-88", "doc_version": "2026-09", "section": "3.2" },
      { "doc_id": "invoice-9917", "doc_version": "1", "section": "lines 4-5" }
    ],
    "checks": { "amount_within_limit": true, "duplicate_refund": false },
    "what_happens_if_approved": "EUR 180.00 is returned to the card on file."
  },
  "reviewer": {
    "id": "u-311",
    "role": "claims_adjuster",
    "decision": "approved_with_edit",
    "edited_fields": { "amount": 150.0 },
    "reason": "Second charge was 150, not 180. Invoice line 5.",
    "seconds_on_screen": 74
  },
  "decided_at": "2026-11-03T09:15:36Z",
  "executed": true,
  "audit_log_seq": 48213
}` }
  ],
  pitfalls: [
    `Calling the application's debug log an audit log. Debug logs can be edited, rotated and deleted by any engineer. An audit log is append-only, verified and access-controlled.`,
    `Logging "model: latest" or no prompt version. Six months later nobody can say which model or prompt produced the answer. Log the exact pinned versions on every entry.`,
    `Putting full prompts with personal data inside the chained log. You then cannot delete them without breaking the chain. Log pointers and hashes; keep content in a separate store.`,
    `Trusting a hash chain that is never anchored or verified. Someone with write access can rewrite the file and every hash. Copy the head hash to storage the writer cannot change, and verify daily.`,
    `Deleting source documents but leaving their embeddings, cached answers and backups. List every copy in the retention table and test the delete job end to end.`,
    `Counting a gate as "human oversight" when reviewers approve almost everything in seconds. Measure override rate, review time and the catch rate on seeded wrong cases.`
  ],
  quiz: [
    { q: 'What does a hash chain give an audit log?', options: ['It stops anyone with file access from editing old entries', 'It makes a change to an old entry show up when verified', 'It hides the personal data inside each entry from readers', 'It shrinks the log so that more entries fit on the disk'], answer: 1, why: 'Each entry stores the fingerprint of the one before, so an edit breaks the link and verification reports it. It detects changes; it does not prevent them.' },
    { q: 'A person with full write access rewrites the whole log file and recomputes every hash. What catches this?', options: ['Running the same verify function over the rewritten file', 'Switching each entry to a longer hash such as SHA-512', 'A copy of the latest hash stored where they cannot write', 'Sorting the JSON keys before each entry is hashed'], answer: 2, why: 'A fully rewritten chain is consistent with itself, so only a reference held outside the writer\'s control (an anchor) can show that the head hash changed.' },
    { q: 'A customer\'s data must be deleted after 90 days, but the audit log is append-only. Which design lets both rules hold?', options: ['Edit the old entries, then recompute the chain from that point', 'Log pointers and hashes; keep the content in a deletable store', 'Delete the whole log every 90 days and begin a fresh chain', 'Keep the content in the chain but hide it in the log viewer'], answer: 1, why: 'If personal content never enters the chain, the content store can delete it on schedule while the chain of ids and hashes stays intact.' },
    { q: 'Reviewers approve 99.8% of the assistant\'s refund proposals, with a median review time of three seconds. What should you do first?', options: ['Remove the gate, because the model has proved it is reliable', 'Retrain the model, because the override rate is far too high', 'Seed known-wrong proposals and count how many get caught', 'Add a second reviewer who repeats the same three-second check'], answer: 2, why: 'Near-total approval in seconds may mean a rubber stamp. Seeded wrong cases show whether reviewers are really checking before you change anything else.' },
    { q: 'You built a document assistant on a provider\'s hosted model. Which document describes what you built: prompts, sources, tools, gates and limits?', options: ['The provider\'s model card for the base model', 'The system card that your team writes and owns', 'The audit log of every request and answer so far', 'The retention table that lists each data store'], answer: 1, why: 'The provider\'s model card covers only the model. The system card describes the whole system around it, which is the part you are responsible for.' },
    { q: 'Which of these is a retention gap that needs fixing?', options: ['Audit entries are kept longer than raw prompts, by a written rule', 'Backups expire on a fixed cycle that the retention table lists', 'Cached answers expire sooner than the documents behind them', 'Deleted documents still have their embeddings in the vector index'], answer: 3, why: 'Embeddings are derived from the source text and are still found by search. If the document must go, its embeddings must go too.' }
  ],
  takeaways: [
    `Governance day to day is four things you build: an audit log, a system card, a retention table and human gates.`,
    `An audit entry answers who, when, which model and prompt version, what was retrieved, what was answered and what a human approved.`,
    `A hash chain makes edits visible, not impossible. Anchor the head hash outside the writer's reach and verify on a schedule.`,
    `Keep personal content out of the chain. Log pointers and hashes so deletion and append-only can both hold.`,
    `A retention policy covers every copy: prompts, outputs, logs, embeddings, caches, backups and what the provider keeps.`,
    `A gate only counts if reviewers see the evidence and you measure override rate, review time and seeded-case catch rate.`
  ],
  interview: [
    { q: 'How would you design an audit log for an LLM application at a regulated client?', a: `<p>One entry per event, joined by a request id: the model call (exact model and prompt version, retrieved document ids), any proposed action, and the human decision with reviewer, edit and reason. Timestamps in UTC. The log is append-only with a hash chain; the head hash is anchored in write-once storage and verified daily. Personal content lives in a separate store with its own retention, and the chain holds pointers and hashes. Read access is by role, and reads are logged too.</p>` },
    { q: 'What is the difference between tamper-proof and tamper-evident?', a: `<p>Tamper-proof would mean nobody can change the record. Software alone rarely gives that. Tamper-evident means a change cannot go unnoticed. A hash chain gives evidence of edits inside the file; anchoring the latest hash somewhere the writer cannot reach, or signing it with a key held elsewhere, covers the case where the whole file is rewritten.</p>` },
    { q: 'How do you stop human review from turning into a rubber stamp?', a: `<p>Send only the risky cases to people so the queue stays small. Show the evidence and what will change, not just a verdict. Allow edits and ask for a reason on high-value items. Insert known-wrong test proposals and measure the catch rate. Watch the override rate and review time per reviewer; near-zero overrides in a few seconds is a warning sign.</p>` },
    { q: 'A client says "keep every prompt and answer forever, just in case". What do you say?', a: `<p>I would ask what each kind of data is needed for and for how long, then propose a table: short retention for raw prompts and outputs, longer for the chained audit entries that hold ids and hashes. Keeping everything forever raises the cost of a breach and can conflict with privacy rules, so the final periods should be confirmed by their counsel. I would also show that the delete job covers embeddings, caches and backups.</p>` }
  ],
  checklist: [
    `Agree in writing with the client which actions count as consequential`,
    `Give every request an id and pass it through every step`,
    `Log the exact model version and prompt version on every model call`,
    `Write audit entries to an append-only store with a hash chain`,
    `Anchor the head hash in storage the log writer cannot change`,
    `Schedule a daily chain verification with an alert on failure`,
    `Keep full prompts and answers in a separate store with role-based access`,
    `Fill in the system card and link the provider's model card`,
    `Build a retention table with one row per data store, then test the delete job`,
    `Report override rate and seeded-case catch rate to the client every month`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-ai-incidents — Incident Response for Live AI Failures           */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-ai-incidents'] = {
  hook: `At 2 a.m. nobody has time to work out how to turn the assistant off. Either the switch already exists and has been tested, or the harm keeps going while you write it.`,
  intro: `<p>An <span class="term">incident</span> is an unplanned event that harms users, the client or their data, or is about to. <span class="term">Incident response</span> is the practised set of steps a team follows to stop the harm, find the cause, fix it and tell people the truth about it.</p>
<p>AI systems fail in a way that normal software rarely does. A normal outage is loud: pages return errors and alarms ring. An AI failure is often quiet. The service is up, every request succeeds, and the answers are simply wrong, unsafe, or showing data they should not. Nothing crashes. The first alarm may be a customer's screenshot.</p>
<p>This lesson gives you the full path. First, what an AI incident looks like. Then what you must prepare before go-live: a <span class="term">kill switch</span> (a control that turns the feature off at once), a safe mode, an on-call schedule, runbooks and a contact list. Then the steps during an incident, from detect to review. And finally the part many engineers find hardest: telling the client honestly, on a schedule, when you do not have all the answers yet.</p>
<p>One note: whether an incident must be reported to a regulator or to customers is a legal question. That call belongs to the client's counsel. Your job is to hand them accurate facts fast. This lesson is general information, not legal advice.</p>`,
  realLife: {
    title: 'The gas valve in the restaurant kitchen',
    body: `<p>Every restaurant kitchen has a gas shut-off valve, and every cook is shown where it is on day one. When a pan catches fire, nobody discusses why. Someone turns the valve, someone grabs the fire blanket, and one person tells the diners what is going on. Only when the fire is out do they ask what caused it. The valve was fitted and tested long before the fire. That is incident response: the stop control first, the questions afterwards.</p>
<p><strong>At a client site:</strong> a retailer runs a support assistant that you built. Over a weekend the model provider moves the model name you call to a newer version. Nothing in your code changes. On Monday the assistant starts quoting a 60-day return window. The real policy is 30 days. A team with no preparation finds out from angry store managers on Wednesday and spends a day arguing about what changed. A prepared team sees the Monday morning alert from its scheduled test questions, flips a flag that pins the previous model version, tells the client's support lead within the hour what happened and how many chats were affected, and adds the return-window question to its test set so the same failure cannot come back unseen.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>What an AI incident looks like</h4>
<p>Six kinds cover almost everything you will meet.</p>
<table>
<thead><tr><th>What happened</th><th>How it usually first shows</th></tr></thead>
<tbody>
<tr><td>Harmful or wrong answers at scale</td><td>Complaints rise; a screenshot is passed around</td></tr>
<tr><td>Data leak through a prompt or retrieval</td><td>A user reports seeing another person's details</td></tr>
<tr><td>Prompt injection that triggered an action</td><td>An email was sent or a record changed that nobody asked for</td></tr>
<tr><td>Runaway cost</td><td>A spend alert, or a bill many times the normal size</td></tr>
<tr><td>Provider outage or silent model change</td><td>Timeouts, or answers that change with no release on your side</td></tr>
<tr><td>Quality drift</td><td>Test scores slide slowly over weeks</td></tr>
</tbody>
</table>
<p>Two words from that table. <span class="term">Prompt injection</span> is text hidden inside data (an email, a web page, a document) that the model follows as if it were an instruction. <span class="term">Drift</span> is a slow change in quality as the documents, the users or the model change.</p>
<h4>Why these are harder than a normal outage</h4>
<ul>
<li><strong>No error.</strong> A wrong answer comes back as a normal success. Uptime monitors see nothing.</li>
<li><strong>Scale.</strong> One bad prompt version answers every user the same wrong way, all day.</li>
<li><strong>Hard to repeat.</strong> The same question can give a different answer the next time, so "I cannot reproduce it" proves little.</li>
</ul>
<h4>What you prepare before go-live</h4>
<ul>
<li><strong>Kill switch.</strong> One control that turns the AI feature off in seconds, without a code release.</li>
<li><strong>Feature flags.</strong> A <span class="term">feature flag</span> is a setting you can change while the system runs. Have separate flags for the assistant, for each risky tool, and for the model version.</li>
<li><strong>Safe mode.</strong> What users get when the AI is off: a plain message, a search box, or a hand-off to a person. It must be useful and it must not call the model.</li>
<li><strong>On-call.</strong> A named person who can be reached at any hour and is allowed to flip the switch.</li>
<li><strong>Runbook.</strong> A short written checklist for one kind of incident, so nobody has to think from zero at 2 a.m.</li>
<li><strong>Contact list.</strong> Names and phone numbers at the client (business owner, security, privacy) and the support route at the model provider.</li>
</ul>
<div class="callout tip">A kill switch that has never been pulled is a hope, not a control. Flip it in a test environment before launch and time how long it takes.</div>` },
    { name: 'Intermediate', body: `<h4>The steps, in order</h4>
<ol>
<li><strong>Detect.</strong> An alert, a user report or a failed scheduled test tells you something is wrong.</li>
<li><strong>Triage.</strong> Decide in minutes: is it real, who is hurt, how bad? Give it a <span class="term">severity</span> level.</li>
<li><strong>Contain.</strong> Stop the harm now, before you understand it.</li>
<li><strong>Investigate.</strong> Use traces to find what changed.</li>
<li><strong>Fix and recover.</strong> Repair, test, turn back on in stages.</li>
<li><strong>Communicate.</strong> Runs alongside every step, on a schedule.</li>
<li><strong>Review.</strong> A blameless write-up with actions.</li>
</ol>
<h4>Severity: agree it with the client in advance</h4>
<table>
<thead><tr><th>Level</th><th>Example</th><th>Response</th></tr></thead>
<tbody>
<tr><td>SEV1</td><td>Personal data shown to the wrong person; an action ran that nobody approved; unsafe advice reaching customers</td><td>Contain at once, call the client now, frequent updates</td></tr>
<tr><td>SEV2</td><td>Wrong answers at scale with no confirmed harm yet; cost far above budget</td><td>Contain within the hour, updates every few hours</td></tr>
<tr><td>SEV3</td><td>Slow drift; one small feature is worse</td><td>Fix in working hours, daily note</td></tr>
</tbody>
</table>
<p>These rows are examples. The real levels and times belong in the contract or the support agreement.</p>
<h4>Contain: pick the smallest switch that stops the harm</h4>
<ul>
<li>Turn off one tool (for example "send email") and leave reading on.</li>
<li>Pin the previous model version or prompt version.</li>
<li>Block one document source in retrieval.</li>
<li>Lower rate limits or spending caps.</li>
<li>Turn the whole feature off and serve safe mode.</li>
</ul>
<p>If you are not sure which small switch is right, use the big one. The first code block shows a wrapper with all three ideas: a kill switch, a tool switch and a model pin.</p>
<h4>Investigate with traces</h4>
<p>A <span class="term">trace</span> is the recorded path of one request: the prompt version, the model version, the chunks retrieved, each tool call and the answer. Start from one bad request id, then ask the most useful question in incident work: <strong>what changed?</strong> Check releases, prompt edits, index refreshes, flag changes, the provider's status page and model version, and traffic patterns.</p>
<h4>Evidence to keep</h4>
<ul>
<li>Traces of affected requests, exported read-only before retention deletes them.</li>
<li>The prompt, model and index versions that were live.</li>
<li>Every flag change with its time and who made it.</li>
<li>The timeline and every update you sent.</li>
</ul>
<div class="callout warn">Do not paste customer data into chat channels or tickets while you investigate. Refer to request ids. Otherwise the response creates a second leak.</div>
<div class="callout idea"><strong>Coming from C#?</strong> The flag check is what <code>IFeatureManager.IsEnabledAsync</code> from <code>Microsoft.FeatureManagement</code> does, and the fallback is the job you would give a Polly fallback policy. Python has similar libraries, but the idea fits in forty lines.</div>` },
    { name: 'Expert', body: `<h4>Detecting failures that return "success"</h4>
<p>You need signals that look at content and behaviour, not only at uptime.</p>
<ul>
<li><strong>Canary questions.</strong> A fixed set of questions with known good answers, run on a schedule against production. A sudden change points to a silent model change or a broken index.</li>
<li><strong>Rates that move.</strong> Thumbs-down rate, refusal rate, guardrail block rate (how often a safety check stops an answer), tool calls per request, tokens per request. Alert on a jump from the usual level, not on a fixed number alone.</li>
<li><strong>Money.</strong> Alert on spend per hour, and set a hard cap that stops calls. A loop can burn a month's budget in a night.</li>
<li><strong>Sampled scoring.</strong> Score a small share of live answers every day with the same scoring rules as your offline tests.</li>
</ul>
<h4>Trade-offs in containment</h4>
<table>
<thead><tr><th>Choice</th><th>Gain</th><th>Cost</th></tr></thead>
<tbody>
<tr><td>Fail closed (flags unreadable means off)</td><td>Harm cannot continue unseen</td><td>A flag outage pauses the feature</td></tr>
<tr><td>Fail open (flags unreadable means on)</td><td>Better availability</td><td>The kill switch may not work when needed</td></tr>
<tr><td>Small switch (one tool, one source)</td><td>Most users keep working</td><td>You may have picked the wrong part</td></tr>
<tr><td>Big switch (whole feature)</td><td>Certain stop</td><td>Everyone loses the feature</td></tr>
</tbody>
</table>
<p>The switch must not depend on the thing that is failing. Check the flag before the model call, keep it out of the model's reach, and make sure rollback targets exist: old prompt versions, the previous index snapshot, a pinned model version that the provider still serves.</p>
<h4>A data leak needs extra care</h4>
<p>Scope it with facts: which requests, which people's data, shown to whom, from when to when. Search by cause (for example "retrieved a document the user does not own"), not by the one example reported. Keep the evidence; do not "clean up". Then tell the client's privacy and legal contacts quickly. Some laws set short clocks. The EU's GDPR, for example, expects the authority to be told within 72 hours of becoming aware of a personal data breach, in many cases. Whether a clock applies is counsel's decision, and they can only make it if you tell them early.</p>
<h4>Honest updates and a blameless review</h4>
<p>Each update says what is known, what is not, what was done and when the next update comes. Send it on time even if nothing changed. Never guess a cause in writing. Afterwards, hold a <span class="term">blameless review</span>: it asks what in the system let the mistake through, not who made it. People who fear blame hide details, and hidden details repeat incidents. The output is a timeline, the causes, and actions with an owner and a date. One action is always the same: add this failure to the test set.</p>
<h4>In front of the client</h4>
<p>Before go-live the operations lead will ask: <strong>"How fast can you turn it off, and how do you know?"</strong> Bring the flag list, the runbooks, the contact list and the result of your last drill: minutes to detect, minutes to contain. During an incident they will ask: <strong>"How many customers, and is it still happening?"</strong> Answer with a number and a time window, or say "not yet known, next update at 14:00". After it they will ask what stops a repeat. Bring the review, the new test case and the dates on the actions.</p>` }
  ],
  flow: {
    title: 'From first alarm to closed review',
    steps: [
      { title: 'Detect', desc: 'A scheduled test question (a canary) fails, a rate alert fires, or a user reports a bad answer. Note the time.' },
      { title: 'Triage', desc: 'Confirm it is real, set a severity, name one incident lead and open one channel for the response.' },
      { title: 'Contain', desc: 'Flip the smallest flag that surely stops the harm: a tool off, a model pin, or the kill switch with safe mode.' },
      { title: 'First update', desc: 'Tell the client contact what is known, what is not, what you did and when the next update will come.' },
      { title: 'Investigate', desc: 'Start from a bad request id. Read the traces and ask what changed: release, prompt, index, flag, provider.' },
      { title: 'Fix and test', desc: 'Repair the cause and add a test that fails on the old behaviour, so it cannot return unseen.' },
      { title: 'Recover in stages', desc: 'Turn the feature on for internal users, then a small share, then everyone, watching the signals.' },
      { title: 'Blameless review', desc: 'Write the timeline, causes and actions with owners and dates. Share it with the client.' }
    ]
  },
  code: [
    { lang: 'python', title: 'A kill switch, a tool switch, a model pin and a safe-mode fallback (standard library, runs as is)', code: `import json
import os
import tempfile
import time

MODEL = "your-model-name"  # use a pinned version name from the provider's docs
SAFE_REPLY = ("The assistant is paused right now. Your request has been "
              "passed to our support team, who will reply by email.")


class Flags:
    # Reads flags from a JSON file. A real system reads a feature-flag service.
    def __init__(self, path: str, ttl_seconds: float = 5.0):
        self.path, self.ttl = path, ttl_seconds
        self._cache, self._read_at = {}, float("-inf")

    def get(self, name: str, default):
        if time.monotonic() - self._read_at >= self.ttl:  # re-read every few seconds
            try:
                with open(self.path, encoding="utf-8") as f:
                    self._cache = json.load(f)
            except (OSError, ValueError):
                self._cache = {}  # flags unreadable: fall back to the defaults
            self._read_at = time.monotonic()
        return self._cache.get(name, default)


def guarded_answer(question: str, call_model, flags: Flags) -> dict:
    # Default is OFF: if the flags cannot be read, the feature pauses.
    if not flags.get("assistant_enabled", False):
        return {"mode": "safe", "why": "kill_switch", "text": SAFE_REPLY}
    try:
        text = call_model(
            question,
            model=flags.get("model", MODEL),                # pin or roll back by flag
            allow_tools=flags.get("tools_enabled", False),  # tools have their own switch
        )
    except Exception as err:  # timeout, provider error, failed output check...
        # In real code: log err with the request id, and count it for alerts.
        return {"mode": "safe", "why": type(err).__name__, "text": SAFE_REPLY}
    return {"mode": "normal", "why": "", "text": text}


# ---- demo with a fake model, so it runs anywhere ----
flag_file = os.path.join(tempfile.mkdtemp(), "flags.json")


def set_flags(**values):
    with open(flag_file, "w", encoding="utf-8") as f:
        json.dump(values, f)


def fake_model(question, model, allow_tools):
    if model == "broken-model":
        raise TimeoutError("provider did not answer")
    return "answer from " + model + (" with tools" if allow_tools else ", read-only")


flags = Flags(flag_file, ttl_seconds=0)  # 0 = re-read on every call, for the demo
set_flags(assistant_enabled=True, tools_enabled=True)
print(guarded_answer("hi", fake_model, flags)["text"])  # answer from your-model-name with tools
set_flags(assistant_enabled=True, tools_enabled=False)  # contain: tools off
print(guarded_answer("hi", fake_model, flags)["text"])  # answer from your-model-name, read-only
set_flags(assistant_enabled=True, model="broken-model")
print(guarded_answer("hi", fake_model, flags)["why"])   # TimeoutError
set_flags(assistant_enabled=False)                      # the kill switch
print(guarded_answer("hi", fake_model, flags)["why"])   # kill_switch
os.remove(flag_file)                                    # the flag store is down
print(guarded_answer("hi", fake_model, flags)["why"])   # kill_switch` },
    { lang: 'text', title: 'Two runbooks: "the assistant leaked another customer\'s data" and "cost spike"', code: `RUNBOOK A: THE ASSISTANT SHOWED ANOTHER CUSTOMER'S DATA
Severity: SEV1 until proven otherwise.

1. CONTAIN (aim: minutes, not hours)
   [ ] Set flag assistant_enabled = false. Use a smaller switch only if
       you are sure which path leaked (one source, one tool, the cache).
   [ ] Send a test request. Confirm the safe reply comes back.
   [ ] Do NOT delete logs, caches or indexes. They are evidence.
2. TELL
   [ ] Page the incident lead. Call the client contact and their privacy
       contact (see contact list). Give facts and request ids only.
   [ ] Any notice to regulators or customers is decided by the client's
       counsel. Tell them early so they can decide in time.
3. SCOPE
   [ ] First bad request, last bad request, time of containment.
   [ ] Whose data was shown, to whom, which fields.
   [ ] Search by cause, not by the one reported example.
4. FIND THE CAUSE (usual suspects)
   - Search filter did not apply the user or tenant id
     (tenant = one customer organisation in a shared system)
   - Cache key did not include the user or tenant id
   - Chat memory shared between sessions
   - Document indexed under the wrong owner
   - Tool ran with a service account that can see everything
5. FIX AND RECOVER
   [ ] Add a test: user A asks for user B's data and gets nothing.
   [ ] Turn on for staff, then a small share of users, then everyone.
6. KEEP
   [ ] Export affected traces to a restricted folder. Save the flag
       change times and this timeline.

RUNBOOK B: COST SPIKE
Trigger: spend per hour is far above the usual level for that hour.

1. CONTAIN
   [ ] Lower the rate limit and the spend cap.
   [ ] Still climbing? Turn off the costliest path (agent loop, tools).
   [ ] Last resort: kill switch and safe mode.
2. FIND THE SOURCE
   [ ] Group the last 24 hours of spend by API key, user, feature, model.
   Usual suspects:
   - An agent or retry loop with no step limit
   - One key or user sending huge volume (misuse or a leaked key:
     rotate the key through the client's process)
   - Prompts grew: chat history or retrieved text with no size cap
   - A batch job or test run using the production key
   - A setting change that routed traffic to a larger model
3. FIX
   [ ] Add step limits, output token limits, capped retries with waits.
   [ ] Give batch jobs and tests their own keys and budgets.
4. RECOVER
   [ ] Raise limits in steps. Watch cost per request for a full day.
5. TELL THE CLIENT
   [ ] The extra spend (estimate), the cause, and what prevents a repeat.` },
    { lang: 'text', title: 'Incident update template (send on schedule, even when nothing has changed)', code: `INCIDENT UPDATE #<number>                 Sent: <date, time, time zone>
Incident:  <short plain name>
Severity:  <SEV1 / SEV2 / SEV3>
Status:    <Investigating | Contained | Fixed, monitoring | Closed>
Lead:      <name, phone or channel>

WHAT HAPPENED
  <Two or three plain sentences. No jargon, no guesses.>

IMPACT
  Who is affected:  <which users or customers; "not yet known" is allowed>
  How many:         <a number, a range, or "being counted">
  Time window:      <first known bad request> to <time contained>
  Still happening:  <yes / no>

WHAT WE HAVE DONE
  - <for example: turned the assistant off at 09:42; safe mode is live>
  - <for example: pinned the previous model version>

WHAT WE KNOW
  - <facts you can show evidence for>

WHAT WE DO NOT KNOW YET
  - <open questions, and how you are finding out>

WHAT WE NEED FROM YOU
  - <a decision, a contact, an approval; or "nothing right now">

NEXT STEPS
  - <action>   Owner: <name>   By: <time>

NEXT UPDATE: <time>. We will send it even if nothing has changed.

Rules for the writer:
  - Facts only. If it is a guess, leave it out or label it as unconfirmed.
  - No customer personal data in the update. Use request ids.
  - One person sends updates, so the client hears one voice.
  - Correct earlier mistakes openly: "Update 2 said X. That was wrong."` }
  ],
  pitfalls: [
    `Investigating before containing. While you read traces, the harm continues. Stop it first with the smallest switch you are sure of, then find the cause.`,
    `Having a kill switch that needs a code release, or that nobody has ever tested. Make it a flag, give on-call the right to flip it, and run a drill before launch.`,
    `Calling the model by a moving name such as "latest". The provider can change what is behind it. Pin a fixed version and move to a new one only after your tests pass.`,
    `Deleting or "cleaning up" data during a leak. Logs, caches and indexes are evidence. Export what matters read-only before retention removes it.`,
    `Going silent until you know the cause, or guessing a cause to sound in control. Send what is known and unknown on a schedule, and correct yourself openly.`,
    `Deciding yourself whether a regulator must be told. That is the client counsel's call. Your duty is to give them accurate facts early.`
  ],
  quiz: [
    { q: 'You confirm that the assistant is showing customers each other\'s order details. What comes first?', options: ['Read the traces until the root cause is fully proven', 'Turn off the feature or the leaking path right away', 'Write the review document while memories are fresh', 'Wait for the provider to confirm that the model is at fault'], answer: 1, why: 'Containment comes before investigation. Every minute the feature stays on, more data is exposed.' },
    { q: 'Why can an AI failure go unnoticed by normal uptime monitoring?', options: ['Model calls are encrypted, so monitors cannot read them', 'Providers hide their error codes from paying customers', 'Uptime tools cannot watch services that run on GPUs', 'A wrong answer still comes back as a normal success'], answer: 3, why: 'The service is up and each request succeeds. Only checks that look at content or behaviour, such as canary questions and rate alerts, can see the problem.' },
    { q: 'The wrapper cannot read its flag store, so it treats the assistant as off. What is the trade-off of this "fail closed" choice?', options: ['A flag outage pauses the feature, but harm cannot run on unseen', 'The feature stays on, so users notice nothing during an outage', 'Cost doubles, because every request is sent to two models', 'Traces are lost, because safe mode never writes to the log'], answer: 0, why: 'Fail closed trades some availability for the certainty that the off switch always works. Fail open makes the opposite trade.' },
    { q: 'A data leak has been contained at a client. Who decides whether a regulator must be notified?', options: ['The on-call engineer, since they saw the leak first', 'The model provider, because its model wrote the answer', 'The client\'s counsel, using the facts that you supply', 'Nobody, unless a customer files a formal complaint'], answer: 2, why: 'Notification is a legal decision that belongs to the client. The engineering team supplies accurate scope and timing quickly so counsel can decide in time.' },
    { q: 'Answer quality dropped overnight. You released nothing, but the provider updated the model behind the name you call. Which preparation would have prevented the surprise?', options: ['Adding more engineers to the weekend on-call list', 'Raising the temperature so that answers vary more', 'Keeping traces for a longer retention period', 'Pinning a fixed model version and testing before moving'], answer: 3, why: 'A pinned version does not change under you. You move to a newer one on your own schedule, after your test set passes.' },
    { q: 'It is 40 minutes into an incident and you do not know the cause. What should the first client update contain?', options: ['Your best guess at the cause, stated firmly to calm the room', 'Nothing yet; send one message when the cause is proven', 'What is known, what is not, actions taken, next update time', 'Only a line saying all is fine now that the feature is off'], answer: 2, why: 'Honest, scheduled updates build trust. Guesses that turn out wrong, and silence, both damage it.' }
  ],
  takeaways: [
    `AI incidents are often quiet: the service is up and the answers are wrong. You need content checks, not only uptime checks.`,
    `Prepare before go-live: kill switch, per-tool flags, model pin, safe mode, on-call, runbooks and a contact list. Then drill.`,
    `Contain first, investigate second. Pick the smallest switch that surely stops the harm; if unsure, use the big one.`,
    `Investigate from a request id and ask "what changed?": release, prompt, index, flag, provider model, traffic.`,
    `Keep evidence, keep customer data out of chat channels, and leave notification decisions to the client's counsel.`,
    `Update the client on a schedule with known, unknown, done and next. End with a blameless review and a new test case.`
  ],
  interview: [
    { q: 'Walk me through how you would handle a report that your assistant leaked one customer\'s data to another.', a: `<p>Treat it as the highest severity until proven otherwise. Contain first: turn the feature off, or the leaking path if I am sure which one, and confirm safe mode is live. Tell the client contact and their privacy contact with facts and request ids. Scope from traces: which requests, whose data, shown to whom, what time window, searching by cause rather than the one example. Keep all evidence. Find the cause (often a missing access filter in retrieval or a cache key without the user id), fix it, add a test where user A asks for user B's data, and recover in stages. Notification decisions are for the client's counsel.</p>` },
    { q: 'What do you put in place before go-live so that you can respond to an AI incident?', a: `<p>A kill switch as a flag that on-call may flip, separate flags for risky tools and for the model version, and a safe mode that does not call the model. Pinned model and prompt versions so there is something to roll back to. Alerts on content and behaviour: canary questions, thumbs-down and guardrail rates, spend per hour with a hard cap. Runbooks for the likely incidents, an on-call schedule, and a contact list for the client and the provider. And a drill, with the time to contain written down.</p>` },
    { q: 'What is a blameless review and why does it matter?', a: `<p>It is a written review after an incident that asks what in the system allowed the failure, not which person caused it. It holds a timeline, the causes, what went well, and actions with owners and dates. It matters because people who expect blame hold back details, and then the real cause stays in place. One action is always to add the failure to the test set.</p>` },
    { q: 'How do you detect a silent model change by your provider?', a: `<p>First, avoid it where possible by pinning a fixed model version instead of a moving name. Second, run a fixed set of canary questions with known good answers on a schedule and alert when results change. Third, watch behaviour rates such as refusals, answer length, tool calls per request and user feedback for sudden jumps. I also follow the provider's change notices and retirement dates so a forced move is planned, not a surprise.</p>` }
  ],
  checklist: [
    `Build the kill switch as a flag that works without a code release`,
    `Add separate flags for each risky tool and for the model version`,
    `Design a safe mode that helps the user and never calls the model`,
    `Pin model and prompt versions so there is a known state to roll back to`,
    `Set alerts on canary questions, feedback rates and spend per hour`,
    `Write runbooks for a data leak, a cost spike and a provider outage`,
    `Collect the contact list for the client and the provider, and test the numbers`,
    `Agree severity levels and update times with the client in writing`,
    `Run a drill before launch and record minutes to detect and to contain`,
    `Hold a blameless review after each incident and add its test case`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-stakeholders — Presenting to a Hostile Panel & Defending Your   */
/* Design to Client Architects                                         */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-stakeholders'] = {
  hook: `The architect who attacks your design for forty minutes is often the person who will be paged when it breaks. Hostility in the room is usually fear with a job title.`,
  intro: `<p>Sooner or later every forward deployed engineer stands in front of a <span class="term">panel</span>: a group of people at the client who review a proposal and can say no. It may be an architecture review board, the security team, risk and compliance, operations, or the people who hold the budget. Your system does not go live without their yes.</p>
<p>Some panels are friendly. Many are not. People interrupt, doubt your numbers, bring up a project that failed years ago, or say "we could build this ourselves". Engineers often take this personally, get defensive, and lose a room they could have won.</p>
<p>This lesson is about doing the opposite. You will learn why panels turn hostile and why it is rarely about you. You will learn how to prepare, how to behave in the room, and how to defend a design to architects with alternatives, trade-offs, numbers and an exit plan. And you will learn the least glamorous habit that wins the most approvals: following up in writing.</p>
<p>There is no Python here. The three code blocks are tools you will reuse at every client: an objection table, a design defence one-pager and a follow-up email.</p>`,
  realLife: {
    title: 'The building inspector and your new kitchen',
    body: `<p>You build an extension on your house and the building inspector comes to look. She frowns at the wiring, asks who did the plumbing, and wants to see the drawings. It feels like she is against your kitchen. She is not. If the house burns down, her signature is on the approval. The fastest way through is not to argue. It is to hand her the drawings, show the electrician's certificate, and ask what else she needs to see.</p>
<p><strong>At a client site:</strong> you present a document assistant to a bank's architecture review board. The lead architect opens with "we tried a chatbot two years ago and it was shut down in a month". A week earlier you had asked him for thirty minutes alone. You learned his two real worries: customer data leaving the country, and being tied to one model provider. So today your second slide shows where every piece of data is stored and processed, and your fifth shows what it would take to switch provider. You also show the two designs you rejected and why. He still asks hard questions. But the board approves a six-week pilot with two written conditions, and he is the one who proposes it.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Why panels get hostile</h4>
<p>Hard questions usually come from one of four places. Learn to hear which one is speaking.</p>
<table>
<thead><tr><th>Source</th><th>What you hear</th><th>What is behind it</th></tr></thead>
<tbody>
<tr><td>Risk</td><td>"What if it gives a customer wrong advice?"</td><td>Their name is on the approval. If it fails, they answer for it.</td></tr>
<tr><td>Turf</td><td>"My team already does this."</td><td>Your project touches their area, their budget or their standing.</td></tr>
<tr><td>Past failures</td><td>"We tried this two years ago."</td><td>They were burned before and do not want it to happen again.</td></tr>
<tr><td>Budget fights</td><td>"Why is this funded when ours was cut?"</td><td>Two departments are arguing about money. You are standing in the middle.</td></tr>
</tbody>
</table>
<h4>Why it is rarely personal</h4>
<p>Finding problems is the panel's job. A panel that never says no is not doing it. Hard questions mean they are taking your proposal seriously. Silence is worse: silent people say no later, by email, when you are not there to answer.</p>
<div class="callout idea">Swap the thought "they are attacking me" for "they are telling me what they are afraid of". Every objection is information about what that person needs before they can say yes.</div>
<h4>The work has three parts</h4>
<ul>
<li><strong>Before:</strong> learn each person's concern, meet the hardest critic alone, and build slides that each carry one message.</li>
<li><strong>In the room:</strong> listen fully, repeat the concern back, answer with evidence, admit what you do not know, and set side issues aside politely.</li>
<li><strong>After:</strong> send a written record of what was decided and what you promised.</li>
</ul>
<h4>Lead with the decision you need</h4>
<p>Most engineers open with background: the history, the architecture, the technology. Twenty slides later the panel still does not know what it is being asked. Turn it around. Say the request first:</p>
<blockquote>"Today I am asking you to approve a six-week pilot with forty claims adjusters, using internal documents only. I will show you why it is safe, what it costs, and how we stop it if it goes wrong."</blockquote>
<p>People listen differently once they know what they must decide. Every later slide becomes evidence for or against that one request.</p>
<div class="callout tip">Evidence means something the panel can check: a number from a test on their data, a document, a diagram, a live demo. "Trust me" and "other clients are happy" are not evidence.</div>` },
    { name: 'Intermediate', body: `<h4>Prepare: a map of the room</h4>
<p>Before any big meeting, fill in a small table with one row per person: role, main concern, what they need to see to say yes, and who they listen to. Ask your <span class="term">sponsor</span> to help. The sponsor is the person at the client who wants the project and brought you in.</p>
<h4>Pre-meet the hardest critic</h4>
<p>Ask the toughest person for thirty minutes, a few days before. Do not pitch. Ask two questions: "What would make you say no to this?" and "What would you need to see?" You learn the real concern while you still have time to fix the design or collect the evidence. And nobody is surprised in public, where people defend their position harder. This is not a way around the panel. Tell the critic the same things you will tell the room.</p>
<h4>Slides: one message each</h4>
<ul>
<li>Make the title a full sentence that states the message: "Search only returns documents the user may already open", not "Security".</li>
<li>Slide one is the decision you need. Slide two is the short reason why.</li>
<li>Put depth in an appendix and send a pre-read two days ahead.</li>
<li>Rehearse the ten hardest questions aloud, with a colleague playing the critic.</li>
</ul>
<h4>In the room: the answer loop</h4>
<ol>
<li><strong>Listen fully.</strong> Do not interrupt. Write the question down.</li>
<li><strong>Restate.</strong> "Let me check I have it. You are worried that ... Is that right?"</li>
<li><strong>Answer with evidence.</strong> One number, document or demo. Not five.</li>
<li><strong>Check.</strong> "Does that answer it, or did I miss a part?"</li>
</ol>
<div class="compare"><div><h5>Weak reply</h5><p>"That is not a problem. The model is very accurate."</p></div><div><h5>Strong reply</h5><p>"You are worried about wrong answers reaching customers. On 400 of your own past tickets it was right on 91%. The other 9% are why every refund goes to a person first. Here are five of those failures." (Example numbers.)</p></div></div>
<h4>"I do not know. I will come back by Friday."</h4>
<p>When you have no evidence, say exactly that, with a day. Then keep the promise. Never bluff. One invented number, once caught, makes the panel doubt every true number you gave.</p>
<h4>Park side issues</h4>
<p>To <span class="term">park</span> a point is to write it on a visible list with an owner and a date, so the meeting can move on and the person is not ignored. "That matters and I do not want to lose it. May I park it under your name and come back by Thursday?"</p>
<h4>Follow up in writing</h4>
<p>Within a day, send the decisions, the open questions with an owner and a date, and everything you promised. Ask for corrections. A written record stops "I never agreed to that" three weeks later.</p>` },
    { name: 'Expert', body: `<h4>Defending a design to architects</h4>
<p>Architects do not need to hear that your design is good. They need to see that you understood the choice. Five things show it.</p>
<ul>
<li><strong>The alternatives you rejected, and why.</strong> Keep them as <span class="term">ADRs</span>. An architecture decision record is a short note with the context, the decision, the options considered and the consequences. It proves you did not pick the first thing you thought of.</li>
<li><strong>The trade-offs, said by you first.</strong> "This design is slower on the first request and depends on one provider. We accepted that because ..." Naming your weak points before they do earns trust faster than anything else.</li>
<li><strong>The numbers, measured on their data.</strong> Quality on a test set with its size and date, cost per request, load test results, and p95 latency (95 of 100 requests are faster than this).</li>
<li><strong>The exit plan if you are wrong.</strong> The signal that would show it, what you would switch to, what moves with you (data, prompts, test set), and a rough effort.</li>
<li><strong>Where you followed their standards.</strong> Identity, logging, network, data classification, deployment. List any exception openly, with a reason and an end date.</li>
</ul>
<h4>"We could build this ourselves"</h4>
<p>Usually they could. Say so. Then turn a contest into a comparison: time to a first working version, the people it needs and what they would stop doing, and the yearly cost of running it (test sets, monitoring, on-call, model upgrades). Offer a path where their team owns it: a joint build and a handover date. Never suggest their team lacks skill. Sometimes the right outcome is that they build it and you help.</p>
<h4>"Why not just use X?"</h4>
<p>Take X seriously and say what it is good at. Show the criteria you agreed before comparing, and how X scored on their data. If you did not test X, say so and offer a short test with a fixed end date. If X wins, switch. Your credibility is worth more than your first design.</p>
<h4>Ways this goes wrong</h4>
<table>
<thead><tr><th>Failure</th><th>What it looks like</th></tr></thead>
<tbody>
<tr><td>Winning the argument, losing the room</td><td>You prove a senior person wrong in public. They remember it at the vote.</td></tr>
<tr><td>Drowning in detail</td><td>A yes-or-no question gets a ten-minute lecture.</td></tr>
<tr><td>Agreeing to everything</td><td>You accept conditions you cannot meet, to end the tension.</td></tr>
<tr><td>Hidden exception</td><td>A standard you skipped is found by them, not shown by you.</td></tr>
</tbody>
</table>
<div class="callout warn">If a senior person is wrong on a fact, do not correct them in front of their team. Offer to "check the detail together after the meeting", then show the evidence privately.</div>
<h4>In front of the client</h4>
<p>Two questions decide most design reviews: <strong>"What happens if you are wrong?"</strong> and <strong>"Who runs this when you leave?"</strong> Bring the one-pager, the ADRs, the numbers with test-set size and date, the exit plan with an effort estimate, the standards mapping and a run plan that names a team. Do not aim for applause. Aim to leave with a written list of conditions, each with an owner and a date. A conditional yes with three clear conditions is a good result.</p>` }
  ],
  flow: {
    title: 'From hostile panel to written approval',
    steps: [
      { title: 'Map the room', desc: 'List each panel member with their role, their main concern and what they need to see to say yes.' },
      { title: 'Pre-meet the critic', desc: 'Ask the hardest person what would make them say no. Fix the design or collect the evidence.' },
      { title: 'Send the pre-read', desc: 'Two days ahead, send the one-pager with the decision you need, the options and the numbers.' },
      { title: 'Open with the decision', desc: 'Say what you are asking the panel to approve before any background or architecture.' },
      { title: 'Listen, restate, answer', desc: 'Hear the full question, repeat the concern back, give one piece of evidence and check it landed.' },
      { title: 'Admit and park', desc: 'Say "I do not know, I will come back by Friday" when true. Put side issues on a visible list.' },
      { title: 'Close with conditions', desc: 'Say aloud what is approved, under which conditions, and who owns each open item by when.' },
      { title: 'Follow up in writing', desc: 'Within a day, email the decisions, promises and dates, and ask for corrections.' }
    ]
  },
  code: [
    { lang: 'text', title: 'Objection handling table: the concern, what is behind it, the evidence to bring', code: `OBJECTION HANDLING TABLE
Fill in the third column with your own evidence before the meeting.

WHAT YOU HEAR                        | WHAT IS USUALLY BEHIND IT       | EVIDENCE TO BRING
-------------------------------------+---------------------------------+------------------------------------------
"It will make things up."            | Their name is on the approval.  | Test results on their own data, with
                                     | Wrong answers reaching          | test-set size and date. Five real
                                     | customers land on them.         | failures and what catches each one.
-------------------------------------+---------------------------------+------------------------------------------
"Our data cannot leave our network." | Confidentiality rules, data     | Data flow diagram: where each item is
                                     | location rules, or an old audit | stored and processed. The provider's data
                                     | finding.                        | terms, reviewed by their security team.
-------------------------------------+---------------------------------+------------------------------------------
"We could build this ourselves."     | Turf and pride in their team.   | Side-by-side: time to first version,
                                     | Fear of depending on outsiders. | people needed, yearly running cost. A
                                     |                                 | handover plan with a date.
-------------------------------------+---------------------------------+------------------------------------------
"Why not just use X?"                | They know X, or X is already    | The criteria agreed up front and how X
                                     | the company standard.           | scored on their data. Or an offer to test
                                     |                                 | X for two weeks.
-------------------------------------+---------------------------------+------------------------------------------
"This is vendor lock-in."            | A past contract that was        | Exit plan: what moves with them (data,
                                     | painful or costly to leave.     | prompts, test set), the interface
                                     |                                 | boundary, effort to switch.
-------------------------------------+---------------------------------+------------------------------------------
"The cost will run away."            | A budget fight, or nobody has   | Cost per request, monthly estimate at
                                     | agreed who pays.                | three volumes, spend caps and alerts,
                                     |                                 | cost of today's manual process.
-------------------------------------+---------------------------------+------------------------------------------
"The last AI project here failed."   | They were burned before, in     | What is different this time: narrow
                                     | public.                         | scope, a test set, a pilot with written
                                     |                                 | stop conditions.
-------------------------------------+---------------------------------+------------------------------------------
"Who supports this at 2 a.m.?"       | The operations team will be the | Runbooks, on-call plan, a live kill
                                     | ones paged.                     | switch demo, minutes to contain from the
                                     |                                 | last drill.
-------------------------------------+---------------------------------+------------------------------------------
"It does not follow our standards."  | Their job is to keep systems    | Standards mapping: where you comply. Each
                                     | consistent. Exceptions cost     | exception named, with a reason and an end
                                     | them later.                     | date.
-------------------------------------+---------------------------------+------------------------------------------

HOW TO USE A ROW IN THE ROOM
  1. Restate the concern in their words and ask if you have it right.
  2. Give one piece of evidence from column three. One, not five.
  3. Ask: does that answer it, or is there a part I missed?
  4. No evidence with you? Say: I do not know. I will come back by <day>.` },
    { lang: 'text', title: 'Design defence one-pager template (send it as the pre-read)', code: `DESIGN DEFENCE ONE-PAGER
Design: <name>          Author: <name>          Date: <date>

DECISION WE NEED TODAY
  <One sentence. For example: approve a six-week pilot for 40 users
   on internal documents, starting on <date>.>

1. THE PROBLEM
   <In the client's own words, with one number: hours, cost, errors.>

2. WHAT WE PROPOSE
   <Three lines and a link to the diagram. No more.>

3. OPTIONS WE CONSIDERED
   Option                  Chosen?   Main reason                 Record
   A <our proposal>        yes       <...>                       ADR-004
   B <the obvious rival>   no        <...>                       ADR-004
   C <build in-house>      no        <...>                       ADR-005
   D <do nothing>          no        <cost of staying as today>  ADR-001

4. TRADE-OFFS WE ACCEPT
   <What this design is bad at, said plainly, and why we accept it.>

5. NUMBERS (measured on your data)
   Quality:           <metric = value>  on <N> cases, tested <date>
   Speed:             <p95 latency>
   Cost:              <per request>, <per month at expected volume>
   Load tested to:    <requests per minute>
   Not measured yet:  <say so here>

6. YOUR STANDARDS
   Followed:     <identity, logging, network, data classes, deployment>
   Exceptions:   <what, why, until when, who must approve>

7. RISKS AND WHAT REDUCES THEM
   <risk>  ->  <control>  ->  <who owns it>

8. IF WE ARE WRONG (EXIT PLAN)
   Signal that we are wrong:  <a number that can be measured>
   What we would switch to:   <option B or C>
   What moves with you:       <data, prompts, test set, documents>
   Effort to switch:          <rough estimate>

9. WHO RUNS IT AFTER GO-LIVE
   <team, on-call, runbooks, handover date>

10. OPEN QUESTIONS
   <question>   Owner: <name>   By: <date>` },
    { lang: 'text', title: 'Follow-up email template (send within one working day)', code: `Subject: Design review on <date>: decisions, open points, next steps

Hello <names>,

Thank you for your time and for the hard questions today. Below is my
record of the meeting. If I have anything wrong, please correct me
by <day>, so that we all work from the same notes.

DECISIONS
  1. <for example: pilot approved for six weeks, 40 users>
  2. <for example: approval depends on the two conditions below>

CONDITIONS FOR APPROVAL
  1. <condition>   Owner: <name>   By: <date>
  2. <condition>   Owner: <name>   By: <date>

QUESTIONS I PROMISED TO ANSWER
  1. <question>, asked by <name>
     Answer: <the answer with its evidence, or "I will send this by <day>">
  2. <question>, asked by <name>
     Answer: <...>

PARKED ITEMS (not needed for this decision, not forgotten)
  1. <item>   Owner: <name>   Next step by: <date>

CONCERNS I HEARD
  <Two or three lines, in the panel's own words, so they can see that
   they were understood. For example: "Data must stay in the country"
   and "We need a way out if the provider changes its terms".>

WHAT I NEED FROM YOU
  <a decision, a contact, access through your approved process, a date>

Attached: the one-pager (updated), ADR-004, the test results.

Regards,
<name>

Rules for the writer:
  - Send it within one working day.
  - Every open item has one owner and one date.
  - Keep every promise by its date, or write before the date to say why not.
  - No surprises: nothing in this email that was not said in the room.` }
  ],
  pitfalls: [
    `Taking hostility personally and getting defensive. The panel's job is to find problems. Treat each objection as a statement of what that person needs in order to say yes.`,
    `Bluffing a number or an answer. One invented figure, once caught, makes every true figure doubtful. Say "I do not know. I will come back by Friday" and then do it.`,
    `Meeting the hardest critic for the first time in the room. People defend positions harder in public. Meet them alone first and ask what would make them say no.`,
    `Hiding your design's weak points or a skipped standard and hoping nobody asks. Architects find them. Name trade-offs and exceptions yourself, first.`,
    `Answering "we could build this ourselves" by questioning their team's skill. Agree that they could, then compare time, people and running cost side by side.`,
    `Leaving without a written record. Promises fade and memories differ. Send decisions, owners and dates within a day and ask for corrections.`
  ],
  quiz: [
    { q: 'A panel member asks for a latency figure that you have not measured. What is the best reply?', options: ['"Roughly 200 milliseconds, give or take a little."', '"I do not know. I will send it to you by Friday."', '"That figure is not important for this decision."', '"Our other clients have never asked for that."'], answer: 1, why: 'Admitting the gap and naming a day keeps your credibility. A guessed number that turns out wrong makes the panel doubt everything else.' },
    { q: 'What is the main reason to meet the hardest critic alone before the panel?', options: ['To ask them to stay quiet while you present', 'To get approval before the panel sees the design', 'To learn their real concern and avoid surprises', 'To find out which panel members disagree with them'], answer: 2, why: 'A private talk shows you what they truly need to see, while you still have time to fix the design or collect evidence. It is not a way around the panel.' },
    { q: 'An architect says "we could build this ourselves". Which response is strongest?', options: ['Explain that their team lacks the skills for this work', 'Move on to the next slide and avoid the subject', 'Offer a large discount right away to end the debate', 'Agree they could, then compare time, people and cost'], answer: 3, why: 'They usually could build it. An honest side-by-side comparison turns a contest about pride into a decision about time and money.' },
    { q: 'Which part of an ADR helps most when you defend a design to architects?', options: ['The options you rejected and the reason for each', 'A list of every meeting held about the project', 'The full source code of the design you chose', 'Quotes from the vendor\'s marketing material'], answer: 0, why: 'Showing the alternatives and why they lost proves the choice was thought through. That is what architects are checking.' },
    { q: 'A point unrelated to today\'s decision starts to eat the meeting. What should you do?', options: ['Keep debating until everyone fully agrees on it', 'Tell the person that their point does not matter', 'Park it on a visible list with an owner and a date', 'End the meeting early and rebook it for next month'], answer: 2, why: 'Parking keeps the meeting on its decision without dismissing the person. The owner and date show it will really be handled.' },
    { q: 'During the review, an architect finds a company standard your design skipped and that you did not mention. Why is this so damaging?', options: ['Standards may never be skipped for any reason at all', 'The panel now wonders what else you left unsaid', 'The design must be rebuilt from the very beginning', 'Architects are not allowed to approve any exception'], answer: 1, why: 'Exceptions can often be approved when you ask openly. A hidden one costs trust, and then every other claim you made is in doubt.' }
  ],
  takeaways: [
    `Hostility comes from risk, turf, past failures and budget fights. It is information about what someone needs before saying yes.`,
    `Prepare the room: map each person's concern, pre-meet the hardest critic, and open with the decision you need.`,
    `In the room: listen fully, restate, answer with one piece of evidence, and check that it landed.`,
    `Never bluff. "I do not know. I will come back by Friday" protects your credibility, if you keep the promise.`,
    `Defend a design with rejected alternatives (ADRs), stated trade-offs, numbers on their data, an exit plan and a standards mapping.`,
    `Follow up in writing within a day: decisions, conditions, owners and dates.`
  ],
  interview: [
    { q: 'Tell me about a time a client architect strongly opposed your design. What did you do?', a: `<p>A strong answer follows this shape. First, what the architect was really worried about (for example lock-in, or data location) and how you found out, ideally in a one-to-one talk. Second, the evidence you brought: the alternatives you had rejected and why, numbers measured on the client's data, and an exit plan. Third, what you changed in the design because of their input. Fourth, the outcome and the written follow-up. Avoid telling it as a story where you won and they lost.</p>` },
    { q: 'How do you handle a question you cannot answer in front of a client panel?', a: `<p>I say so plainly: "I do not know. I will come back to you by Friday." I write the question down where the room can see it, with my name and the date. Then I send the answer with its evidence before the date. I do not guess, because one wrong number makes the panel doubt the correct ones.</p>` },
    { q: 'A client says "why not just use X instead of your design?" How do you respond?', a: `<p>I take X seriously and say what it is good at. Then I show the criteria we agreed for the choice and how X scored against them on the client's own data. If I did not test X, I say so and offer a short test with a fixed end date. If X turns out better, I recommend X. The goal is the right system for the client, not a win for my first idea.</p>` },
    { q: 'What do you put in an exit plan, and why do architects ask for it?', a: `<p>Four things: a measurable signal that would show the design is wrong (for example quality below a set level or cost above a set level), what we would switch to, what moves with the client (data, prompts, test set, documents), and a rough effort to switch. Architects ask because they have seen confident designs fail. A team that has planned for being wrong is safer to approve than one that has not.</p>` }
  ],
  checklist: [
    `List every panel member with their role, concern and what they need to see`,
    `Meet the hardest critic alone and ask what would make them say no`,
    `Write the decision you need as one sentence and put it on slide one`,
    `Give every slide a full-sentence title that states one message`,
    `Fill in the objection table with your own evidence for each concern`,
    `Write ADRs for the alternatives you rejected`,
    `Measure quality, latency and cost on the client's own data`,
    `Write the exit plan with a signal, a fallback and an effort estimate`,
    `Rehearse the ten hardest questions with a colleague`,
    `Send the written follow-up within one working day`
  ]
};
