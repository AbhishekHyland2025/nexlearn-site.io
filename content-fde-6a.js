// NexLearn content - Forward Deployed Engineering, section: Cloud & DevOps (file 6a)
// Lessons: fde-fastapi, fde-docker, fde-cicd, fde-kubernetes
window.CONTENT = window.CONTENT || {};

/* ------------------------------------------------------------------ */
/* fde-fastapi                                                         */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-fastapi'] = {
  hook: `Your model call works in a notebook. The client needs it behind a door that checks who is knocking, answers word by word, and does not fall over when two hundred people knock at once.`,
  intro: `<p><span class="term">FastAPI</span> is a Python library for building web APIs. An <span class="term">API</span> (application programming interface) is a set of web addresses that other programs call to get work done. FastAPI is built on two other libraries: <span class="term">Starlette</span>, which handles the web plumbing, and <span class="term">Pydantic</span>, which checks that data has the right shape.</p>
<p>Why is it the usual choice for AI back ends? Three reasons. The AI libraries are in Python, so your API can call them directly. Model calls are slow and mostly waiting, and FastAPI is built around <span class="term">async</span> code, which lets one process wait on many calls at once. And you describe your data with normal Python type hints, and FastAPI turns those into input checks and live documentation with no extra work.</p>
<p>In this lesson you build the four things every client-facing AI service needs: a typed endpoint, a streaming endpoint that sends model text as it is written, an auth check, and a rate limit. You also add the small parts that operations teams ask for on day one: a health endpoint, CORS, shared clients and clean error replies.</p>
<p>If you come from ASP.NET Core, most of this will feel familiar. The names change. The ideas do not. There is one big difference in how async behaves, and we spend real time on it.</p>`,
  realLife: {
    title: 'The reception desk of a busy clinic',
    body: `<p>Think of a clinic with one very good receptionist. Each visitor fills in a form. If a box is empty, the form goes straight back (that is validation). The receptionist checks the visitor's card (auth). Nobody may come to the desk more than a few times an hour (rate limit). And the receptionist never stands waiting outside a doctor's door. They pass the note in, go back to the desk, and serve the next person until the doctor calls (async). One receptionist can serve a full waiting room this way. But if they ever stand still and wait for one doctor, the whole queue stops.</p>
<p><strong>At a client site:</strong> an insurer's pilot assistant answered claims questions for forty staff. It was fine in the demo. On the first busy Monday it froze for everyone, several times an hour. The cause was one line: inside an <code>async</code> endpoint, the code called the model with a blocking client. While one long answer was being written, no other request could move. The forward deployed engineer swapped in the async client, added a streaming endpoint so staff saw words within a second, and put a per-user rate limit in front. Same model, same hardware. The freezes stopped, and the team had a chart of response times to show the client's IT lead.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>What the API does for an AI system</h4>
<p>The model is the brain. The API is the front door. Web pages, mobile apps and other systems never talk to the model directly. They call your API, and your API decides who may come in, what they may ask, and what goes back.</p>
<h4>Path operations</h4>
<p>A <span class="term">path operation</span> is one address plus one HTTP method, joined to one Python function. You write a normal function and put a line above it, called a <span class="term">decorator</span>, that says when to run it:</p>
<ul>
<li><code>@app.get("/healthz")</code> runs the function when someone sends a GET to <code>/healthz</code>.</li>
<li><code>@app.post("/v1/ask")</code> runs it when someone sends a POST to <code>/v1/ask</code>.</li>
</ul>
<h4>Pydantic models: forms with rules</h4>
<p>A <span class="term">Pydantic model</span> is a small class that describes the shape of data: the field names, their types and their limits. You write one for the request and one for the response. If a caller sends a question that is empty or a number where text should be, FastAPI replies with a clear 422 error before your code runs. You do not write that check yourself.</p>
<h4>Dependency injection</h4>
<p>A <span class="term">dependency</span> is a function that FastAPI runs for you before your endpoint, and whose result it hands to you. You ask for it in the function's parameter list with <code>Depends(...)</code>. Checking an API key is the classic case: write the check once, then ask for it on every endpoint that needs it.</p>
<h4>Free documentation</h4>
<p>Because FastAPI knows your paths and your models, it builds an interactive documentation page at <code>/docs</code>. A client's developers can read it and try calls from the browser.</p>
<h4>Coming from ASP.NET Core?</h4>
<table><thead><tr><th>ASP.NET Core</th><th>FastAPI</th></tr></thead><tbody>
<tr><td>Controller action or <code>app.MapPost</code></td><td>Function with <code>@app.post(...)</code></td></tr>
<tr><td>DTO class with validation attributes</td><td>Pydantic model with <code>Field(...)</code></td></tr>
<tr><td>Services registered in the container</td><td><code>Depends(...)</code> in the parameter list</td></tr>
<tr><td><code>[Authorize]</code> and an auth handler</td><td>A security dependency</td></tr>
<tr><td>Middleware pipeline</td><td><code>app.add_middleware(...)</code></td></tr>
<tr><td>Hosted services and start-up code</td><td>The <code>lifespan</code> function</td></tr>
<tr><td>Kestrel</td><td>uvicorn</td></tr>
<tr><td><code>IAsyncEnumerable</code> streaming</td><td>Async generator and <code>StreamingResponse</code></td></tr>
<tr><td>Rate limiter middleware</td><td>slowapi</td></tr>
</tbody></table>
<div class="callout tip">Python type hints do nothing at run time on their own. FastAPI and Pydantic read them and enforce them at the edge of your API. Inside your own functions they are still only hints, so run a type checker such as mypy in your build.</div>` },
    { name: 'Intermediate', body: `<h4>Async and the one rule you must not break</h4>
<p>A FastAPI process runs an <span class="term">event loop</span>: one thread that moves between many requests. When your code reaches <code>await</code>, it tells the loop "I am waiting, go and serve someone else". That is how one process holds hundreds of open model calls.</p>
<p>The rule: <strong>never block the loop</strong>. A blocking call is one that waits without <code>await</code>, such as <code>time.sleep</code>, <code>requests.get</code> or a non-async SDK client. While it waits, every other request in that process waits too.</p>
<ul>
<li>Endpoint is <code>async def</code>: only call things you can <code>await</code> (<code>httpx.AsyncClient</code>, the async client of your model SDK).</li>
<li>Library has no async version: write the endpoint as plain <code>def</code>. FastAPI then runs it in a pool of threads, so the loop stays free.</li>
<li>Heavy CPU work (parsing a large PDF, embedding on the CPU): send it to a thread with <code>asyncio.to_thread</code> or, better, to a separate worker with a queue.</li>
</ul>
<div class="callout warn">Coming from C#? In ASP.NET Core, a blocking call wastes one thread from a pool and other requests go on. In Python, a blocking call inside <code>async def</code> stops the only loop. The same mistake hurts much more here.</div>
<h4>Streaming with server-sent events</h4>
<p><span class="term">Server-sent events (SSE)</span> is a simple way for a server to keep one HTTP response open and push text messages down it. Each message is a few lines of text ending with a blank line, and the response has the type <code>text/event-stream</code>. In FastAPI you write an <span class="term">async generator</span> (a function that uses <code>yield</code> to hand out values one at a time) and wrap it in <code>StreamingResponse</code>. This works on every FastAPI version. Newer versions also ship a built-in <code>EventSourceResponse</code> helper that builds the frames and sends keep-alive pings for you; check the current docs.</p>
<h4>Auth as a dependency</h4>
<p>For service-to-service calls, an API key in a header is common. For user calls, a <span class="term">bearer token</span> (usually a signed token called a JWT, issued by the client's login system) is common. Either way, write one dependency that reads the header, checks it, and raises <code>HTTPException(401)</code> when it is wrong. Add it to one endpoint, or to a whole group with <code>APIRouter(dependencies=[Depends(...)])</code>.</p>
<h4>Rate limiting with slowapi</h4>
<p><span class="term">slowapi</span> is a small rate-limiting library for FastAPI. It has three parts: a <code>Limiter</code> object, a <span class="term">key function</span> that says who the caller is (IP address, API key, user id), and a decorator such as <code>@limiter.limit("10/minute")</code>. Over the limit, the caller gets a 429 reply. Two rules from its docs: the endpoint must take a <code>request: Request</code> parameter, and the route decorator goes above the limit decorator.</p>
<h4>The small parts operations will ask for</h4>
<ul>
<li><strong>Health endpoint:</strong> a cheap <code>/healthz</code> that says the process is up. No auth, no model call.</li>
<li><strong>CORS:</strong> the browser rule about which web sites may call your API. List the exact origins.</li>
<li><strong>Lifespan:</strong> code that runs once at start and once at stop. Create shared HTTP and model clients here.</li>
<li><strong>Error handlers:</strong> turn your own exception types into clean JSON replies.</li>
<li><strong>uvicorn:</strong> the server that runs the app: <code>uvicorn main:app --host 0.0.0.0 --port 8000</code>.</li>
</ul>` },
    { name: 'Expert', body: `<h4>Processes, workers and shared state</h4>
<p>One uvicorn process has one event loop. To use more CPU cores you run more processes, with <code>--workers</code> or, in containers, with more copies of the container. Each process has its own memory. So anything you keep in memory (rate-limit counts, a cache, a session) is per process, and callers will see different answers depending on which process they hit. Keep shared state outside: point slowapi at Redis with <code>storage_uri</code>, and keep caches in Redis too.</p>
<h4>Streaming failure modes</h4>
<ul>
<li><strong>The status code is already sent.</strong> Once the first byte goes out, the reply is a 200. If the model fails halfway, you cannot switch to a 500. Send an <code>error</code> event inside the stream and make the front end handle it.</li>
<li><strong>The client leaves.</strong> If the user closes the tab, stop reading from the model, or you pay for text nobody sees. Check <code>request.is_disconnected()</code> and close the upstream stream.</li>
<li><strong>Proxies buffer.</strong> Load balancers and gateways may hold the response until it is complete, which defeats streaming. They may also cut connections that are silent too long. Ask the client's network team to switch buffering off for this path, raise the idle timeout, and send a comment line as a heartbeat during long pauses.</li>
<li><strong>Browser limits.</strong> The browser's built-in <code>EventSource</code> can only send GET requests. For a POST with a body, the front end reads the stream with <code>fetch</code>.</li>
</ul>
<h4>Rate limits for model traffic</h4>
<p>Counting requests is a start, but model cost is in <span class="term">tokens</span>, the small pieces of text a model reads and writes. One request can cost a hundred times more than another. slowapi counts requests. For a token budget per tenant, keep your own counter in Redis and check it in a dependency. Choose the key with care: behind a proxy, every caller appears to have the proxy's IP unless forwarded headers are set up and trusted. Prefer the authenticated identity as the key.</p>
<h4>Auth depth</h4>
<p>Compare keys with <code>secrets.compare_digest</code> so a wrong key takes the same time as a right one. Store only hashes of client keys. For JWTs, verify the signature against the client's identity provider, and check expiry, issuer and audience. Never log a key or a token. Prefer dependencies over middleware for auth: they show up in the API docs, they are typed, and tests can swap them with <code>app.dependency_overrides</code>.</p>
<h4>Protect the upstream</h4>
<p>Set a timeout on every model call. Cap how many calls run at once with an <code>asyncio.Semaphore</code>, so a burst queues briefly instead of tripping the provider's own limit for every user.</p>
<h4>In front of the client</h4>
<p>The questions you will get: "Who can call this?", "What happens when two hundred people use it at once?" and "What does a user see when the model is down?". Bring evidence, not adjectives:</p>
<ul>
<li>The <code>/docs</code> page, showing every endpoint and which ones need a key.</li>
<li>A load test: time to first token and full response time at the 50th and 95th percentile, at the user count they expect.</li>
<li>A demo of the 401, the 429 and the error event in the stream.</li>
<li>The limits table: per-user requests per minute, and how it maps to their provider quota.</li>
</ul>
<div class="callout idea">"Time to first token" is the number users feel. A streamed answer that starts in one second feels faster than a full answer that arrives in six, even when the total time is the same.</div>` }
  ],
  flow: {
    title: 'One streamed request through the API',
    steps: [
      { title: 'Request arrives', desc: 'uvicorn accepts the connection and hands the request to the FastAPI app. Middleware such as CORS runs first.' },
      { title: 'Rate limit check', desc: 'slowapi builds a key for the caller and counts the request. Over the limit, the caller gets a 429 and nothing else runs.' },
      { title: 'Auth dependency', desc: 'The dependency reads the key or token from the header. Missing or wrong means a 401 before your endpoint runs.' },
      { title: 'Validate the body', desc: 'Pydantic checks the JSON against the request model. A bad shape gets a 422 with the exact field that failed.' },
      { title: 'Call the model with await', desc: 'The endpoint opens a streaming call to the model using a shared async client. The loop is free while it waits.' },
      { title: 'Yield SSE events', desc: 'An async generator wraps each piece of text in an SSE message and StreamingResponse sends it at once.' },
      { title: 'Finish or fail in-stream', desc: 'A done event closes the stream. If the model fails midway, an error event is sent, because the 200 status has already gone.' }
    ]
  },
  code: [
    { lang: 'python', title: 'A typed endpoint with an API-key dependency, lifespan, CORS and an error handler', code: `# pip install "fastapi[standard]" httpx      (save this file as main.py)
import os
import secrets
from contextlib import asynccontextmanager

import httpx
from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import APIKeyHeader
from pydantic import BaseModel, Field

MODEL = "your-model-name"  # take a current name from your provider's docs
SERVICE_KEY = os.environ["SERVICE_API_KEY"]  # stop at start-up if it is missing


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Runs once at start-up: build shared clients here, not per request.
    app.state.http = httpx.AsyncClient(timeout=30.0)
    yield
    await app.state.http.aclose()  # runs once at shutdown


app = FastAPI(title="Claims assistant API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://portal.example.com"],  # exact origins, not "*"
    allow_methods=["GET", "POST"],
    allow_headers=["X-API-Key", "Content-Type"],
)

api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)


async def require_api_key(key: str | None = Depends(api_key_header)) -> str:
    # compare_digest takes the same time for a right and a wrong key.
    if key is None or not secrets.compare_digest(key.encode(), SERVICE_KEY.encode()):
        raise HTTPException(status_code=401, detail="Missing or wrong API key")
    return "service-client"


class AskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=4000)
    max_tokens: int = Field(default=300, ge=1, le=2000)


class AskResponse(BaseModel):
    answer: str
    model: str


class UpstreamError(Exception):
    """Raise this when the model provider fails or times out."""


@app.exception_handler(UpstreamError)
async def upstream_handler(request: Request, exc: UpstreamError) -> JSONResponse:
    return JSONResponse(status_code=502, content={"error": "model_unavailable"})


@app.get("/healthz")
async def healthz() -> dict[str, str]:
    return {"status": "ok"}  # no auth, no model call: only "the process is up"


@app.post("/v1/ask", response_model=AskResponse)
async def ask(body: AskRequest, caller: str = Depends(require_api_key)) -> AskResponse:
    # A real app awaits the model here and raises UpstreamError when it fails.
    return AskResponse(answer="You asked: " + body.question, model=MODEL)

# Run it:  uvicorn main:app --host 0.0.0.0 --port 8000` },
    { lang: 'python', title: 'SSE streaming of model tokens with an async generator and StreamingResponse', code: `import asyncio
import json
from collections.abc import AsyncIterator

from fastapi import FastAPI, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

app = FastAPI()


class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=4000)


async def model_tokens(question: str) -> AsyncIterator[str]:
    # Stand-in for a real provider stream. With an async SDK you would loop
    # over the provider's stream with "async for" and yield each piece of text.
    for word in ("Your", " claim", " is", " being", " reviewed", "."):
        await asyncio.sleep(0.05)  # await hands the loop to other requests
        yield word


def sse(event: str, data: dict) -> str:
    # One SSE message: an event line, a data line, then a blank line.
    # json.dumps escapes any newline inside the text, which keeps the frame valid.
    return "event: " + event + "\\ndata: " + json.dumps(data) + "\\n\\n"


async def event_stream(request: Request, question: str) -> AsyncIterator[str]:
    try:
        async for token in model_tokens(question):
            if await request.is_disconnected():
                break  # the user closed the tab: stop paying for tokens
            yield sse("token", {"text": token})
        yield sse("done", {})
    except Exception:
        # The 200 status has already been sent, so we cannot change it now.
        # Tell the client inside the stream instead (and log the real error).
        yield sse("error", {"message": "stream failed"})


@app.post("/v1/chat/stream")
async def chat_stream(body: ChatRequest, request: Request) -> StreamingResponse:
    return StreamingResponse(
        event_stream(request, body.question),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",  # asks nginx-style proxies not to buffer
        },
    )

# Each message on the wire looks like this (then one blank line):
#   event: token
#   data: {"text": " claim"}
# Try it with curl -N (no buffering), a POST and a JSON body with "question".` },
    { lang: 'python', title: 'Rate limiting with slowapi: limiter, key function and decorator', code: `# pip install slowapi
import hashlib
import os

from fastapi import FastAPI, Request
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from slowapi.util import get_remote_address


def client_key(request: Request) -> str:
    # The key function answers "who is this caller?".
    # Use the API key when there is one, else fall back to the IP address.
    # We hash the key so the raw secret is never stored in the limiter.
    api_key = request.headers.get("X-API-Key")
    if api_key:
        return "key:" + hashlib.sha256(api_key.encode()).hexdigest()[:16]
    return "ip:" + get_remote_address(request)


limiter = Limiter(
    key_func=client_key,
    default_limits=["120/minute"],  # applies to every route without its own limit
    # "memory://" counts inside this one process. With several workers or
    # containers, point this at Redis, for example redis://redis:6379/0
    storage_uri=os.environ.get("RATE_LIMIT_STORAGE", "memory://"),
)

app = FastAPI()
app.state.limiter = limiter  # slowapi looks for the limiter here
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)  # sends the 429
app.add_middleware(SlowAPIMiddleware)  # needed for default_limits to apply


# The route decorator goes ABOVE the limit decorator,
# and the function must take "request: Request".
@app.post("/v1/ask")
@limiter.limit("10/minute")
async def ask(request: Request) -> dict[str, str]:
    return {"answer": "..."}


@app.get("/healthz")
@limiter.exempt  # health probes must never be rate limited
def healthz(request: Request) -> dict[str, str]:
    return {"status": "ok"}` }
  ],
  pitfalls: [
    `Calling a blocking client (<code>requests</code>, a non-async SDK, <code>time.sleep</code>) inside <code>async def</code>. It freezes every request in that process. Use an async client, or write the endpoint as plain <code>def</code>.`,
    `Creating a new HTTP or model client on every request. Connections are never reused and the API gets slow under load. Create clients once in <code>lifespan</code>.`,
    `Keeping rate-limit counts in memory while running several workers or containers. Each process counts on its own, so the real limit is many times what you set. Use Redis storage.`,
    `Setting CORS to allow every origin together with credentials "to make it work". List the exact front-end origins the client uses.`,
    `Expecting an HTTP error status after a stream has started. The 200 has already gone, so send an error event in the stream and handle it in the front end.`,
    `Putting a model call or a database call inside the health endpoint. A slow provider then makes the platform restart a healthy service.`
  ],
  quiz: [
    { q: 'Inside an <code>async def</code> endpoint, a developer calls the model with a blocking (non-async) client. What happens under load?', options: ['FastAPI moves the call to a thread pool by itself, so nothing changes', 'All other requests in that process wait until the call returns', 'Only that one request becomes slow while the others carry on as before', 'Python raises an error because blocking calls are not allowed in async code'], answer: 1, why: 'A blocking call inside async def holds the single event loop, so nothing else in that process can move. Only plain def endpoints are sent to the thread pool.' },
    { q: 'A model stream fails after the first few tokens have been sent to the browser. How should the API report this?', options: ['Change the response status code to 500 at that moment', 'Send an error event inside the stream', 'Raise HTTPException so FastAPI returns a 502 error page', 'Close the connection silently and let the browser retry it'], answer: 1, why: 'The status line was sent with the first byte, so it cannot change. The stream itself must carry the error so the front end can show it.' },
    { q: 'You run four uvicorn workers and set slowapi to "10/minute" with the default in-memory storage. What is the real limit a caller can reach?', options: ['About 40 per minute, because each worker keeps its own count', 'Exactly 10 per minute, because the workers share memory', 'About 2 or 3 per minute, because the limit is split across workers', 'No limit at all, because in-memory storage is off with workers'], answer: 0, why: 'Each worker process has its own memory and its own counter. A shared store such as Redis is needed for one true count.' },
    { q: 'Why is a dependency usually a better place for auth than a middleware in FastAPI?', options: ['Middleware cannot read request headers, so it cannot see the key at all', 'It is typed, shows in the API docs, and tests can override it', 'Dependencies run before the server accepts the network connection', 'Middleware only runs on GET requests, so POST calls would skip it'], answer: 1, why: 'A dependency is declared per route or router, appears in the OpenAPI docs, and can be swapped in tests. Middleware can read headers and runs for all methods, but has none of those benefits.' },
    { q: 'What should the lifespan function be used for?', options: ['Checking the API key of each caller before the endpoint runs', 'Creating shared clients once at start and closing them at stop', 'Validating each request body against the Pydantic model', 'Restarting the worker process when a request takes too long'], answer: 1, why: 'Lifespan code runs once when the app starts and once when it stops, which is the right place to create and close shared HTTP, model and database clients.' },
    { q: 'A caller sends <code>{"question": ""}</code> to an endpoint whose model says <code>question: str = Field(min_length=1)</code>. What does the caller get?', options: ['A 200 reply with an empty answer, since the field is present', 'A 401 reply, because bad input is treated as a failed login', 'A 422 reply that names the field and the rule that failed', 'A 500 reply, because the endpoint code crashes on empty text'], answer: 2, why: 'Pydantic validates the body before the endpoint runs. FastAPI turns a validation failure into a 422 response that points at the failing field.' }
  ],
  takeaways: [
    `FastAPI = Starlette for the web plumbing plus Pydantic for data checks, with type hints driving validation and the <code>/docs</code> page.`,
    `Never block the event loop. In <code>async def</code>, only call things you can <code>await</code>; use plain <code>def</code> for blocking libraries.`,
    `SSE streaming is an async generator that yields text frames, wrapped in <code>StreamingResponse</code> with type <code>text/event-stream</code>.`,
    `Write auth once as a dependency and attach it to endpoints or whole routers.`,
    `slowapi needs a limiter, a key function and a decorator, and shared storage such as Redis once you run more than one process.`,
    `Create shared clients in <code>lifespan</code>, keep the health endpoint cheap, and report mid-stream failures inside the stream.`
  ],
  interview: [
    { q: 'When would you write a FastAPI endpoint as <code>def</code> instead of <code>async def</code>?', a: `<p>When the work inside it uses a blocking library with no async version. FastAPI runs plain <code>def</code> endpoints in a thread pool, so the event loop stays free. In an <code>async def</code> endpoint the same blocking call would stall every other request in the process. If everything I call can be awaited, I use <code>async def</code>.</p>` },
    { q: 'How do you stream model output to a browser, and what can go wrong?', a: `<p>I return a <code>StreamingResponse</code> with media type <code>text/event-stream</code> around an async generator that yields one SSE message per piece of text. Things that go wrong: a proxy buffers the response, an idle timeout cuts a slow stream, the user leaves and I keep paying for tokens, and the model fails after the 200 has gone. So I ask for buffering to be turned off on that path, send heartbeats, check for disconnects, and send an error event inside the stream.</p>` },
    { q: 'How would you rate limit an LLM API fairly across tenants?', a: `<p>I key the limit on the authenticated tenant or user, not on the IP address, because many users share one IP behind a proxy. I keep the counts in Redis so all processes share them. Requests per minute protects the service, but cost is in tokens, so I add a token budget per tenant checked in a dependency. Over the limit, callers get a 429 with a hint about when to retry.</p>` },
    { q: 'What is the difference between dependency injection in FastAPI and in ASP.NET Core?', a: `<p>ASP.NET Core has a container: you register services with a lifetime at start-up and they arrive through constructors. FastAPI has no container. A dependency is just a function named in <code>Depends</code> in the endpoint's parameters. FastAPI calls it per request, caches the result within that request, and supports clean-up with <code>yield</code>. Long-lived objects such as HTTP clients are created in <code>lifespan</code> and handed out by a small dependency.</p>` }
  ],
  checklist: [
    `Define a Pydantic request and response model for every endpoint`,
    `Check that no blocking call sits inside an async endpoint`,
    `Create shared HTTP and model clients once in the lifespan function`,
    `Protect every non-health endpoint with an auth dependency`,
    `Set rate limits per caller and store the counts in Redis`,
    `Add a cheap health endpoint with no auth and no model call`,
    `List exact CORS origins agreed with the client`,
    `Send an error event when a stream fails midway and handle it in the front end`,
    `Set a timeout on every call to the model provider`,
    `Load test and record time to first token and 95th percentile latency`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-docker                                                          */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-docker'] = {
  hook: `"It works on my laptop" is not something you can hand to a client. A container image is: your app, its exact libraries and its start command, sealed in one box that runs the same everywhere.`,
  intro: `<p><span class="term">Docker</span> is a tool that packs an application and everything it needs to run into one file called an <span class="term">image</span>. When you start an image you get a <span class="term">container</span>: a running, isolated copy of it. Isolated means it has its own files, its own network address and its own processes, even though it shares the host computer.</p>
<p>An AI back end is never one program. Your API needs a vector database (a store for searching text by meaning) and usually a cache. <span class="term">Docker Compose</span> starts several containers together from one file. In this lesson the stack is your FastAPI service, <span class="term">ChromaDB</span> as the vector database, and <span class="term">Redis</span> as the cache and rate-limit store. One command brings up all three on any laptop.</p>
<p>For a forward deployed engineer the image is the thing you deliver. The client's security team will scan it. Their platform team will run it. So it has to be small, free of build tools it does not need, not running as the all-powerful <code>root</code> user, and free of secrets. You will write a Dockerfile that does all four, and the compose file for the local stack.</p>`,
  realLife: {
    title: 'The boxed meal kit',
    body: `<p>A meal kit arrives as one sealed box. Inside are the exact ingredients, already measured, and a card with the steps. It does not matter whose kitchen you cook in. The meal comes out the same. The box is the <strong>image</strong>. The meal cooking on the stove is the <strong>container</strong>. You can cook the same box in ten kitchens at once and get ten identical meals. And a good kit does not ship the factory's knives and chopping machines with it. Those stayed at the factory. That is what a slim, multi-stage image does.</p>
<p><strong>At a client site:</strong> a hospital group asked for the image of a clinical notes assistant so their security team could scan it before go-live. The first image was well over a gigabyte. The scanner returned a long list of findings, most of them in compilers and system tools the app never used. Worse, a reviewer ran one command and found the model provider's API key sitting in an old layer. The forward deployed engineer rebuilt it: a slim base image, a build stage that was thrown away, a non-root user, and the key passed in only when the container starts. The key was replaced the same day. The new image was a fraction of the size, and the findings list was short enough to go through in one meeting.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Image and container</h4>
<div class="compare"><div><h5>Image</h5><p>A read-only package: a small operating system layer, Python, your libraries, your code and the command to start it. It sits on disk and does nothing. Think "class" or "installer".</p></div><div><h5>Container</h5><p>A running copy of an image, with a thin layer on top where it can write files. You can start many from one image. Think "object" or "running process".</p></div></div>
<p>A container is not a full virtual machine. It shares the host's operating system core (the <span class="term">kernel</span>), so it starts in seconds and uses little extra memory.</p>
<h4>The Dockerfile: a recipe, one step per line</h4>
<p>A <span class="term">Dockerfile</span> is a text file of instructions. Docker runs them top to bottom to build the image.</p>
<table><thead><tr><th>Instruction</th><th>What it does</th></tr></thead><tbody>
<tr><td><code>FROM python:3.12-slim</code></td><td>Start from an existing image that already has Python.</td></tr>
<tr><td><code>WORKDIR /app</code></td><td>Make this folder and work inside it from now on.</td></tr>
<tr><td><code>COPY requirements.txt .</code></td><td>Copy a file from your machine into the image.</td></tr>
<tr><td><code>RUN pip install ...</code></td><td>Run a command while building and keep the result.</td></tr>
<tr><td><code>ENV NAME=value</code></td><td>Set an environment variable inside the image.</td></tr>
<tr><td><code>USER appuser</code></td><td>Run everything after this as a normal user, not root.</td></tr>
<tr><td><code>EXPOSE 8000</code></td><td>Document which port the app listens on.</td></tr>
<tr><td><code>CMD [...]</code></td><td>The command that runs when a container starts.</td></tr>
</tbody></table>
<h4>Tags and registries</h4>
<p>An image has a name and a <span class="term">tag</span>, such as <code>claims-api:1.4.2</code>. A <span class="term">registry</span> is a server that stores images so other machines can pull them. Your build pushes to the registry. The client's servers pull from it.</p>
<h4>Compose: the whole stack in one file</h4>
<p>A compose file lists each container (called a <span class="term">service</span>), its image, its settings and how the services find each other. <code>docker compose up</code> starts them all. The tool used to be a separate program named <code>docker-compose</code>. Today it is part of Docker and you type <code>docker compose</code> with a space.</p>
<div class="callout tip">Coming from .NET? You may know the two-image pattern: build with the <code>sdk</code> image, run on the smaller <code>aspnet</code> image. A Python multi-stage build is the same idea. Install and compile in a builder stage, then copy only the finished libraries into a clean runtime stage.</div>` },
    { name: 'Intermediate', body: `<h4>Layers and the build cache</h4>
<p>Each instruction in a Dockerfile makes a <span class="term">layer</span>: a saved set of file changes. When you rebuild, Docker reuses a layer from its cache if the instruction and the files it uses are unchanged. But once one layer changes, <strong>every layer after it is rebuilt</strong>.</p>
<p>So order matters. Put the things that change rarely at the top and the things that change often at the bottom:</p>
<ol>
<li>Base image.</li>
<li>Copy <code>requirements.txt</code> only, then install libraries. (Changes weekly.)</li>
<li>Copy your code. (Changes every few minutes.)</li>
</ol>
<p>If you copy all your code first and then install, every small code edit throws away the installed libraries and you wait minutes for nothing.</p>
<h4>Five habits for a slim, safe image</h4>
<ul>
<li><strong>Slim base.</strong> <code>python:3.12-slim</code> leaves out compilers and extra tools that the full image carries.</li>
<li><strong>Multi-stage build.</strong> A first stage installs and compiles. A second, clean stage copies in only the result. Build tools never reach the final image.</li>
<li><strong>.dockerignore.</strong> A file that lists what must not be sent to the build: <code>.git</code>, <code>.env</code>, virtual environments, test data.</li>
<li><strong>No pip cache.</strong> <code>pip install --no-cache-dir</code> avoids storing downloaded files in the layer.</li>
<li><strong>Non-root user.</strong> Create a normal user and switch to it with <code>USER</code>. If the app is ever broken into, the attacker is not the administrator inside the container.</li>
</ul>
<h4>Compose for the local stack</h4>
<ul>
<li><strong>Networks.</strong> Services on the same compose network reach each other by service name. The API connects to <code>redis:6379</code> and <code>chroma:8000</code>. Inside a container, <code>localhost</code> means that container itself.</li>
<li><strong>Volumes.</strong> A <span class="term">named volume</span> is storage that lives outside the container. Without one, the database's data is deleted when the container is removed.</li>
<li><strong>Environment variables.</strong> Plain settings go under <code>environment</code>. Secrets come from an <code>env_file</code> that is never committed to git.</li>
<li><strong>Healthchecks.</strong> A small command that Docker runs on a timer to ask "are you really ready?".</li>
<li><strong>depends_on.</strong> Controls start order. With <code>condition: service_healthy</code> it waits until the other service's healthcheck passes.</li>
<li><strong>Ports.</strong> <code>"8000:8000"</code> maps a port on your laptop to a port in the container. Only publish what you need to reach from outside.</li>
</ul>
<div class="callout warn">Never bake a secret into an image. Not with <code>ENV</code>, not with <code>ARG</code>, not by copying <code>.env</code>. Anyone who can pull the image can read every layer. Pass secrets when the container starts.</div>` },
    { name: 'Expert', body: `<h4>Why size and start time are engineering numbers</h4>
<p>A big image is slow to pull. That hurts exactly when you need speed: when a platform adds copies of your service under load, each new machine must pull the image first. Big images also carry more software, which means more scanner findings and more to patch. For AI services, the large items are usually machine learning libraries. If the service only calls a hosted model, do not install GPU libraries at all. If it needs a local model file, decide on purpose: bake it in (big image, quick start) or fetch it at start (small image, slow start).</p>
<h4>Secrets and layers</h4>
<p>Deleting a file in a later instruction does not remove it from the earlier layer. It only hides it. Build arguments and <code>ENV</code> values show up in <code>docker history</code>. When a build truly needs a secret, for example a token for a private package index, use a BuildKit secret mount (<code>RUN --mount=type=secret,...</code>), which gives the secret to one command without storing it in a layer.</p>
<h4>Reproducible builds</h4>
<p>The tag <code>latest</code> is a moving pointer. Pin the base image to a specific version, and for strict environments to its digest (the image's content hash). Pin your Python libraries with a lock file. Rebuild on a schedule so base image security fixes come in.</p>
<h4>Base image traps</h4>
<p>Alpine images are tiny but use a different C library (musl). Some Python packages have no ready-made build for it, so pip compiles them from source: slow builds and odd bugs. For Python, the Debian-based <code>slim</code> images are usually the safer choice.</p>
<h4>Signals and process 1</h4>
<p>Write <code>CMD</code> as a JSON list (the "exec form"). Then your server is process 1 and receives the stop signal directly, so it can finish open requests before exiting. In the plain string form, a shell sits in front and may not pass the signal on. The platform then waits and kills the container hard.</p>
<h4>What depends_on does not do</h4>
<p>It orders the start. It does not restart your API if Redis dies later. Your code should still retry connections with a short backoff. Also remember that Compose is for laptops and small single-server setups. At most clients the same image will run on Kubernetes or a managed container service.</p>
<h4>In front of the client</h4>
<p>The security reviewer will ask: "What is inside this image, does it run as root, and where are the secrets?" Bring:</p>
<ul>
<li>The image size and the base image name and version.</li>
<li>A scan report from the client's approved scanner (Trivy, Grype and Docker Scout are common ones) and your plan for each serious finding.</li>
<li>The output of <code>docker run --rm IMAGE whoami</code> showing a non-root user.</li>
<li>The <code>docker history</code> output, showing no secret in any layer.</li>
<li>Your patch plan: how often you rebuild and who is told.</li>
</ul>
<div class="callout idea">"How do we patch it?" matters more to a client than "how small is it?". An image nobody rebuilds gets a little less safe every week.</div>` }
  ],
  flow: {
    title: 'From Dockerfile to a running local stack',
    steps: [
      { title: 'Send the build context', desc: 'Docker collects your project folder, minus everything listed in .dockerignore, and starts reading the Dockerfile.' },
      { title: 'Builder stage installs', desc: 'Only requirements.txt is copied in, then pip installs the libraries into a virtual environment. This layer is cached until the list changes.' },
      { title: 'Runtime stage assembles', desc: 'A fresh slim image gets the finished virtual environment and your code. Compilers and pip caches stay behind in the builder.' },
      { title: 'Switch to a normal user', desc: 'The image is set to run as a non-root user, with an exec-form start command so stop signals reach the server.' },
      { title: 'Tag and inspect', desc: 'The image is tagged with the git commit. You check its size, its layers and its user before anyone else does.' },
      { title: 'Compose creates network and volumes', desc: 'docker compose up makes a private network and the named volumes for ChromaDB and Redis data.' },
      { title: 'Databases start and report healthy', desc: 'Redis and ChromaDB start first. Healthchecks run until the services are really ready.' },
      { title: 'API starts and connects by name', desc: 'The API container starts, reads its settings and secrets from the environment, and reaches redis and chroma by service name.' }
    ]
  },
  code: [
    { lang: 'text', title: 'Dockerfile: multi-stage, slim, non-root (plus the .dockerignore)', code: `# syntax=docker/dockerfile:1

# ---------- Stage 1: builder. Has pip and build tools. Thrown away later. ----------
FROM python:3.12-slim AS builder
WORKDIR /build

# A virtual environment in one folder is easy to copy into the next stage.
RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

# If a library must be compiled, install the compiler HERE, in the builder only:
# RUN apt-get update && apt-get install -y --no-install-recommends build-essential

# Copy ONLY the dependency list first. This layer is rebuilt when
# requirements.txt changes, not on every code edit.
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# ---------- Stage 2: runtime. Small, no compilers, not root. ----------
FROM python:3.12-slim AS runtime

# Print logs at once, and do not write .pyc files into the image.
ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1
ENV PATH="/opt/venv/bin:$PATH"

# A normal user with a fixed id. No password, no admin rights.
RUN useradd --create-home --uid 10001 appuser
WORKDIR /app

# Take the finished libraries from the builder, then the code (changes most, so last).
COPY --from=builder /opt/venv /opt/venv
COPY --chown=appuser:appuser app/ ./app/

USER appuser
EXPOSE 8000

# Exec form (a JSON list): uvicorn is process 1 and receives stop signals.
# No secrets anywhere in this file. They arrive as environment variables at start.
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]

# ---------- .dockerignore (a separate file next to the Dockerfile) ----------
# .git
# .env
# .venv
# __pycache__/
# *.pyc
# tests/
# data/
# docker-compose.yml` },
    { lang: 'text', title: 'docker-compose.yml: API + ChromaDB + Redis for local development', code: `# docker-compose.yml   (start with: docker compose up -d --build)
services:
  api:
    build: .                       # build the Dockerfile in this folder
    ports:
      - "8000:8000"                # laptop port : container port
    env_file: .env                 # secrets live here; .env is in .gitignore and .dockerignore
    environment:
      CHROMA_HOST: chroma          # service names are host names on the compose network
      CHROMA_PORT: "8000"          # Chroma's own port 8000, inside ITS container
      REDIS_URL: redis://redis:6379/0
    depends_on:
      redis:
        condition: service_healthy # wait until the Redis healthcheck passes
      chroma:
        condition: service_started # only waits for the start; the API must retry
    healthcheck:
      # The slim image has no curl, so we ask Python to call our own health endpoint.
      test: ["CMD", "python", "-c", "import urllib.request; urllib.request.urlopen('http://localhost:8000/healthz', timeout=2)"]
      interval: 10s
      timeout: 3s
      retries: 5
      start_period: 10s
    networks: [backend]

  chroma:
    image: chromadb/chroma:PIN_A_VERSION   # replace with a real tag from the registry
    volumes:
      - chroma_data:/data          # data folder of current Chroma images; check the docs for your tag
    networks: [backend]
    # No "ports" here: only the API needs to reach Chroma, and it does so over the network.
    # Chroma has a heartbeat route you can use for a healthcheck; which command works
    # depends on the tools inside the image version you pin, so check its docs.

  redis:
    image: redis:7-alpine
    command: ["redis-server", "--appendonly", "yes"]   # write changes to disk
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]               # healthy when it answers PONG
      interval: 5s
      timeout: 3s
      retries: 5
    networks: [backend]

networks:
  backend:                         # a private network for these three services

volumes:
  chroma_data:                     # named volumes survive "docker compose down"
  redis_data:                      # (they are deleted only by "down -v")` },
    { lang: 'bash', title: 'Build, run and inspect', code: `# Build the image and tag it with the git commit, not only "latest".
TAG=$(git rev-parse --short HEAD)
docker build -t claims-api:$TAG .

# How big is it, and which layer is the heavy one?
docker image ls claims-api
docker history claims-api:$TAG

# Does it run as a normal user? This should print: appuser
docker run --rm claims-api:$TAG whoami

# Was anything secret baked in? Check the stored variables and the layer commands.
docker inspect --format '{{json .Config.Env}}' claims-api:$TAG
docker history --no-trunc claims-api:$TAG | grep -i -E "key|token|secret|password" || echo "nothing secret-looking found"

# Start the whole local stack in the background, building the API image if needed.
docker compose up -d --build

# Look at it.
docker compose ps                  # shows each service and its health
docker compose logs -f api         # follow the API logs (Ctrl+C stops following)
curl -s http://localhost:8000/healthz

# Open a shell inside the running API container to debug.
docker compose exec api sh

# Stop and remove the containers and the network. Data in named volumes is kept.
docker compose down
# Add -v ONLY when you also want to delete the ChromaDB and Redis data:
# docker compose down -v` }
  ],
  pitfalls: [
    `Copying all the code before installing libraries. Every code edit then breaks the cache and reinstalls everything. Copy <code>requirements.txt</code> and install first, copy code last.`,
    `Putting a key in the image with <code>ENV</code>, <code>ARG</code> or a copied <code>.env</code> file. It stays readable in the layers even if a later line deletes it. Pass secrets at start and add <code>.env</code> to <code>.dockerignore</code>.`,
    `Using <code>localhost</code> to reach another container. Inside a container that means the container itself. Use the compose service name, such as <code>redis</code>.`,
    `Running a database container without a named volume. The data lives in the container and is gone when the container is removed.`,
    `Leaving the container running as root because it "works". Create a user and switch to it with <code>USER</code>.`,
    `Tagging everything <code>latest</code>. Nobody can tell which code is running, and rollbacks become guesswork. Tag with the git commit or a version.`
  ],
  quiz: [
    { q: 'You change one line of Python and rebuild. The build spends five minutes reinstalling every library. What is the most likely cause?', options: ['The Dockerfile copies the whole project before it runs pip install', 'The base image was pinned to a version instead of latest', 'The image uses a non-root user, which turns the build cache off', 'The .dockerignore file is missing an entry for requirements.txt'], answer: 0, why: 'When a layer changes, all later layers rebuild. If the code is copied before the install step, any code edit forces the install to run again.' },
    { q: 'What is the main point of a multi-stage build?', options: ['It lets two containers share one image at run time to save memory', 'It keeps build tools out of the image that actually ships', 'It runs the build steps in parallel so the build takes half the time', 'It encrypts the middle layers so that secrets in them cannot be read'], answer: 1, why: 'The builder stage has compilers and caches. Only the finished result is copied to the final stage, so the shipped image is smaller and has less to attack.' },
    { q: 'In the compose stack, the API cannot connect to Redis at <code>localhost:6379</code>. Why?', options: ['Redis only accepts connections after a named volume has been mounted', 'Compose blocks all traffic between services until ports are published', 'Inside the API container, localhost is the API container itself', 'The Redis image listens on a random port unless you set one'], answer: 2, why: 'Each container has its own network identity. Other services are reached by their service name on the compose network, for example redis:6379.' },
    { q: 'A Dockerfile copies a file holding an API key in one instruction and deletes that file in a later instruction. Is the key safe?', options: ['Yes, because the final file system no longer contains the file', 'Yes, as long as the image is only pushed to a private registry', 'No, because the file is still stored in the earlier layer', 'No, because deleted files are always printed in the build log'], answer: 2, why: 'A later layer only hides the file. The earlier layer still holds it, and anyone who can pull the image can read that layer.' },
    { q: 'What does <code>depends_on</code> with <code>condition: service_healthy</code> give you?', options: ['The dependent service starts only after the other one passes its healthcheck', 'The dependent service is restarted whenever the other one becomes unhealthy', 'Both services share one healthcheck, so only one command has to be written', 'The other service is rebuilt from its Dockerfile each time the stack starts'], answer: 0, why: 'It controls start order based on the healthcheck result. It does not restart anything later, so the app should still retry its connections.' },
    { q: 'After <code>docker compose down</code> and <code>up</code>, all ChromaDB collections are empty. Redis data is still there. What is the likely reason?', options: ['Compose always clears vector databases when the stack goes down', 'The Chroma service has no volume mounted on its data folder', 'The API deleted the collections because its healthcheck failed', 'Chroma needs a published port before it will write data to disk'], answer: 1, why: 'Without a volume on the data folder, the data sits in the container, and down removes the container. Redis kept its data because it had a named volume.' }
  ],
  takeaways: [
    `An image is the sealed package. A container is a running copy of it. You deliver the image.`,
    `Layers are cached top to bottom. Install libraries before copying code so edits rebuild in seconds.`,
    `Slim base, multi-stage build, .dockerignore, no build tools and a non-root user are the five habits of a shippable image.`,
    `In Compose, services find each other by service name, data lives in named volumes, and healthchecks decide start order.`,
    `Secrets never go into an image. They are passed in when the container starts.`,
    `Image size, scan results and the patch plan are things you show the client, not things you hope they do not ask about.`
  ],
  interview: [
    { q: 'What is the difference between an image and a container?', a: `<p>An image is a read-only package of files plus a start command. A container is a running instance of that image with its own thin writable layer, its own network identity and its own processes. Many containers can run from one image. Changes written inside a container are lost when it is removed unless they are on a volume.</p>` },
    { q: 'How do you make a Python image small and safe?', a: `<p>I start from a slim base image and use a multi-stage build: install into a virtual environment in a builder stage, then copy only that environment and the code into a clean runtime stage. I use a <code>.dockerignore</code>, skip the pip cache, run as a non-root user, pin the base image and libraries, and scan the result. I also check that I am not installing heavy machine learning libraries the service does not need.</p>` },
    { q: 'How do you handle secrets with Docker?', a: `<p>Never in the image. No <code>ENV</code>, no build argument, no copied file, because layers and history are readable by anyone with the image. At run time I pass them as environment variables or mounted files from the platform's secret store. If the build itself needs a secret, such as a token for a private package index, I use a BuildKit secret mount so it is not stored in a layer.</p>` },
    { q: 'Your API starts before the database is ready and crashes. How do you fix it in Compose, and is that enough?', a: `<p>I add a healthcheck to the database service and use <code>depends_on</code> with <code>condition: service_healthy</code> on the API. That fixes the start order. It is not enough on its own, because the database can also go away later, and other platforms do not have this feature. So the API also retries its connections with a short backoff.</p>` }
  ],
  checklist: [
    `Start from a pinned slim base image`,
    `Split the Dockerfile into a builder stage and a runtime stage`,
    `Copy the dependency list and install before copying the code`,
    `Add a .dockerignore that excludes .git, .env and local data`,
    `Create a non-root user and switch to it with USER`,
    `Write CMD in exec form so stop signals reach the server`,
    `Mount named volumes for ChromaDB and Redis data`,
    `Add healthchecks and use depends_on conditions for start order`,
    `Check docker history and the image environment for secrets`,
    `Record image size and scan results for the client review`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-cicd                                                            */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-cicd'] = {
  hook: `A one-line prompt edit can change every answer your system gives. If nothing tests it before it ships, your client's customers are the test.`,
  intro: `<p><span class="term">CI/CD</span> is a conveyor belt for changes. <span class="term">Continuous integration (CI)</span> means every change you push is built and tested by a machine, straight away. <span class="term">Continuous delivery (CD)</span> means every change that passes is packaged and moved toward production by the same machine, through the same steps, every time. People stop doing releases by hand, so releases stop depending on who remembered what.</p>
<p><span class="term">GitHub Actions</span> is the automation built into GitHub. You describe the belt in a YAML file inside your repository, and GitHub runs it on machines called <span class="term">runners</span> whenever something happens, such as a pull request.</p>
<p>An AI application needs one gate that normal software does not. Its behaviour depends on prompts and on a model, not only on code. A prompt edit or a model upgrade can make answers worse while every unit test stays green. So the pipeline runs a <span class="term">prompt regression test</span>: a fixed set of real questions with known good answers. If the score drops, the change does not ship.</p>
<p>The second half of this lesson is about keys. Staging and production have different secrets, different settings and different rules about who may deploy. You will set these up so that no secret is ever printed, and so that the pipeline logs in to the cloud without any long-lived key at all.</p>`,
  realLife: {
    title: 'The pre-flight checklist',
    body: `<p>Before every flight, pilots go through the same checklist in the same order. It does not matter that they flew this plane yesterday. It does not matter that they are late. One failed check and the plane stays on the ground. Nobody is offended by the checklist. It is the reason flying is boring in the good sense. A CI/CD pipeline is that checklist for software: the same checks, in the same order, for every change, with no "just this once".</p>
<p><strong>At a client site:</strong> a retailer ran an assistant that answered questions about orders and returns. On a Friday a developer shortened the system prompt to make answers snappier and pushed it live by hand. The code tests passed, because no code had changed. Over the weekend the assistant stopped mentioning that sale items could not be returned. On Monday the support team had a queue of angry customers. The forward deployed engineer's fix was a gate, not a telling-off. The team collected 120 real questions with the facts each answer must contain, and put them in the repository. Now every prompt or model change runs that set in the pipeline. Two months later a model upgrade dropped the score by several points. The pipeline blocked it before a single customer saw it.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>The belt and its gates</h4>
<p>Picture a conveyor belt with gates. A change is placed on the belt when you open a pull request. At each gate a machine checks one thing. If a check fails, the belt stops and the change goes back to its author. Only changes that pass every gate reach production.</p>
<h4>GitHub Actions words</h4>
<table><thead><tr><th>Word</th><th>Meaning</th></tr></thead><tbody>
<tr><td>Workflow</td><td>One YAML file in <code>.github/workflows/</code>. It describes a whole belt.</td></tr>
<tr><td>Trigger</td><td>The event that starts it: a pull request, a push to <code>main</code>, a timer, a button.</td></tr>
<tr><td>Job</td><td>A group of steps that runs on one fresh machine.</td></tr>
<tr><td>Step</td><td>One command, or one ready-made <span class="term">action</span> such as "check out the code".</td></tr>
<tr><td>Runner</td><td>The machine that runs a job. GitHub's own runners are created new for each job and thrown away after.</td></tr>
<tr><td>Secret</td><td>A stored value, such as an API key, that jobs can use but nobody can read back.</td></tr>
<tr><td>Environment</td><td>A named target such as <code>staging</code> or <code>production</code>, with its own secrets and rules.</td></tr>
</tbody></table>
<h4>The gates for an AI app</h4>
<ol>
<li><strong>Lint:</strong> a tool reads the code for style mistakes and obvious bugs.</li>
<li><strong>Type check:</strong> a tool checks that the type hints agree with each other.</li>
<li><strong>Unit tests:</strong> small, fast tests of your own code. The model is replaced by a fake.</li>
<li><strong>Prompt regression:</strong> the real prompt and model answer a fixed question set. The score must not drop.</li>
<li><strong>Build image:</strong> pack the app into a container image, labelled with the exact commit.</li>
<li><strong>Deploy to staging:</strong> a copy of production where mistakes are cheap.</li>
<li><strong>Approval:</strong> a named person presses a button.</li>
<li><strong>Deploy to production.</strong></li>
</ol>
<h4>Why a prompt needs its own gate</h4>
<p>Unit tests swap the model for a fake so they are fast and free. That means they cannot see answer quality at all. A prompt is closer to a configuration that changes behaviour everywhere at once. The only way to test it is to run it against examples and score the results.</p>
<div class="callout tip">Coming from Azure DevOps? The ideas map closely: a workflow is a pipeline, jobs and steps keep their names, GitHub environments with required reviewers work like environments with approvals, and secrets play the role of secret variables.</div>` },
    { name: 'Intermediate', body: `<h4>Anatomy of a workflow</h4>
<ul>
<li><strong>Triggers</strong> go under <code>on:</code>. Common ones: <code>pull_request</code>, <code>push</code> to a branch, <code>schedule</code> for a timer and <code>workflow_dispatch</code> for a manual button.</li>
<li><strong>Jobs</strong> run in parallel unless you add <code>needs:</code>, which says "wait for that job to pass first".</li>
<li><strong>Each job starts on a clean machine</strong> (on GitHub's own runners). Files from one job are not there in the next. Pass results on as an uploaded artifact, or as an image pushed to a registry.</li>
<li><strong>Caching</strong> saves downloaded packages between runs. The setup action for Python does this with <code>cache: pip</code>, keyed on your requirements file.</li>
<li><strong>Matrix</strong> runs the same job several times with different values, for example on two Python versions.</li>
</ul>
<h4>How a prompt regression test works</h4>
<ol>
<li>Keep an <span class="term">eval set</span> in the repository: real inputs, each with the expected label or the facts the answer must contain.</li>
<li>Run every case through the real prompt and model with temperature 0 and a pinned model name.</li>
<li>Score it. Exact match for labels. "Contains these facts" for answers. A judge model only where nothing simpler works.</li>
<li>Compare with two numbers: a <strong>floor</strong> (never ship below this) and a <strong>baseline</strong> (the score of what is live now, with a small allowed drop).</li>
<li>Exit with a non-zero code on failure. That is all it takes to stop the pipeline.</li>
</ol>
<h4>Build once, deploy many times</h4>
<p>Build the image one time and tag it with the commit id. Deploy that exact image to staging, then to production. If you rebuild for production, you ship something you never tested.</p>
<h4>Environments, secrets and settings</h4>
<ul>
<li>Create a GitHub <strong>environment</strong> for <code>staging</code> and one for <code>production</code>.</li>
<li>Give each its own <strong>secrets</strong> with the same names, such as <code>LLM_API_KEY</code>. A job that says <code>environment: staging</code> gets the staging value and cannot see production's.</li>
<li>Put non-secret settings (URLs, region, model name) in environment <strong>variables</strong>. Same image, different settings.</li>
<li>Add <strong>required reviewers</strong> to production. The deploy job then waits for a person.</li>
</ul>
<div class="callout warn">Never echo a secret, and do not print the whole environment to "debug". GitHub masks secret values in logs, but only exact matches. A value that has been encoded or cut into pieces is printed in full.</div>
<h4>Rollbacks</h4>
<p>A rollback is deploying the previous good image again. Because the prompt files live in the repository and inside the image, the old prompt comes back with the old code. Keep it one command or one button, and practise it.</p>` },
    { name: 'Expert', body: `<h4>OIDC: cloud login with no stored key</h4>
<p>The old way is to create a cloud access key and store it as a GitHub secret. It never expires, it works from anywhere, and it must be rotated by hand. The better way is <span class="term">OIDC</span> (OpenID Connect). The job asks GitHub for a short-lived signed token that says "I am repository X, running for environment production". The cloud account is set up to trust GitHub's tokens, with a rule that names exactly which repository and environment may take which role. The cloud swaps the token for credentials that expire in minutes. There is nothing long-lived to leak. The job needs <code>permissions: id-token: write</code>. AWS, Azure and Google Cloud all support this.</p>
<h4>Hardening the pipeline itself</h4>
<ul>
<li>Set <code>permissions:</code> to the minimum at the top of the workflow and widen it per job.</li>
<li>Pin third-party actions to a full commit id. A version tag can be moved to different code.</li>
<li>Secrets are not given to pull requests from forks. Do not work around that with triggers that run untrusted code with secrets.</li>
<li>Add a <code>concurrency</code> group to deploy jobs so two deploys cannot overlap.</li>
</ul>
<h4>Making the eval gate trustworthy</h4>
<ul>
<li><strong>Noise.</strong> Models can vary a little even at temperature 0. With 20 cases, one flip is five points. Use enough cases and an allowed drop, so the gate fails on real changes and not on noise.</li>
<li><strong>Flaky gates get ignored.</strong> If people learn that re-running makes it green, the gate is dead. Fix flakiness first.</li>
<li><strong>Baseline changes are reviewed.</strong> The pipeline never rewrites its own baseline. A person changes it in a pull request and says why.</li>
<li><strong>Silent model drift.</strong> A provider can update a model behind the same name. Run the eval on a schedule as well, so you notice a drop on a day with no code change.</li>
<li><strong>Cost.</strong> Evals call a paid model. Run the full set when prompts, model settings or retrieval code change, and a small set otherwise.</li>
</ul>
<h4>Rollbacks that actually work</h4>
<p>Code and prompt roll back with the image. Data does not. Make database changes in two steps so the old version still runs against the new schema. If you changed the embedding model, the old code needs the old vector index, so keep both until the release is settled. Keep a feature flag for risky features so you can switch them off without a deploy.</p>
<h4>In front of the client</h4>
<p>Expect four questions: "Who can deploy to production?", "How do you know a prompt change did not make things worse?", "How fast can you undo a bad release?" and "Where are our keys?". Bring:</p>
<ul>
<li>A pipeline run, showing each gate and the named approver.</li>
<li>The eval score for the last ten releases, with the floor drawn on it.</li>
<li>The measured time of a rollback drill in staging.</li>
<li>A list of secret names per environment, and the fact that cloud access uses OIDC with no stored key.</li>
</ul>
<div class="callout idea">The approval log is evidence. In regulated clients such as banks and hospitals, "who approved this change and what was tested" is a question auditors ask. The pipeline answers it for free. Confirm the exact audit needs with the client's compliance team.</div>` }
  ],
  flow: {
    title: 'A prompt change travels from pull request to production',
    steps: [
      { title: 'Open a pull request', desc: 'The prompt file is edited in git like code. The pull_request trigger starts the workflow on a fresh runner.' },
      { title: 'Lint, types, unit tests', desc: 'Fast checks of the code, with the model replaced by a fake. These finish in a few minutes and cost nothing.' },
      { title: 'Prompt regression', desc: 'The real prompt and model answer the fixed eval set. The score is compared with the floor and the baseline. A drop fails the build.' },
      { title: 'Merge and build once', desc: 'After review and merge, the image is built one time, tagged with the commit id and pushed to the registry.' },
      { title: 'Deploy to staging', desc: 'The job logs in to the cloud with a short-lived OIDC token, reads staging secrets and settings, and deploys the image.' },
      { title: 'Smoke test and approval', desc: 'A few live calls confirm staging works. The production job then waits for a required reviewer to approve.' },
      { title: 'Deploy to production', desc: 'The same image is deployed with production secrets and settings. Nothing is rebuilt.' },
      { title: 'Watch, and roll back if needed', desc: 'Dashboards are checked after release. If quality or errors go wrong, the previous image tag is deployed again.' }
    ]
  },
  code: [
    { lang: 'text', title: '.github/workflows/ci-cd.yml (the word DOLLAR stands for a dollar sign)', code: `# IMPORTANT: this lesson writes the word DOLLAR where the real file has a dollar sign.
# In your own file, replace each DOLLAR with a dollar sign, directly before the double braces.
name: ci-cd
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read                       # least privilege by default
env:   # build once, deploy this exact image everywhere (registry paths must be lower case)
  IMAGE: ghcr.io/DOLLAR{{ github.repository }}:DOLLAR{{ github.sha }}

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix: {python-version: ["3.11", "3.12"]}   # run this job once per version
    steps:
      - uses: actions/checkout@v4      # check each action's docs for its current major version
      - uses: actions/setup-python@v5
        with:
          python-version: DOLLAR{{ matrix.python-version }}
          cache: pip                   # reuse downloaded packages between runs
      - run: pip install -r requirements.txt -r requirements-dev.txt
      - run: ruff check .              # lint
      - run: mypy app                  # type check
      - run: pytest -q                 # unit tests, model replaced by a fake

  prompt-regression:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: {python-version: "3.12", cache: pip}
      - run: pip install -r requirements.txt
      - run: python evals/prompt_regression.py --min-score 0.85
        env:
          EVAL_USE_STUB: "0"
          LLM_API_KEY: DOLLAR{{ secrets.EVAL_LLM_API_KEY }}   # a low-budget key used only for evals

  build:
    needs: prompt-regression
    if: github.event_name == 'push'    # only after the merge to main
    runs-on: ubuntu-latest
    permissions: {contents: read, packages: write}
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with: {registry: ghcr.io, username: "DOLLAR{{ github.actor }}", password: "DOLLAR{{ secrets.GITHUB_TOKEN }}"}
      - run: docker build -t "$IMAGE" . && docker push "$IMAGE"

  deploy-staging:
    needs: build
    runs-on: ubuntu-latest
    environment: staging               # this job sees staging secrets and variables only
    permissions: {contents: read, id-token: write}   # id-token: the job may request an OIDC token
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4   # short-lived cloud login, no stored key
        with: {role-to-assume: "DOLLAR{{ vars.DEPLOY_ROLE_ARN }}", aws-region: "DOLLAR{{ vars.AWS_REGION }}"}
      - run: ./scripts/deploy.sh staging "$IMAGE"         # your own deploy script
      - run: ./scripts/smoke_test.sh "DOLLAR{{ vars.API_BASE_URL }}"

  deploy-production:
    needs: deploy-staging
    runs-on: ubuntu-latest
    environment: production            # required reviewers on this environment = the approval gate
    permissions: {contents: read, id-token: write}
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with: {role-to-assume: "DOLLAR{{ vars.DEPLOY_ROLE_ARN }}", aws-region: "DOLLAR{{ vars.AWS_REGION }}"}
      - run: ./scripts/deploy.sh production "$IMAGE"` },
    { lang: 'python', title: 'evals/prompt_regression.py: fail the build when the score drops (runs offline with a stub)', code: `"""Prompt regression gate. Exit code 1 fails the CI job."""
import argparse
import json
import os
import sys
from pathlib import Path

PROMPT_FILE = Path("prompts/claims_triage.txt")
BASELINE_FILE = Path("evals/baseline.json")  # {"score": 0.93}, changed only by review

# The fixed eval set. In a real repo this is a reviewed JSONL file with
# 50 to 200 real cases. Each case has an input and the label we expect.
EVAL_SET = [
    {"id": "c1", "text": "Car was hit while parked, bumper damage.", "expect": "auto"},
    {"id": "c2", "text": "Pipe burst and flooded the kitchen.", "expect": "home"},
    {"id": "c3", "text": "Broke my arm skiing, hospital bill attached.", "expect": "health"},
    {"id": "c4", "text": "Windscreen cracked by a stone on the motorway.", "expect": "auto"},
    {"id": "c5", "text": "Storm tore tiles off the roof.", "expect": "home"},
]

def stub_model(prompt: str, text: str) -> str:
    """Offline stand-in so the script runs with no key and no network."""
    t = text.lower()
    if any(w in t for w in ("car", "windscreen", "bumper")):
        return "auto"
    if any(w in t for w in ("pipe", "kitchen")):  # misses "roof" on purpose
        return "home"
    return "health"

def call_model(prompt: str, text: str) -> str:
    if os.environ.get("EVAL_USE_STUB", "1") == "1":
        return stub_model(prompt, text)
    # Real mode: call your provider here with temperature 0 and a pinned model.
    raise NotImplementedError("wire in your provider client")

def run_eval(prompt: str) -> tuple[float, list[str]]:
    failed = []
    for case in EVAL_SET:
        got = call_model(prompt, case["text"]).strip().lower()
        if got != case["expect"]:
            failed.append(case["id"] + ": expected " + case["expect"] + ", got " + got)
    return 1 - len(failed) / len(EVAL_SET), failed

def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--min-score", type=float, default=0.85)  # the floor
    parser.add_argument("--max-drop", type=float, default=0.02)   # allowed noise
    args = parser.parse_args()
    prompt = PROMPT_FILE.read_text() if PROMPT_FILE.exists() else "Classify the claim."
    baseline = json.loads(BASELINE_FILE.read_text())["score"] if BASELINE_FILE.exists() else None
    score, failed = run_eval(prompt)
    print("score:", round(score, 3), "| baseline:", baseline, "| floor:", args.min_score)
    for line in failed:
        print("  FAIL", line)
    if score < args.min_score:
        print("GATE FAILED: score is below the floor")
        return 1
    if baseline is not None and score < baseline - args.max_drop:
        print("GATE FAILED: score dropped against the baseline")
        return 1
    print("GATE PASSED")
    return 0

if __name__ == "__main__":
    sys.exit(main())

# Run with the stub and no baseline file:  python prompt_regression.py
#   score: 0.8 | baseline: None | floor: 0.85
#     FAIL c5: expected home, got health
#   GATE FAILED: score is below the floor        (exit code 1, so CI stops)` },
    { lang: 'bash', title: 'One-time environment setup with the GitHub CLI', code: `# Run these from inside the repository, logged in with: gh auth login
# gh fills in {owner} and {repo} from the current repository.

# 1. Create the two environments.
gh api --method PUT "repos/{owner}/{repo}/environments/staging"
gh api --method PUT "repos/{owner}/{repo}/environments/production"
# Then add required reviewers to "production" in the repository settings
# (Settings, Environments). That is the approval gate.

# 2. Non-secret settings per environment: variables. These may appear in logs.
gh variable set API_BASE_URL --env staging    --body "https://api.staging.example.com"
gh variable set API_BASE_URL --env production --body "https://api.example.com"
gh variable set AWS_REGION   --env staging    --body "eu-west-1"
gh variable set AWS_REGION   --env production --body "eu-west-1"

# 3. Secrets per environment: same name, different value.
# With no --body, gh asks for the value and does not show it,
# so it never lands in your shell history or on your screen share.
gh secret set LLM_API_KEY --env staging
gh secret set LLM_API_KEY --env production

# 4. A separate low-budget key for the eval job (a repository secret).
gh secret set EVAL_LLM_API_KEY

# 5. Check what exists. Only names and dates are listed, never values.
gh secret list --env production
gh variable list --env production

# 6. Try the gate on your laptop before you push (stub mode, no key needed).
EVAL_USE_STUB=1 python evals/prompt_regression.py --min-score 0.85
echo "gate exit code: $?"` }
  ],
  pitfalls: [
    `Editing prompts in a console or admin screen outside git. The change has no review, no test and no rollback. Keep prompts as files in the repository.`,
    `Printing secrets or the full environment to debug a failing job. Masking only catches exact matches. Print names, never values.`,
    `Storing a long-lived cloud access key as a secret when OIDC is available. Use short-lived tokens tied to one repository and environment.`,
    `Rebuilding the image for each environment. What reaches production is then not what was tested. Build once and deploy the same tag.`,
    `Running a tiny eval set or a high temperature in the gate. The score jumps around, people re-run until it is green, and the gate stops meaning anything.`,
    `Letting the pipeline update its own baseline. Quality then slides down a little with each release. Change the baseline only in a reviewed pull request.`
  ],
  quiz: [
    { q: 'A prompt file is changed and every unit test passes. Why is that not enough to ship?', options: ['Unit tests fake the model, so they cannot see answer quality', 'Unit tests only run on the main branch, not on pull requests', 'Unit tests ignore any file that does not end in .py by design', 'Unit tests are too slow to finish before the deploy job begins'], answer: 0, why: 'Unit tests replace the model with a stand-in to be fast and free. They check your code, not what the real model does with the new prompt.' },
    { q: 'The floor is 0.85 and the baseline is 0.93 with an allowed drop of 0.02. A new prompt scores 0.86. What should the gate do?', options: ['Pass, because 0.86 is above the floor of 0.85', 'Pass, but lower the baseline to 0.86 for next time', 'Fail, because the score fell too far below the baseline', 'Fail, because any score under 0.90 is always rejected'], answer: 2, why: 'The gate has two checks. The score clears the floor, but it is 0.07 below the live baseline, far more than the allowed 0.02, so quality got worse.' },
    { q: 'What does OIDC give a deploy job that a stored cloud access key does not?', options: ['A faster network path between the runner and the cloud', 'Credentials that expire in minutes and are tied to this repository', 'Permission to read the secrets of every other environment', 'A way to deploy without any trust set up on the cloud side'], answer: 1, why: 'With OIDC the cloud issues short-lived credentials after checking a signed token from GitHub. Nothing long-lived is stored, so there is nothing to leak or rotate.' },
    { q: 'Job A creates a report file. Job B has <code>needs: A</code> but cannot find the file. Why?', options: ['Job B ran before job A because needs only sets a label', 'Each job runs on a fresh runner, so files are not carried over', 'Files made in a job are deleted after sixty seconds to save space', 'The file was masked because its content looked like a secret'], answer: 1, why: 'Jobs do not share a disk. To pass a file on, upload it as an artifact in job A and download it in job B.' },
    { q: 'Staging and production need different values for <code>LLM_API_KEY</code>. What is the cleanest setup?', options: ['One repository secret holding both values separated by a comma', 'Two workflow files, each with its key written in the YAML', 'A secret with that name in each GitHub environment', 'One shared key, with the environment name sent as a header'], answer: 2, why: 'Environment secrets can share a name. The job picks its environment, gets that environment\'s value, and cannot read the other one.' },
    { q: 'After a release that changed only a prompt, production answers get worse. What is the fastest safe rollback?', options: ['Edit the prompt file directly on the production servers', 'Deploy the previous image tag, which holds the old prompt', 'Delete the production API key so the assistant stops answering', 'Lower the floor in the eval script and run the pipeline again'], answer: 1, why: 'The prompt is part of the image. Deploying the last good tag restores the old prompt and code together, through the normal tested path.' }
  ],
  takeaways: [
    `CI tests every change by machine. CD moves passing changes to production by the same steps every time.`,
    `A prompt or model change is a release. It goes through a fixed eval set, and a score drop fails the build.`,
    `Use two numbers in the gate: a floor you never go below, and a baseline with a small allowed drop.`,
    `Build the image once, tag it with the commit, and deploy that same image to staging and production.`,
    `Each GitHub environment has its own secrets, variables and approval rules. Never print a secret.`,
    `Use OIDC for cloud login so the pipeline holds no long-lived keys, and make rollback one practised command.`
  ],
  interview: [
    { q: 'Walk me through a CI/CD pipeline for an LLM application.', a: `<p>On each pull request: lint, type check and unit tests with the model faked. Then a prompt regression job runs the real prompt and model on a fixed eval set and fails if the score is below a floor or drops against the baseline. After merge, the image is built once and tagged with the commit. It is deployed to staging with staging secrets, smoke tested, then waits for an approval before the same image goes to production. Cloud access uses OIDC, and rollback is redeploying the previous tag.</p>` },
    { q: 'Model output is not fully deterministic. How do you stop the eval gate from being flaky?', a: `<p>I use temperature 0 and a pinned model name, score with simple rules where I can (exact labels, required facts), and keep the set large enough that one case is a small share of the score. I allow a small drop against the baseline to absorb noise. I save the failing cases as an artifact so a failure can be read, not just re-run. If the gate still flaps, I fix the eval before trusting it.</p>` },
    { q: 'How do you manage secrets across environments in GitHub Actions?', a: `<p>Each environment has its own secrets under the same names, so a job only sees the values for the environment it declares. Production has required reviewers. Workflow permissions start at read-only. For the cloud I use OIDC with a trust rule limited to one repository and environment, so there is no stored access key. Secrets are never echoed, and non-secret settings go in variables.</p>` },
    { q: 'What is different about rolling back an AI service compared with a normal web service?', a: `<p>Behaviour lives in more places: code, prompts, model version, and the vector index. I keep prompts in the repository so they roll back with the image. I pin the model name so a rollback does not silently pick up a new model. If the embedding model changed, I keep the old index until the release is settled, because old code cannot search a new index. And I watch answer quality after release, not only error rates.</p>` }
  ],
  checklist: [
    `Store every prompt as a file in the repository`,
    `Collect a reviewed eval set of real cases with expected answers`,
    `Write a regression script that exits non-zero when the score drops`,
    `Add lint, type check and unit test jobs on every pull request`,
    `Build the image once and tag it with the commit id`,
    `Create staging and production environments with separate secrets`,
    `Require a named reviewer before the production deploy`,
    `Replace stored cloud keys with OIDC role access`,
    `Schedule a nightly eval run to catch silent model changes`,
    `Run a rollback drill in staging and record how long it took`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-kubernetes                                                      */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-kubernetes'] = {
  hook: `Kubernetes will keep your service alive through crashes, deploys and dead machines. It will also scale on exactly the wrong signal while your users wait, if that is what you told it to watch.`,
  intro: `<p><span class="term">Kubernetes</span> (often written K8s) is a system that runs containers across a group of machines. The group is called a <span class="term">cluster</span> and each machine is a <span class="term">node</span>. You do not start containers by hand. You write down the state you want in YAML files: "three copies of this image, this much memory each, reachable under this name". Kubernetes then works all day to make reality match. A container crashes, it starts a new one. A machine dies, it moves the work elsewhere. You ship a new version, it swaps copies one at a time.</p>
<p>Why does a forward deployed engineer need this? Because many large clients already run Kubernetes, with a platform team that owns it. You will be handed a slice of a cluster and told "deploy there". You need to write the files, set memory and CPU sensibly, tell the cluster when your service is healthy, and choose what it scales on.</p>
<p>That last part is where AI services are different. A service that forwards requests to a hosted model spends its life waiting, and waiting uses almost no CPU. The default autoscaling signal is CPU. You will see why that fails and what to use instead.</p>
<p>You also need to know when Kubernetes is too much. For one small service and no platform team, it is a lot of machinery to own.</p>`,
  realLife: {
    title: 'The restaurant manager with one rule',
    body: `<p>A restaurant manager has a standing rule: "three waiters on the floor at all times". A waiter goes home sick, and the manager calls in another without being asked. On new-uniform day, waiters change one at a time, so tables are never left alone. The host at the door sends guests only to a waiter who is ready, not to one still tying an apron. And on a busy night the manager calls in more staff. But think about what the manager watches to decide that. If the rule is "call more staff when waiters are running", it fails on the night when every waiter is standing still at the kitchen hatch, waiting for food, while the queue goes out the door.</p>
<p><strong>At a client site:</strong> a bank ran an internal assistant for analysts. The service was a thin layer that sent each question to a hosted model and streamed the answer back. Autoscaling was set to add copies when CPU passed 70 percent. At month-end, hundreds of analysts used it at once. Answers took over a minute. The dashboard showed CPU at 15 percent and the copy count stuck at two. Nothing looked wrong, because waiting for a model uses no CPU. The forward deployed engineer added a metric for requests in progress per copy and scaled on that. The same work showed the true ceiling was the bank's rate limit at the model provider, so the team added a short queue with a clear "busy, please wait" message and asked the provider for a higher limit, with the numbers to back the request.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>The idea: say what you want, not how to do it</h4>
<p>You give Kubernetes a description of the end state. A part of the cluster called the <span class="term">control plane</span> compares that description with what is really running, over and over, and fixes any difference. This is why a crashed container comes back with nobody awake.</p>
<h4>The objects you will meet</h4>
<table><thead><tr><th>Object</th><th>In plain words</th></tr></thead><tbody>
<tr><td>Pod</td><td>The smallest unit: one running copy of your container (sometimes with a helper container), with its own network address.</td></tr>
<tr><td>ReplicaSet</td><td>Keeps a set number of identical pods running. You rarely touch it directly.</td></tr>
<tr><td>Deployment</td><td>What you actually write. It owns ReplicaSets and handles moving from one version to the next.</td></tr>
<tr><td>Service</td><td>A stable name and address in front of a changing set of pods.</td></tr>
<tr><td>ConfigMap</td><td>Non-secret settings, given to pods as environment variables or files.</td></tr>
<tr><td>Secret</td><td>The same, for keys and passwords, with tighter access rules.</td></tr>
<tr><td>Ingress</td><td>Rules for letting web traffic from outside reach a Service, by host name and path.</td></tr>
<tr><td>HPA</td><td>Horizontal Pod Autoscaler. Adds or removes pods based on a measurement.</td></tr>
<tr><td>Namespace</td><td>A named area of the cluster for one team or one environment.</td></tr>
</tbody></table>
<p>Two tools sit on top. <code>kubectl</code> is the command-line tool for talking to a cluster. <span class="term">Helm</span> is a packaging tool: it turns a set of YAML templates plus a settings file into an installed application you can upgrade and roll back as one thing.</p>
<h4>When Kubernetes is too much</h4>
<p>Kubernetes pays off when there are many services, several teams and people whose job is to run the cluster. It is too much when:</p>
<ul>
<li>You have one or two small services and no platform team.</li>
<li>A managed container service would do. Azure Container Apps, Google Cloud Run and AWS ECS with Fargate run a container and scale it for you, with far less to learn.</li>
<li>The pilot has twenty users. A single server with Docker Compose may be honest and enough.</li>
</ul>
<div class="callout tip">The best rule at a client: use what their platform team already runs and supports. If that is Kubernetes, learn their conventions. If it is not, do not bring a cluster with you.</div>
<div class="callout idea">Coming from Azure App Service? It hides most of this. Deployment slots are close to a rolling update. Scale-out rules are close to an HPA. In Kubernetes you write those rules yourself, which is more work and more control.</div>` },
    { name: 'Intermediate', body: `<h4>Deployments and rolling updates</h4>
<p>A Deployment holds a pod template and creates a ReplicaSet to run it. When you change the image, it creates a new ReplicaSet and shifts pods across a few at a time. That is a <span class="term">rolling update</span>. <code>maxSurge</code> says how many extra pods may exist during the change. <code>maxUnavailable</code> says how many may be missing. Old ReplicaSets are kept, so <code>kubectl rollout undo</code> can go back.</p>
<h4>Services</h4>
<ul>
<li><strong>ClusterIP</strong> (the default): an address that works only inside the cluster. Other pods reach your API by the Service name.</li>
<li><strong>LoadBalancer</strong>: asks the cloud for an outside load balancer that points at the Service.</li>
</ul>
<p>A Service finds its pods by <span class="term">labels</span>, small name-value tags such as <code>app: claims-api</code>. It only sends traffic to pods that are ready.</p>
<h4>Requests and limits</h4>
<table><thead><tr><th></th><th>Request</th><th>Limit</th></tr></thead><tbody>
<tr><td>Meaning</td><td>What is reserved for the pod. Used to choose a node.</td><td>The most it may use.</td></tr>
<tr><td>CPU, if exceeded</td><td>Fine, if the node has spare.</td><td>The container is slowed down (throttled).</td></tr>
<tr><td>Memory, if exceeded</td><td>Fine, but first to go if the node runs short.</td><td>The container is killed (<code>OOMKilled</code>) and restarted.</td></tr>
</tbody></table>
<p>If no node has room for the requests, the pod waits in <code>Pending</code>.</p>
<h4>Probes: how the cluster knows you are well</h4>
<ul>
<li><strong>Liveness:</strong> "Is the process stuck?" Fail it and the container is restarted.</li>
<li><strong>Readiness:</strong> "Can you take traffic now?" Fail it and the pod is taken out of the Service, but not restarted.</li>
<li><strong>Startup:</strong> gives a slow-starting app time before the other two begin.</li>
</ul>
<h4>The autoscaler</h4>
<p>An HPA watches a metric and changes the pod count between a minimum and a maximum. For CPU, the target is a percentage of the CPU <em>request</em>, so the HPA cannot work on CPU unless requests are set.</p>
<h4>Ingress and TLS</h4>
<p>An Ingress object is only a set of rules. An <span class="term">ingress controller</span>, a proxy running in the cluster, reads the rules and does the routing. TLS (the encryption behind https) usually ends at the controller, using a certificate stored in a Secret. A tool such as cert-manager can request and renew certificates for you.</p>
<h4>Helm</h4>
<p>A <span class="term">chart</span> is a folder of YAML templates with a <code>values.yaml</code> file of defaults. Installing a chart creates a <span class="term">release</span>. Each upgrade makes a new numbered revision. <code>helm rollback</code> returns to an earlier one. You keep one small values file per environment.</p>
<div class="callout warn">A Kubernetes Secret is only base64-encoded, which is a way of writing bytes as text, not encryption. Anyone allowed to read Secrets in the namespace can decode it. Never commit Secret files to git.</div>` },
    { name: 'Expert', body: `<h4>Why CPU is a poor scaling signal for LLM proxies</h4>
<p>The HPA's rule is simple: desired pods = current pods times (current metric / target metric), rounded up. With CPU as the metric, it assumes busy means "using CPU". A service that forwards requests to a hosted model is busy in a different way. Each request holds a connection open for many seconds while using almost no CPU. A pod can be full, with requests queuing, at 10 percent CPU. The HPA sees nothing to do.</p>
<p>Scale on what actually fills up:</p>
<ul>
<li><strong>Requests in progress per pod</strong> (concurrency). The most direct signal.</li>
<li><strong>Queue length or queue wait time</strong>, if work goes through a queue.</li>
<li><strong>Tokens per minute</strong> against your provider limit, as a ceiling.</li>
</ul>
<p>The HPA can read custom metrics through a metrics adapter (the Prometheus adapter is a common one), or you can use KEDA, an add-on that scales on outside signals such as queue length. Ask the platform team which one the cluster has.</p>
<div class="callout warn">More pods do not raise your provider's rate limit. If the limit is the bottleneck, scaling out only produces more 429 errors, faster. Put a queue and a clear message in front, and raise the limit.</div>
<p>If you host the model yourself on GPUs, the picture changes again: pods are expensive and slow to start, because the image and the model file are large. Keep a warm minimum and scale on queue length.</p>
<h4>Resources in practice</h4>
<p>Measure memory under real load before choosing a limit. A Python process that loads a tokenizer or a small model can sit far above its idle size, and a limit set too low gives an endless <code>OOMKilled</code> loop (exit code 137). CPU limits are debated: throttling adds latency, so some teams set CPU requests and no CPU limit. Follow the cluster's policy.</p>
<h4>Probe traps</h4>
<p>Do not call the model provider or the database from the liveness probe. When the provider has a slow minute, every pod fails liveness and restarts at once, and a blip becomes an outage. Liveness checks only the process.</p>
<h4>Streams and rolling updates</h4>
<p>When a pod is told to stop, it gets a stop signal, then a grace period (30 seconds by default), then it is killed. A streamed answer in progress is cut. Set <code>terminationGracePeriodSeconds</code> longer than your longest stream and make the server finish open requests. Check the ingress controller's timeouts and response buffering too, or streams will stall or be cut there.</p>
<h4>Ingress today</h4>
<p>The Ingress API is stable, but controllers differ. The community ingress-nginx controller, long the default choice, was retired by its maintainers in 2026. Pick a maintained controller, and look at <span class="term">Gateway API</span>, the newer routing standard. Always ask which one the cluster runs.</p>
<h4>In front of the client</h4>
<p>The platform team will ask: "What do you need from the cluster, what happens when a pod dies, and how does it scale?" Bring:</p>
<ul>
<li>A resource ask: requests and limits per pod, and minimum and maximum pods.</li>
<li>A load test showing pod count against users at once, and the metric you scale on.</li>
<li>A demo: delete a pod during the load test and show the error count.</li>
<li>The measured time for a rolling update and for a rollback.</li>
<li>The provider rate limit, stated as the true ceiling.</li>
</ul>` }
  ],
  flow: {
    title: 'What happens when you roll out a new version',
    steps: [
      { title: 'Apply the change', desc: 'You run helm upgrade or kubectl apply with a new image tag. The control plane records the new desired state.' },
      { title: 'New ReplicaSet is created', desc: 'The Deployment creates a ReplicaSet for the new version and asks it for one pod, as allowed by maxSurge.' },
      { title: 'Pod is scheduled', desc: 'The scheduler picks a node with enough free CPU and memory to cover the pod requests. If none fits, the pod stays Pending.' },
      { title: 'Container starts, probes run', desc: 'The node pulls the image and starts the container. The readiness probe is called until it passes.' },
      { title: 'Service adds the ready pod', desc: 'Only now does the Service send traffic to the new pod. Users are served by old and new pods together.' },
      { title: 'An old pod is stopped', desc: 'An old pod gets the stop signal, finishes open requests within its grace period, and exits.' },
      { title: 'Repeat until done', desc: 'The steps repeat until every pod runs the new version. If new pods never become ready, the rollout stalls and old pods keep serving.' },
      { title: 'Autoscaler keeps watching', desc: 'The HPA keeps comparing its metric with the target and adjusts the pod count between the minimum and maximum.' }
    ]
  },
  code: [
    { lang: 'text', title: 'app.yaml: Deployment + Service + HPA', code: `# app.yaml      apply with:  kubectl apply -n claims -f app.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: claims-api
spec:
  # No "replicas" here: the HPA below owns that number.
  selector:
    matchLabels: {app: claims-api}
  strategy:
    type: RollingUpdate
    rollingUpdate: {maxSurge: 1, maxUnavailable: 0}   # add one new pod before removing an old one
  template:
    metadata:
      labels: {app: claims-api}          # the Service finds pods by this label
    spec:
      terminationGracePeriodSeconds: 90  # time to finish open streams on shutdown
      containers:
        - name: api
          image: ghcr.io/your-org/claims-api:GIT_SHA   # an exact tag, never "latest"
          ports:
            - containerPort: 8000
          envFrom:
            - configMapRef: {name: claims-api-config}   # non-secret settings
            - secretRef: {name: claims-api-secrets}     # keys, from the client's secret process
          resources:
            requests: {cpu: 250m, memory: 256Mi}        # reserved; used to pick a node
            limits: {cpu: "1", memory: 512Mi}           # CPU over = slowed, memory over = killed
          readinessProbe:                # failing = no traffic, but no restart
            httpGet: {path: /readyz, port: 8000}
            periodSeconds: 5
          livenessProbe:                 # failing = restart; checks the process only
            httpGet: {path: /healthz, port: 8000}
            periodSeconds: 10
            failureThreshold: 3
---
apiVersion: v1
kind: Service
metadata:
  name: claims-api
spec:
  type: ClusterIP                        # inside the cluster only; the Ingress brings outside traffic
  selector: {app: claims-api}
  ports:
    - port: 80                           # the Service port
      targetPort: 8000                   # the container port
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: claims-api
spec:
  scaleTargetRef: {apiVersion: apps/v1, kind: Deployment, name: claims-api}
  minReplicas: 2
  maxReplicas: 10
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300    # wait five minutes before removing pods
  metrics:
    - type: Resource                     # works out of the box, but a weak signal for an LLM proxy
      resource:
        name: cpu
        target: {type: Utilization, averageUtilization: 70}   # percent of the CPU request
    # Better for an LLM proxy. Needs a metrics adapter in the cluster and an app
    # metric with this name (the name here is only an example):
    # - type: Pods
    #   pods:
    #     metric: {name: inflight_requests}
    #     target: {type: AverageValue, averageValue: "20"}` },
    { lang: 'text', title: 'ingress.yaml, and a Helm values.yaml excerpt', code: `# ===================== ingress.yaml =====================
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: claims-api
  annotations:
    # Only if the cluster runs cert-manager and has an issuer with this name:
    cert-manager.io/cluster-issuer: letsencrypt-prod
    # Timeouts and buffering for streaming are set with controller-specific
    # annotations. Look them up in the docs of the controller the cluster runs.
spec:
  ingressClassName: YOUR_INGRESS_CLASS   # find it with: kubectl get ingressclass
  tls:
    - hosts: [claims-api.example.com]
      secretName: claims-api-tls         # the certificate is stored in this Secret
  rules:
    - host: claims-api.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: claims-api
                port:
                  number: 80

# ===================== chart/values.yaml (excerpt) =====================
# Defaults for every environment. A small file per environment overrides them,
# for example values-staging.yaml with a different host and fewer replicas.
image:
  repository: ghcr.io/your-org/claims-api
  tag: ""                 # set at deploy time: --set image.tag=GIT_SHA
resources:
  requests: {cpu: 250m, memory: 256Mi}
  limits: {cpu: "1", memory: 512Mi}
autoscaling:
  minReplicas: 2
  maxReplicas: 10
  targetCPUPercent: 70
ingress:
  className: YOUR_INGRESS_CLASS
  host: claims-api.example.com
config:                   # becomes the ConfigMap; no secrets in this file
  LOG_LEVEL: info
  MODEL_NAME: your-model-name   # take a current name from the provider's docs

# How a template reads these values (chart/templates/deployment.yaml):
#   image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
# and in chart/templates/hpa.yaml:
#   minReplicas: {{ .Values.autoscaling.minReplicas }}` },
    { lang: 'bash', title: 'kubectl and helm: deploy, look, debug, roll back', code: `# ALWAYS check which cluster you are pointed at before you change anything.
kubectl config current-context

# --- Plain kubectl ---
kubectl create namespace claims
kubectl apply -n claims -f app.yaml -f ingress.yaml
kubectl rollout status deployment/claims-api -n claims     # waits until the rollout is done

# Look around.
kubectl get pods -n claims -o wide            # status, restarts, which node
kubectl get hpa -n claims                     # current metric against target, pod count
kubectl top pods -n claims                    # real CPU and memory (needs metrics-server)

# Debug a pod that will not start or keeps restarting.
kubectl describe pod POD_NAME -n claims       # read the Events at the bottom first
kubectl logs POD_NAME -n claims --tail=100
kubectl logs POD_NAME -n claims --previous    # logs of the container that just crashed
kubectl get events -n claims --sort-by=.lastTimestamp

# Call the Service from your laptop without exposing it.
kubectl port-forward service/claims-api 8080:80 -n claims

# Go back one version.
kubectl rollout undo deployment/claims-api -n claims

# --- The same application as a Helm release ---
helm lint ./chart                                          # check the chart for mistakes
helm template claims-api ./chart -f values-staging.yaml    # print the final YAML and read it

helm upgrade --install claims-api ./chart --namespace claims --create-namespace -f values-staging.yaml --set image.tag=GIT_SHA --wait --timeout 5m

helm list -n claims                           # releases and their current revision
helm history claims-api -n claims             # every revision, with status
helm rollback claims-api 3 -n claims --wait   # go back to revision 3 (this makes a new revision)

# Helm can also roll back by itself when an upgrade fails. The flag name
# differs between Helm versions, so check: helm upgrade --help` }
  ],
  pitfalls: [
    `Leaving out resource requests. The scheduler packs pods blindly, and an HPA on CPU percentage has nothing to calculate against. Set requests on every container.`,
    `Calling the model provider or the database from the liveness probe. One slow minute upstream restarts every pod at once. Liveness checks the process only.`,
    `Autoscaling an LLM proxy on CPU. The pods are full while CPU stays low. Scale on requests in progress or queue length.`,
    `Setting <code>replicas</code> in the Deployment while an HPA manages it. Every apply resets the count and fights the autoscaler. Leave the field out.`,
    `Treating a Secret as encrypted and committing it to git. It is base64 text. Use the client's secret store and their approved way of syncing it into the cluster.`,
    `Running <code>kubectl</code> against the wrong cluster. Check the current context before every change, and ask for read-only access to production where you can.`
  ],
  quiz: [
    { q: 'A container uses more memory than its memory limit. What does Kubernetes do?', options: ['Slows the container down until its memory use falls again', 'Kills the container, which is then restarted', 'Moves the pod to a larger node without stopping it', 'Raises the limit by itself and records a warning event'], answer: 1, why: 'Memory cannot be throttled. A container over its memory limit is killed (OOMKilled) and restarted. Slowing down is what happens with CPU.' },
    { q: 'An LLM proxy service has an HPA set to 70 percent CPU. Users are queuing, but no pods are added. What is the most likely reason?', options: ['The HPA can only add pods during a rolling update of the Deployment', 'Pods waiting on the model use little CPU, so the metric stays low', 'The Service type is ClusterIP, which turns autoscaling off entirely', 'The readiness probe is passing, which tells the HPA to stay as it is'], answer: 1, why: 'Waiting on a network call uses almost no CPU. The pods are full of open requests, but the HPA only sees a low CPU number and does nothing.' },
    { q: 'The readiness probe starts failing on one pod. What happens to that pod?', options: ['It is restarted at once, like a pod that fails its liveness probe', 'It is deleted and the Deployment is rolled back one version', 'It stays running but stops receiving traffic from the Service', 'It keeps receiving traffic, and only a warning is written'], answer: 2, why: 'Readiness controls traffic, not restarts. The pod is removed from the Service until the probe passes again. Restarts come from the liveness probe.' },
    { q: 'A rolling update uses <code>maxUnavailable: 0</code>. The new image is broken and its pods never become ready. What do users see?', options: ['A full outage, because old pods are removed before new ones start', 'Random errors, because traffic is split between old and new pods', 'A short outage, until Kubernetes rolls back by itself to the old image', 'Normal service, because old pods keep serving while the rollout stalls'], answer: 3, why: 'With maxUnavailable 0, an old pod is removed only after a new one is ready. Unready pods get no traffic, so the rollout stalls and the old version keeps serving. Kubernetes does not undo it by itself.' },
    { q: 'What is a Helm release?', options: ['One installed instance of a chart, with numbered revisions', 'A tagged version of the Helm command-line tool itself', 'A container image that Helm builds out of a chart folder', 'The values file that belongs to one named environment'], answer: 0, why: 'Installing a chart into a cluster creates a release. Each upgrade adds a revision, which is what makes helm rollback possible.' },
    { q: 'Which statement about a Kubernetes Secret is true?', options: ['Its values are encrypted with a key that only the pod holds', 'Its values are base64-encoded, which is not encryption', 'It is rotated by the cluster automatically every thirty days', 'It cannot be read by anyone except the cluster administrator'], answer: 1, why: 'Base64 is just a text form of the bytes. Protection comes from access rules, encryption at rest when the cluster enables it, and keeping the real source in a secret store.' }
  ],
  takeaways: [
    `Kubernetes takes a description of the state you want and keeps working to make it true.`,
    `A Deployment manages pods through ReplicaSets, a Service gives them one stable name, and an Ingress lets outside traffic in.`,
    `Over the CPU limit means slowed down. Over the memory limit means killed. Requests decide where a pod can be placed.`,
    `Liveness restarts a stuck process. Readiness only stops traffic. Never put the model provider behind liveness.`,
    `CPU is a weak scaling signal for services that wait on a model. Scale on requests in progress or queue length, and remember the provider limit.`,
    `Helm packages the YAML as a chart, installs it as a release, and gives you upgrades and rollbacks by revision.`
  ],
  interview: [
    { q: 'Explain resource requests and limits, and what happens when a container goes over each.', a: `<p>A request is what the scheduler reserves for the pod and uses to pick a node. A limit is the hard cap. Going over a CPU limit throttles the container, so it gets slower. Going over a memory limit gets the container killed with OOMKilled, and it is restarted. If no node can fit the requests, the pod stays Pending. The HPA measures CPU as a percentage of the request, so requests must be set.</p>` },
    { q: 'What is the difference between a liveness probe and a readiness probe, and what should each check?', a: `<p>Liveness answers "is the process stuck?", and failing it restarts the container. It should be a cheap check of the process only. Readiness answers "can this pod take traffic right now?", and failing it removes the pod from the Service without a restart. It can include things like "start-up finished". I keep outside dependencies such as the model provider out of liveness, or a short upstream problem restarts every pod.</p>` },
    { q: 'How would you autoscale a service that proxies requests to a hosted LLM?', a: `<p>Not on CPU, because the pods mostly wait on the network and CPU stays low even when they are full. I expose a metric for requests in progress per pod, feed it to the HPA through a metrics adapter or use KEDA, and set a target per pod from a load test. I keep a minimum of two pods and a scale-down delay to avoid flapping. I also state the provider's rate limit as the real ceiling, and handle it with a queue and clear 429 handling, because more pods do not raise it.</p>` },
    { q: 'How do you deploy a new version with no downtime, and how do you go back?', a: `<p>A rolling update with <code>maxUnavailable: 0</code> and a real readiness probe, so an old pod is removed only when a new one is ready. A grace period long enough for open streams to finish. I deploy with <code>helm upgrade --install --wait</code> using an exact image tag. If the new pods never become ready, the old ones keep serving. To go back I run <code>helm rollback</code> to the last good revision, and I have timed that in staging.</p>` },
    { q: 'When would you advise a client not to use Kubernetes?', a: `<p>When they have one or two services, no platform team, and no existing cluster. The cost of running Kubernetes well is people and attention. A managed container service gives health checks, rolling deploys and scaling with far less to own. If the client already runs Kubernetes with a supported platform, I use it and follow their conventions.</p>` }
  ],
  checklist: [
    `Confirm the kubectl context and namespace before every change`,
    `Set CPU and memory requests and a memory limit on every container`,
    `Add a readiness probe and a liveness probe that checks the process only`,
    `Use an exact image tag and a rolling update with maxUnavailable 0`,
    `Set the grace period longer than the longest streamed answer`,
    `Choose the autoscaling metric from a load test, not from the default`,
    `Keep secrets in the client's secret store, not in git or values files`,
    `Ask the platform team which ingress controller and TLS process to use`,
    `Package the manifests as a Helm chart with one values file per environment`,
    `Time a rollback in staging and write the command in the runbook`
  ]
};
