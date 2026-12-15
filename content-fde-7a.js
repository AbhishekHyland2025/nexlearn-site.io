// NexLearn content - Forward Deployed Engineering, section: Forward Deployed Engineering (file 7a)
// Lessons: fde-problem-framing, fde-artefacts, fde-data-access, fde-pii-masking
window.CONTENT = window.CONTENT || {};

/* ------------------------------------------------------------------ */
/* fde-problem-framing                                                 */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-problem-framing'] = {
  hook: `The client says "we need a chatbot". What they need is for claims to stop taking nine days. Your first job is to find the gap between those two sentences.`,
  intro: `<p>A <span class="term">forward deployed engineer (FDE)</span> is an engineer who works inside a client's world: their office or their calls, their data, their systems, their people. The job is to get a working solution into real use, not to hand over a slide deck. An FDE is part builder and part consultant. You write code, but you also find out what is worth building.</p>
<p>That second part is where most projects are won or lost. Clients rarely describe a problem. They describe a solution they have already imagined: "we need a chatbot", "we need an AI agent", "we need a dashboard". This is the <span class="term">stated problem</span>. Behind it sits the <span class="term">actual problem</span>: claims are slow, tickets get lost, nurses retype the same form three times. If you build the stated thing without finding the actual thing, you can deliver exactly what was asked and still fail.</p>
<p><span class="term">Discovery</span> is the short, focused work of finding the actual problem. <span class="term">Scoping</span> is deciding what small piece of it you will solve, by when, for how much, and what you will not do. Both happen under real limits: a fixed budget, a fixed date, and people inside the client who want different things.</p>
<p>In this lesson you learn four discovery techniques, how to map the people who can help or stop you, how to cut a thin slice that fits the budget, how to say no politely, and how to agree on a success number before you write any code.</p>`,
  realLife: {
    title: `The patient who asks for antibiotics`,
    body: `<p>A patient walks in and says "I need antibiotics". A bad doctor writes the prescription. A good doctor asks: where does it hurt, since when, what have you tried? The patient stated a solution. The doctor's job is to find the illness. Sometimes the answer is antibiotics. Often it is not. Nobody thinks the doctor is being difficult by asking. It is the reason you go to a doctor.</p>
<p><strong>At a client site:</strong> an insurer asks for "a chatbot for our claims handlers". The FDE asks to sit with two handlers for a morning. She sees that nobody is short of answers. The handlers spend most of each claim retyping details from a scanned form into two old systems that do not talk to each other. A simple claim takes nine days, mostly waiting in queues between retyping steps. A chatbot would not change that. The team agrees a thin slice instead: for one claim type, read the form, pre-fill the fields, and let the handler check and confirm. The success number is agreed up front: median days to settle that claim type, measured from the client's own system. The sponsor still gets an AI project to show. The handlers get their mornings back.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>What a forward deployed engineer does</h4>
<p>A product engineer builds one product for many customers. An FDE builds a fitting solution for one customer at a time, close to the people who will use it. A normal week mixes four kinds of work:</p>
<ul>
<li><strong>Listen:</strong> find out what hurts and why.</li>
<li><strong>Frame:</strong> turn that into a small, clear problem with a number attached.</li>
<li><strong>Build:</strong> ship something real on the client's data and systems.</li>
<li><strong>Defend:</strong> explain choices, costs and risks to people who are not engineers.</li>
</ul>
<h4>Stated problem vs actual problem</h4>
<p>People ask for solutions because solutions are easy to picture. Your job is to walk back from the solution to the pain.</p>
<table><thead><tr><th>What they say (stated)</th><th>What may be true (actual)</th></tr></thead><tbody>
<tr><td>"We need a chatbot"</td><td>Simple claims take nine days because of retyping and queues</td></tr>
<tr><td>"We need an AI agent for support"</td><td>Tickets get lost when they move between two teams</td></tr>
<tr><td>"We need a dashboard"</td><td>Nobody trusts the numbers, so every meeting argues about them</td></tr>
<tr><td>"We need to search our documents"</td><td>Three people know where things are, and one is retiring</td></tr>
</tbody></table>
<div class="callout idea">The stated problem is not a lie and not stupid. It is the client's best guess. Treat it as a clue, not as a spec.</div>
<h4>Four ways to find the actual problem</h4>
<ul>
<li><strong>Ask why several times.</strong> "Why do you want a chatbot?" "So handlers find answers faster." "Why are they slow now?" Each answer takes you one step closer to the cause. Three to five rounds is usually enough.</li>
<li><strong>Shadow the people doing the work.</strong> <span class="term">Shadowing</span> means sitting next to someone and watching them do the real job. People forget to mention the steps they do every day. You will see them.</li>
<li><strong>Ask for the last three real cases.</strong> Not "how does it usually go?" but "show me the last three claims you closed". Real cases have dates, delays and odd details. Stories about "usually" hide them.</li>
<li><strong>Follow the money and the pain.</strong> Ask what this costs today, in hours, money or lost customers. And ask who gets the angry call when it goes wrong. Problems that cost nothing and hurt nobody do not get fixed, however interesting they are.</li>
</ul>
<h4>Why this comes before code</h4>
<p>Code is the expensive part. One morning of shadowing costs a few hours. Building the wrong thing costs the whole budget and the client's trust. Good discovery is the cheapest work you will do on the project.</p>` },
    { name: 'Intermediate', body: `<h4>Asking why, without sounding like a child</h4>
<p>Five bare "why?" questions in a row feel like an attack. Soften the form and keep the purpose: "What would that let you do?", "What happens today when that goes wrong?", "How do you know it is slow?". Stop when you reach something you can count, such as days, errors, hours or money.</p>
<h4>Shadowing well</h4>
<ul>
<li>Get permission from the manager and from the person you sit with. Say plainly that you are studying the process, not judging them.</li>
<li>Write down each step, each system they open, and each time they wait, copy, or ask a colleague.</li>
<li>Look for workarounds: a private spreadsheet, a sticky note, a "we always phone Dana for that". Workarounds mark where the official process is broken.</li>
<li>Do not take photos or notes that contain personal data unless the client's rules allow it.</li>
</ul>
<h4>Mapping stakeholders</h4>
<p>A <span class="term">stakeholder</span> is anyone who can help, block, or be affected by the project. Write the map down in week one. Six roles show up almost everywhere.</p>
<table><thead><tr><th>Role</th><th>Who they are</th><th>What they care about</th></tr></thead><tbody>
<tr><td>Sponsor</td><td>Pays for it and answers for the result</td><td>A visible win by a date</td></tr>
<tr><td>User</td><td>Does the daily work</td><td>Less pain, no extra clicks, not being blamed</td></tr>
<tr><td>Blocker</td><td>Loses time, budget, status or control if you succeed</td><td>Being heard, keeping what matters to them</td></tr>
<tr><td>IT</td><td>Owns systems, access and deployment</td><td>Nothing breaks, nothing new to babysit</td></tr>
<tr><td>Security</td><td>Approves data access and tools</td><td>No leaks, clear evidence, time to review</td></tr>
<tr><td>Legal and compliance</td><td>Checks contracts, privacy and regulation</td><td>Nothing that creates liability</td></tr>
</tbody></table>
<div class="callout warn">Sponsors approve projects. Users decide whether the result is used. A project that only the sponsor wants becomes software nobody opens.</div>
<h4>Success metrics agreed up front</h4>
<p>A <span class="term">success metric</span> is the number that tells everyone whether the project worked. Agree on it before building, in writing, with four parts:</p>
<ol>
<li><strong>Baseline:</strong> the number today, for example a median of nine days to settle.</li>
<li><strong>Target:</strong> the number you aim for, for example five days.</li>
<li><strong>How it is measured:</strong> which system, which report, which cases count.</li>
<li><strong>Who measures:</strong> ideally the client, from their own data.</li>
</ol>
<p>If there is no baseline, measuring it is your first task. Without a baseline, any result can be argued up or down later.</p>
<div class="callout tip">Add one <strong>guardrail metric</strong>: a number that must not get worse, such as the error rate. It stops you from winning on speed by losing on quality.</div>` },
    { name: 'Expert', body: `<h4>Scoping is politics as well as engineering</h4>
<p>Every change moves budget, status or control from someone to someone. Before you fix the scope, ask of each stakeholder: if this works, who wins and who loses? A team lead whose headcount depends on manual work may slow you down quietly, with late data and missed meetings. Do not go around a blocker. Meet them early, find the part of their worry that is real, and where you honestly can, design so they win something too.</p>
<h4>Fixed budget, fixed date: scope is the only lever</h4>
<p>Most engagements arrive with the money and the date already decided, so only scope can move. The skill is choosing a <span class="term">thin slice</span>: one narrow case, done end to end, used by real people.</p>
<div class="compare"><div><h5>Thin slice (do this)</h5><p>One claim type, one team, from scanned form to confirmed entry in the real system, with the metric measured. Small, but it proves value and exposes integration problems early.</p></div><div><h5>Wide layer (avoid)</h5><p>A demo that "handles all claim types" on sample files, with no link to the real system. Impressive early, useless later.</p></div></div>
<p>Pick the slice by three tests: enough volume to matter, data you can get, and users who want it.</p>
<h4>Saying no</h4>
<p>Requests keep arriving after the scope is set. A flat "no" harms the relationship, and a "yes" breaks the date. Use the third answer: "Yes, and here is what it replaces" or "Not in this phase". Keep a visible <span class="term">parking lot</span>: a written list of good ideas that are out of scope for now. People accept "later" when they can see it written down.</p>
<h4>Write down assumptions and out-of-scope</h4>
<p>An <span class="term">assumption</span> is something you need to be true but do not control: "read access to the claims database by week two", "two handlers available for testing each week". Each assumption names an owner and what happens if it fails. The out-of-scope list matters as much: what is not written will be remembered as promised.</p>
<h4>Failure modes to watch</h4>
<ul>
<li><strong>The sponsor leaves.</strong> With one supporter, the project dies in a reorganisation. Build a second.</li>
<li><strong>The metric gets gamed.</strong> If speed is the only number, quality drops.</li>
<li><strong>Pilot with no path to production.</strong> Agree early what result leads to rollout.</li>
</ul>
<div class="callout warn">Never agree to a success metric you cannot measure with data you are allowed to see.</div>
<h4>In front of the client</h4>
<p>The sponsor will ask: "We asked for a chatbot. Why are you proposing something else?" Answer with evidence from their own floor, not opinion: "We followed the last three claims. Most of the handling time was retyping. Answers were not the delay." Then show the one-page scope: the slice, the baseline, the target, what is out, and the assumptions with owners. Offer the chatbot as a later phase if the numbers support it. The next question is "what do you need from us?". Have the list ready: access, two users, one decision-maker.</p>` }
  ],
  flow: {
    title: `From "we need a chatbot" to a signed scope`,
    steps: [
      { title: `Hear the stated problem`, desc: `Write down the request in the client's own words. Do not argue with it yet. It is your first clue.` },
      { title: `Ask why`, desc: `Ask what the solution would let them do, and what goes wrong today, until you reach something you can count.` },
      { title: `Shadow the work`, desc: `Sit with the people who do the job. Note every step, system, wait and workaround.` },
      { title: `Walk the last three cases`, desc: `Follow three recent real cases from start to end. Record where the time and the errors really were.` },
      { title: `Map the stakeholders`, desc: `List sponsor, users, blockers, IT, security and legal. Note what each one gains, loses and must approve.` },
      { title: `Agree the metric`, desc: `Fix the baseline, the target, how it is measured and who measures it, plus one guardrail number.` },
      { title: `Cut a thin slice`, desc: `Choose one narrow case you can deliver end to end within the fixed budget and date.` },
      { title: `Write and sign the scope`, desc: `One page: in scope, out of scope, assumptions with owners. The sponsor confirms it in writing.` }
    ]
  },
  code: [
    { lang: 'text', title: `Discovery interview guide (one page, reuse on every engagement)`, code: `DISCOVERY INTERVIEW GUIDE
Person: [name, role]      Date: [date]      Interviewer: [you]
Rule: listen more than you talk. Ask for real cases, not opinions.

1. OPEN (2 min)
   "I am here to understand how the work is done today. There are no
    wrong answers, and I am not here to judge anyone's work."

2. THE STATED PROBLEM
   - In your own words, what are we here to fix?
   - If we fixed it, what would you be able to do that you cannot do now?
   - What have you already tried? What happened?

3. THE LAST THREE REAL CASES
   - Can you show me the last three [claims / tickets / orders] you handled?
   - For each one: where did it start? What did you do first? Then what?
   - Where did it wait? Who did you have to ask? What did you copy by hand?

4. WHY (repeat until you reach a number)
   - What happens when this goes wrong?
   - How often is that? How do you know?
   - What does one bad case cost: hours, money, a customer?

5. MONEY AND PAIN
   - Who gets the call when this is late or wrong?
   - What is measured today? Where can I see that number?

6. PEOPLE AND LIMITS
   - Who else should I talk to? Who would be unhappy if this changed?
   - What must not change, whatever we build?
   - Which systems, data or rules could stop us?

7. CLOSE
   - If you had one wish for this project, what would it be?
   - May I come back with follow-up questions?

AFTER THE INTERVIEW (within 24 hours)
   - Write up: steps seen, waits, workarounds, numbers, exact quotes.
   - Mark each point as SEEN (I watched it) or SAID (I was told).
   - Remove personal data from your notes unless you are allowed to keep it.` },
    { lang: 'json', title: `Stakeholder map (generic insurer example)`, code: `{
  "engagement": "Claims handling - phase 1",
  "updated": "week 1",
  "stakeholders": [
    {
      "role": "sponsor",
      "title": "Head of Claims Operations",
      "wants": "A visible reduction in days-to-settle before the board review",
      "fears": "A pilot that never reaches production",
      "gains_if_we_succeed": "Meets a public target",
      "loses_if_we_succeed": "Nothing",
      "we_need_from_them": ["Sign-off on scope", "A decision within two days when asked"],
      "contact_rhythm": "30 minutes every week"
    },
    {
      "role": "user",
      "title": "Claims handlers, motor team (8 people)",
      "wants": "Less retyping, fewer screens",
      "fears": "Being blamed for tool mistakes, or being replaced",
      "gains_if_we_succeed": "Hours back each day",
      "loses_if_we_succeed": "Some familiar habits",
      "we_need_from_them": ["Two handlers for one hour of testing each week"],
      "contact_rhythm": "Shadowing in week 1, then a weekly demo"
    },
    {
      "role": "blocker",
      "title": "Team lead, data entry",
      "wants": "To keep the team and its budget",
      "fears": "Headcount cut if manual entry shrinks",
      "gains_if_we_succeed": "A new role: owning quality checks, if we design it in",
      "loses_if_we_succeed": "Volume of manual work",
      "we_need_from_them": ["Sample forms", "Knowledge of edge cases"],
      "contact_rhythm": "Talk one to one before the kickoff, not after"
    },
    {
      "role": "it",
      "title": "Claims platform owner",
      "wants": "No new system to support at night",
      "fears": "Unplanned load on the claims database",
      "we_need_from_them": ["Read-only access by week 2", "A test environment"],
      "contact_rhythm": "Twice a week until access works"
    },
    {
      "role": "security",
      "title": "Information security reviewer",
      "wants": "Evidence of where data goes and who can see it",
      "fears": "Customer data leaving approved systems",
      "we_need_from_them": ["Review of the data flow diagram", "Tool approval"],
      "contact_rhythm": "Send documents early; their review queue is two weeks"
    },
    {
      "role": "legal",
      "title": "Privacy and compliance counsel",
      "wants": "Processing that matches the privacy notice and contracts",
      "fears": "A regulator question nobody can answer",
      "we_need_from_them": ["Confirmation that the data use is allowed"],
      "contact_rhythm": "One briefing in week 1, then on change"
    }
  ]
}` },
    { lang: 'text', title: `Scope statement: in, out, assumptions`, code: `SCOPE STATEMENT - Claims handling, phase 1                Version 1.2
Sponsor: Head of Claims Operations       Budget and end date: fixed

STATED REQUEST
  "A chatbot for claims handlers."

ACTUAL PROBLEM (from discovery)
  Simple motor claims take a median of 9 days to settle. In the last
  three cases we followed, most handling time was retyping details
  from scanned forms into two systems. Finding answers was not the delay.

GOAL AND SUCCESS METRICS
  Primary:   median days-to-settle for simple motor claims
             baseline 9 days -> target 5 days
  Guardrail: field error rate must not rise above today's level
  Measured:  by the client's operations analyst, from the claims system,
             over the last 4 weeks of the phase

IN SCOPE
  1. Read scanned motor claim forms (one form type).
  2. Pre-fill the 14 standard fields in the claims system screen.
  3. The handler reviews, corrects and confirms every claim.
  4. A weekly report of the two metrics above.

OUT OF SCOPE (parking lot for phase 2)
  - Other claim types (home, travel, injury)
  - A question-answering chatbot
  - Automatic approval or payment without a human
  - Changes to the claims system itself
  - Handwritten forms

ASSUMPTIONS (owner; what happens if it fails)
  A1. Read-only access to the claims test system by week 2.
      (IT platform owner; each week of delay moves the end date a week.)
  A2. 200 past forms with their correct field values by week 2.
      (Data entry team lead; without them we cannot measure accuracy.)
  A3. Two handlers free for one hour of testing each week.
      (Sponsor; without them the slice is not validated by users.)
  A4. Security review of the data flow completed by week 3.
      (Security reviewer; no real data is processed before approval.)

CHANGE RULE
  Any new request is written down, sized, and either swapped for an
  in-scope item or moved to the parking lot. The sponsor decides.

Confirmed by sponsor: [name, date]` }
  ],
  pitfalls: [
    `Building the stated solution without asking why. You can deliver exactly what was asked and still fix nothing. Trace the request back to a pain you can count.`,
    `Trusting "how it usually goes". People describe the tidy version of their work. Ask for the last three real cases and watch the work being done.`,
    `Talking only to the sponsor. The sponsor approves, but users decide whether the result is used, and security or IT can stop it. Map all six roles in week one.`,
    `Ignoring the person who loses if you succeed. A quiet blocker costs more than a loud one. Meet them early and look for something they can gain.`,
    `Agreeing success after the build. Without a baseline and a target set up front, any result can be argued up or down. Write the number first.`,
    `Leaving out-of-scope items unwritten. What is not written down will be remembered as promised. List what you will not do, and keep a parking lot.`
  ],
  quiz: [
    { q: `A hospital manager says "we need an AI assistant for our nurses". What is the best first move?`, options: [`Compare three assistant products and present the best one`, `Ask what the assistant would fix, and watch nurses at work`, `Build a quick demo so the manager has something to react to`, `Ask the IT team which model the hospital is allowed to use`], answer: 1, why: `The request is a stated solution. You first need the actual problem, and the fastest way is to ask why and see the real work.` },
    { q: `Why ask for "the last three real cases" instead of "how does the process usually work"?`, options: [`Three cases are enough to be a statistically valid sample`, `It shows the client that you do not trust what they tell you`, `Real cases show delays and odd steps that summaries leave out`, `It is quicker for the client than describing the whole process to you`], answer: 2, why: `People describe the tidy version of their work. Real cases carry dates, waits and workarounds. Three cases are not a statistical sample; they are a reality check.` },
    { q: `The budget and the end date are both fixed. What can you still change to make the project fit?`, options: [`The scope: deliver a thinner slice, done end to end`, `The quality: skip testing so more features fit in`, `The metric: pick it once the results are known`, `The team: ask everyone to work nights and weekends`], answer: 0, why: `With money and time fixed, scope is the only honest lever. A thin end-to-end slice gives real value inside the limits.` },
    { q: `Which of these is a thin slice?`, options: [`A polished demo that covers every claim type, using sample files only`, `The full data pipeline for all claim types, but with no user screen yet`, `A design document that describes the complete future system`, `One claim type, from scanned form to the real system, used by one team`], answer: 3, why: `A thin slice is narrow but complete: real input, real system, real users. The other options are wide layers that prove little.` },
    { q: `A team lead whose team does the manual work keeps missing meetings and sending data late. What should you do?`, options: [`Ask the sponsor to order the team lead to cooperate with you`, `Work around them and get the data from another team quietly`, `Meet them one to one and find what they fear losing`, `Wait a few weeks, since this kind of delay usually passes`], answer: 2, why: `This is a blocker who may lose something if you succeed. Going around or over them makes it worse. Understand the worry and look for a way they can gain.` },
    { q: `What makes a success metric useful at the end of the project?`, options: [`It was chosen after the build, so it matches what was delivered`, `It has a baseline, a target and an agreed way to measure it`, `It is measured by the delivery team using their own test data`, `It combines many numbers into one overall satisfaction score`], answer: 1, why: `A metric only settles arguments if the starting number, the goal and the measuring method were agreed before the work began.` }
  ],
  takeaways: [
    `The stated problem is a solution someone imagined. The actual problem is a pain you can count. Find the second before building the first.`,
    `Four discovery tools: ask why several times, shadow the work, walk the last three real cases, follow the money and the pain.`,
    `Map six roles in week one: sponsor, user, blocker, IT, security, legal. Know what each gains, loses and must approve.`,
    `When budget and date are fixed, scope is the only lever. Cut a thin slice that works end to end for real users.`,
    `Say "not in this phase" and keep a visible parking lot. Write down assumptions with owners and a clear out-of-scope list.`,
    `Agree the baseline, target, measuring method and a guardrail metric before you write code.`
  ],
  interview: [
    { q: `A client asks you to build a chatbot. How do you start?`, a: `<p>I treat the request as a clue, not a spec. I ask what the chatbot would let people do and what goes wrong today, until we reach something countable. I ask to shadow the people doing the work and to walk through the last three real cases. Then I write back what I found: the actual problem, a baseline number, and a thin slice that addresses it. Sometimes the answer is still a chatbot. Then we build it knowing which number it has to move.</p>` },
    { q: `How do you handle a stakeholder who is quietly blocking the project?`, a: `<p>First I check what they lose if the project works: budget, headcount, control or status. I meet them one to one, early, and ask about their concerns and the edge cases they know. Often part of the worry is a real risk I should design for. Where I honestly can, I give them a role in the new process, such as owning quality checks. I keep the sponsor informed, but I escalate only after trying directly.</p>` },
    { q: `Budget and deadline are fixed and the client keeps adding requests. What do you do?`, a: `<p>I make the trade visible. Each new request is written down and sized. Then the sponsor chooses: swap it for something in scope, or move it to the parking lot for the next phase. I avoid a flat no and I avoid a silent yes. The scope statement, with its out-of-scope list and change rule, is what makes this conversation calm instead of personal.</p>` },
    { q: `How do you define success for an engagement?`, a: `<p>With one primary metric agreed before building: a baseline from the client's own data, a target, the exact method of measuring, and who measures. I add a guardrail metric that must not get worse, such as error rate, so we cannot win on speed by losing on quality. If no baseline exists, measuring it is the first deliverable.</p>` }
  ],
  checklist: [
    `Write down the stated problem in the client's exact words`,
    `Ask why until you reach a pain you can count`,
    `Shadow at least two people who do the work`,
    `Walk through the last three real cases from start to end`,
    `Map sponsor, users, blockers, IT, security and legal with gains and losses`,
    `Measure or obtain the baseline for the main metric`,
    `Agree the target, the measuring method and one guardrail metric in writing`,
    `Choose a thin slice that fits the fixed budget and date`,
    `List out-of-scope items and assumptions with owners`,
    `Get the sponsor to confirm the scope statement in writing`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-artefacts                                                       */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-artefacts'] = {
  hook: `Six weeks in, someone says "but you promised it would handle refunds too". The only thing that settles it is a page that was written and agreed in week one.`,
  intro: `<p>An <span class="term">artefact</span> is a written document that records what was agreed or decided. At a client site, writing things down is not paperwork for its own sake. People change roles. Memories differ. A new manager arrives in week six and asks why the system does not do something nobody asked for. Without a written record, the loudest memory wins.</p>
<p>This lesson covers three small documents that carry most engagements:</p>
<ul>
<li>A <span class="term">PRD-lite</span>: a one or two page product requirements document. It says what problem you are solving, for whom, and how you will know it worked.</li>
<li>A <span class="term">statement of work (SOW)</span>: the part of the commercial agreement that says what will be delivered, by when, and how the client accepts it.</li>
<li>An <span class="term">architecture decision record (ADR)</span>: a short note that explains one technical decision and why it was made.</li>
</ul>
<p>Think of them as answers to three questions: what and why (PRD-lite), what exactly is the deal (SOW), and why did we build it this way (ADR). You will also learn how to keep these documents alive after week one, and how to get a real sign-off instead of polite silence.</p>
<p>One note before we start. The SOW is usually part of a contract. This lesson gives general information, not legal advice. Your company's commercial and legal teams and the client's counsel own the contract wording. Your job is to make the technical parts clear and true.</p>`,
  realLife: {
    title: `The kitchen renovation`,
    body: `<p>You hire a builder to redo your kitchen. Three pieces of paper keep you both happy. A sketch with a list of what you want and what you do not ("keep the old floor"). A quote that says what is included, the price, the finish date, what counts as done, and how extras are priced. And, if the builder is good, a note inside the cupboard that says why the water pipe runs through that wall, so the next plumber does not cut it. The first is your PRD-lite, the second is your SOW, the third is an ADR.</p>
<p><strong>At a client site:</strong> an FDE team builds a tool for a logistics firm that sorts failed deliveries and suggests the next action to dispatchers. In week six a new operations director joins and asks why it does not handle customs paperwork. The team opens the PRD-lite: customs is listed under non-goals, with the sponsor's approval dated in week one. The SOW has a change control section, so the request is sized and offered as a paid change instead of a fight. A month later the client's security auditor asks why the model runs inside the client's own cloud account. The answer is ADR 0007, two paragraphs, written the day the choice was made. Nobody has to remember anything.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Why write things down at a client</h4>
<ul>
<li><strong>People change.</strong> Sponsors move, new managers arrive, you may hand over to a colleague.</li>
<li><strong>Memories differ.</strong> Two honest people leave the same meeting with two different agreements.</li>
<li><strong>Writing forces clear thinking.</strong> A vague idea survives a meeting. It does not survive a page.</li>
<li><strong>Money is involved.</strong> When work is paid for, "done" needs a definition both sides accepted.</li>
</ul>
<h4>Three documents, three questions</h4>
<table><thead><tr><th>Artefact</th><th>Question it answers</th><th>Main reader</th><th>Size</th></tr></thead><tbody>
<tr><td>PRD-lite</td><td>What are we solving, for whom, and how will we know?</td><td>Sponsor, users, the team</td><td>1 to 2 pages</td></tr>
<tr><td>SOW</td><td>What exactly is delivered, when, and how is it accepted?</td><td>Sponsor, commercial and legal teams</td><td>A few pages</td></tr>
<tr><td>ADR</td><td>Why did we make this technical choice?</td><td>Engineers, security, future maintainers</td><td>Half a page each</td></tr>
</tbody></table>
<h4>PRD-lite in plain words</h4>
<p>A full product requirements document can run to thirty pages. At a client you rarely have time for that, and nobody reads it. A PRD-lite keeps only the parts that prevent arguments:</p>
<ul>
<li><strong>Problem:</strong> the pain, with a number.</li>
<li><strong>Users:</strong> who will use it, and how many.</li>
<li><strong>Goals and non-goals:</strong> what it must do, and what it will not do on purpose.</li>
<li><strong>User stories:</strong> short sentences describing what a user needs.</li>
<li><strong>Success metrics:</strong> the numbers that show it worked.</li>
<li><strong>Constraints:</strong> limits you must respect, such as date, budget and security rules.</li>
<li><strong>Open questions:</strong> what you do not know yet, and who will answer.</li>
</ul>
<div class="callout idea"><span class="term">Non-goals</span> are the most useful lines in the document. A non-goal is something reasonable that you have chosen not to do. Writing it down now saves an argument later.</div>
<h4>SOW and ADR in one sentence each</h4>
<p>The <strong>SOW</strong> turns the plan into a deal: these deliverables, by these dates, accepted by these tests, with these things excluded. The <strong>ADR</strong> is a diary entry for one decision: here was the situation, here is what we chose, here is what we gave up.</p>
<div class="callout tip">Short documents get read. If your PRD-lite does not fit on two pages, you are probably writing the design, not the requirements.</div>` },
    { name: 'Intermediate', body: `<h4>Writing the PRD-lite</h4>
<p>Start from your discovery notes. Write the problem with its baseline number. Write user stories in the common form "As a [user], I want [ability], so that [benefit]". The "so that" part matters: it lets you check each story against the problem. List open questions with an owner and a date. An open question without an owner stays open.</p>
<h4>The parts of a statement of work</h4>
<table><thead><tr><th>Section</th><th>What it says</th></tr></thead><tbody>
<tr><td>Scope</td><td>The work to be done, in a few clear sentences</td></tr>
<tr><td>Deliverables</td><td>The named things the client receives: software, documents, training</td></tr>
<tr><td>Acceptance criteria</td><td>The test each deliverable must pass to count as done</td></tr>
<tr><td>Timeline</td><td>Milestones with dates or week numbers</td></tr>
<tr><td>Roles</td><td>Who does what on both sides, with named contacts</td></tr>
<tr><td>Assumptions</td><td>What must be true for the plan to hold, such as access by week two</td></tr>
<tr><td>Change control</td><td>How a new request is raised, sized, approved and paid for</td></tr>
<tr><td>Exclusions</td><td>What is not part of this work</td></tr>
</tbody></table>
<h4>Acceptance criteria you can test</h4>
<div class="compare"><div><h5>Weak</h5><p>"The system classifies exceptions accurately and is easy to use."</p></div><div><h5>Testable</h5><p>"On the agreed test set of 300 past exceptions, the suggested category matches the dispatcher's label in at least 90% of cases. The client reviews results within five working days."</p></div></div>
<p>For AI systems this is the most important paragraph in the SOW. Model output varies, so "it works" must mean a score on a named set of examples, agreed before the build. The 90% above is only an example. Set your own threshold from a baseline you measured.</p>
<h4>Architecture decision records</h4>
<p>An ADR captures one decision that would be costly to change later: where the model runs, which database, how data is masked. The format was made popular by Michael Nygard in 2011. Teams often add a section for alternatives:</p>
<ul>
<li><strong>Title and number:</strong> "0007: Run the model in the client's cloud account".</li>
<li><strong>Status:</strong> proposed, accepted, or superseded by a later record.</li>
<li><strong>Context:</strong> the situation and the forces at play. Facts, not opinions.</li>
<li><strong>Decision:</strong> what you will do, in active voice: "We will...".</li>
<li><strong>Alternatives:</strong> what else you looked at and why you did not choose it.</li>
<li><strong>Consequences:</strong> what gets easier and what gets harder.</li>
</ul>
<p>Rules that keep ADRs useful: <strong>one decision per record</strong>; keep them <strong>in the repository</strong>, for example in <code>docs/adr/</code>, so they travel with the code and are reviewed in pull requests; and <strong>never rewrite an accepted record</strong>. If the decision changes, write a new ADR and mark the old one "superseded by 0012". The history is the value.</p>
<div class="callout warn">Write the ADR when you decide, not at handover. A record written three months later explains what you remember, not what you knew.</div>` },
    { name: 'Expert', body: `<h4>Keeping artefacts alive</h4>
<p>A stale document is worse than none, because people trust it. Give each artefact an owner, a version, and a short change log at the top. Tie updates to events, not to good intentions:</p>
<ul>
<li>An approved change request updates the SOW annex and the PRD-lite in the same week.</li>
<li>A pull request that changes a recorded decision includes the new ADR.</li>
<li>The weekly sponsor meeting starts from the PRD-lite's open questions and closes the ones that are answered.</li>
</ul>
<h4>Getting sign-off</h4>
<p><span class="term">Sign-off</span> is a clear, recorded "yes" from a person with the authority to give it. Three habits make it real:</p>
<ol>
<li><strong>Walk it through live.</strong> Read the goals, non-goals and acceptance criteria aloud in a meeting. People skim documents and miss the line that matters.</li>
<li><strong>Ask for a written yes.</strong> For a PRD-lite, an email reply saying "approved, version 1.2" is usually enough. A SOW follows the formal signing process of both companies.</li>
<li><strong>Do not treat silence as approval.</strong> "No objections by Friday" protects nobody when the dispute comes.</li>
</ol>
<p>Match the signer to the document: the sponsor for the PRD-lite, authorised signatories for the SOW, and the technical lead, with the client's architect where they have one, for ADRs.</p>
<h4>Trade-offs and failure modes</h4>
<ul>
<li><strong>Too heavy or too light.</strong> A forty-page SOW slows a four-week pilot. A one-line SOW for a six-month build invites a dispute. Size the detail to the money and the risk.</li>
<li><strong>Pricing changes the pressure.</strong> With a fixed price, vague scope hurts the supplier. With time and materials (paying for hours worked), vague scope hurts the client. In both cases clear acceptance criteria help.</li>
<li><strong>Documents that disagree.</strong> If the PRD-lite and the SOW say different things, the contract normally decides which one wins. Keep them consistent and ask the commercial team how precedence is set.</li>
<li><strong>Acceptance on a moving target.</strong> If the test set changes after signing, the criterion means nothing. Freeze the set, version it, and record who approved it.</li>
<li><strong>Decisions that live in chat.</strong> A choice made in a chat thread is lost in a month. If it would be costly to reverse, it gets an ADR.</li>
</ul>
<div class="callout warn">Never promise a model quality number in a SOW that you have not measured on the client's real data. Offer a discovery milestone first, then set the threshold.</div>
<h4>In front of the client</h4>
<p>The sponsor will ask: "Why do we need all this paper? Can we not just start?" Answer with cost: these documents take days, not weeks, and each one prevents a specific, expensive argument. Show them, do not describe them. A two-page PRD-lite and a half-page ADR are their own best argument. Later the question becomes "Is this in scope?" Bring the signed version, point to the line, and have the change request form ready. The evidence that matters is a version number, a date, and a name next to "approved".</p>` }
  ],
  flow: {
    title: `From discovery notes to living, signed artefacts`,
    steps: [
      { title: `Draft the PRD-lite`, desc: `Turn discovery notes into two pages: problem, users, goals, non-goals, stories, metrics, constraints, open questions.` },
      { title: `Review with users and sponsor`, desc: `Walk through it live. Fix what is wrong. Give every open question an owner and a date.` },
      { title: `Get the PRD-lite approved`, desc: `Ask the sponsor for a written yes that names the version.` },
      { title: `Shape the SOW`, desc: `Work with the commercial and legal teams: deliverables, testable acceptance criteria, timeline, roles, assumptions, change control, exclusions.` },
      { title: `Sign the SOW`, desc: `Both companies sign through their formal process. Work that depends on it starts after this.` },
      { title: `Record decisions as you build`, desc: `Each costly technical choice gets one ADR in the repository, reviewed like code.` },
      { title: `Handle change in the open`, desc: `New requests go through change control. Approved changes update the SOW annex and the PRD-lite.` },
      { title: `Accept and hand over`, desc: `Run the acceptance tests, record the result, and hand over current documents with the code.` }
    ]
  },
  code: [
    { lang: 'text', title: `PRD-lite template, filled with a generic logistics example`, code: `PRD-LITE: Delivery Exception Triage Assistant
Version 1.2 | Owner: [FDE lead] | Approved by: [sponsor], week 1
Change log: 1.1 added non-goal on customs; 1.2 fixed baseline number

1. PROBLEM
   Dispatchers handle about 1,200 delivery exceptions a day (failed
   delivery, damaged parcel, wrong address). Each one is read and
   sorted by hand. Median time from exception to first action is
   4 hours. Late action causes repeat failed deliveries.

2. USERS
   Primary:   35 dispatchers in two regional hubs
   Secondary: hub managers (weekly reporting)

3. GOALS
   G1. Suggest a category and a next action for each new exception.
   G2. The dispatcher confirms or corrects every suggestion in one click.
   G3. Cut median time to first action from 4 hours to 1 hour.

4. NON-GOALS (on purpose, for this phase)
   N1. No automatic action without a dispatcher's confirmation.
   N2. No customs or cross-border paperwork.
   N3. No changes to the driver mobile app.
   N4. No customer-facing messages.

5. USER STORIES
   S1. As a dispatcher, I want each exception to arrive with a suggested
       category, so that I do not have to read the full driver note first.
   S2. As a dispatcher, I want to correct a wrong suggestion in one
       click, so that fixing it is faster than ignoring it.
   S3. As a hub manager, I want a weekly count of suggestions accepted
       and corrected, so that I can see whether the tool is trusted.

6. SUCCESS METRICS
   Primary:   median time to first action (baseline 4 h, target 1 h)
   Guardrail: repeat failed deliveries must not increase
   Quality:   share of suggestions accepted without change on the
              agreed test set (threshold set in writing after week 2)
   Measured by: client operations analyst, from the dispatch system

7. CONSTRAINTS
   - Fixed budget and a 10-week end date
   - Data stays in the client's cloud account and region
   - Must work inside the existing dispatch screen (no new login)

8. OPEN QUESTIONS (owner, due)
   Q1. Can we get 12 months of past exceptions with outcomes?
       (IT data owner, week 2)
   Q2. Are driver notes allowed to be sent to a language model?
       (security and privacy counsel, week 2)` },
    { lang: 'text', title: `Statement of work outline (general information, not legal advice)`, code: `STATEMENT OF WORK (OUTLINE) - Delivery Exception Triage, Phase 1
This outline shows the usual sections. The final wording is owned by
the commercial and legal teams of both companies.

1. SCOPE
   Design, build and pilot a triage assistant for delivery exceptions
   in two regional hubs, as described in PRD-lite version 1.2.

2. DELIVERABLES
   D1. Data profile and baseline report            (document)
   D2. Triage service integrated in the dispatch screen (software)
   D3. Evaluation report on the agreed test set    (document)
   D4. Runbook and handover session for client IT  (document, training)

3. ACCEPTANCE CRITERIA
   D1: delivered and walked through with the sponsor.
   D2: runs in the client test environment; a dispatcher can confirm
       or correct a suggestion in one click.
   D3: on the frozen test set (300 past exceptions, version 1), the
       suggested category matches the reference label in at least the
       threshold agreed in writing after D1.
   D4: client IT restarts the service using only the runbook.
   The client reviews each deliverable within 5 working days and
   either accepts it or lists the defects in writing.

4. TIMELINE
   Week 2: D1   | Week 7: D2   | Week 9: D3   | Week 10: D4

5. ROLES
   Supplier: FDE lead, one engineer.
   Client:   sponsor (decisions), IT data owner (access),
             two dispatchers (testing, 1 hour a week).

6. ASSUMPTIONS
   - Read-only data access is granted by week 2.
   - Security review is completed by week 3.
   - The test set is labelled by client dispatchers by week 4.
   If an assumption fails, the timeline moves and change control applies.

7. CHANGE CONTROL
   Either side raises a written change request. The supplier sizes it
   (effort, cost, date impact) within 3 working days. No work starts on
   a change until the sponsor approves it in writing.

8. EXCLUSIONS
   Customs paperwork, automatic actions without confirmation, changes
   to the driver app, production support after week 10.

SIGNATURES: [authorised signatory, supplier]  [authorised signatory, client]` },
    { lang: 'text', title: `ADR template with a worked example (file: docs/adr/0007-model-hosting.md)`, code: `# 0007: Run the language model in the client's cloud account

Status: Accepted (week 3). Decided by: FDE lead, client architect.
Supersedes: none.

## Context
- Driver notes can contain names, addresses and phone numbers.
- The client's security policy says customer data must stay inside
  the client's own cloud account and region.
- The client's cloud provider offers managed access to several
  language models inside the customer's account.
- The pilot is 10 weeks. There is no budget for buying GPUs.

## Decision
We will call a managed model through the client's existing cloud
account, in the client's approved region. Personal data in driver
notes is masked before the call (see ADR 0005).

## Alternatives considered
1. Call a model vendor's public API directly.
   Rejected: data would leave the client's account. That would need
   a new vendor review, which takes longer than the pilot.
2. Host an open-weight model on client-owned GPUs.
   Rejected for this phase: no hardware, and no team to run it.
   Worth a new ADR if volume grows.

## Consequences
Good:
- No new vendor contract or security review.
- Access control and logging use the client's existing tools.
Bad:
- We are limited to the models offered in that region.
- Model versions are retired on the provider's schedule, so we must
  re-run the evaluation set when a version changes.
Follow-up:
- Add a model-version check to the weekly evaluation job.

---
Template: Title with number | Status | Context | Decision |
Alternatives considered | Consequences. One decision per file.
Never edit an accepted decision: write a new ADR that supersedes it.` }
  ],
  pitfalls: [
    `Skipping non-goals. A list of goals does not tell anyone what is excluded. Write down the reasonable things you chose not to do, and have the sponsor approve them.`,
    `Acceptance criteria that cannot be tested. "Accurate" and "easy to use" start disputes. State the test, the data set and the threshold.`,
    `Promising a model quality number before measuring. Set the threshold after a discovery milestone on the client's real data, not in the first draft.`,
    `Writing ADRs at handover. By then you record what you remember, not what you knew. Write each one on the day of the decision.`,
    `Editing an accepted ADR when the decision changes. The history is the value. Write a new record and mark the old one as superseded.`,
    `Treating silence as sign-off. "Nobody objected" does not hold when money is in dispute. Get a written yes that names the version.`
  ],
  quiz: [
    { q: `What is the main purpose of the non-goals section in a PRD-lite?`, options: [`To list the features that are technically impossible to build today`, `To record reasonable things you chose not to do in this phase`, `To describe the risks that could delay the whole project`, `To name the people who are not allowed to use the product`], answer: 1, why: `Non-goals are sensible requests that are out on purpose. Writing them down, with approval, prevents "but I thought it would also do X" later.` },
    { q: `Which acceptance criterion is the strongest?`, options: [`The assistant gives accurate suggestions that dispatchers are happy with`, `The assistant uses the best available model at the time of delivery`, `The assistant is reviewed by the sponsor and approved if it looks good`, `Suggestions match the reference label on 90% of the frozen test set`], answer: 3, why: `It names a fixed data set and a threshold, so both sides can run the test and get the same answer. The others depend on opinion.` },
    { q: `A decision recorded in an accepted ADR turns out to be wrong and you change course. What do you do with the record?`, options: [`Write a new ADR and mark the old one as superseded`, `Edit the old ADR so it shows the current decision`, `Delete the old ADR so it does not confuse new readers`, `Leave it alone and explain the change in a chat channel`], answer: 0, why: `ADRs are a history. The old record explains why the first choice was made; the new one explains why it changed.` },
    { q: `Where should ADRs live?`, options: [`In a slide deck that is presented at the final handover`, `In the email thread where the decision was first discussed`, `In the code repository, reviewed through pull requests`, `In the signed statement of work, as a technical annex`], answer: 2, why: `In the repository they travel with the code, are versioned with it, and get reviewed like any other change.` },
    { q: `In week five the client asks for an extra feature that is not in the SOW. What does change control say you do?`, options: [`Build it quietly, since it keeps the relationship warm`, `Refuse, because the SOW is already signed`, `Write it up, size it, and wait for written approval`, `Add it to the PRD-lite and start the work that same day`], answer: 2, why: `Change control makes the cost and date impact visible and gets a recorded decision before work starts.` },
    { q: `Why is "send it by email and assume approval if nobody replies" a weak way to get sign-off?`, options: [`Email is never a secure enough way to send project documents`, `Silence is not a recorded yes from someone with authority`, `Sponsors are never allowed to approve by email reply`, `It makes the document too formal for a short pilot`], answer: 1, why: `Sign-off means a clear, recorded yes. Silence can mean unread, and it will not hold in a dispute. An email reply saying "approved" is fine; no reply is not.` }
  ],
  takeaways: [
    `Three documents answer three questions: PRD-lite (what and why), SOW (what is the deal), ADR (why we built it this way).`,
    `A PRD-lite fits on one or two pages. Its non-goals and open questions do as much work as its goals.`,
    `A SOW needs testable acceptance criteria, written assumptions, a change control process and clear exclusions. Legal teams own the wording.`,
    `For AI work, define acceptance as a score on a frozen, named test set, with a threshold set after you have measured a baseline.`,
    `One decision per ADR, kept in the repository, written on the day. Changed decisions get a new record that supersedes the old one.`,
    `Documents stay alive when updates are tied to events: change requests, pull requests and the weekly sponsor meeting.`
  ],
  interview: [
    { q: `What goes into a PRD-lite, and why keep it short?`, a: `<p>Problem with a baseline number, users, goals and non-goals, a few user stories, success metrics, constraints, and open questions with owners. I keep it to one or two pages because short documents are read and approved, and long ones are skimmed. The aim is to prevent arguments about what we are solving, not to describe the design.</p>` },
    { q: `How do you write acceptance criteria for an AI feature?`, a: `<p>I avoid words like "accurate". I define a test set of real examples with reference answers, freeze and version it, and state a threshold on a named measure, for example the share of suggestions that match the reference label. I only commit to the threshold after measuring a baseline on the client's data, often as the first milestone. I also state who runs the test and how long the client has to review.</p>` },
    { q: `What is an ADR and when do you write one?`, a: `<p>An architecture decision record is a short note about one technical decision: context, decision, alternatives considered, consequences and status. I write one when a choice would be costly to reverse or when someone will later ask "why did you do it this way?", such as where the model runs or how data is masked. It lives in the repository and is reviewed in a pull request. If the decision changes, I add a new record that supersedes the old one.</p>` },
    { q: `A new client manager says a feature was promised, and you believe it was not. How do you handle it?`, a: `<p>I do not argue from memory. I bring the approved PRD-lite and the SOW, and show where the item sits, for example under non-goals or exclusions, with the approval date. Then I move straight to a way forward: a change request with effort, cost and date impact, so the sponsor can decide. The documents keep the talk about the work, not about who said what.</p>` }
  ],
  checklist: [
    `Draft the PRD-lite from discovery notes on no more than two pages`,
    `List non-goals and have the sponsor approve them by name`,
    `Give every open question an owner and a due date`,
    `Write acceptance criteria that name the test, the data set and the threshold`,
    `Freeze and version the test set before sign-off`,
    `Ask your commercial and legal teams to review the SOW wording`,
    `Include assumptions, change control and exclusions in the SOW`,
    `Create docs/adr in the repository and add the first record`,
    `Get a written yes that names the document version`,
    `Update the documents in the same week as any approved change`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-data-access                                                     */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-data-access'] = {
  hook: `The data you need sits in a twenty-year-old database behind three firewalls, with columns named CLM_STAT_CD2, and the one person who understands it retires in June.`,
  intro: `<p>In your own company you can read the schema, ask the team that built it, and spin up a copy. At a client you control nothing. The data lives in a <span class="term">legacy database</span>: an old system that still runs the business, often with thin documentation. It sits behind network walls that exist for good reasons. And it is not yours.</p>
<p>So the first rule is simple: you get data out <strong>with the client's permission and through their approved process</strong>. Never around it. An FDE who takes a shortcut with client data ends the engagement, and sometimes a career. The approved path may feel slow. Plan for it and start it on day one.</p>
<p>This lesson covers four things. How to ask for access, and why you ask for as little as possible. How to reach a database you cannot connect to directly. How to read data without slowing the live system, using read replicas and <span class="term">change data capture (CDC)</span>, which means reading the database's own log of changes. And <span class="term">schema archaeology</span>: working out what an undocumented database means, and writing it down as a data dictionary the client keeps.</p>`,
  realLife: {
    title: `The reading room at the archive`,
    body: `<p>A historian wants to study old letters in a national archive. She cannot walk into the vault. She applies for a reader's card and says what she is studying. She works in the reading room, under the archive's rules. She gets copies, never the originals. The catalogue is incomplete, so the most useful person in the building is the archivist who has worked there for thirty years and knows which box is mislabelled. Nobody thinks these rules are an insult. They are why the letters still exist.</p>
<p><strong>At a client site:</strong> an FDE at a manufacturer needs ten years of machine maintenance records to build a failure-prediction tool. The records live in an old planning system. She files the client's access request form in week one, asking for read-only access to four tables. Security refuses a direct connection from her laptop, so she works on a client virtual desktop and connects through a jump host to a read replica. Profiling shows a column <code>WO_STAT</code> with nine codes and a close date of 9999-12-31 on a third of the rows. One hour with a maintenance planner who has been there twenty-two years explains all of it. She writes a data dictionary as she goes. At handover, the client's IT lead says it is the first documentation that system has ever had.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>You are a guest</h4>
<p>Before any query, you need three things from the client:</p>
<ul>
<li><strong>An approved access request.</strong> A written request that says which data, why, for how long, and who will use it. Most clients have a form or a ticket for this.</li>
<li><strong>Least privilege.</strong> <span class="term">Least privilege</span> means you get only the access the task needs and nothing more. Four tables, not the whole database.</li>
<li><strong>A read-only account in your own name.</strong> A <span class="term">read-only account</span> can look at data but cannot change or delete it. Your own name means every query can be traced to you. Never borrow a colleague's login.</li>
</ul>
<h4>Why you cannot just connect</h4>
<p>A <span class="term">firewall</span> is a network filter that blocks connections unless a rule allows them. Client databases sit behind several. The usual ways in, all set up by the client:</p>
<table><thead><tr><th>Path</th><th>What it is</th></tr></thead><tbody>
<tr><td>VPN</td><td>A virtual private network: an encrypted tunnel from your machine into their network</td></tr>
<tr><td>Jump host</td><td>A locked-down server you log in to first, and reach the database from there. Also called a bastion</td></tr>
<tr><td>Allow-list</td><td>A firewall rule that lists the exact addresses allowed to connect</td></tr>
<tr><td>Working inside</td><td>A client laptop or virtual desktop, so the data never leaves their network</td></tr>
<tr><td>Scheduled export</td><td>Their team runs a job that drops files in an agreed place each night</td></tr>
</tbody></table>
<p>If direct access is refused, a scheduled export is a perfectly good answer. Many projects run on it.</p>
<h4>Never load production</h4>
<p>The live database, called <span class="term">production</span>, serves real customers right now. A heavy query from you can slow it for everyone. A <span class="term">read replica</span> is a copy of the database that follows the original, a few moments behind. You read from the copy. The original does not feel it.</p>
<h4>Three ways to keep your copy fresh</h4>
<ul>
<li><strong>Nightly batch:</strong> copy the data once a night. Simple. Up to a day old.</li>
<li><strong>Timestamp polling:</strong> every few minutes, ask for rows whose "last updated" time is newer than your last visit.</li>
<li><strong>Change data capture:</strong> read the database's own diary of changes and receive every insert, update and delete as it happens.</li>
</ul>
<div class="callout tip">Access almost always takes longer than you expect. File the request in the first days, and meanwhile build against a small sample or made-up data with the same shape.</div>
<h4>Then: what does it all mean?</h4>
<p>Old schemas have short names, no comments, and rules that live in people's heads. Working out the meaning is called schema archaeology. You dig with queries, then confirm with a human.</p>` },
    { name: 'Intermediate', body: `<h4>Connecting the approved way</h4>
<p>With a jump host, a common pattern is an SSH tunnel: <code>ssh -L 5433:replica-host:5432 you@jump-host</code> forwards a local port to the database through the jump host. Use it only if the client's process allows tunnels. Some clients forbid them and expect you to work on a virtual desktop.</p>
<h4>Three ways to move changes, compared</h4>
<table><thead><tr><th></th><th>Nightly batch</th><th>Timestamp polling</th><th>CDC</th></tr></thead><tbody>
<tr><td>How</td><td>Export tables on a schedule</td><td>Query rows where <code>updated_at</code> is newer than last time</td><td>Read the transaction log</td></tr>
<tr><td>Freshness</td><td>Up to a day old</td><td>Minutes</td><td>Seconds</td></tr>
<tr><td>Sees deletes</td><td>Only by comparing full copies</td><td>No, a removed row just vanishes</td><td>Yes</td></tr>
<tr><td>Sees every change</td><td>No, only the latest state</td><td>No, only the latest state</td><td>Yes, in order</td></tr>
<tr><td>Needs from the client</td><td>A job and a drop folder</td><td>A trusted, indexed timestamp column</td><td>Database settings and administrator approval</td></tr>
</tbody></table>
<p>Most databases record every change in a <span class="term">transaction log</span>. CDC tools read that log. <strong>Debezium</strong> is a well-known open-source example. It usually runs on Kafka Connect, takes a first full snapshot, then streams changes. Each event can carry the row before and after the change, plus an operation code: <code>c</code> for create, <code>u</code> for update, <code>d</code> for delete, <code>r</code> for a row read during the snapshot. Check the current Debezium docs for the setup your database needs.</p>
<h4>Schema archaeology, step by step</h4>
<ol>
<li><strong>Read the catalog.</strong> Most databases describe themselves in <code>information_schema</code>: tables, columns, types, declared keys.</li>
<li><strong>Count rows.</strong> Big tables hold the business. Empty tables are dead features.</li>
<li><strong>Measure null rates.</strong> A column that is 98% empty is rarely worth building on.</li>
<li><strong>Count distinct values.</strong> Three values means a code or a flag. As many values as rows means a possible key.</li>
<li><strong>Find keys and relationships.</strong> Old systems often declare no foreign keys. Guess from matching column names, then test: how many child rows have no parent?</li>
<li><strong>Hunt magic values.</strong> A <span class="term">magic value</span> is a normal-looking value with a special meaning: 9999-12-31 for "not closed", -1 for "nobody assigned", a blank string for "unknown". They sit at the top of a frequency count.</li>
<li><strong>Talk to the one person who knows.</strong> Bring specific questions: "<code>STAT_CD</code> has the value X on 40 rows. What does X mean?" One prepared hour saves weeks of guessing.</li>
</ol>
<div class="callout idea"><strong>Coming from C#?</strong> Python's built-in <code>sqlite3</code> module plays the role of <code>Microsoft.Data.Sqlite</code>. <code>conn.execute(...)</code> gives a cursor you loop over, much like a <code>DbDataReader</code>, and an f-string is an interpolated string.</div>
<div class="callout warn">Profiling queries scan whole tables. Run them on the replica, in an agreed time window, and use the database's row count estimates before you run a full count on a huge table.</div>
<h4>The data dictionary</h4>
<p>A <span class="term">data dictionary</span> lists every table and column you use, with its meaning, type, null rate, code values, and who confirmed it. Write it as you go, keep it in the repository, and hand it over. Clients often value it more than the model.</p>` },
    { name: 'Expert', body: `<h4>Read replicas are not free</h4>
<ul>
<li><strong>Lag.</strong> Most replicas copy asynchronously, so they run behind. Measure the lag and state it next to any "current" number.</li>
<li><strong>Long queries.</strong> On some databases a long query on a replica is cancelled when it conflicts with incoming changes, or it makes the replica fall further behind. Read in chunks by key range and set a statement timeout.</li>
<li><strong>Shared use.</strong> The replica may feed the client's reports. Agree a window with its owner.</li>
<li><strong>Consistency.</strong> Chunks read an hour apart do not form one consistent picture. Reconcile totals, or ask for an export taken at a single point in time.</li>
</ul>
<h4>CDC internals and failure modes</h4>
<p>A CDC reader stores its position in the log and resumes from there after a restart. Delivery is normally <span class="term">at-least-once</span>: after a crash, some events arrive twice. Make your writes <span class="term">idempotent</span>, meaning that applying the same event twice gives the same result. An upsert keyed on the primary key does that.</p>
<ul>
<li><strong>A stalled reader can hurt production.</strong> With PostgreSQL logical replication, the primary keeps its log until the reader confirms it. If your connector stops for days, that log can fill the disk. Alert on reader lag, and agree who may drop the reader's slot.</li>
<li><strong>Log retention.</strong> On other databases the log is deleted after a set time. Stay down longer than that and you must take a new snapshot.</li>
<li><strong>Schema changes.</strong> A renamed column upstream breaks consumers. Ask to join the client's change notices.</li>
<li><strong>Where it attaches.</strong> Log-based CDC often has to connect to the primary, not a replica. That needs explicit sign-off from the database owner.</li>
<li><strong>Personal data.</strong> The log carries every column. Filter and mask inside the client's network.</li>
</ul>
<h4>The polling trap</h4>
<p>Transactions do not commit in timestamp order. A row stamped 10:00:01 may commit at 10:00:05, after you already polled up to 10:00:03. You never see it. Re-read an overlap window on each poll and upsert. Catch hard deletes with a periodic comparison of all keys.</p>
<div class="callout idea">Start with the simplest method that meets the freshness the use case needs. A nightly export is often right for the first slice. Move to CDC when someone can name the decision that needs fresher data.</div>
<h4>In front of the client</h4>
<p>The database administrator will ask: "What will this do to my production system?" Bring specifics: a read-only account, replica only, a statement timeout, the exact queries, expected rows per run, and the agreed window. For CDC, bring the monitoring plan: lag alert, disk alert, and the named person who can switch it off. Security will ask: "Where does the data go, and when is it deleted?" Bring a one-page data flow diagram and a deletion date. After a test run, share the numbers you measured: query duration and replica lag during the run. Measured evidence earns the next level of access.</p>` }
  ],
  flow: {
    title: `From access request to a trusted data feed`,
    steps: [
      { title: `File the access request`, desc: `Day one. State the data, the purpose, the duration, the people and where the data will be stored.` },
      { title: `Receive a least-privilege account`, desc: `A read-only login in your own name, limited to the tables the task needs.` },
      { title: `Connect by the approved path`, desc: `VPN, jump host, client desktop or scheduled export. Whatever the client's process says.` },
      { title: `Point at the replica`, desc: `Read from a copy in an agreed window, in chunks, with a timeout. Production is not touched.` },
      { title: `Profile the schema`, desc: `Catalog, row counts, null rates, distinct values, candidate keys, magic values.` },
      { title: `Confirm with the person who knows`, desc: `Bring specific questions from the profile. Record each answer with a name and a date.` },
      { title: `Write the data dictionary`, desc: `Meaning, type, codes, relationships and confidence for every column you use. Keep it in the repository.` },
      { title: `Choose the sync method and monitor it`, desc: `Nightly batch, timestamp polling or CDC, picked by the freshness needed. Alert on lag and failures.` }
    ]
  },
  code: [
    { lang: 'sql', title: `Profile an unknown schema with information_schema`, code: `-- information_schema is part of the SQL standard. These queries work
-- with small changes on PostgreSQL, MySQL and SQL Server.
-- Dialect notes: Oracle uses ALL_TAB_COLUMNS and ALL_CONSTRAINTS,
-- Db2 uses SYSCAT views, SQLite uses sqlite_master and PRAGMA table_info.
-- Name case differs too (PostgreSQL stores lower case, Oracle upper case).
-- Run on the read replica, with a read-only account.

-- 1. Which tables exist, and how wide are they?
--    (Adjust the list of system schemas for your database.)
SELECT table_schema, table_name, COUNT(*) AS column_count
FROM information_schema.columns
WHERE table_schema NOT IN ('information_schema', 'pg_catalog')
GROUP BY table_schema, table_name
ORDER BY table_schema, table_name;

-- 2. The columns of one table: type, nullable, length.
SELECT column_name, data_type, is_nullable, character_maximum_length
FROM information_schema.columns
WHERE table_schema = 'claims' AND table_name = 'clm_mst'
ORDER BY ordinal_position;

-- 3. Declared keys. Old systems often declare few or none.
SELECT tc.table_name, tc.constraint_name, tc.constraint_type, kcu.column_name
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu
  ON  kcu.constraint_schema = tc.constraint_schema
  AND kcu.constraint_name   = tc.constraint_name
  AND kcu.table_name        = tc.table_name
WHERE tc.table_schema = 'claims'
  AND tc.constraint_type IN ('PRIMARY KEY', 'UNIQUE', 'FOREIGN KEY')
ORDER BY tc.table_name, tc.constraint_name, kcu.ordinal_position;

-- 4. Hidden relationships: the same column name in several tables.
SELECT column_name, COUNT(*) AS table_count
FROM information_schema.columns
WHERE table_schema = 'claims'
GROUP BY column_name
HAVING COUNT(*) > 1
ORDER BY table_count DESC, column_name;

-- 5. Profile one column: rows, nulls, distinct values, range.
SELECT COUNT(*)                                         AS row_count,
       SUM(CASE WHEN cust_no IS NULL THEN 1 ELSE 0 END) AS null_count,
       COUNT(DISTINCT cust_no)                          AS distinct_count,
       MIN(cust_no) AS min_value, MAX(cust_no) AS max_value
FROM claims.clm_mst;

-- 6. Most common values: defaults and magic values float to the top.
SELECT stat_cd, COUNT(*) AS n
FROM claims.clm_mst
GROUP BY stat_cd
ORDER BY n DESC
FETCH FIRST 20 ROWS ONLY;   -- MySQL: LIMIT 20.  SQL Server: SELECT TOP (20) ...

-- 7. Test a guessed relationship: claims whose customer does not exist.
SELECT COUNT(*) AS orphan_rows
FROM claims.clm_mst c
LEFT JOIN claims.cust_mst k ON k.cust_no = c.cust_no
WHERE c.cust_no IS NOT NULL AND k.cust_no IS NULL;` },
    { lang: 'python', title: `A schema profiler over sqlite3: null rates, distinct counts, magic values`, code: `"""profile_db.py - a first look at an undocumented database.
Demo uses SQLite from the standard library. Run it on a replica, never on production."""
import sqlite3

def q(name: str) -> str:
    """Quote a table or column name that came from the catalog."""
    return '"' + name.replace('"', '""') + '"'

def profile(conn: sqlite3.Connection) -> None:
    tables = [r[0] for r in conn.execute(
        "SELECT name FROM sqlite_master "
        "WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")]
    for table in tables:
        rows = conn.execute(f"SELECT COUNT(*) FROM {q(table)}").fetchone()[0]
        print(f"{table}: {rows} rows")
        # PRAGMA table_info is SQLite's stand-in for information_schema.columns
        for _cid, col, ctype, *_rest in conn.execute(f"PRAGMA table_info({q(table)})").fetchall():
            nulls, distinct = conn.execute(
                f"SELECT SUM(CASE WHEN {q(col)} IS NULL THEN 1 ELSE 0 END), "
                f"COUNT(DISTINCT {q(col)}) FROM {q(table)}").fetchone()
            nulls = nulls or 0                      # SUM over zero rows gives None
            null_pct = 100.0 * nulls / rows if rows else 0.0
            top = conn.execute(
                f"SELECT {q(col)}, COUNT(*) AS n FROM {q(table)} WHERE {q(col)} IS NOT NULL "
                f"GROUP BY {q(col)} ORDER BY n DESC, {q(col)} LIMIT 1").fetchone()
            note = ""
            if rows and nulls == 0 and distinct == rows:
                note = "candidate key"              # unique and never empty (in this data)
            elif top and distinct > 1 and top[1] / rows >= 0.4:
                note = f"top value {top[0]!r} x{top[1]}: default or magic value?"
            print(f"  {col:<9}{ctype:<8} null {null_pct:5.1f}%  distinct {distinct:<3}{note}".rstrip())

def orphans(conn: sqlite3.Connection, child: str, col: str, parent: str, pcol: str) -> int:
    """Test a guessed relationship: child rows whose value has no parent row."""
    return conn.execute(
        f"SELECT COUNT(*) FROM {q(child)} c LEFT JOIN {q(parent)} p ON p.{q(pcol)} = c.{q(col)} "
        f"WHERE c.{q(col)} IS NOT NULL AND p.{q(pcol)} IS NULL").fetchone()[0]

def demo() -> sqlite3.Connection:
    conn = sqlite3.connect(":memory:")
    conn.executescript("""
        CREATE TABLE CUST_MST (CUST_NO INTEGER, CUST_NM TEXT, SEG_CD TEXT);
        CREATE TABLE CLM_MST (CLM_NO INTEGER, CUST_NO INTEGER, STAT_CD TEXT,
                              CLOSE_DT TEXT, ADJ_ID INTEGER);
        INSERT INTO CUST_MST VALUES (1,'A. Rivera','R'), (2,'B. Chen','R'), (3,'C. Okafor',NULL);
        INSERT INTO CLM_MST VALUES
          (101, 1, 'O', '9999-12-31', 7),  (102, 1, 'C', '2024-03-02', 7),
          (103, 2, 'O', '9999-12-31', -1), (104, 2, 'C', '2024-05-19', 9),
          (105, 3, 'O', '9999-12-31', -1), (106, 9, 'X', NULL, -1);
    """)
    return conn

if __name__ == "__main__":
    db = demo()
    profile(db)
    print("orphan claims:", orphans(db, "CLM_MST", "CUST_NO", "CUST_MST", "CUST_NO"))
# Output:
# CLM_MST: 6 rows
#   CLM_NO   INTEGER  null   0.0%  distinct 6  candidate key
#   CUST_NO  INTEGER  null   0.0%  distinct 4
#   STAT_CD  TEXT     null   0.0%  distinct 3  top value 'O' x3: default or magic value?
#   CLOSE_DT TEXT     null  16.7%  distinct 3  top value '9999-12-31' x3: default or magic value?
#   ADJ_ID   INTEGER  null   0.0%  distinct 3  top value -1 x3: default or magic value?
# CUST_MST: 3 rows
#   CUST_NO  INTEGER  null   0.0%  distinct 3  candidate key
#   CUST_NM  TEXT     null   0.0%  distinct 3  candidate key
#   SEG_CD   TEXT     null  33.3%  distinct 1
# orphan claims: 1
# CUST_NM only looks unique because the sample is tiny. Confirm every candidate key.` },
    { lang: 'text', title: `Data access request template`, code: `DATA ACCESS REQUEST
Engagement: [project name]              Date: [date]
Requested by: [your name, company, client-issued email]
Client sponsor: [name]                  Data owner: [name]

1. PURPOSE
   [One or two sentences. Example: "Profile and extract machine
    maintenance history to build and test a failure-prediction model,
    as described in PRD-lite version 1.2."]

2. DATA REQUESTED (least privilege: only what the task needs)
   System:   [planning system, read replica]
   Objects:  [schema.table] x4, listed below
             - maint.work_order     (all columns except free-text notes)
             - maint.work_order_line
             - maint.asset
             - maint.failure_code
   Rows:     [work orders from 2016 onward]
   Personal data included?  [yes / no. If yes: which columns, and the
                             masking applied before data leaves the source]

3. ACCESS TYPE
   [x] Read-only     [ ] Write (not requested)
   Account:  [personal named account, not shared]
   Path:     [client virtual desktop -> jump host -> replica]
   Method:   [direct query / scheduled export to an agreed folder]

4. LOAD ON THE SOURCE
   Replica only. Queries run [weekdays 19:00-23:00].
   Statement timeout: [5 minutes]. Largest table: about [N] rows.

5. WHERE THE DATA WILL LIVE
   Storage:  [client-approved location inside the client network]
   Who can read it: [named people]
   Leaves the client network?  [no]

6. DURATION AND CLEAN-UP
   Access needed from [date] to [date].
   At the end: account disabled, extracted data deleted, and deletion
   confirmed in writing to the data owner.

7. APPROVALS
   Data owner:  [name, date]
   Security:    [name, date]
   IT / DBA:    [name, date]

Notes for the requester:
- Ask for less than you think you need. You can ask again.
- If direct access is refused, ask for a scheduled export instead.
- Never use another person's account, even if they offer it.` }
  ],
  pitfalls: [
    `Running profiling queries on production. A full table scan can slow the live system for real customers. Use the read replica, an agreed window and a statement timeout.`,
    `Using a shared or borrowed login "just this once". Every query must trace to you. Ask for your own read-only account and wait for it.`,
    `Trusting column names. A column called ACTIVE_FLAG may have five values. Count the distinct values, then ask the person who knows.`,
    `Relying on timestamp polling for deletes. A removed row leaves nothing to poll. Use CDC, or compare the full list of keys on a schedule.`,
    `Turning on CDC with no monitoring. A stalled reader can make the primary keep its log until the disk fills. Alert on lag and agree who can switch it off.`,
    `Keeping the schema knowledge in your head. If the meaning of codes and magic values is not in a data dictionary, the next person starts from zero.`
  ],
  quiz: [
    { q: `Why read from a read replica instead of the production database?`, options: [`The replica always holds newer data than production does`, `Heavy reads on the copy do not slow the live system`, `The replica lets you fix bad rows without anyone noticing`, `Queries on a replica do not need any access approval`], answer: 1, why: `A replica is a copy that follows production. Your scans load the copy, not the system serving customers. It is slightly behind, not ahead, and it still needs approved access.` },
    { q: `You poll a table every five minutes for rows where updated_at is newer than your last run. Assume updated_at is set correctly on every insert and update. Which change can this method never see?`, options: [`Rows that were deleted from the table since the last poll`, `Rows that were inserted into the table since the last poll`, `Rows whose columns were updated since the last poll`, `Rows that have a primary key defined on the table`], answer: 0, why: `A deleted row is gone, so no query on the table can return it. Polling also misses the states between two polls. CDC sees deletes because it reads the log.` },
    { q: `Security refuses a direct database connection from your laptop. What is the right next step?`, options: [`Ask a client developer to share their own database login`, `Set up your own tunnel through a server you can reach`, `Ask for a scheduled export through their approved channel`, `Ask a friendly analyst to email you a copy of the tables`], answer: 2, why: `You only get data through the client's approved process. A scheduled export is a normal, accepted option. The other choices go around their controls.` },
    { q: `Your profile shows a column with no nulls and as many distinct values as rows. What can you say?`, options: [`It is the primary key, and you can rely on that`, `It is a candidate key that you still need to confirm`, `It is a magic value column that should be ignored`, `It is a free-text column and cannot be used in joins`], answer: 1, why: `Unique and never empty makes it a candidate. A name column can look unique in a small sample. Confirm with declared constraints or the person who knows.` },
    { q: `CLOSE_DT is 9999-12-31 on a third of the claims. What is the most sensible reading?`, options: [`The replica is lagging far behind the primary`, `Those rows are corrupt and should be removed`, `Those claims are planned to close far in the future`, `It likely marks claims that are not closed yet`], answer: 3, why: `A far-future date is a common magic value for "open" or "no end date". Treat it as a guess until someone who knows the system confirms it.` },
    { q: `Why do database administrators insist on monitoring before allowing log-based CDC?`, options: [`A stalled reader can make the primary keep log files until the disk fills`, `CDC must update each business row to mark it as already read by the tool`, `CDC copies every table in full again each time a single row is changed`, `CDC switches the read replica off for as long as it is reading the log`], answer: 0, why: `On PostgreSQL, for example, the primary keeps its log until the reader confirms it. A reader that stops for days can fill the disk and take production down.` }
  ],
  takeaways: [
    `Client data is accessed with permission, through the approved process, with a read-only account in your own name and the least privilege that does the job.`,
    `If you cannot connect directly, use the path the client offers: VPN, jump host, a client desktop, or scheduled exports.`,
    `Read from a replica, in chunks, in an agreed window. Replicas lag, so say how old your numbers are.`,
    `Nightly batch is simple, polling is fresher but misses deletes, and CDC reads the log and sees every change, at the price of setup and monitoring.`,
    `Schema archaeology: catalog, row counts, null rates, distinct values, keys, magic values, then one prepared hour with the person who knows.`,
    `The data dictionary is a deliverable. Write it as you go and hand it over.`
  ],
  interview: [
    { q: `How do you get data out of a client's legacy database you have never seen?`, a: `<p>I start with the client's access process on day one: a written request for read-only access to the few tables I need, with a purpose and an end date. I connect only by their approved path and read from a replica, not production. Then I profile: catalog, row counts, null rates, distinct values, candidate keys and magic values. I take the specific questions that raises to the person who knows the system, and I write the answers into a data dictionary that stays with the client.</p>` },
    { q: `Compare nightly batch, timestamp polling and CDC.`, a: `<p>Nightly batch exports data on a schedule. It is simple and easy to approve, but data is up to a day old. Timestamp polling queries for rows changed since the last run. It is fresher, but it misses hard deletes and in-between states, and it depends on a trustworthy timestamp column. CDC reads the transaction log, so it sees every insert, update and delete in order with low delay. It needs database configuration, administrator approval and monitoring. I pick the simplest one that meets the freshness the use case needs.</p>` },
    { q: `What can go wrong with CDC in production?`, a: `<p>Events can arrive twice after a restart, so consumers must be idempotent. A stalled reader can force the primary to keep its log until the disk fills, or on other systems the log expires and you need a new snapshot. Schema changes upstream can break consumers. And the log carries every column, including personal data, so filtering and masking must happen before data leaves the client's network. I ask for lag and disk alerts and a named owner who can switch the reader off.</p>` },
    { q: `The client's security team refuses direct database access. What do you do?`, a: `<p>I accept the decision and ask what they can approve. Common options are working on a client virtual desktop, connecting through their jump host, or receiving scheduled exports in an agreed location. I explain exactly which tables and columns I need and why, and offer masking at the source. I do not borrow accounts or build my own route in. Meanwhile I keep the project moving with a small approved sample or made-up data with the same shape.</p>` }
  ],
  checklist: [
    `File the data access request in the first days of the engagement`,
    `Ask for a read-only account in your own name, limited to the tables you need`,
    `Connect only through the path the client approved`,
    `Confirm you are reading a replica, and agree a time window with its owner`,
    `Set a statement timeout and read large tables in chunks`,
    `Profile row counts, null rates and distinct values for every column you plan to use`,
    `Test guessed relationships with an orphan-row count`,
    `List magic values and confirm each one with the person who knows`,
    `Write the data dictionary as you go and keep it in the repository`,
    `Choose batch, polling or CDC by the freshness needed, and set up alerts`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-pii-masking                                                     */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-pii-masking'] = {
  hook: `The safest personal data is the data that never left the client's database. Mask it at the door, and a leak downstream has nothing to spill.`,
  intro: `<p><span class="term">PII</span> means personally identifiable information: any data about a person who can be identified, such as a name, an email address or a patient number. Privacy laws often use the wider term <span class="term">personal data</span>. Some of it is <span class="term">sensitive data</span>: health, financial details, government ids and similar, where a leak does more harm and the rules are stricter.</p>
<p>AI projects copy data many times. An extract becomes a file, the file becomes chunks in a search index, the chunks go into prompts, the prompts land in logs. Every copy is one more place to leak. <span class="term">Masking at extraction</span> means you remove or replace personal data inside the client's environment, before the first copy is made. Whatever happens downstream, the raw values are not there.</p>
<p>In this lesson you learn what counts as personal data, how to find it in a database you did not design, and five ways to mask it, each with its limits. You will build a small masking pipeline in Python, and a leak test that proves nothing slipped through.</p>
<p>A note on law: the exact definitions and duties depend on the country and the industry. This lesson is general information, not legal advice. Always confirm what must be masked, and how, with the client's privacy counsel or compliance team.</p>`,
  realLife: {
    title: `The lab sample with a barcode`,
    body: `<p>When a clinic sends your blood to a laboratory, the tube carries a barcode, not your name. The lab does its work perfectly well without knowing who you are. Only the clinic can match the barcode back to you. If a tube is lost in transit, a stranger learns nothing. The name was removed at the door of the clinic, not at the door of the lab.</p>
<p><strong>At a client site:</strong> a hospital wants help summarising discharge notes. The FDE sits down with the hospital's privacy officer before extracting anything. They agree a rule for every column: patient numbers become keyed tokens, names are removed, dates of birth are cut down to the year, and free-text notes pass through detectors inside the hospital network. Columns with no rule are not extracted at all. A leak test with planted fake patients runs on every extract. Three months later a debug log from the pipeline is sent to an outside vendor by mistake. The privacy officer checks it: tokens and placeholders only. It is an awkward email, not a reportable breach.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>What counts as personal data</h4>
<table><thead><tr><th>Kind</th><th>Examples</th></tr></thead><tbody>
<tr><td>Names and contact details</td><td>Full name, email, phone number, home address</td></tr>
<tr><td>Identifiers</td><td>National id, passport number, customer number, account number, device id</td></tr>
<tr><td>Financial</td><td>Card number, bank account, salary, debts</td></tr>
<tr><td>Health</td><td>Diagnosis, medication, test results, appointment history</td></tr>
<tr><td>Other sensitive details</td><td>Fingerprints and face scans, religion, exact location history</td></tr>
</tbody></table>
<h4>Direct and indirect identifiers</h4>
<p>A <span class="term">direct identifier</span> points to one person by itself: a name, an email, a national id. An <span class="term">indirect identifier</span> does not, but narrows things down: a birth date, a postcode, a job title. Put a few indirect ones together and you often have one person. A well-known study by Latanya Sweeney estimated that most people in the United States could be singled out from just three facts: ZIP code, birth date and sex.</p>
<div class="callout warn">Removing the name column does not make data anonymous. "The 54-year-old cardiologist in a village of 900 people" has no name in it and still points to one human.</div>
<h4>Why mask at the door</h4>
<p>Picture the client's database as a building. If raw data leaves the building, you must protect every place it travels to: your laptop, the pipeline, the logs, the model provider. If it is masked before it leaves, those places only ever hold masked data. One strong door is easier to guard than twenty rooms.</p>
<h4>Five ways to mask</h4>
<table><thead><tr><th>Method</th><th>What it does</th><th>Example</th></tr></thead><tbody>
<tr><td>Redaction</td><td>Removes the value or replaces it with a label</td><td>Maria Keller becomes [REDACTED]</td></tr>
<tr><td>Keyed hashing</td><td>Turns the value into a fixed code using a secret key</td><td>C-10442 becomes customer_id_90e5...</td></tr>
<tr><td>Tokenisation</td><td>Swaps the value for a random token; a guarded table remembers the pair</td><td>C-10442 becomes TK-58213</td></tr>
<tr><td>Format-preserving mask</td><td>Hides most of the value but keeps its shape</td><td>A card number shows only its last four digits</td></tr>
<tr><td>Generalisation</td><td>Makes the value less exact</td><td>12 July 1984 becomes 1984</td></tr>
</tbody></table>
<div class="callout tip">The best mask is not extracting the column at all. Before choosing a method, ask: does the use case need this field? If not, leave it behind.</div>` },
    { name: 'Intermediate', body: `<h4>Finding PII: four nets</h4>
<ol>
<li><strong>Column names.</strong> Search the catalog for names like <code>name</code>, <code>email</code>, <code>phone</code>, <code>dob</code>, <code>addr</code>, <code>ssn</code>. Fast, but old schemas hide things in columns called <code>FLD_7</code>.</li>
<li><strong>Patterns.</strong> A <span class="term">regular expression</span> (regex) describes a text shape, such as "something@something.tld". Card numbers also carry a checksum called the <span class="term">Luhn check</span>, which separates real card numbers from most random digits.</li>
<li><strong>Sampling.</strong> With permission, read a few hundred real values per column, inside the client environment. This is how you find a phone number typed into a comment field.</li>
<li><strong>NER tools.</strong> <span class="term">Named entity recognition</span> is a model that tags names, places and organisations in text. Microsoft Presidio and spaCy are open-source examples that can run inside the client's network. Cloud detection services send data out, so they need the client's approval first.</li>
</ol>
<h4>The methods and their limits</h4>
<ul>
<li><strong>Hashing with a secret salt.</strong> A plain hash of a phone number is weak: an attacker can hash every possible phone number and match the results. Mixing in a secret key fixes that. The standard way is <span class="term">HMAC</span>, a keyed hash. Its limits: the same input always gives the same token, so records can still be linked; anyone holding the key can recompute tokens; and changing the key breaks joins with older extracts.</li>
<li><strong>Tokenisation with a vault.</strong> Tokens are random, so nothing can be computed from them. The mapping lives in a <span class="term">vault</span>: a separate, locked store with its own access rules and audit log. Use it when the business must get back to the real person.</li>
<li><strong>Format-preserving masks.</strong> Useful when later systems check the shape of a value. The part you keep is still data, so keep little.</li>
<li><strong>Generalisation.</strong> Year instead of birth date, region instead of postcode, a band instead of an exact salary. It weakens indirect identifiers.</li>
</ul>
<h4>Pseudonymisation vs anonymisation</h4>
<div class="compare"><div><h5>Pseudonymisation</h5><p>Identifiers are replaced, but someone with extra information (the key or the vault) can link back. Laws such as the GDPR still treat this as personal data.</p></div><div><h5>Anonymisation</h5><p>Nobody can reasonably identify a person, even by combining fields or other data sets. Much harder to reach than most people think.</p></div></div>
<p>Keep a mapping only where it is allowed: a documented purpose, an approval, and storage on the client's side with separate access.</p>
<div class="callout idea"><strong>Coming from C#?</strong> <code>hmac.new(key, msg, hashlib.sha256)</code> is Python's version of <code>new HMACSHA256(key).ComputeHash(bytes)</code>. <code>re.compile(...)</code> is like <code>new Regex(...)</code>, and a Python <code>dict</code> plays the role of <code>Dictionary&lt;string, object&gt;</code>.</div>` },
    { name: 'Expert', body: `<h4>Free text is the hard part</h4>
<p>Structured columns are easy: one rule per column. Notes, emails and transcripts are not. Regex finds shapes. It cannot find "spoke to her daughter Priya". No detector catches everything, so choose in this order:</p>
<ol>
<li><strong>Leave the field out</strong> if the use case can live without it.</li>
<li><strong>Extract facts, not text:</strong> pull the few needed fields out inside the client network and ship only those.</li>
<li><strong>Layer detectors:</strong> known values from the same row, then patterns, then NER. Measure <span class="term">recall</span>, the share of real PII that was caught, on a sample labelled by the client's staff.</li>
</ol>
<h4>Re-identification by combination</h4>
<p><span class="term">k-anonymity</span> is a simple measure: every row shares its combination of indirect identifiers with at least k-1 other rows. Group your extract by those fields and look at the smallest group. A group of one is a person. Generalise further or drop a field until small groups disappear.</p>
<h4>Keyed hashing in practice</h4>
<ul>
<li><strong>The key lives with the client</strong>, in their secret store. Never in the repository, and never next to the data.</li>
<li><strong>Normalise first.</strong> Trim and lower-case before hashing, or "A@x.com" and "a@x.com " become two people.</li>
<li><strong>Separate by field and purpose.</strong> Mix the field name into the hash, and use different keys for data sets that must not be joined.</li>
<li><strong>Beware small value sets.</strong> A token for a field with few distinct values, such as a diagnosis code, can be decoded by counting how often each token appears. Generalise or drop such fields.</li>
<li><strong>Plan rotation.</strong> A new key means new tokens. Decide early how old and new extracts will line up.</li>
</ul>
<h4>Testing that nothing leaks</h4>
<p>Plant made-up people, called <span class="term">canaries</span>, in the test source, run the pipeline, and search every output for them: files, logs, error messages, prompts, traces and search indexes. Add a pattern scan for shapes you did not plant. Run the test on every change and on every extract. Design the pipeline to <span class="term">fail closed</span>: a column with no rule is dropped, and a row that makes a detector crash is held back, not passed through.</p>
<h4>Documenting what was masked</h4>
<p>Keep a <strong>masking register</strong>: for each column, its class, the method, the reason, who approved it and when. It belongs in the data dictionary.</p>
<div class="callout warn">Never call key-hashed data "anonymous" in a document. It is pseudonymised, and it is still personal data in law.</div>
<h4>In front of the client</h4>
<p>The privacy officer will ask: "Can anyone get back to a real person from what you hold?" Answer precisely: "The data is pseudonymised. The key and the vault stay with you. We cannot reverse it. You can." Then: "What about the free text?" Bring numbers, not comfort: the masking register, the latest leak test report (rows scanned, canaries planted, canaries found), and detector recall measured on their own labelled sample. State the remaining risk plainly, and let the client's compliance team decide and sign.</p>` }
  ],
  flow: {
    title: `Masking at extraction, step by step`,
    steps: [
      { title: `Classify every column`, desc: `With the client's privacy team, mark each column: direct identifier, indirect identifier, sensitive, or safe.` },
      { title: `Drop what you do not need`, desc: `Fields the use case does not need are never extracted. Unknown columns are dropped by default.` },
      { title: `Pick a method per column`, desc: `Redact, pseudonymise with a keyed hash, tokenise with a vault, keep the format, or generalise.` },
      { title: `Mask inside the source environment`, desc: `The pipeline runs in the client's network with a key from their secret store. Raw values never leave.` },
      { title: `Scrub free text`, desc: `Remove known values from the same row, then patterns, then names found by an NER tool.` },
      { title: `Run the leak test`, desc: `Search the output for planted canaries and for PII shapes. Any hit stops the extract.` },
      { title: `Record and ship`, desc: `Update the masking register, then release the masked extract to the downstream pipeline.` }
    ]
  },
  code: [
    { lang: 'python', title: `masking.py: regex detectors, Luhn check and keyed HMAC pseudonyms`, code: `"""masking.py - mask PII at extraction, inside the client's network.
Set the MASK_KEY environment variable before running (the demo output below used: demo-only)."""
import hashlib
import hmac
import os
import re

# The secret key comes from the client's secret store. No key, no run (fail closed).
KEY = os.environ["MASK_KEY"].encode("utf-8")

EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}")
CARD = re.compile(r"\\b\\d(?:[ -]?\\d){12,18}\\b")        # 13 to 19 digits, spaces or dashes allowed
NATIONAL_ID = re.compile(r"\\b\\d{3}-\\d{2}-\\d{4}\\b")    # example shape only: use the client's formats
PHONE = re.compile(r"(?<![\\w-])\\+?\\(?\\d[\\d ()-]{6,17}\\d(?![\\w:/-])")

def luhn_ok(number: str) -> bool:
    """Luhn checksum: real card numbers pass, most random digit runs fail."""
    digits = [int(ch) for ch in number if ch.isdigit()]
    total = 0
    for i, d in enumerate(reversed(digits)):
        if i % 2 == 1:                  # double every second digit, counting from the right
            d = d * 2
            d = d - 9 if d > 9 else d
        total += d
    return 13 <= len(digits) <= 19 and total % 10 == 0

def pseudonym(value: str, kind: str) -> str:
    """Keyed hash (HMAC-SHA256). Same value and same key give the same token, so joins still work."""
    msg = (kind + ":" + value.strip().lower()).encode("utf-8")
    return kind + "_" + hmac.new(KEY, msg, hashlib.sha256).hexdigest()[:16]

def _phone(m: re.Match) -> str:
    digits = sum(ch.isdigit() for ch in m.group())
    return "[PHONE]" if 9 <= digits <= 15 else m.group()

def mask_text(text: str, known: tuple = ()) -> str:
    """Free text. Order matters: cards and ids go first, or the phone rule would eat them."""
    for value in known:                 # values this row already told us are identifiers
        text = re.sub(re.escape(value), "[KNOWN_ID]", text, flags=re.IGNORECASE)
    text = EMAIL.sub("[EMAIL]", text)
    text = CARD.sub(lambda m: "[CARD]" if luhn_ok(m.group()) else m.group(), text)
    text = NATIONAL_ID.sub("[NATIONAL_ID]", text)
    return PHONE.sub(_phone, text)

# One rule per column. A column with no rule is dropped: default deny.
RULES = {"customer_id": "pseudonym", "email": "pseudonym", "full_name": "redact",
         "date_of_birth": "year", "claim_amount": "keep", "notes": "text"}

def mask_row(row: dict) -> dict:
    known = tuple(str(v) for c, v in row.items()
                  if RULES.get(c) in ("pseudonym", "redact") and v and len(str(v)) >= 4)
    actions = {
        "keep": lambda v, c: v,
        "redact": lambda v, c: "[REDACTED]",
        "pseudonym": lambda v, c: pseudonym(str(v), c),
        "year": lambda v, c: str(v)[:4],              # generalise: 1984-07-12 becomes 1984
        "text": lambda v, c: mask_text(str(v), known),
    }                                                 # a misspelt rule raises KeyError: fail loudly
    return {c: None if v is None else actions[RULES[c]](v, c)
            for c, v in row.items() if c in RULES}

if __name__ == "__main__":
    demo = {"customer_id": "C-10442", "full_name": "Maria Keller", "internal_flag": "VIP",
            "notes": "Maria Keller rang from +44 20 7946 0958 on 2024-01-15 10:30. "
                     "Card 4111 1111 1111 1111, id 000-12-3456, ref 1234567890123456."}
    for col, value in mask_row(demo).items():
        print(col, "=", value)
# Output with MASK_KEY=demo-only:
# customer_id = customer_id_90e5484ed373fb89
# full_name = [REDACTED]
# notes = [KNOWN_ID] rang from [PHONE] on 2024-01-15 10:30. Card [CARD], id [NATIONAL_ID], ref 1234567890123456.
# The 16-digit ref fails the Luhn check, so it stays. A first name alone needs an NER tool.` },
    { lang: 'python', title: `test_leaks.py: plant canaries, mask, and prove nothing leaked`, code: `"""test_leaks.py - prove that planted PII does not survive masking.
Save the first block as masking.py next to this file, then run: python test_leaks.py"""
import json
import os
import re

os.environ.setdefault("MASK_KEY", "test-only-key")    # a throwaway key, only for tests
from masking import luhn_ok, mask_row                 # noqa: E402 (import after setting the key)

# Fake rows with planted values. None of these are real people or real numbers.
ROWS = [
    {"customer_id": "C-10442", "full_name": "Maria Keller", "email": "maria.keller@example.com",
     "date_of_birth": "1984-07-12", "claim_amount": 1250.0, "internal_flag": "VIP",
     "notes": "Maria Keller called from (212) 555-0142. Paid with 4111-1111-1111-1111."},
    {"customer_id": "C-20871", "full_name": "Tomas Okoye", "email": "t.okoye@example.org",
     "date_of_birth": "1990-11-03", "claim_amount": 310.5, "internal_flag": None,
     "notes": "Send forms to T.OKOYE@example.org. National id 000-12-3456. Order 20240115 is late."},
    {"customer_id": "C-30007", "full_name": "Ana Lim", "email": None,
     "date_of_birth": None, "claim_amount": 99.0, "internal_flag": "",
     "notes": "Mobile +44 7700 900123, backup 020 7946 0958. Customer C-30007 wants a call."},
]

# Every raw value that must never appear in the output ("canaries").
CANARIES = ["C-10442", "C-20871", "C-30007", "Maria Keller", "Tomas Okoye", "Ana Lim",
            "maria.keller@example.com", "t.okoye@example.org", "555-0142", "1111-1111",
            "000-12-3456", "7700 900123", "7946 0958", "1984-07-12", "1990-11-03", "VIP"]

def find_leaks(rows: list) -> list:
    blob = json.dumps(rows).lower()
    leaks = [c for c in CANARIES if c.lower() in blob]            # net 1: known planted values
    if "@" in blob:                                               # net 2: shapes we did not plant
        leaks.append("something that looks like an email")
    for run in re.findall(r"\\d(?:[ -]?\\d){12,18}", blob):
        if luhn_ok(run):
            leaks.append("a card-like number: " + run[:4] + "...")
    return leaks

if __name__ == "__main__":
    # A test that cannot fail proves nothing. First show it catches unmasked data.
    assert len(find_leaks(ROWS)) >= len(CANARIES), "the leak test itself is broken"

    masked = [mask_row(r) for r in ROWS]
    leaks = find_leaks(masked)
    print("rows checked:", len(masked), "| leaks:", len(leaks))
    for leak in leaks:
        print("  LEAK:", leak)
    assert not leaks, "do not ship this extract"
    assert masked[0]["customer_id"] == mask_row(ROWS[0])["customer_id"]   # tokens are stable
    assert "Order 20240115" in masked[1]["notes"]                         # useful text survives
    print(masked[2]["notes"])
# Output:
# rows checked: 3 | leaks: 0
# Mobile [PHONE], backup [PHONE]. Customer [KNOWN_ID] wants a call.` },
    { lang: 'sql', title: `A masked view at the source, with a token vault`, code: `-- Mask inside the source database, so the extraction account can
-- never see raw values. PostgreSQL syntax. Other databases differ in
-- small ways (string and date functions, how rights are granted).
-- Many databases also offer built-in masking features. Check the
-- current docs, and check whether they block a determined user or
-- only hide values on display.

-- Token vault: one random token per customer. It lives in a schema
-- that the extraction account cannot read.
CREATE TABLE vault.customer_token (
    customer_id  INTEGER  PRIMARY KEY,
    token        CHAR(32) NOT NULL UNIQUE  -- random, made by an approved job
);

CREATE VIEW extract.claims_masked AS
SELECT
    t.token                                AS customer_token,  -- tokenisation
    c.claim_id,
    EXTRACT(YEAR FROM cu.date_of_birth)    AS birth_year,      -- generalisation
    SUBSTRING(cu.postcode FROM 1 FOR 3)    AS postcode_area,   -- generalisation
    CASE WHEN cu.email IS NULL THEN NULL
         ELSE '[REDACTED]' END             AS email,           -- redaction
    c.claim_amount,
    c.status_code
    -- Left out on purpose: full_name, phone, address, national_id,
    -- and the free-text notes column.
FROM claims.claim c
JOIN claims.customer cu      ON cu.customer_id = c.customer_id
JOIN vault.customer_token t  ON t.customer_id  = c.customer_id;

-- The extraction account may read the view and nothing else.
GRANT USAGE  ON SCHEMA extract          TO extract_reader;
GRANT SELECT ON extract.claims_masked   TO extract_reader;
-- No grants on the claims or vault schemas for extract_reader.
-- In PostgreSQL a view reads its tables with the view owner's rights
-- by default, so the reader needs no rights on the tables themselves.
-- Confirm how views and rights work in the client's database.

-- Check the smallest group of indirect identifiers (k-anonymity).
SELECT birth_year, postcode_area, COUNT(*) AS group_size
FROM extract.claims_masked
GROUP BY birth_year, postcode_area
ORDER BY group_size
FETCH FIRST 10 ROWS ONLY;` }
  ],
  pitfalls: [
    `Calling hashed data anonymous. A keyed hash is pseudonymisation: the key holder can link back, and laws such as the GDPR still treat it as personal data.`,
    `Hashing without a secret key. Phone numbers, birth dates and ids have few possible values, so a plain hash can be reversed by trying them all. Use a keyed hash such as HMAC.`,
    `Masking after the data has been copied. If raw rows reach your laptop, a staging bucket or a log first, the mask came too late. Mask inside the source environment.`,
    `Forgetting free text. A notes field can hold names, phone numbers and diagnoses. Leave it out, extract facts from it at the source, or layer detectors and measure recall.`,
    `Ignoring indirect identifiers. Birth date plus postcode plus job title can point to one person. Generalise them and check the smallest group size.`,
    `Storing the key next to the data or in the repository. Whoever has both can recompute every token. The key stays in the client's secret store.`
  ],
  quiz: [
    { q: `Which of these is an indirect identifier, not a direct one?`, options: [`A personal email address`, `A date of birth`, `A passport number`, `A mobile phone number`], answer: 1, why: `Many people share a birth date, so it does not point to one person alone. Combined with other fields it can, which is why it is called indirect.` },
    { q: `Why is a plain, unkeyed SHA-256 hash of phone numbers weak protection?`, options: [`An attacker can hash every possible number and match them`, `The hash is far too short to give each number a unique value`, `The hash changes on every run, so joins stop working`, `Anyone can decrypt the hash with the public SHA-256 key`], answer: 0, why: `There are few enough phone numbers to try them all. A secret key (HMAC) stops this, because the attacker cannot compute the hashes without it.` },
    { q: `An extract replaces customer ids with HMAC tokens, and the client keeps the key. What is this data?`, options: [`Anonymised, as the tokens contain no real names`, `Encrypted, so privacy rules no longer apply to it`, `Pseudonymised, and still personal data in law`, `Public, as a hash cannot ever be reversed`], answer: 2, why: `Someone with the key can link tokens back to people, so it is pseudonymised. Laws such as the GDPR keep treating that as personal data.` },
    { q: `What is the main reason to mask at extraction, and not later in the pipeline?`, options: [`Masking runs faster on the source database hardware`, `Later tools cannot run regular expressions on text`, `The source database then needs less storage space`, `Raw values never reach downstream copies and logs`], answer: 3, why: `Every later stage makes copies: files, indexes, prompts, logs. If the data is masked before the first copy, none of those places ever hold raw values.` },
    { q: `A new column appears in the source table and has no masking rule. What should a well-designed pipeline do?`, options: [`Pass it through, as it is probably not sensitive`, `Drop it and flag it until someone classifies it`, `Reuse the rule of the column with the closest name`, `Stop masking the other columns until it is fixed`], answer: 1, why: `Fail closed: unknown means not shipped. Passing it through, or guessing a rule from its name, risks a leak in a field nobody has looked at.` },
    { q: `The leak test first runs on unmasked rows and expects to find leaks. Why?`, options: [`To measure how slow the masking code is`, `To warm up the regular expression cache`, `To prove the test can detect a real leak`, `To produce a sample of raw data for review`], answer: 2, why: `A test that cannot fail proves nothing. Showing that it catches unmasked data gives you reason to trust a clean result on masked data.` }
  ],
  takeaways: [
    `Personal data is anything about an identifiable person. Direct identifiers point to one person alone; indirect ones do it in combination.`,
    `Mask at extraction, inside the client's environment, so raw values never reach files, indexes, prompts or logs downstream.`,
    `Choose per column: drop, redact, keyed hash, token with a vault, format-preserving mask, or generalise. Unknown columns are dropped.`,
    `A keyed hash (HMAC) keeps joins working, but it is pseudonymisation, not anonymisation. The key stays with the client.`,
    `Free text is the hardest part. Leave it out if you can; otherwise layer detectors and measure recall on a labelled sample.`,
    `Prove it with a leak test using planted canaries, on every change and every extract, and keep a masking register.`
  ],
  interview: [
    { q: `What is the difference between pseudonymisation and anonymisation?`, a: `<p>Pseudonymised data has identifiers replaced by tokens, but someone holding extra information, such as the key or a mapping table, can link back to the person. It is still personal data under laws such as the GDPR. Anonymised data cannot reasonably be linked to a person by anyone, even by combining fields or other data sets. That is much harder to achieve, so I never describe a hashed data set as anonymous.</p>` },
    { q: `Why use HMAC and not a plain hash for pseudonyms, and what are its limits?`, a: `<p>Identifiers such as phone numbers have a small set of possible values, so an attacker can hash them all and reverse a plain hash. HMAC mixes in a secret key, so tokens cannot be computed without it. Limits: tokens are deterministic, so records stay linkable and low-variety fields can be decoded by frequency; whoever holds the key can recompute tokens; and rotating the key breaks joins with older data. The key must stay in the client's secret store.</p>` },
    { q: `How do you handle PII inside free-text fields?`, a: `<p>First I ask whether the field is needed at all. If it is, I prefer extracting the needed facts inside the client's network and shipping only those. If the text itself must travel, I layer detectors: values already known from the same row, patterns with checksums, then an NER tool for names and places. I measure recall on a sample labelled by the client's staff, report the remaining risk, and let their compliance team decide.</p>` },
    { q: `How do you prove to a client that your extract does not leak personal data?`, a: `<p>With a leak test, not a promise. I plant made-up identities in test data, run the real pipeline, and search every output, including logs and prompts, for those values and for PII shapes. I first show that the test fails on unmasked data. The test runs on every change and every extract. I hand over the report together with the masking register, which lists each column, the method and who approved it.</p>` }
  ],
  checklist: [
    `Classify every column with the client's privacy or compliance team`,
    `Drop every field the use case does not need`,
    `Choose and record one masking method per remaining column`,
    `Fetch the masking key from the client's secret store at run time`,
    `Run the masking step inside the client's environment`,
    `Scrub free-text fields with known values, patterns and an NER tool`,
    `Check the smallest group size for combinations of indirect identifiers`,
    `Run a canary leak test on files, logs and prompts for every extract`,
    `Write the masking register and get it approved`,
    `Confirm legal requirements with the client's counsel before the first extract`
  ]
};
