// NexLearn content — Forward Deployed Engineering, section "Backend & API Engineering" (file 2b)
// Topics: fde-python-async, fde-python-env, fde-http-calls, fde-retries-webhooks
window.CONTENT = window.CONTENT || {};

/* ------------------------------------------------------------------ */
/* fde-python-async — Async Python: async/await & asyncio              */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-python-async'] = {
  hook: `A script that makes 200 slow API calls one after another can take ten minutes. The same script written with async can finish in under a minute, on a single thread.`,
  intro: `<p>Most code an FDE writes spends its life waiting. It sends a prompt to a model and waits two seconds. It asks a client system for a record and waits again. Work like this is called <span class="term">I/O-bound</span>: the slow part is input and output (the network, a disk, a database), not your own code.</p>
<p><span class="term">Async</span> programming is a way to use that waiting time. While one call is waiting for its answer, your program starts the next call, and the next. One thread can keep hundreds of calls "in the air" at the same time. In Python the tools are the keywords <code>async</code> and <code>await</code> and the standard library module <code>asyncio</code>.</p>
<p>In this lesson you learn how the event loop works, how to run many calls together with <code>asyncio.gather</code>, how to cap the number of calls so you do not flood an API, how to set timeouts, and how to handle errors when one call out of many fails. You also learn when async is the wrong tool and threads or processes are better.</p>
<p>If you know C#, the keywords will feel familiar. There are a few real differences, and this lesson points them out.</p>`,
  realLife: {
    title: 'One waiter, many tables',
    body: `<p>Think of a waiter in a busy restaurant. He takes the order at table 1 and gives it to the kitchen. He does not stand at the kitchen door until the food is ready. He walks to table 2, takes that order, then refills water at table 3. When the kitchen rings the bell, he goes back and carries the food to table 1. One waiter serves many tables because he never stands still while something else is cooking. That waiter is the <strong>event loop</strong>. Each table is a task. "The food is cooking" is a network call waiting for its answer.</p>
<p>Now picture a bad waiter who does stand at the kitchen door for ten minutes. Every other table is stuck. That is what happens when you put blocking code inside an async program.</p>
<p><strong>At a client site:</strong> an insurer asks you to summarise 40,000 claim notes with a language model before Monday. Each call takes about 2 seconds. One by one, that is 80,000 seconds: about 22 hours. You rewrite the loop with async and allow 20 calls at a time, a number the model provider's rate limit allows. Now the job takes about 67 minutes. You did not buy a bigger machine. You only stopped standing at the kitchen door.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Most of your program is waiting</h4>
<p>When your code calls an API, your computer sends a small message and then does nothing until the answer comes back. That gap can be 100 milliseconds or 30 seconds. Normal Python code is <span class="term">synchronous</span>: it does one thing, waits for it to finish, and only then starts the next thing. Ten calls of 2 seconds each take 20 seconds.</p>
<h4>Concurrency is not parallelism</h4>
<p>These two words sound the same but mean different things.</p>
<table><thead><tr><th>Word</th><th>Meaning</th><th>Picture</th></tr></thead><tbody>
<tr><td><span class="term">Concurrency</span></td><td>Handling many jobs in the same period by switching between them</td><td>One cook watching five pots</td></tr>
<tr><td><span class="term">Parallelism</span></td><td>Doing many jobs at the very same instant, on several CPU cores</td><td>Five cooks, one pot each</td></tr>
</tbody></table>
<p>Async Python gives you concurrency. One thread switches between jobs, and it only switches at moments when a job is waiting anyway. For slow API calls that is all you need, because the real work happens on someone else's server.</p>
<h4>The event loop</h4>
<p>The <span class="term">event loop</span> is the manager that does the switching. It keeps a list of jobs. It runs one job until that job says "I am waiting for something now". Then it picks another job that is ready. When an answer arrives from the network, it wakes up the job that was waiting for it.</p>
<h4>The four things you type</h4>
<ul>
<li><code>async def</code> defines a function that can pause. Such a function is called a <span class="term">coroutine function</span>.</li>
<li><code>await</code> means "pause me here until this result is ready, and let other jobs run in the meantime".</li>
<li><code>asyncio.run(main())</code> starts the event loop, runs your main function to the end, and closes the loop. You call it once, at the top of the program.</li>
<li><code>asyncio.gather(a(), b(), c())</code> runs several coroutines together and gives you all the results as a list, in the same order.</li>
</ul>
<div class="callout tip">A switch between jobs can only happen at an <code>await</code>. Between two awaits, your code runs without interruption. This makes async code easier to reason about than threads.</div>
<h4>Why this suits API work</h4>
<p>An FDE often needs to call the same slow service many times: summarise 5,000 tickets, embed 20,000 paragraphs, look up 800 customers. Each call is mostly waiting. Async lets the waits overlap, so the total time is close to the time of the slowest group of calls, not the sum of all of them.</p>
<div class="callout idea"><strong>Coming from C#?</strong> The keywords <code>async</code> and <code>await</code> mean the same thing. The biggest surprise: in Python, calling an async function does not start it. It only builds an object. Nothing runs until you <code>await</code> it. The Intermediate level has a side-by-side table.</div>` },
    { name: 'Intermediate', body: `<h4>Coroutines and tasks</h4>
<p>Calling an <code>async def</code> function gives you a <span class="term">coroutine object</span>: a paused piece of work that has not started. You have two ways to run it. <code>await coro</code> runs it now and waits for the result. <code>asyncio.create_task(coro)</code> wraps it in a <span class="term">Task</span>, which the loop starts in the background as soon as it can, while your code carries on. Keep a reference to every task you create and await it (or cancel it) later. The loop itself only holds a weak reference, so a task nobody keeps can vanish before it finishes.</p>
<h4>gather and its error rules</h4>
<p><code>asyncio.gather</code> turns each coroutine into a task and waits for all of them. Know what happens when one fails:</p>
<ul>
<li><strong>Default:</strong> the first exception is raised at your <code>await</code>. The other calls are not cancelled. They keep running, and you lose their results.</li>
<li><strong><code>return_exceptions=True</code>:</strong> nothing is raised. Each slot in the result list holds either a value or an exception object. You check each one with <code>isinstance</code>. This is the usual choice for batch work, where 3 failures out of 5,000 should not waste the other 4,997.</li>
<li><strong><code>asyncio.TaskGroup</code></strong> (Python 3.11+): if one task fails, the others are cancelled and the errors arrive together. Use it when the results only make sense as a complete set.</li>
</ul>
<h4>Timeouts</h4>
<p>A call with no time limit can hang forever. Wrap it: <code>await asyncio.wait_for(call(), timeout=30)</code>. From Python 3.11 you can also write <code>async with asyncio.timeout(30):</code> around a block. When the time is up, the inner call is cancelled and a <code>TimeoutError</code> is raised.</p>
<h4>A semaphore caps concurrency</h4>
<p>If you <code>gather</code> 5,000 calls with no limit, all 5,000 start at once. The API answers with errors, or the client's server slows down for everyone. A <span class="term">semaphore</span> is a counter that lets only N holders in at a time. <code>async with gate:</code> waits when N calls are already running.</p>
<h4>Blocking the loop by mistake</h4>
<p>The loop has one thread. If your code does something slow without an <code>await</code>, every other task freezes. Common causes: <code>time.sleep()</code>, the <code>requests</code> library, a normal (sync) SDK client, heavy maths or parsing.</p>
<div class="callout warn">Inside async code use <code>await asyncio.sleep()</code>, never <code>time.sleep()</code>. Use an <span class="term">async client</span>: <code>httpx.AsyncClient</code> or <code>aiohttp</code> for HTTP, and the async client class that most model provider SDKs ship next to the normal one (check their docs for the name). If only a blocking library exists, run it with <code>await asyncio.to_thread(func, *args)</code>.</div>
<h4>Coming from C#?</h4>
<table><thead><tr><th>C#</th><th>Python</th></tr></thead><tbody>
<tr><td><code>async Task&lt;string&gt; GetAsync()</code></td><td><code>async def get() -&gt; str:</code></td></tr>
<tr><td><code>Task.WhenAll(a, b)</code></td><td><code>asyncio.gather(a, b)</code></td></tr>
<tr><td><code>Task.Delay(1000)</code></td><td><code>asyncio.sleep(1)</code> (seconds)</td></tr>
<tr><td><code>SemaphoreSlim</code></td><td><code>asyncio.Semaphore</code></td></tr>
<tr><td><code>Task.Run(() =&gt; Work())</code></td><td><code>asyncio.to_thread(work)</code></td></tr>
</tbody></table>
<p>Two differences matter. In C#, calling an async method starts it and hands you a running <code>Task</code>. In Python, the call only builds a coroutine; you must await it or pass it to <code>create_task</code>. And C# continuations may run on thread-pool threads, while asyncio runs all your coroutines on one thread.</p>` },
    { name: 'Expert', body: `<h4>Inside the loop</h4>
<p>The event loop is a plain loop on one thread. It keeps a queue of tasks that are ready and a list of timers. On each turn it asks the operating system which sockets have data, marks the waiting tasks as ready, and runs each ready task until its next <code>await</code> on something unfinished. This is <span class="term">cooperative scheduling</span>: nothing can interrupt a task. A task that never awaits starves all the others.</p>
<h4>The GIL in two sentences</h4>
<p>The <span class="term">Global Interpreter Lock (GIL)</span> is a lock inside standard Python (CPython) that lets only one thread run Python code at a time. So threads help with waiting, because the lock is released during I/O, but they do not speed up CPU-heavy Python code; for that you need processes. (Newer Python versions offer an optional build without the GIL. Check its current status before you depend on it.)</p>
<h4>Picking the right tool</h4>
<table><thead><tr><th>Workload</th><th>Tool</th><th>Why</th></tr></thead><tbody>
<tr><td>Hundreds of slow network calls</td><td><code>asyncio</code> with an async client</td><td>Cheap waiting, one thread, easy to cap</td></tr>
<tr><td>A blocking library with no async version</td><td>Threads: <code>asyncio.to_thread</code> or <code>ThreadPoolExecutor</code></td><td>The GIL is released while the thread waits on I/O</td></tr>
<tr><td>CPU-heavy work in Python: parsing big PDFs, image work</td><td>Processes: <code>ProcessPoolExecutor</code></td><td>Each process has its own interpreter and its own GIL</td></tr>
</tbody></table>
<h4>Failure modes at scale</h4>
<ul>
<li><strong>In flight is not per minute.</strong> A semaphore caps how many calls run at once. Rate limits are usually per minute, for requests and for tokens. Twenty fast calls in flight can still break a per-minute limit. Measure your real rate or add a rate limiter.</li>
<li><strong>Memory.</strong> Creating every task up front is fine for thousands of items. For millions, feed a fixed set of worker tasks from an <code>asyncio.Queue</code> so memory stays flat.</li>
<li><strong>Cancellation.</strong> A timeout works by raising <code>asyncio.CancelledError</code> inside the task. It derives from <code>BaseException</code>, so <code>except Exception</code> does not catch it. If you catch it to clean up, raise it again.</li>
<li><strong>Connection pools.</strong> Async clients limit open connections. If your semaphore allows 50 and the pool allows 10, the pool is your real cap. Create one client and share it; do not create one per call.</li>
<li><strong>Lost progress.</strong> A batch that dies at item 30,000 should not start again from item 1. Write each result to disk or a table as it arrives, and skip finished items on restart.</li>
</ul>
<div class="callout warn">Retries multiply load. Twenty calls in flight, each retrying three times against a struggling API, is a small attack on your own client. Combine the cap with backoff (see the retries lesson).</div>
<h4>In front of the client</h4>
<p>The client's platform owner will ask: <em>"Will this flood our API, and will the batch finish before the morning?"</em> Bring numbers from a test run on a few hundred real items: items per minute at your chosen cap, the <span class="term">p95 latency</span> (the time that 95 out of 100 calls finish within), and the error rate. Show that the cap is one setting, agreed with them and below their limit: "At most 20 calls at once. On 500 notes that gave about 10 notes per second and no rate-limit errors, so 40,000 notes need a little over an hour." A limit they can see and change builds more trust than a speed claim.</p>` }
  ],
  flow: {
    title: 'What happens when you gather three API calls',
    steps: [
      { title: 'Start the loop', desc: 'asyncio.run(main()) creates the event loop and starts running main.' },
      { title: 'Create the tasks', desc: 'gather wraps each of the three coroutines in a task and puts them on the ready list.' },
      { title: 'Run until the first await', desc: 'Task 1 runs its code, sends its request, and reaches an await. It pauses and hands control back.' },
      { title: 'Switch', desc: 'The loop runs task 2, then task 3, the same way. Now three requests are out and no time was wasted.' },
      { title: 'Wait on the network', desc: 'All tasks are paused. The loop asks the operating system to wake it when any answer arrives.' },
      { title: 'Resume', desc: 'An answer comes in. The loop wakes that task, which runs on from its await to its return.' },
      { title: 'Collect', desc: 'When all three are done, gather returns the results as a list in the original order.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Sequential vs concurrent: same work, one third of the time', code: `import asyncio
import time

async def call_api(name: str, seconds: float) -> str:
    # asyncio.sleep stands in for a slow network call (an LLM, a client API).
    # While this coroutine waits, the event loop is free to run other work.
    await asyncio.sleep(seconds)
    return name + " done"

async def run_sequential(names: list[str]) -> list[str]:
    results = []
    for name in names:
        # Each await finishes before the next call even starts.
        results.append(await call_api(name, 1.0))
    return results

async def run_concurrent(names: list[str]) -> list[str]:
    # gather starts every call, then waits until all of them are finished.
    # Results come back in the same order as the inputs.
    return await asyncio.gather(*(call_api(name, 1.0) for name in names))

async def main() -> None:
    names = ["crm", "billing", "search"]

    start = time.perf_counter()
    await run_sequential(names)
    print("sequential:", round(time.perf_counter() - start, 1), "seconds")

    start = time.perf_counter()
    results = await run_concurrent(names)
    print("concurrent:", round(time.perf_counter() - start, 1), "seconds")
    print(results)

# asyncio.run creates the event loop, runs main() to the end, then closes the loop.
asyncio.run(main())

# Prints:
# sequential: 3.0 seconds
# concurrent: 1.0 seconds
# ['crm done', 'billing done', 'search done']` },
    { lang: 'python', title: 'Cap concurrency with a semaphore, add timeouts, keep partial results', code: `import asyncio

MAX_AT_ONCE = 3      # never more than 3 calls in flight at the same time
CALL_TIMEOUT = 0.5   # seconds we are willing to wait for one call

async def fake_api(doc_id: int) -> str:
    if doc_id == 4:
        raise ValueError("document 4 is empty")       # a normal failure
    await asyncio.sleep(2.0 if doc_id == 7 else 0.1)   # document 7 is very slow
    return "summary of document " + str(doc_id)

async def guarded_call(doc_id: int, gate: asyncio.Semaphore) -> str:
    async with gate:   # waits here while 3 other calls hold the gate
        # wait_for cancels the call if it takes longer than the timeout.
        # On Python 3.11+ you can also write: async with asyncio.timeout(0.5):
        return await asyncio.wait_for(fake_api(doc_id), timeout=CALL_TIMEOUT)

async def main() -> None:
    gate = asyncio.Semaphore(MAX_AT_ONCE)
    doc_ids = list(range(1, 9))

    # return_exceptions=True: a failed call gives back its exception as a value,
    # so one bad document does not throw away the results of the other seven.
    results = await asyncio.gather(
        *(guarded_call(doc_id, gate) for doc_id in doc_ids),
        return_exceptions=True,
    )

    good, failed = 0, 0
    for doc_id, result in zip(doc_ids, results):
        if isinstance(result, asyncio.TimeoutError):   # same class as TimeoutError on 3.11+
            failed += 1
            print(doc_id, "timed out")
        elif isinstance(result, Exception):
            failed += 1
            print(doc_id, "failed:", result)
        else:
            good += 1
    print("good:", good, "failed:", failed)

asyncio.run(main())

# Prints:
# 4 failed: document 4 is empty
# 7 timed out
# good: 6 failed: 2` },
    { lang: 'python', title: 'Blocking the loop by mistake, and the fix with a background task and to_thread', code: `import asyncio
import time

async def heartbeat(ticks: list[int]) -> None:
    # A healthy event loop runs this every 0.1 seconds.
    while True:
        await asyncio.sleep(0.1)
        ticks.append(1)

def slow_blocking_work() -> str:
    # Ordinary blocking code: a sync SDK call, a big file read, heavy parsing.
    time.sleep(0.55)
    return "report ready"

async def main() -> None:
    ticks: list[int] = []
    # create_task schedules the coroutine to run in the background right away.
    beat = asyncio.create_task(heartbeat(ticks))
    await asyncio.sleep(0)    # let the heartbeat start

    # WRONG: calling blocking code directly freezes the whole loop.
    slow_blocking_work()
    print("ticks while the loop was blocked:", len(ticks))

    # RIGHT: hand the blocking call to a worker thread and await the result.
    ticks.clear()
    result = await asyncio.to_thread(slow_blocking_work)
    print("ticks while the work ran in a thread:", len(ticks))
    print(result)

    beat.cancel()             # stop the background task cleanly
    try:
        await beat
    except asyncio.CancelledError:
        pass

asyncio.run(main())

# Prints (the second number is 5 or 6; exact timing varies a little):
# ticks while the loop was blocked: 0
# ticks while the work ran in a thread: 6
# report ready` }
  ],
  pitfalls: [
    `Calling an async function without <code>await</code>. You get a coroutine object and no work happens. Python warns "coroutine was never awaited". Always await it or pass it to <code>asyncio.create_task</code>.`,
    `Using <code>time.sleep()</code> or the <code>requests</code> library inside async code. They block the one thread and freeze every task. Use <code>asyncio.sleep</code>, an async client, or <code>asyncio.to_thread</code>.`,
    `Gathering thousands of calls with no cap. The API answers with rate-limit errors or the client's system slows down. Put a semaphore around each call and agree the number with the API owner.`,
    `Forgetting what plain <code>gather</code> does on an error. The first exception is raised, the other calls keep running and their results are lost. For batch work pass <code>return_exceptions=True</code> and check every result.`,
    `No timeout on a call. One stuck request can hold the whole batch forever. Wrap each call in <code>asyncio.wait_for</code> or <code>asyncio.timeout</code>.`,
    `Expecting async to speed up CPU-heavy work. Async only overlaps waiting. Heavy parsing or maths in Python needs processes.`
  ],
  quiz: [
    { q: 'Three API calls take 1 second each. Inside an async function you await them one by one in a for loop. About how long does the loop take?', options: ['About 1 second, since async makes them overlap', 'About 3 seconds, since each await finishes first', 'About 0 seconds, since an await does not block', 'About 2 seconds, since the loop shares the wait'], answer: 1, why: 'Awaiting one call at a time is still sequential. The calls only overlap when you start them together, for example with gather or tasks.' },
    { q: 'What happens when you call an async def function without await, as in x = fetch(url)?', options: ['It runs in a background thread right away', 'It runs fully and x holds the final result', 'It builds a coroutine object; no code runs', 'It fails with a SyntaxError at import time'], answer: 2, why: 'Calling an async function only creates a coroutine object. The body runs when you await it or wrap it in a task.' },
    { q: 'Which asyncio tool is made for limiting how many calls run at the same time?', options: ['asyncio.Semaphore', 'asyncio.gather', 'asyncio.wait_for', 'asyncio.create_task'], answer: 0, why: 'A semaphore lets only N holders in at once. gather and create_task start work, and wait_for limits time, not the number of calls.' },
    { q: 'Inside an async function someone calls time.sleep(5). What is the effect?', options: ['Only that one coroutine pauses for five seconds', 'Python swaps it for asyncio.sleep automatically', 'The whole event loop is frozen for five seconds', 'The call raises an error because it is not async'], answer: 2, why: 'time.sleep blocks the single thread that runs the event loop, so no other task can run until it returns.' },
    { q: 'You run await asyncio.gather(a(), b(), c()) with default settings and b raises an error. What happens?', options: ['The error is dropped and b gives back None', 'The error reaches your await; a and c keep running', 'All three calls are started again from the top', 'a and c are cancelled and their work is undone'], answer: 1, why: 'By default gather raises the first exception to the caller but does not cancel the other awaitables. Use return_exceptions=True to collect every outcome.' },
    { q: 'Which job gains the least from asyncio?', options: ['Sending 2,000 short prompts to a hosted LLM API', 'Fetching 2,000 records from a client web service', 'Running 2,000 slow queries on a remote database', 'Resizing 2,000 large images with pure Python code'], answer: 3, why: 'Resizing images in Python is CPU work, not waiting. Async only overlaps waiting time; CPU-heavy work needs processes.' }
  ],
  takeaways: [
    `Async gives you concurrency on one thread: while one call waits, another runs.`,
    `A task can only be switched out at an <code>await</code>. Blocking code between awaits freezes everything.`,
    `<code>asyncio.gather</code> overlaps the waits. A semaphore keeps the number of calls in flight under the limit.`,
    `Every call gets a timeout. Every batch decides up front what happens when one item fails.`,
    `Many slow network calls: asyncio. Blocking library: threads. CPU-heavy Python: processes.`,
    `The GIL lets one thread run Python code at a time, so threads help with waiting but not with heavy computing.`
  ],
  interview: [
    { q: 'What is the difference between concurrency and parallelism, and which one does asyncio give you?', a: `<p>Concurrency means making progress on many jobs in the same period by switching between them. Parallelism means running jobs at the same instant on several CPU cores. asyncio gives concurrency on one thread: it switches at <code>await</code> points while calls wait on the network. That is enough for I/O-bound work. For CPU-bound work you need processes.</p>` },
    { q: 'You have to call an LLM API for 50,000 documents. How do you structure the code?', a: `<p>Use an async client and one coroutine per document. Put a semaphore around the call so only an agreed number run at once, below the provider's rate limit. Give each call a timeout and retries with backoff. Collect results with <code>return_exceptions=True</code> or a worker queue, write each result to storage as it arrives so a crash can resume, and report counts of good and failed items at the end. Test on a few hundred items first and measure throughput and error rate.</p>` },
    { q: 'What does "blocking the event loop" mean and how do you find it?', a: `<p>The loop runs on one thread. Any call that takes a long time without awaiting, such as <code>time.sleep</code>, a sync HTTP call or heavy parsing, stops all other tasks. Signs are latency spikes across unrelated tasks and timeouts that fire late. asyncio's debug mode (<code>asyncio.run(main(), debug=True)</code>) logs callbacks that run for too long. The fix is an async library, <code>asyncio.to_thread</code> for blocking I/O, or a process pool for CPU work.</p>` },
    { q: 'How does error handling differ between gather and TaskGroup?', a: `<p>Plain <code>gather</code> raises the first exception to the caller and leaves the other tasks running. With <code>return_exceptions=True</code> it returns every outcome, values and exceptions, in order. <code>TaskGroup</code> (Python 3.11+) cancels the remaining tasks when one fails and raises the errors together as an exception group. Choose gather with returned exceptions for independent batch items, and TaskGroup when all parts must succeed together.</p>` },
    { q: 'Explain the GIL and what it means for threads in Python.', a: `<p>The Global Interpreter Lock in CPython allows only one thread to execute Python bytecode at a time. Threads still help for I/O because the lock is released while a thread waits on the network or disk. They do not speed up CPU-heavy Python code; use multiple processes for that. An optional build without the GIL exists in newer versions, so check its current status.</p>` }
  ],
  checklist: [
    `Measure the sequential run time first so you have a baseline to compare with.`,
    `Find the rate limit of every API you call and set your concurrency cap below it.`,
    `Use an async client, or <code>asyncio.to_thread</code> when only a blocking library exists.`,
    `Wrap every call in a timeout.`,
    `Collect per-item errors with <code>return_exceptions=True</code> and report how many items failed.`,
    `Save each result as it arrives so a crashed batch can resume.`,
    `Test on 100 items, then 1,000, before you start the full run.`,
    `Record throughput, p95 latency and error rate, and share them with the client.`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-python-env — Project Setup: venv, python-dotenv, Secrets, Git   */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-python-env'] = {
  hook: `The fastest way to lose a client's trust is one line of text: an API key pushed to Git.`,
  intro: `<p>Before you write any clever code at a client site, you set up your workshop. A good setup takes twenty minutes. A bad one costs you days later: code that runs on your laptop and nowhere else, a leaked key, or client data sitting in a repository where it should never be.</p>
<p>This lesson covers four habits. First, a <span class="term">virtual environment</span>: a private box of Python packages for one project. Second, a <code>.env</code> file read by the <code>python-dotenv</code> library, so settings live outside your code. Third, <span class="term">secrets hygiene</span>: the rules that keep keys and passwords out of Git. Fourth, basic Git and a clean folder structure, so another engineer can open your project and run it.</p>
<p>None of this is hard. But clients notice it at once. An engineer who hands over a tidy project with a clear README looks careful. An engineer who pastes a key into a notebook looks like a risk.</p>`,
  realLife: {
    title: 'Cooking in someone else\'s kitchen',
    body: `<p>Imagine you are a chef hired to cook in another restaurant's kitchen for a month. You bring your own knife roll, so you never depend on (or mix up) their knives. That is your virtual environment. You are given a key to the store room. You keep it in your pocket. You do not tape it to the front door or write the door code on the menu. That is secrets hygiene. You label your shelves, so the next cook finds the salt. That is project structure. And before you leave, you write the recipe on a card that someone else can follow without calling you. That is the README.</p>
<p><strong>At a client site:</strong> an FDE at a bank builds a prototype that sorts incoming complaints. On handover day the bank's own engineer clones the repository, follows the README, copies <code>.env.example</code> to <code>.env</code>, adds a key from the bank's secret store, and has it running in ten minutes. On another project the story went the other way: someone pasted a key into a notebook "just to test" and pushed it. The bank's secret scanner flagged it within minutes. The key had to be replaced, an incident report was written, and a day of work was lost. The code was the same quality in both projects. The setup was not.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Why a virtual environment?</h4>
<p>Python code depends on <span class="term">packages</span>: libraries written by other people, such as <code>requests</code>. If you install them all into one shared place on your laptop, projects start to fight. Project A needs an old version of a package, project B needs a new one, and only one version can be installed there. A <span class="term">virtual environment</span> (venv) fixes this. It is a folder, usually named <code>.venv</code>, that holds a private set of packages for one project.</p>
<ul>
<li><strong>Create it:</strong> <code>python -m venv .venv</code></li>
<li><strong>Activate it:</strong> <code>source .venv/bin/activate</code> on macOS and Linux, or <code>.venv\\Scripts\\Activate.ps1</code> in Windows PowerShell. Your prompt now starts with <code>(.venv)</code>.</li>
<li><strong>Install into it:</strong> <code>python -m pip install requests</code>. <span class="term">pip</span> is Python's package installer.</li>
<li><strong>Leave it:</strong> <code>deactivate</code></li>
</ul>
<h4>Requirements files and pinning</h4>
<p>A <code>requirements.txt</code> file lists the packages your project needs, one per line. <span class="term">Pinning</span> means writing the exact version, like <code>requests==2.32.3</code>, not just <code>requests</code>. With pinned versions, your teammate and the client's server install exactly what you tested. The command <code>python -m pip freeze &gt; requirements.txt</code> writes the list for you, and <code>python -m pip install -r requirements.txt</code> installs from it.</p>
<h4>Settings live in the environment</h4>
<p>An <span class="term">environment variable</span> is a named value that the operating system hands to your program, such as <code>LLM_API_KEY</code>. A <code>.env</code> file is a plain text file with lines like <code>NAME=value</code>. The <code>python-dotenv</code> library reads that file and turns each line into an environment variable when your program starts. Your code then reads <code>os.environ["LLM_API_KEY"]</code>. The key is never typed into the code.</p>
<h4>The golden rule of secrets</h4>
<p>A <span class="term">secret</span> is anything that gives access: an API key, a password, a token, a database connection string. The rule is short: <strong>secrets never go into Git.</strong> Not in code, not in a notebook, not in a comment.</p>
<ul>
<li><code>.gitignore</code> is a file that tells Git which files to leave alone. Put <code>.env</code> in it.</li>
<li><code>.env.example</code> is a copy of <code>.env</code> with the names but no real values. This one does go into Git, so others know which settings they need.</li>
</ul>
<div class="callout warn">Git remembers everything. If you commit a key and delete it in the next commit, the key is still in the history, and anyone with the repository can read it.</div>
<h4>Coming from C#?</h4>
<table><thead><tr><th>.NET</th><th>Python</th></tr></thead><tbody>
<tr><td>NuGet and <code>dotnet add package</code></td><td><code>pip install</code></td></tr>
<tr><td>Package references in the <code>.csproj</code> file</td><td><code>requirements.txt</code></td></tr>
<tr><td>Packages restored per project</td><td>A <code>.venv</code> folder per project (you create it yourself)</td></tr>
<tr><td><code>dotnet user-secrets</code>, <code>appsettings.Development.json</code></td><td><code>.env</code> with <code>python-dotenv</code></td></tr>
<tr><td><code>Environment.GetEnvironmentVariable</code></td><td><code>os.environ.get</code></td></tr>
</tbody></table>` },
    { name: 'Intermediate', body: `<h4>Git in five words</h4>
<ul>
<li>A <span class="term">repository</span> (repo) is the project folder plus its full history.</li>
<li>A <span class="term">commit</span> is a saved snapshot with a message that says what changed and why.</li>
<li>A <span class="term">branch</span> is a separate line of work, so your half-done change does not break the main line.</li>
<li><span class="term">Push</span> sends your commits to the shared server.</li>
<li>A <span class="term">pull request</span> (PR) asks a teammate to review your branch before it is merged into <code>main</code>.</li>
</ul>
<p>The daily loop: make a branch (<code>git switch -c feature/settings-loader</code>), change a few files, read <code>git status</code>, add the files you mean to add, commit with a clear message, push, open a PR. Keep commits small. At a client, the PR is also your paper trail: it shows who changed what and who approved it.</p>
<h4>What goes in .gitignore</h4>
<p>Create <code>.gitignore</code> before the first commit. Typical lines for an FDE project: <code>.venv/</code>, <code>.env</code>, <code>__pycache__/</code>, <code>data/</code>, <code>*.log</code>, <code>.ipynb_checkpoints/</code>.</p>
<div class="callout warn"><code>.gitignore</code> only hides files that Git is not tracking yet. If <code>.env</code> was committed once, adding it to <code>.gitignore</code> later does not remove it from the history.</div>
<h4>Notebooks carry their outputs</h4>
<p>A Jupyter notebook file (<code>.ipynb</code>) stores every cell's output inside the file. If a cell printed twenty customer rows, those rows are now in the file, and a commit puts client data into Git. Clear the outputs before you commit: use "Clear All Outputs" in the notebook menu, or run <code>jupyter nbconvert --clear-output --inplace notebooks/*.ipynb</code>. A tool such as <code>nbstripout</code> can do this automatically on every commit.</p>
<h4>A clean project structure</h4>
<table><thead><tr><th>Folder or file</th><th>What lives there</th></tr></thead><tbody>
<tr><td><code>src/</code></td><td>The real code, as an importable package</td></tr>
<tr><td><code>prompts/</code></td><td>Prompt templates as text files, so changes show up in PRs</td></tr>
<tr><td><code>tests/</code></td><td>Automated tests</td></tr>
<tr><td><code>notebooks/</code></td><td>Experiments only. Code that works moves to <code>src/</code></td></tr>
<tr><td><code>data/</code></td><td>Local data files. Ignored by Git, always</td></tr>
<tr><td><code>requirements.txt</code>, <code>.env.example</code>, <code>.gitignore</code></td><td>The setup contract</td></tr>
</tbody></table>
<h4>A README a client engineer can follow</h4>
<p>Write it for a stranger who has never met you. It needs: what the project does in two sentences, which Python version it needs, the setup commands in order, the list of environment variables and where to get each value, how to run it, how to run the tests, and who to contact. Then test it: clone the repo into a new folder and follow your own README line by line. Every step you had to "just know" is a missing line.</p>
<div class="callout tip">Load all settings in one small module and check them at startup. A program that stops at once with "Missing settings: LLM_API_KEY" is far kinder than one that crashes an hour into a batch job. This is called <span class="term">failing fast</span>.</div>` },
    { name: 'Expert', body: `<h4>When a key leaks</h4>
<p>Treat a pushed key as stolen from the first second. Automated bots scan public repositories for keys all day, and even a private repo is copied to every teammate's laptop. The order of actions matters:</p>
<ol>
<li><strong>Revoke or rotate the key at the provider.</strong> <span class="term">Rotating</span> means making a new key and switching the old one off. This is the only step that makes the leaked key useless.</li>
<li><strong>Put the new key in place</strong> through the proper secret store, and check the service still works.</li>
<li><strong>Read the provider's usage logs</strong> for calls you did not make.</li>
<li><strong>Tell the client's security contact</strong>, following their incident process. Do not hide it.</li>
<li><strong>Then clean up:</strong> remove the key from the code. Rewrite the history only if the repo owner asks for it, because everyone must clone again afterwards.</li>
</ol>
<p>What counts as a reportable incident depends on the client's policy and contract. This is general guidance, not legal advice; confirm with the client's security or compliance team.</p>
<h4>Secret scanning in three places</h4>
<p><span class="term">Secret scanning</span> is an automated search for things that look like keys. Use it in layers: a <span class="term">pre-commit hook</span> (a check that runs on your laptop before each commit) with a tool such as gitleaks or detect-secrets; the same scan in the build pipeline; and the hosting platform's own scanning and push protection where the client has turned it on.</p>
<h4>Beyond .env</h4>
<p>A <code>.env</code> file is for your local machine. On a server, secrets should come from a <span class="term">secret manager</span> (a service that stores secrets and controls who may read them), such as Azure Key Vault, AWS Secrets Manager or HashiCorp Vault. The client chooses which one. Your code does not change, because it still reads environment variables or one small settings module. Ask for a separate key per environment and per person, with the smallest permissions that work and a spending limit. Then one leak cannot hurt everything.</p>
<h4>Repeatable installs: the trade-offs</h4>
<table><thead><tr><th>Approach</th><th>Good</th><th>Watch out</th></tr></thead><tbody>
<tr><td>Loose names (<code>requests</code>)</td><td>Always gets fixes</td><td>Installs differ from day to day</td></tr>
<tr><td>Pinned by <code>pip freeze</code></td><td>Same versions everywhere</td><td>You must update on purpose</td></tr>
<tr><td>Lock file with hashes (pip-tools, uv, Poetry)</td><td>Also proves the files were not changed</td><td>One more tool for the client to approve</td></tr>
</tbody></table>
<p>Many clients do not allow installs from the public internet. Packages come from an internal mirror, and each new package may need a security review. Ask on day one how packages are approved. Keep your dependency list short.</p>
<div class="callout idea">Failure mode to plan for: the client's server runs an older Python than your laptop. Write the required Python version in the README and test on that version before handover.</div>
<h4>In front of the client</h4>
<p>The security reviewer will ask: <em>"Where are our keys and our data in your repository?"</em> The right answer is "nowhere", and you should be able to prove it in five minutes. Bring: the <code>.gitignore</code> and <code>.env.example</code>; a secret-scan report over the full history with zero findings; the pinned dependency list for their review (they may call this a software bill of materials, a list of every package and version); and one number, the time a client engineer needed to go from a fresh clone to a passing test run. "Your engineer had it running in twelve minutes from the README alone" is strong evidence that the project is theirs to keep, not a black box that only you can operate.</p>` }
  ],
  flow: {
    title: 'From an empty folder to a repo a client can run',
    steps: [
      { title: 'Init and ignore', desc: 'Run git init and write .gitignore first, so .env, .venv and data can never be added by accident.' },
      { title: 'Create the venv', desc: 'python -m venv .venv, then activate it. Packages now install into this project only.' },
      { title: 'Install and pin', desc: 'Install what you need, then write the exact versions to requirements.txt.' },
      { title: 'Split the settings', desc: 'Real values go in .env on your machine. Names without values go in .env.example in Git.' },
      { title: 'Load and fail fast', desc: 'One settings module reads the environment and stops with a clear message if anything is missing.' },
      { title: 'Lay out the folders', desc: 'src for code, prompts for templates, tests, notebooks for experiments, data kept out of Git.' },
      { title: 'Branch, commit, PR', desc: 'Work on a branch, read git status, commit small, and open a pull request for review.' },
      { title: 'Fresh-clone test', desc: 'Clone into a new folder and follow the README. Fix every step that did not work as written.' }
    ]
  },
  code: [
    { lang: 'bash', title: 'Set up the project: venv, pinned packages, first branch', code: `# 1. Start the project. Write .gitignore before anything else (next code block).
mkdir claims-assistant && cd claims-assistant
git init

# 2. Create the private environment and activate it
python -m venv .venv                 # on some systems the command is python3
source .venv/bin/activate            # macOS / Linux
# .venv\\Scripts\\Activate.ps1         # Windows PowerShell
# Your prompt now starts with (.venv)

# 3. Install what you need, then pin the exact versions
python -m pip install --upgrade pip
python -m pip install requests python-dotenv
python -m pip freeze > requirements.txt

# 4. A teammate or the client's engineer rebuilds the same setup with:
#    python -m venv .venv && source .venv/bin/activate
#    python -m pip install -r requirements.txt

# 5. Secrets: the real file stays local, the example file goes to Git
cp .env.example .env                 # then open .env and paste in your own keys
git check-ignore -v .env             # shows the .gitignore rule that hides .env

# 6. Work on a branch, commit small, push, open a pull request
git switch -c feature/settings-loader
git add .gitignore .env.example requirements.txt README.md src tests
git status                           # read this list before every commit
git commit -m "Add settings loader that fails fast on missing keys"
git push -u origin feature/settings-loader   # needs a remote named origin

# 7. Before committing notebooks: strip the outputs (they may hold client data)
jupyter nbconvert --clear-output --inplace notebooks/*.ipynb` },
    { lang: 'text', title: 'Project tree, .gitignore and .env.example', code: `claims-assistant/
|-- README.md             what it does, how to set up, how to run, who to ask
|-- requirements.txt      pinned versions (written by pip freeze)
|-- .gitignore            see below
|-- .env.example          setting names, no real values  (in Git)
|-- .env                  real values, your machine only  (NOT in Git)
|-- src/
|   +-- claims_assistant/
|       |-- __init__.py
|       |-- settings.py   loads and checks settings (next code block)
|       +-- pipeline.py
|-- prompts/
|   +-- summarise_claim.txt
|-- tests/
|   +-- test_settings.py
|-- notebooks/            experiments only, outputs cleared before commit
+-- data/                 local files, never in Git

# ---------- .gitignore ----------
.venv/
.env
.env.*
!.env.example
__pycache__/
*.pyc
data/
*.log
.ipynb_checkpoints/

# ---------- .env.example ----------
# Copy this file to .env and fill in real values. Never commit .env.
LLM_API_KEY=
LLM_MODEL=your-model-name
CLIENT_API_BASE_URL=https://api.example.com
REQUEST_TIMEOUT_SECONDS=30` },
    { lang: 'python', title: 'A settings loader that fails fast when a key is missing', code: `# src/claims_assistant/settings.py
import os
from dataclasses import dataclass, field

from dotenv import load_dotenv   # pip install python-dotenv

REQUIRED = ["LLM_API_KEY", "CLIENT_API_BASE_URL"]

@dataclass(frozen=True)
class Settings:
    # repr=False keeps the key out of print(settings) and out of error reports.
    llm_api_key: str = field(repr=False)
    client_api_base_url: str
    model: str
    timeout_seconds: float

def load_settings() -> Settings:
    # Copies the lines of a local .env file into environment variables.
    # Variables that are already set (for example by the server) are kept:
    # load_dotenv does not overwrite them unless you pass override=True.
    load_dotenv()

    missing = [name for name in REQUIRED if not os.environ.get(name, "").strip()]
    if missing:
        # Fail fast: stop at startup with a clear message, not at 2 a.m.
        # in the middle of a batch job. Name the variable, never its value.
        raise RuntimeError(
            "Missing settings: " + ", ".join(missing)
            + ". Copy .env.example to .env and fill in the values."
        )

    try:
        timeout = float(os.environ.get("REQUEST_TIMEOUT_SECONDS", "30"))
    except ValueError:
        raise RuntimeError("REQUEST_TIMEOUT_SECONDS must be a number") from None

    return Settings(
        llm_api_key=os.environ["LLM_API_KEY"],
        client_api_base_url=os.environ["CLIENT_API_BASE_URL"].rstrip("/"),
        # Take a current model name from your provider's docs and set LLM_MODEL.
        model=os.environ.get("LLM_MODEL", "your-model-name"),
        timeout_seconds=timeout,
    )

if __name__ == "__main__":
    settings = load_settings()
    print(settings)   # the key is not shown
    # Settings(client_api_base_url='https://api.example.com', model='your-model-name', timeout_seconds=30.0)` }
  ],
  pitfalls: [
    `Installing packages without activating the venv. They land in the global Python and the project breaks on the next machine. Check that your prompt shows <code>(.venv)</code> and use <code>python -m pip</code>.`,
    `Adding <code>.env</code> to <code>.gitignore</code> after it was already committed. The file stays in the history. Write <code>.gitignore</code> before the first commit.`,
    `Believing a new commit that deletes the key fixes a leak. The key is still in the history and in every clone. Rotate the key first.`,
    `Committing notebooks with their outputs. Printed rows of client data end up in Git. Clear outputs before every commit, or automate it.`,
    `Leaving versions unpinned. A new release of a package changes behaviour and your demo fails on the client's machine. Pin, and update on purpose.`,
    `Pasting a key into code "just for a quick test". Quick tests get committed. Always read keys from the environment, even on day one.`
  ],
  quiz: [
    { q: 'What problem does a virtual environment solve?', options: ['Python code running far too slowly on a normal laptop', 'Two projects needing different versions of one package', 'API keys being readable inside the project source code', 'The Git history growing too large over many months'], answer: 1, why: 'A venv gives each project its own set of installed packages, so versions needed by one project cannot break another.' },
    { q: 'Which of these files belongs in Git?', options: ['.env with the real keys for your own machine', '.venv with all the installed packages inside', '.env.example with names but no real values', 'data/ with a small sample of real client rows'], answer: 2, why: '.env.example documents which settings are needed without exposing any secret. Real keys, the venv folder and client data stay out of Git.' },
    { q: 'Ten minutes ago you pushed a commit that contains a live API key. What do you do first?', options: ['Revoke or rotate the key at the provider', 'Delete the line and push a new commit', 'Rewrite the Git history to drop the commit', 'Make the repository private for a few days'], answer: 0, why: 'Only revoking or rotating makes the leaked key useless. The other steps leave a working key in copies of the history.' },
    { q: 'Why do you pin exact versions in requirements.txt?', options: ['So that pip can download the packages more quickly', 'So that every package is scanned for leaked secrets', 'So every machine installs the same versions each time', 'So the newest release of each package is always used'], answer: 2, why: 'Pinned versions make installs repeatable: your laptop, your teammate and the client server all run what you tested.' },
    { q: 'Why can committing a Jupyter notebook leak client data?', options: ['Notebooks upload their data folder with each commit', 'The saved cell outputs are stored inside the file', 'Git cannot apply .gitignore rules to notebook files', 'The notebook kernel keeps running on the Git server'], answer: 1, why: 'An .ipynb file contains the output of each cell. If a cell displayed client rows, they are part of the file you commit.' },
    { q: 'A settings loader "fails fast". What does that mean?', options: ['It skips a missing key and uses an empty string instead', 'It retries reading the file a few times, then gives up', 'It prints every setting with its value when the app starts', 'It stops at startup with a clear error if a key is missing'], answer: 3, why: 'Failing fast means finding the problem at startup with a clear message, not deep inside a long job. It should never print secret values.' }
  ],
  takeaways: [
    `One project, one virtual environment. Activate it before you install or run anything.`,
    `Pin versions in <code>requirements.txt</code> so every machine installs the same thing.`,
    `Secrets live in the environment, never in code, notebooks or Git. <code>.env</code> is ignored; <code>.env.example</code> is committed.`,
    `A leaked key is fixed by rotating it, not by deleting a line.`,
    `Clear notebook outputs before committing. Keep <code>data/</code> out of Git, always.`,
    `The test of your setup is a stranger with a fresh clone and your README.`
  ],
  interview: [
    { q: 'You accidentally pushed an API key to a shared repository. What do you do?', a: `<p>First I revoke or rotate the key at the provider, because that is the only step that makes the leaked value useless. Then I put the new key in place through the proper secret store and confirm the service works. I check the provider's usage logs for calls we did not make and report the event to the security contact under the client's incident process. Last, I remove the key from the code, rewrite history only if the repo owner wants that, and add secret scanning so it cannot happen again.</p>` },
    { q: 'Why use a virtual environment and pinned requirements?', a: `<p>A virtual environment keeps one project's packages apart from every other project on the machine, so version needs cannot clash. Pinned requirements record the exact versions that were tested. Together they make the install repeatable: a teammate or a client server gets the same behaviour I saw, and a surprise release of a library cannot break a demo.</p>` },
    { q: 'How do you keep client data out of a Git repository?', a: `<p>I keep data in a <code>data/</code> folder that is listed in <code>.gitignore</code> from the first commit. I clear notebook outputs before committing, by hand or with a tool such as nbstripout, because outputs are stored in the file. I read <code>git status</code> before every commit and add files by name. In tests I use made-up records. And I agree with the client where real data may live at all, which is often only inside their own environment.</p>` },
    { q: 'What goes in a README for a project you hand over to a client team?', a: `<p>What the project does in two sentences, the Python version, setup commands in order, every environment variable with where to get its value, how to run it, how to run the tests, known limits, and a contact. I test it by cloning into a clean folder and following it line by line, or better, by asking someone else to do so while I watch without helping.</p>` }
  ],
  checklist: [
    `Write <code>.gitignore</code> before the first commit, with <code>.env</code>, <code>.venv/</code> and <code>data/</code> in it.`,
    `Create and activate a virtual environment for the project.`,
    `Pin every dependency in <code>requirements.txt</code>.`,
    `Add a <code>.env.example</code> that lists every setting with no real values.`,
    `Load settings in one module that fails fast and never prints secrets.`,
    `Run a secret scan before the first push and in the build pipeline.`,
    `Clear notebook outputs before each commit.`,
    `Ask the client how packages and secrets are approved and stored in their environment.`,
    `Test the README with a fresh clone on a clean machine.`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-http-calls — HTTP Calls & Auth                                  */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-http-calls'] = {
  hook: `Almost every system at a client site speaks HTTP. If you can read a status code, page through a list and handle a key safely, you can talk to all of them.`,
  intro: `<p><span class="term">HTTP</span> is the set of rules that programs use to talk over the web. One side sends a <span class="term">request</span> ("give me customer 42"). The other side sends back a <span class="term">response</span> ("here it is" or "you are not allowed"). An <span class="term">API</span> (Application Programming Interface) is a set of such requests that a system accepts.</p>
<p>FDE work is mostly glue. The language model is one API. The client's customer system, ticket system and document store are more APIs. Your code sits in the middle and makes calls in both directions. Most "the AI is broken" reports at a client turn out to be an HTTP problem: a call that hung, a list that was cut at 100 items, a key that expired.</p>
<p>In this lesson you learn the parts of a request, the Python <code>requests</code> library, what each status code asks you to do, three styles of <span class="term">pagination</span> (getting a long list in pieces), how to read JSON without crashing, and how to send and rotate API keys safely.</p>`,
  realLife: {
    title: 'The counter at the records office',
    body: `<p>Picture a records office with a counter. You fill in a form: what you want (the verb), which file (the URL), and a few notes in the margin such as "reply in English" (the headers). You show your staff badge (the auth). The clerk hands back a slip with a number on it. 200 means "here you go". 404 means "no such file". 403 means "your badge does not open that cabinet". 429 means "you have asked too often, come back in a minute". If you ask for all 5,000 files, the clerk gives you the first 100 and a numbered ticket for the next batch. That ticket is pagination. If you only read the first batch, you leave with two percent of the answer and do not know it.</p>
<p><strong>At a client site:</strong> an FDE at a logistics firm pulls shipment records from the firm's tracking API to build a test set for a delay-prediction assistant. The first script fetched 100 records and stopped, because nobody followed the next-page cursor. The second version hung for an hour on one call that had no timeout. And the key sat in the URL, so it showed up in a proxy log. Three small HTTP mistakes, none of them about AI. The fixed version followed the cursor to the end, set timeouts, moved the key to a header, and its record count matched the count in the firm's own dashboard.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>The parts of a request</h4>
<ul>
<li><strong>Verb</strong> (also called method): what you want to do.</li>
<li><strong>URL:</strong> the address of the thing, like <code>https://api.example.com/v1/orders/42</code>.</li>
<li><strong>Query string:</strong> extra filters after a question mark, like <code>?status=open&amp;limit=50</code>.</li>
<li><strong>Headers:</strong> small name and value notes about the request, such as who you are and what format you accept.</li>
<li><strong>Body:</strong> the data you send, usually as <span class="term">JSON</span> (a text format for data with names and values).</li>
</ul>
<h4>The verbs</h4>
<table><thead><tr><th>Verb</th><th>Meaning</th><th>Safe to repeat?</th></tr></thead><tbody>
<tr><td>GET</td><td>Read something</td><td>Yes, it changes nothing</td></tr>
<tr><td>POST</td><td>Create something or start an action</td><td>No, it may happen twice</td></tr>
<tr><td>PUT</td><td>Replace a thing fully</td><td>Yes, same end result</td></tr>
<tr><td>PATCH</td><td>Change part of a thing</td><td>Depends on the API</td></tr>
<tr><td>DELETE</td><td>Remove a thing</td><td>Yes, it stays removed</td></tr>
</tbody></table>
<h4>The parts of a response</h4>
<p>You get back a <span class="term">status code</span> (a three-digit number), headers, and usually a body. The first digit tells you the family:</p>
<ul>
<li><strong>2xx:</strong> it worked.</li>
<li><strong>3xx:</strong> look somewhere else (a redirect). The library usually follows it for you.</li>
<li><strong>4xx:</strong> the mistake is on your side: wrong data, wrong key, wrong address.</li>
<li><strong>5xx:</strong> the mistake is on the server's side.</li>
</ul>
<h4>Your first calls with requests</h4>
<p><code>requests</code> is the most used Python library for HTTP. <code>requests.get(url, params={...}, timeout=10)</code> reads. <code>requests.post(url, json={...}, timeout=10)</code> sends a JSON body. Pass filters through <code>params</code> and let the library build the query string, so special characters are encoded correctly. Then <code>resp.status_code</code> gives the number and <code>resp.json()</code> turns a JSON body into Python dictionaries and lists.</p>
<div class="callout warn">Always pass <code>timeout</code>. By default <code>requests</code> waits forever. One server that never answers will hang your whole program.</div>
<h4>Coming from C#?</h4>
<table><thead><tr><th>.NET</th><th>Python requests</th></tr></thead><tbody>
<tr><td>One shared <code>HttpClient</code></td><td>One shared <code>requests.Session</code></td></tr>
<tr><td><code>EnsureSuccessStatusCode()</code></td><td><code>resp.raise_for_status()</code></td></tr>
<tr><td><code>ReadFromJsonAsync&lt;T&gt;()</code></td><td><code>resp.json()</code> (plain dict or list, no type check)</td></tr>
<tr><td><code>HttpClient.Timeout</code>, default 100 seconds</td><td><code>timeout=</code> on each call, default none</td></tr>
</tbody></table>` },
    { name: 'Intermediate', body: `<h4>Session, timeouts, raise_for_status</h4>
<p>A <code>requests.Session</code> keeps the network connection open between calls, so the second call skips the slow connection setup. It also carries headers that every call shares. Create one and reuse it.</p>
<p>Write the timeout as two numbers: <code>timeout=(3.05, 30)</code>. The first is how long to wait to connect. The second is how long to wait for the server to send data. It is the gap between bytes, not a limit on the whole download. <code>resp.raise_for_status()</code> raises an <code>HTTPError</code> for any 4xx or 5xx, so a failed call cannot be mistaken for a good one.</p>
<h4>What each status asks you to do</h4>
<table><thead><tr><th>Code</th><th>Meaning</th><th>Your move</th></tr></thead><tbody>
<tr><td>400</td><td>Bad request</td><td>Fix the request. Do not retry as it is.</td></tr>
<tr><td>401</td><td>Not authenticated: key missing, wrong or expired</td><td>Check the key. It may have been rotated.</td></tr>
<tr><td>403</td><td>Known, but not allowed</td><td>Ask the client for access. Never work around it.</td></tr>
<tr><td>404</td><td>Not found</td><td>Check the URL and the id. Sometimes a normal answer.</td></tr>
<tr><td>409</td><td>Conflict with the current state</td><td>Read the current state, then decide.</td></tr>
<tr><td>422</td><td>Understood, but the data fails the rules</td><td>Read the error body and fix those fields.</td></tr>
<tr><td>429</td><td>Too many requests</td><td>Slow down, wait, then retry.</td></tr>
<tr><td>5xx</td><td>Server trouble</td><td>Retry with growing waits, then report it.</td></tr>
</tbody></table>
<h4>Pagination: three styles</h4>
<ul>
<li><strong>Page or offset:</strong> <code>?page=3&amp;per_page=100</code> or <code>?offset=200&amp;limit=100</code>. Simple. But if rows are added or removed while you read, you can skip or repeat items.</li>
<li><strong>Cursor:</strong> each response carries a token such as <code>next_cursor</code>. You send it back to get the next page. The token marks a fixed place in the list, so changes do not shift your position. You stop when no token comes back.</li>
<li><strong>Link header:</strong> the response has a header like <code>Link: &lt;https://api.example.com/items?page=2&gt;; rel="next"</code>. <code>requests</code> parses it into <code>resp.links</code>. You follow the "next" URL until there is none.</li>
</ul>
<div class="callout tip">After a full fetch, compare your item count with a total from the source system. Matching counts are the proof that your paging is complete.</div>
<h4>Parsing JSON safely</h4>
<p><code>resp.json()</code> raises an error if the body is not JSON, for example when a proxy sends an HTML error page. Valid JSON can still be the wrong shape: a list where you expected an object, a missing field, a <code>null</code>. Check the status first, read fields with <code>.get()</code>, and check types for the fields you depend on. The third code block shows the pattern.</p>` },
    { name: 'Expert', body: `<h4>Auth patterns</h4>
<table><thead><tr><th>Pattern</th><th>What is sent</th><th>Notes</th></tr></thead><tbody>
<tr><td>API key in a header</td><td><code>X-API-Key: ...</code> or <code>Authorization: ...</code></td><td>Simple and long-lived. Anyone who holds it can use it.</td></tr>
<tr><td>Bearer token</td><td><code>Authorization: Bearer &lt;token&gt;</code></td><td>Usually short-lived. Often comes from an OAuth 2.0 token endpoint: your program swaps a client id and secret for a token and gets a new one before it expires.</td></tr>
<tr><td>Basic auth</td><td><code>Authorization: Basic</code> plus user and password in base64</td><td>Base64 is an encoding, not encryption. Only over HTTPS. In requests: <code>auth=(user, password)</code>.</td></tr>
</tbody></table>
<h4>Never in URLs, never in logs</h4>
<p>URLs are written down everywhere: server access logs, proxy logs, monitoring tools, error messages. The message from <code>raise_for_status()</code> includes the full URL, so a key in the query string lands in your own error reports. Put secrets in headers. In your logs, record the verb, the path, the status, the duration and a request id. Do not log headers or bodies unless you have removed the secrets and the client's data rules allow it.</p>
<h4>Key rotation with overlap</h4>
<p><span class="term">Rotation</span> means replacing a key with a new one on a schedule or after a leak. Done badly, there is a moment when the old key is dead and the new one is not deployed yet. Done well, both keys work for a while:</p>
<ol>
<li>Create the new key. Old and new are both valid. Many providers allow two active keys for exactly this reason.</li>
<li>Deploy the new key to every caller. Watch that calls succeed.</li>
<li>Revoke the old key. Check for 401 errors, which would reveal a caller you forgot.</li>
</ol>
<p>A client that holds both keys and falls back on a 401 (second code block) makes step 3 safe even if a deploy is late.</p>
<div class="callout warn">After a leak, skip the schedule: revoke the key at once and accept a short outage.</div>
<h4>Failure modes at scale</h4>
<ul>
<li><strong>No total deadline.</strong> The read timeout limits silence between bytes. A server that drips one byte every few seconds can hold a call open for a long time. For big downloads, track the total time yourself.</li>
<li><strong>Threads.</strong> The requests docs do not promise that one Session is safe to share across threads. The careful choice is one Session per thread.</li>
<li><strong>Long fetches.</strong> Save the last cursor as you go, so a failure on page 800 resumes at page 800. Add a page limit so a server bug cannot loop forever.</li>
<li><strong>Success that is not.</strong> Some APIs answer 200 with an error inside the body. Read the API's error format and check for it.</li>
<li><strong>Repeating a POST.</strong> If a POST times out, you do not know if it happened. The next lesson covers idempotency keys, which make a repeat safe.</li>
</ul>
<h4>In front of the client</h4>
<p>The system owner will ask two things: <em>"What will your tool do to our API, and what happens to our key?"</em> Bring a one-page table: each endpoint you call, its verb (ideally all GET, so you can say "read only"), your page size and your highest request rate. State where the key lives (their secret store), who can read it, and show a log sample with no secrets in it. Offer to rehearse a rotation in the test environment and record that zero calls failed. And bring the reconciliation number: "Your dashboard shows 48,210 open shipments. Our fetch returned 48,210." One matching count answers the question "did you get all of our data, and only once" better than any design slide.</p>` }
  ],
  flow: {
    title: 'One paginated API call, start to finish',
    steps: [
      { title: 'Build the request', desc: 'Choose the verb and URL. Put filters in params and data in a JSON body.' },
      { title: 'Add auth', desc: 'Put the API key or token in a header. Never in the URL.' },
      { title: 'Send with a timeout', desc: 'Send through a shared Session with a connect timeout and a read timeout.' },
      { title: 'Check the status', desc: 'raise_for_status turns 4xx and 5xx into errors. Decide per code: fix, ask, wait or retry.' },
      { title: 'Parse safely', desc: 'Decode the JSON, confirm it has the shape you expect, read fields with defaults.' },
      { title: 'Find the next page', desc: 'Look for a next cursor in the body or a next link in the Link header.' },
      { title: 'Repeat or stop', desc: 'Fetch the next page, or stop when there is none. Compare your count with the source total.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Paginated fetch with requests.Session and timeouts (cursor and Link header styles)', code: `import requests

BASE_URL = "https://api.example.com"   # placeholder: use the client's real base URL
TIMEOUT = (3.05, 30)   # (seconds to connect, seconds to wait for data). Always set it.

def fetch_all_orders(session: requests.Session, max_pages: int = 1000) -> list[dict]:
    """Cursor style: each page carries a next_cursor until the last page."""
    orders: list[dict] = []
    params = {"limit": 100}
    for _ in range(max_pages):   # hard stop, so a server bug cannot loop forever
        resp = session.get(BASE_URL + "/v1/orders", params=params, timeout=TIMEOUT)
        resp.raise_for_status()   # turns a 4xx or 5xx answer into an HTTPError
        page = resp.json()
        orders.extend(page.get("items", []))
        cursor = page.get("next_cursor")
        if not cursor:
            return orders         # no cursor means this was the last page
        params = {"limit": 100, "cursor": cursor}
    raise RuntimeError("Stopped after max_pages pages; check the paging logic")

def fetch_all_by_link_header(session: requests.Session, first_url: str) -> list[dict]:
    """Link header style: the server sends the full URL of the next page."""
    items: list[dict] = []
    url = first_url
    while url:
        resp = session.get(url, timeout=TIMEOUT)
        resp.raise_for_status()
        items.extend(resp.json())
        # requests parses the Link header for us into resp.links.
        url = resp.links.get("next", {}).get("url")
    return items

def main() -> None:
    # One Session reuses the same connection and carries shared headers.
    with requests.Session() as session:
        session.headers.update({"Accept": "application/json"})
        try:
            orders = fetch_all_orders(session)
        except requests.exceptions.Timeout:
            print("The API did not answer in time. Try later or raise the read timeout.")
            return
        except requests.exceptions.HTTPError as exc:
            print("The API refused the request with status", exc.response.status_code)
            return
        print("fetched", len(orders), "orders")

if __name__ == "__main__":
    main()` },
    { lang: 'python', title: 'Header-auth client that holds two keys, so rotation causes no downtime', code: `import logging
import requests

log = logging.getLogger("client_api")

class RotatingKeyClient:
    """Sends an API key in a header. Holds two keys so a rotation needs no downtime."""

    def __init__(self, base_url: str, keys: list[str], header: str = "X-API-Key"):
        self._keys = [key for key in keys if key]   # for example [current, next]
        if not self._keys:
            raise ValueError("At least one API key is required")
        self._active = 0
        self._base_url = base_url.rstrip("/")
        self._header = header
        self._session = requests.Session()

    def get(self, path: str, **params) -> dict:
        resp = None
        for _ in range(len(self._keys)):   # try each key at most once
            resp = self._session.get(
                self._base_url + path,
                params=params,
                headers={self._header: self._keys[self._active]},   # key in a header,
                timeout=(3.05, 30),                                 # never in the URL
            )
            if resp.status_code != 401:
                break
            # 401 means "I do not accept this key". During a rotation the old key
            # has just been switched off, so move to the other key and try again.
            self._active = (self._active + 1) % len(self._keys)
            # Log which slot we use, never the key itself.
            log.warning("API key rejected; switching to key slot %d", self._active)
        resp.raise_for_status()
        return resp.json()

# Usage: both keys come from settings (environment variables), not from code.
#   client = RotatingKeyClient(base_url, [settings.api_key, settings.api_key_next])
#   customer = client.get("/v1/customers/42")
#
# Rotation with overlap, step by step:
#   1. Create key B at the provider. Keys A and B both work now.
#   2. Deploy with keys [A, B]. Nothing changes for users.
#   3. Revoke key A. The first call gets a 401, the client switches to B.
#   4. Later, deploy with [B] only. Key A is gone and nobody saw an outage.` },
    { lang: 'python', title: 'Parse JSON safely: check that it is JSON, the right shape, and the right types', code: `import json

class BadResponse(Exception):
    """The API answered, but not with the data shape we expected."""

def parse_customer(raw_text: str) -> dict:
    # 1. Is it JSON at all? A proxy or login page often sends HTML instead.
    try:
        data = json.loads(raw_text)
    except json.JSONDecodeError as exc:
        # Log a short prefix only. The full body may hold client data.
        raise BadResponse("Body is not JSON. It starts with: " + repr(raw_text[:20])) from exc

    # 2. Is it the kind of JSON we expect? Valid JSON can be a list, a number or null.
    if not isinstance(data, dict):
        raise BadResponse("Expected a JSON object, got " + type(data).__name__)

    # 3. Required fields: check that they exist and have the right type.
    customer_id = data.get("id")
    if not isinstance(customer_id, int):
        raise BadResponse("Field 'id' is missing or not a whole number")

    # 4. Optional fields: read with .get, so a missing key is not a crash.
    email = data.get("email")
    if not isinstance(email, str):
        email = ""                    # missing, null or the wrong type
    address = data.get("address")     # may be missing or null
    city = address.get("city", "") if isinstance(address, dict) else ""

    return {"id": customer_id, "email": email.strip().lower(), "city": city}

samples = [
    '{"id": 42, "email": " Ana@Example.com ", "address": {"city": "Pune"}}',
    '{"id": 43, "address": null}',
    '<html><body>502 Bad Gateway</body></html>',
    '[1, 2, 3]',
    '{"id": "44"}',
]
for text in samples:
    try:
        print(parse_customer(text))
    except BadResponse as problem:
        print("rejected:", problem)

# Prints:
# {'id': 42, 'email': 'ana@example.com', 'city': 'Pune'}
# {'id': 43, 'email': '', 'city': ''}
# rejected: Body is not JSON. It starts with: '<html><body>502 Bad '
# rejected: Expected a JSON object, got list
# rejected: Field 'id' is missing or not a whole number` }
  ],
  pitfalls: [
    `Calling without a timeout. <code>requests</code> waits forever by default, and one silent server hangs the whole job. Pass <code>timeout=(connect, read)</code> on every call.`,
    `Reading only the first page. A list API that returns exactly its page size almost always has more. Follow the cursor or the next link to the end, and compare counts.`,
    `Putting the key in the query string. URLs end up in logs and error messages. Send keys in a header.`,
    `Calling <code>resp.json()</code> before checking the status. An error page is often HTML, and you get a confusing JSON error instead of the real cause. Check the status first.`,
    `Retrying a 400, 403 or 422 as it is. The same request will fail the same way. Fix the request or ask for access.`,
    `Trusting the shape of the JSON. A missing field or a <code>null</code> crashes code that indexes directly. Use <code>.get()</code> and check the types you depend on.`
  ],
  quiz: [
    { q: 'A GET call to the client API returns 403. What is the right next step?', options: ['Retry with longer waits until it passes', 'Ask the client to grant that access', 'Send the key in the URL as a fallback', 'Switch the call from GET to POST'], answer: 1, why: '403 means the server knows who you are and has decided you may not do this. Only the client can change that, through their approval process.' },
    { q: 'Why should every call made with requests set a timeout?', options: ['Without one, a call can wait forever', 'Without one, the call is retried forever', 'It makes the server answer more quickly', 'It is required before HTTPS will work'], answer: 0, why: 'requests has no default timeout. If the server never answers, the call never returns and your program hangs.' },
    { q: 'You request /orders?page=1 and get exactly 100 items. The docs say a page holds up to 100. What should you conclude?', options: ['The client has exactly 100 orders in total', 'The API is faulty and has cut off the list', 'There may be more pages, so keep fetching', 'A bigger limit is the only way to get more'], answer: 2, why: 'A full page is a sign that more may follow. You keep going until the API signals the end, for example with an empty page or no next cursor.' },
    { q: 'Why is cursor pagination safer than offset pagination when the list changes while you read it?', options: ['A cursor makes the server send every row in one big response', 'A cursor encrypts the page so that no other caller can read it', 'A cursor lets the caller jump to any page number in any order', 'A cursor marks a fixed place, so rows are not skipped or repeated'], answer: 3, why: 'An offset counts rows from the start, so inserts and deletes shift what "row 200" means. A cursor points at a position in the data itself.' },
    { q: 'Where should an API key travel in a request?', options: ['In the URL path', 'In the query string', 'In a request header', 'In the User-Agent text'], answer: 2, why: 'Headers are much less likely to be stored in logs and error messages than URLs. The User-Agent header is for naming the client software and is widely logged.' },
    { q: 'During a key rotation, why do the old and the new key both work for a while?', options: ['So the provider can bill both keys for the same usage', 'So callers can switch over with no failed requests', 'So twice as many requests fit under the rate limit', 'So the old key can stay as a permanent spare key'], answer: 1, why: 'The overlap gives every caller time to move to the new key before the old one is revoked, so there is no moment when calls fail.' }
  ],
  takeaways: [
    `A request is a verb, a URL, headers and maybe a body. A response is a status code, headers and a body.`,
    `Always set a timeout. Always check the status before you trust the body.`,
    `4xx means fix your side or ask for access. 429 and 5xx mean wait and try again.`,
    `A list API gives you pages. Follow them to the end and prove it with a matching count.`,
    `Keys go in headers, never in URLs or logs.`,
    `Rotate keys with an overlap: add the new key, move every caller, then revoke the old one.`
  ],
  interview: [
    { q: 'What is the difference between a 401 and a 403, and how do you react to each?', a: `<p>401 means the server could not authenticate me: the key or token is missing, wrong or expired. I check the credential, refresh the token, or try the next key if a rotation is under way. 403 means I am authenticated but not allowed to do this. Retrying will not help. I ask the system owner for the permission through their process and never look for a way around the control.</p>` },
    { q: 'Compare offset pagination and cursor pagination.', a: `<p>Offset pagination asks for "rows 200 to 299". It is simple and lets you jump to any page, but deep pages get slow on the server, and if rows are added or removed during the read, items are skipped or repeated. Cursor pagination returns a token that marks a position in an ordered list. You can only go forward, but the read is stable under changes and fast at any depth. For exporting a large or busy list, I prefer cursors.</p>` },
    { q: 'How do you rotate an API key without downtime?', a: `<p>Use an overlap. Create the new key while the old one still works. Deploy the new key to every caller and confirm calls succeed. Then revoke the old key and watch for 401 errors, which would reveal a caller that was missed. A client that holds both keys and falls back on a 401 adds safety. After a leak the priority changes: revoke at once and accept a short outage.</p>` },
    { q: 'What exactly does the timeout in requests control?', a: `<p>It can be one number or a pair. The connect timeout is how long to wait to open the connection. The read timeout is how long to wait for the server to send data, measured between bytes, not across the whole response. So it is not a total deadline: a slow, steady stream can run much longer. With no timeout the call can block forever, so I set both on every call and track total time myself for large downloads.</p>` }
  ],
  checklist: [
    `List every endpoint and verb you will call, and get the client's approval for that list.`,
    `Set a connect timeout and a read timeout on every call.`,
    `Create one Session and reuse it for shared headers and connections.`,
    `Check the status of every response and decide what to do for 401, 403, 404, 429 and 5xx.`,
    `Follow pagination to the last page and compare your count with the source system's total.`,
    `Validate the JSON shape before you use the data.`,
    `Send keys in headers and confirm that no key appears in a URL or a log line.`,
    `Write down the key rotation steps and rehearse them once in a test environment.`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-retries-webhooks — Retries with Backoff & Jitter, and Webhooks  */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-retries-webhooks'] = {
  hook: `Networks fail a little, all the time. A bad retry turns a small hiccup into an outage, and a careless webhook handler refunds the same customer twice.`,
  intro: `<p>When your code calls another system, some calls will fail for reasons that have nothing to do with you: a busy server, a dropped connection, a rate limit. These are <span class="term">transient</span> failures, which means they go away by themselves. The fix is to try again. But <em>how</em> you try again matters a lot.</p>
<p>The first half of this lesson is about retrying well. You learn which errors to retry and which never to retry, how to wait longer after each failure (<span class="term">backoff</span>), why you add randomness to the wait (<span class="term">jitter</span>), when to give up, and how an <span class="term">idempotency key</span> makes it safe to send the same request twice.</p>
<p>The second half is about <span class="term">webhooks</span>. A webhook is an API call in the other direction: instead of you asking a system "anything new?", that system calls your URL when something happens. Now you are the one receiving retries. You must check that each message is real, answer fast, and make sure that the same message arriving twice does not do the work twice.</p>
<p>Both halves are the same idea seen from two sides: on a network, messages can be lost, late, repeated or out of order, and good code expects that.</p>`,
  realLife: {
    title: 'The busy phone line and the parcel at the door',
    body: `<p>You phone a doctor's office and the line is busy. If you redial every second, and so do fifty other people, the line never clears. So you wait a minute, then three, then ten. That is <strong>backoff</strong>. And because everyone waits a slightly different time, you do not all ring at the same instant. That is <strong>jitter</strong>. After five tries you stop and send an email. That is your retry limit.</p>
<p>A webhook is a courier ringing your doorbell. You check the courier's ID before opening (the signature). You refuse a parcel with a label dated last year (the timestamp check). You sign for it quickly and unpack it later (answer fast, process in the background). And if the courier comes back with a parcel that has the same tracking number, you do not pay for it again (idempotent handling).</p>
<p><strong>At a client site:</strong> a retailer runs an order assistant that listens to webhooks from its payment provider. The first handler called a language model before it answered, which took 40 seconds. The provider gave up waiting and sent each event again, so customers received two "your refund is on its way" emails. In the same week the model API had a short outage, and every worker retried at the same fixed interval, which kept the service rate-limited long after the outage ended. The FDE's fix was small: reply with 200 at once, put the event on a queue, store event ids to drop duplicates, and add jitter to the retries. Duplicate emails went to zero.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Two kinds of failure</h4>
<p>Before you retry, ask one question: <em>could the very same request work a moment later?</em></p>
<table><thead><tr><th>Retry these</th><th>Never retry these as they are</th></tr></thead><tbody>
<tr><td>Timeouts and dropped connections</td><td>400 Bad Request: the request is wrong</td></tr>
<tr><td>429 Too Many Requests</td><td>401 and 403: the key or the permission is wrong</td></tr>
<tr><td>500, 502, 503, 504: server trouble</td><td>404 and 422: wrong address or invalid data</td></tr>
</tbody></table>
<p>Sending a broken request five times gives you five failures and wastes the server's time. Fix it, or report it.</p>
<h4>Backoff: wait longer each time</h4>
<p>If a server is struggling, hitting it again at once makes things worse. With <span class="term">exponential backoff</span> you double the wait after each failure: about 1 second, then 2, then 4, then 8. The server gets room to recover.</p>
<h4>Jitter: do not all come back together</h4>
<p>Imagine 500 copies of your program all fail at the same moment. With plain backoff they all wait exactly 1 second and all retry together, then exactly 2 seconds and all retry together. The server is hit by waves. This is called a <span class="term">thundering herd</span>. <span class="term">Jitter</span> means adding randomness to each wait, so the retries spread out.</p>
<h4>Know when to stop</h4>
<p>Set two limits: a maximum number of attempts (say 5) and a total <span class="term">time budget</span> (say 20 seconds). When either runs out, stop and raise a clear error. A user is better served by "the service is busy, try again shortly" than by a screen that spins for ten minutes.</p>
<h4>What is a webhook?</h4>
<div class="compare"><div><h5>Polling</h5><p>You ask every minute: "any new orders?" Most answers are "no". Simple, but slow and wasteful.</p></div><div><h5>Webhook</h5><p>You give the other system a URL. It sends an HTTP POST to that URL the moment an order arrives. Fast, but now you run a server that strangers can reach.</p></div></div>
<p>Because anyone on the internet can send a POST to your URL, you must check that each message really comes from the sender you trust. Senders also retry when your side does not answer in time, so the same message can arrive more than once.</p>
<div class="callout idea">An action is <span class="term">idempotent</span> when doing it twice has the same result as doing it once. "Set status to shipped" is idempotent. "Add 10 to the balance" is not. Retries and webhooks are only safe when the work is idempotent.</div>` },
    { name: 'Intermediate', body: `<h4>The retry recipe</h4>
<p>For attempt number n (starting at 1), compute a ceiling and pick a random wait below it:</p>
<p><code>ceiling = min(cap, base * 2 ** (n - 1))</code> and <code>wait = random between 0 and ceiling</code></p>
<p>Picking from the whole range between zero and the ceiling is known as <span class="term">full jitter</span>. With <code>base = 0.5</code> and <code>cap = 8</code>, the ceilings are 0.5, 1, 2, 4 and 8 seconds. The cap stops the wait from growing without end.</p>
<h4>Respect Retry-After</h4>
<p>With a 429 or a 503, a server may send a <code>Retry-After</code> header. Its value is a number of seconds or a date. It is the server telling you when to come back. Wait at least that long, even if your own backoff says less.</p>
<h4>Idempotency keys make retried writes safe</h4>
<p>A timeout is the hard case. You sent "create payment" and heard nothing. Did it happen? You cannot know. If you send it again, the customer may pay twice. An <span class="term">idempotency key</span> solves this. You create a unique id (a UUID) for the operation and send it in a header, commonly named <code>Idempotency-Key</code>. The server remembers the key with the result. If the same key arrives again, it returns the stored result and does not repeat the work. Use the same key for every retry of one operation and a new key for each new operation. This only works if the API supports it, so check its docs.</p>
<h4>tenacity in brief</h4>
<p>You do not have to write the loop yourself. <code>tenacity</code> is a well-known Python retry library. You put a <code>@retry</code> decorator on a function and describe the policy: what to retry, how to wait, when to stop. The third code block shows it. Write the loop by hand once (first code block) so you know what the library does.</p>
<h4>A webhook handler, step by step</h4>
<ol>
<li><strong>Read the raw body bytes.</strong> Do not parse yet.</li>
<li><strong>Verify the signature.</strong> The sender computes an <span class="term">HMAC</span>: a fingerprint of the message made with a secret that only the two of you know. You compute the same fingerprint and compare. A match proves the message came from the secret holder and was not changed.</li>
<li><strong>Check the timestamp.</strong> Reject messages older than a few minutes.</li>
<li><strong>Check the event id</strong> against a store of ids you have already seen. If it is known, answer 200 and stop.</li>
<li><strong>Put the event on a queue</strong> and answer 2xx at once.</li>
<li><strong>A background worker</strong> does the slow part: database updates, model calls, emails.</li>
</ol>
<div class="callout warn">Compute the signature over the exact bytes you received. If you parse the JSON and turn it back into text, spaces and key order can change, and a real message will fail the check.</div>
<h4>Coming from C#?</h4>
<p>Polly plays the role of <code>tenacity</code>. <code>HMACSHA256</code> matches <code>hmac.new(key, message, hashlib.sha256)</code>, and <code>CryptographicOperations.FixedTimeEquals</code> matches <code>hmac.compare_digest</code>.</p>` },
    { name: 'Expert', body: `<h4>Retry storms and budgets</h4>
<p>Retries multiply across layers. If the web app, your service and the SDK each try three times, one user click can become 27 calls to a provider that is already struggling. Retry in one layer only, and turn off or lower the retries built into the layers under it.</p>
<div class="callout warn">Many SDKs retry by default. Check their settings before you add your own retry layer.</div>
<p>Two more guards help at scale. A <span class="term">retry budget</span> allows retries only up to a share of normal traffic, for example one retry per ten requests. A <span class="term">circuit breaker</span> stops calling for a short time after many failures in a row and fails fast instead.</p>
<p>For model APIs, a 429 often means a per-minute limit on requests or tokens. Backing off is half the answer; lowering your concurrency is the other half.</p>
<h4>Why the compare must be constant-time</h4>
<p>A normal <code>==</code> on strings stops at the first character that differs, so its timing leaks how many leading characters were right. In principle an attacker could learn a valid signature piece by piece. <code>hmac.compare_digest</code> takes the same time wherever the difference is.</p>
<h4>Replay, tolerance and clocks</h4>
<p>A <span class="term">replay</span> is a real, correctly signed message that someone captured and sends again later. The signature is still valid. The defence is to include the send time inside the signed content and reject anything older than a tolerance window; five minutes is a common choice. This needs your server clock to be right. Keep event ids for longer than the sender's own retry period, which can be days, so a late honest retry is still recognised as a duplicate.</p>
<h4>"Exactly once" is built from two parts</h4>
<p>Senders promise <span class="term">at-least-once</span> delivery: every event arrives, maybe more than once. You add idempotent handling, and the effect happens once. The details matter:</p>
<ul>
<li>Two copies can arrive at the same instant. A "check, then insert" in code can let both pass. Let the database decide: a unique key on the event id, and an insert that does nothing on conflict (in PostgreSQL, <code>INSERT ... ON CONFLICT DO NOTHING</code>).</li>
<li>Record the id and queue the work in one transaction. If you mark the event as seen and crash before queueing it, the event is lost for good.</li>
<li>Events that keep failing go to a <span class="term">dead-letter queue</span>: a holding place where a person can inspect them.</li>
<li>Run a regular reconciliation job that asks the sender's API for recent events and fills any gaps.</li>
</ul>
<h4>Out-of-order events</h4>
<p>"Shipped" can arrive before "paid". Do not trust arrival order. Compare a version number or the sender's timestamp with what you have stored and skip older events. Or treat the webhook only as a hint and fetch the current state from the sender's API.</p>
<h4>In front of the client</h4>
<p>The operations lead will ask: <em>"What happens when the model provider is down for ten minutes? And can a customer ever get two refunds?"</em> Bring the retry policy as a small table: which errors, how many attempts, longest wait, total budget, and what the user sees when the budget runs out. Then show evidence from a failure test. Send the same signed event twice and show one effect. Send a tampered event and show the 401. Finish with numbers from the test period: the share of calls that needed a retry, the share that succeeded after one, duplicates received against duplicate effects (the second number should be zero), and the count in the dead-letter queue. A client trusts a system whose failures have been rehearsed.</p>` }
  ],
  flow: {
    title: 'A webhook arrives: from doorbell to done',
    steps: [
      { title: 'Sender signs and sends', desc: 'The sender computes an HMAC over the timestamp and the body with the shared secret, then POSTs to your URL.' },
      { title: 'Read the raw body', desc: 'Your handler takes the exact bytes and the signature and timestamp headers. No parsing yet.' },
      { title: 'Verify the signature', desc: 'Compute the same HMAC and compare with hmac.compare_digest. No match: answer 401 and stop.' },
      { title: 'Check the timestamp', desc: 'If the message is older than the tolerance window, reject it. It may be a replay.' },
      { title: 'Drop duplicates', desc: 'Look up the event id in the seen-event store. Already there: answer 200 and do nothing more.' },
      { title: 'Queue and answer', desc: 'Record the id, put the event on a queue, and reply 2xx within a second or two.' },
      { title: 'Process in the background', desc: 'A worker applies the event if its version is newer than the stored one, and skips it if it is older.' },
      { title: 'Retry outbound calls', desc: 'When the worker calls other APIs, it retries transient errors with backoff, jitter and a time budget.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Retry helper with exponential backoff, full jitter, Retry-After and a time budget', code: `import random
import time

class RetryableError(Exception):
    """A timeout, a 429 or a 5xx: the same request may work a moment later."""
    def __init__(self, message: str, retry_after: float | None = None):
        super().__init__(message)
        self.retry_after = retry_after   # seconds the server asked us to wait

class PermanentError(Exception):
    """Most 4xx answers: the request itself is wrong. Do not retry."""

def call_with_retries(func, max_attempts=5, base=0.5, cap=8.0, budget=20.0):
    start = time.monotonic()
    for attempt in range(1, max_attempts + 1):
        try:
            return func()             # PermanentError is not caught: it fails at once
        except RetryableError as exc:
            if attempt == max_attempts:
                raise                 # out of attempts
            # Exponential backoff: the ceiling doubles each time (0.5, 1, 2, 4 ...).
            ceiling = min(cap, base * 2 ** (attempt - 1))
            # Full jitter: wait a random time between 0 and the ceiling.
            wait = random.uniform(0, ceiling)
            if exc.retry_after is not None:
                wait = max(wait, exc.retry_after)   # the server told us; respect it
            if time.monotonic() - start + wait > budget:
                raise                 # out of time budget: stop now, do not oversleep
            print("attempt", attempt, "failed:", exc, "| waiting", round(wait, 2), "s")
            time.sleep(wait)

# --- a fake flaky API: fails twice, then works ---
calls = {"count": 0}

def flaky_api() -> str:
    calls["count"] += 1
    if calls["count"] == 1:
        raise RetryableError("503 service unavailable")
    if calls["count"] == 2:
        raise RetryableError("429 too many requests", retry_after=0.3)
    return "ok after " + str(calls["count"]) + " calls"

def broken_request() -> str:
    calls["count"] += 1
    raise PermanentError("400 bad request: field 'amount' is missing")

random.seed(7)   # fixed seed so this demo prints the same waits every run
print(call_with_retries(flaky_api, base=0.1))

calls["count"] = 0
try:
    call_with_retries(broken_request)
except PermanentError as exc:
    print("gave up after", calls["count"], "call:", exc)

# Prints:
# attempt 1 failed: 503 service unavailable | waiting 0.03 s
# attempt 2 failed: 429 too many requests | waiting 0.3 s
# ok after 3 calls
# gave up after 1 call: 400 bad request: field 'amount' is missing` },
    { lang: 'python', title: 'Webhook: verify the HMAC signature, reject replays, handle duplicates and late events', code: `import hashlib
import hmac
import json
import time

SECRET = b"demo-secret"   # real one: from the environment, shared with the sender
TOLERANCE = 300           # seconds: reject messages older than 5 minutes

def sign(timestamp: str, body: bytes) -> str:
    # Sign the timestamp together with the exact raw bytes of the body.
    return hmac.new(SECRET, timestamp.encode() + b"." + body, hashlib.sha256).hexdigest()

def is_authentic(timestamp: str, body: bytes, signature: str) -> bool:
    try:
        sent_at = int(timestamp)
    except ValueError:
        return False
    if abs(time.time() - sent_at) > TOLERANCE:
        return False       # too old: may be a replay of a captured message
    expected = sign(timestamp, body)
    # compare_digest takes the same time wherever the first difference is,
    # so an attacker cannot guess the signature one character at a time.
    return hmac.compare_digest(expected.encode(), signature.encode())

seen_events: set[str] = set()         # production: a table with a unique event id
order_versions: dict[str, int] = {}   # newest version applied, per order
work_queue: list[dict] = []           # production: a real queue plus a worker

def handle_webhook(timestamp: str, body: bytes, signature: str) -> int:
    if not is_authentic(timestamp, body, signature):
        return 401                    # not from the sender we trust
    event = json.loads(body)          # parse only after the check passed
    if event["id"] in seen_events:
        return 200                    # duplicate delivery: say thanks, do nothing
    seen_events.add(event["id"])
    order, version = event["order_id"], event["version"]
    if version > order_versions.get(order, 0):   # skip late, out-of-order events
        order_versions[order] = version
        work_queue.append(event)      # slow work happens later, in the background
    return 200                        # answer fast

def deliver(event: dict, age: int = 0, tamper: bool = False) -> int:
    # Plays the sender: signs the event and calls our handler.
    body = json.dumps(event).encode()
    timestamp = str(int(time.time()) - age)
    signature = sign(timestamp, body)
    if tamper:
        body = body.replace(b"shipped", b"refunded")
    return handle_webhook(timestamp, body, signature)

shipped = {"id": "evt_2", "order_id": "A1", "version": 2, "status": "shipped"}
paid = {"id": "evt_1", "order_id": "A1", "version": 1, "status": "paid"}
print(deliver(shipped))                 # 200  accepted and queued
print(deliver(shipped))                 # 200  duplicate, ignored
print(deliver(paid))                    # 200  arrived late, older version, skipped
print(deliver(shipped, tamper=True))    # 401  body changed after signing
print(deliver(shipped, age=3600))       # 401  one hour old, outside the tolerance
print(len(work_queue), order_versions)  # 1 {'A1': 2}` },
    { lang: 'python', title: 'The same retry policy with the tenacity library', code: `# pip install tenacity requests
import requests
from tenacity import (
    retry,
    retry_if_exception_type,
    stop_after_attempt,
    stop_after_delay,
    wait_random_exponential,
)

class RetryableStatus(Exception):
    """Raised for answers that are worth another try: 429 and 5xx."""

@retry(
    # What to retry: network trouble and the statuses we mark as retryable.
    retry=retry_if_exception_type(
        (requests.exceptions.Timeout, requests.exceptions.ConnectionError, RetryableStatus)
    ),
    # How to wait: exponential backoff with full jitter, never more than 8 seconds.
    wait=wait_random_exponential(multiplier=0.5, max=8),
    # When to stop: after 5 attempts OR once 20 seconds have passed.
    stop=(stop_after_attempt(5) | stop_after_delay(20)),
    # When retries run out, raise the real error and not tenacity's RetryError.
    reraise=True,
)
def get_order(session: requests.Session, order_id: str) -> dict:
    resp = session.get(
        "https://api.example.com/v1/orders/" + order_id,   # placeholder URL
        timeout=(3.05, 10),
    )
    if resp.status_code == 429 or resp.status_code >= 500:
        raise RetryableStatus("status " + str(resp.status_code))
    resp.raise_for_status()   # other 4xx: an HTTPError, which is not retried
    return resp.json()

# This short version does not read the Retry-After header.
# If the API sends one, pass tenacity a custom wait function that honours it.` }
  ],
  pitfalls: [
    `Retrying every error. A 400, 401, 403 or 422 fails the same way each time. Sort errors into "retry" and "do not retry" in one place in your code.`,
    `Backoff without jitter. All clients wait the same time and return in waves. Pick a random wait under the ceiling.`,
    `No limit on attempts or total time. A call that retries for ten minutes holds a user, a thread and a queue slot. Set a maximum number of attempts and a time budget.`,
    `Retrying a write without an idempotency key. If the first try did succeed, the retry creates a second payment or a second ticket.`,
    `Checking the signature with <code>==</code>, or on JSON you parsed and rebuilt. Use <code>hmac.compare_digest</code> on a signature computed from the raw bytes.`,
    `Doing slow work before answering a webhook. The sender times out and sends the event again, and you process it twice. Answer first, work later.`
  ],
  quiz: [
    { q: 'Which response should a client retry automatically?', options: ['400 Bad Request', '503 Service Unavailable', '403 Forbidden', '422 Unprocessable Content'], answer: 1, why: 'A 503 is a server-side, usually short-lived problem, so the same request may work soon. The other three will fail the same way until the request or the permission changes.' },
    { q: 'Why add jitter to exponential backoff?', options: ['So each client waits less time in total than before', 'So the server can tell the retrying clients apart', 'So many clients do not all retry at the same moment', 'So retries arrive in the same order as first sent'], answer: 2, why: 'Without randomness, clients that failed together retry together and hit the server in waves. Jitter spreads the retries out.' },
    { q: 'A POST that creates a payment times out. Why is a blind retry dangerous?', options: ['The first request may have worked, so a retry pays twice', 'The server blocks any client that sends a request twice', 'A timeout means the key has expired and must be rotated', 'A POST cannot be sent again over the same connection'], answer: 0, why: 'A timeout tells you nothing about whether the server did the work. Without an idempotency key, a second POST can create a second payment.' },
    { q: 'Why check a webhook signature with hmac.compare_digest and not with ==?', options: ['It also checks that the timestamp is recent enough', 'It hashes the body again with a stronger algorithm', 'It can compare bytes, which == is not able to do', 'Its run time does not reveal where the values differ'], answer: 3, why: 'A normal comparison stops at the first difference, so its timing leaks information. compare_digest takes the same time wherever the difference is.' },
    { q: 'The same webhook event, with the same event id, arrives a second time. What should the handler do?', options: ['Return 500 so that the sender stops sending it', 'Process it again in case the first run failed', 'Return 200 and skip the work the second time', 'Return 401 because it must be a replay attack'], answer: 2, why: 'Senders deliver at least once, so honest duplicates are normal. Acknowledge with 200 so the sender stops, and do not repeat the effect.' },
    { q: 'What does the timestamp check add on top of the signature check?', options: ['It proves the message came from the real sender', 'It keeps events in the order they were created', 'It removes the need to store ids of seen events', 'It blocks an old, validly signed message sent again'], answer: 3, why: 'A captured message keeps its valid signature forever. Rejecting messages outside a short time window limits how long a copy can be reused.' }
  ],
  takeaways: [
    `Retry timeouts, 429 and 5xx. Do not retry most 4xx answers; fix the request.`,
    `Wait longer after each failure, add random jitter, and stop at a maximum number of attempts and a time budget.`,
    `If the server sends <code>Retry-After</code>, wait at least that long.`,
    `An idempotency key lets you repeat a write without repeating its effect.`,
    `For webhooks: verify the HMAC on the raw body with a constant-time compare, and reject old timestamps.`,
    `Answer webhooks fast, do the work in the background, and expect duplicates and out-of-order events.`
  ],
  interview: [
    { q: 'Design a retry policy for calls to a model API from a batch job.', a: `<p>I retry only timeouts, connection errors, 429 and 5xx. Other 4xx errors fail at once with a clear message. I use exponential backoff with full jitter, for example a base of half a second and a cap of some seconds, with a maximum number of attempts and a total time budget per item. I respect <code>Retry-After</code>. I retry in one layer only and check what the SDK already does, so attempts do not multiply. On repeated 429s I also lower concurrency. Items that still fail are recorded for a later pass, so the batch finishes.</p>` },
    { q: 'What is jitter and what problem does it solve?', a: `<p>Jitter is randomness added to the retry wait. Without it, clients that failed at the same moment come back at the same moments, in waves, and can keep a recovering server overloaded. That is the thundering herd problem. With full jitter each client waits a random time between zero and the exponential ceiling, which spreads the load evenly.</p>` },
    { q: 'How do you make a webhook endpoint safe against forged, replayed and duplicate messages?', a: `<p>Forged: verify an HMAC signature computed over the raw body and the timestamp with the shared secret, using a constant-time compare. Replayed: reject messages whose signed timestamp is outside a short tolerance window. Duplicate: store each event id under a unique key and skip ids already seen. I answer 2xx quickly and process in a background worker, and I handle out-of-order events with a version check or by fetching current state.</p>` },
    { q: 'A request to create a payment timed out. What do you do?', a: `<p>I do not know whether it happened, so I must not send a plain second POST. If the API supports idempotency keys, I retry with the same key and the server returns the first result or performs the work once. If it does not, I query the API for the payment, using a reference I attached to the request, and only create it again if it is truly missing.</p>` },
    { q: 'Can you get exactly-once delivery of events?', a: `<p>Not from the network. A sender cannot tell a lost message from a lost acknowledgement, so reliable senders deliver at least once. You get an exactly-once effect by making the receiver idempotent: a unique constraint on the event id, with the id recorded in the same transaction as the work or the queue insert. A reconciliation job covers events that never arrived.</p>` }
  ],
  checklist: [
    `Classify every error as retryable or permanent in one place in the code.`,
    `Use exponential backoff with full jitter, a maximum number of attempts and a total time budget.`,
    `Honour the <code>Retry-After</code> header when the server sends it.`,
    `Check which layers already retry (SDK, HTTP client, queue) and keep retries in one layer.`,
    `Send an idempotency key with every write you may retry, where the API supports it.`,
    `Verify each webhook signature over the raw body with <code>hmac.compare_digest</code>.`,
    `Reject webhooks whose timestamp is outside the tolerance window.`,
    `Store event ids under a unique key and skip duplicates.`,
    `Answer webhooks with 2xx at once and do slow work in a background worker.`,
    `Test with a repeated event, a tampered event and events sent out of order.`
  ]
};

