// NexLearn content — Forward Deployed Engineering, Backend & API Engineering (file 2c)
// Lessons: fde-openai-sdk, fde-anthropic-sdk, fde-dspy-handson, fde-edge-client-stacks
window.CONTENT = window.CONTENT || {};

/* ------------------------------------------------------------------ */
/* fde-openai-sdk — OpenAI SDK: Chat Completions, Streaming & Config   */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-openai-sdk'] = {
  hook: `The call that works on your laptop is three lines long. The call that survives a client's gateway, rate limits and slow network is the same three lines plus a client you configured on purpose.`,
  intro: `<p>An <span class="term">SDK</span> (software development kit) is a library that wraps a web API, so you call Python functions instead of building HTTP requests by hand. The OpenAI Python SDK is the most copied one in the industry. Many other providers and tools speak the same "OpenAI-compatible" format, so learning this SDK well pays off far beyond OpenAI itself.</p>
<p>This lesson covers the <span class="term">Chat Completions</span> API. You send a list of messages, and the model sends back the next message. You will learn how to read the answer and the token usage, how to <span class="term">stream</span> text (show it piece by piece while it is being written), and how to handle errors and rate limits.</p>
<p>Then comes the part that matters most at a client site: <span class="term">client configuration</span>. That means timeouts, retries, and the <code>base_url</code> setting that lets the same code talk to the client's API gateway, an Azure-hosted endpoint, or a model running on a local server such as Ollama.</p>
<p>One note before you start. OpenAI also has a newer API called the <span class="term">Responses API</span>, and its own docs now lead with it. Chat Completions is still supported, and it is still the format that most gateways and compatible servers speak. Check the current docs when you choose between the two.</p>`,
  realLife: {
    title: 'The direct line and the switchboard',
    body: `<p>Think about phoning a supplier. You can dial their direct number. Or your company can make you go through its own switchboard, which logs every call and decides who is allowed to ring out. The conversation is the same. Only the number you dial is different. In the SDK, that number is the <code>base_url</code>. The <span class="term">timeout</span> is how long you stay on hold before you hang up. A <span class="term">retry</span> is calling back when the line was busy.</p>
<p><strong>At a client site:</strong> an FDE built a claims-summary prototype for an insurer on her laptop, calling the model provider directly. On site, the security team said no application may call a model provider directly. Every call had to go through the company's internal AI gateway, which adds logging, cost tracking per team and quotas. Because she had kept the key, the base URL and the model name in configuration, the switch was a three-line change. Then long summaries started failing half-way. The gateway closed any connection that was silent for 30 seconds, and the SDK's default patience is far longer than that. The fix was to stream the answer, so bytes kept flowing, and to set the SDK timeout to match the gateway on purpose.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Install and create a client</h4>
<p>Install with <code>pip install openai</code>. Then create a <span class="term">client</span>: the object that holds your key, the server address and the open network connections. <code>OpenAI()</code> with no arguments reads the key from the environment variable <code>OPENAI_API_KEY</code>. Never type a key into your code. Code gets copied, shared and committed.</p>
<h4>Messages and roles</h4>
<p>A chat call sends a list of messages. Each message has a <span class="term">role</span> (who is speaking) and <code>content</code> (the text).</p>
<table><thead><tr><th>Role</th><th>Who it is</th><th>What it is for</th></tr></thead><tbody>
<tr><td><code>system</code></td><td>You, the developer</td><td>Standing rules: tone, format, what to refuse. Some newer OpenAI models name this role <code>developer</code>.</td></tr>
<tr><td><code>user</code></td><td>The person asking</td><td>The question or the task.</td></tr>
<tr><td><code>assistant</code></td><td>The model</td><td>Earlier answers, sent back so the model can see the chat so far.</td></tr>
</tbody></table>
<p>The model remembers nothing between calls. To continue a chat, you send the whole list again with the new question at the end.</p>
<h4>Two settings you will set every time</h4>
<ul>
<li><strong>Max tokens.</strong> A cap on how long the answer may be. You pay for output tokens, so this is also a cost cap. OpenAI's newer models call it <code>max_completion_tokens</code>. Older models and many compatible servers call it <code>max_tokens</code>.</li>
<li><strong>Temperature.</strong> How much randomness is allowed. Use 0 for the same answer every time (extraction, classification). Use a higher value for variety. Some reasoning models fix this value and reject any other.</li>
</ul>
<h4>Reading the response</h4>
<ul>
<li><code>resp.choices[0].message.content</code> is the answer text.</li>
<li><code>resp.choices[0].finish_reason</code> says why it stopped. <code>"stop"</code> means it finished. <code>"length"</code> means it hit your cap and the answer is cut off.</li>
<li><code>resp.usage</code> holds <code>prompt_tokens</code> (what you sent), <code>completion_tokens</code> (what came back) and <code>total_tokens</code>.</li>
</ul>
<div class="callout tip">Log the usage numbers on every call from the first day. When the client asks "what will this cost per month?", you will have real data instead of a guess.</div>
<h4>Coming from C#?</h4>
<table><thead><tr><th>In .NET you would use</th><th>In the Python SDK</th></tr></thead><tbody>
<tr><td>One shared <code>HttpClient</code></td><td>One shared <code>OpenAI()</code> client</td></tr>
<tr><td><code>await</code> on an async call</td><td><code>AsyncOpenAI</code> with <code>await</code></td></tr>
<tr><td><code>await foreach</code> over <code>IAsyncEnumerable&lt;T&gt;</code></td><td><code>for chunk in stream</code></td></tr>
<tr><td>A Polly retry policy</td><td>The built-in <code>max_retries</code> setting</td></tr>
</tbody></table>` },
    { name: 'Intermediate', body: `<h4>Streaming: text as it is written</h4>
<p>Without streaming, you wait for the whole answer. With <code>stream=True</code>, the server sends small <span class="term">chunks</span> as the model writes them. Under the hood this is <span class="term">server-sent events</span>: one long HTTP response where the server keeps writing short lines of data.</p>
<p>Each chunk carries a small piece of text in <code>chunk.choices[0].delta.content</code>. That value can be <code>None</code> or an empty string, for example in the first chunk (which only carries the role) and the last (which carries the finish reason). You collect the pieces and join them.</p>
<p>A stream does not include usage unless you ask. Pass <code>stream_options={"include_usage": True}</code> and one extra chunk arrives at the end. That chunk has an <em>empty</em> <code>choices</code> list and a filled <code>usage</code>. So always check <code>chunk.choices</code> before you read index 0.</p>
<h4>Errors you must tell apart</h4>
<table><thead><tr><th>Exception</th><th>What happened</th><th>Retry?</th></tr></thead><tbody>
<tr><td><code>APIConnectionError</code>, <code>APITimeoutError</code></td><td>The server was not reached, or was too slow</td><td>Yes</td></tr>
<tr><td><code>RateLimitError</code> (429)</td><td>Too many requests or tokens per minute</td><td>Yes, after a wait</td></tr>
<tr><td><code>InternalServerError</code> (5xx)</td><td>The provider had a problem</td><td>Yes</td></tr>
<tr><td><code>BadRequestError</code> (400)</td><td>Your request is wrong, for example too long</td><td>No. Fix the request.</td></tr>
<tr><td><code>AuthenticationError</code> (401)</td><td>The key is wrong or missing</td><td>No. Fix the key.</td></tr>
</tbody></table>
<p>All of these inherit from <code>openai.APIError</code>. Errors with a status code also carry a <code>request_id</code>. Log it. The provider or the gateway team can trace one request with it.</p>
<h4>Rate limits</h4>
<p>A <span class="term">rate limit</span> is a cap on how much you may send per minute, counted in requests and in tokens. Go over it and you get status 429. The SDK already retries for you: connection errors, 408, 409, 429 and 5xx are retried twice by default, with <span class="term">exponential backoff</span> (each wait is longer than the one before). A 429 can also mean the account is out of credit. No retry fixes that, so read the error message.</p>
<div class="callout warn">Once a stream has started, the SDK does not retry it. If it breaks half-way, your code decides: show the partial text, or start again.</div>
<h4>Client configuration</h4>
<ul>
<li><strong>timeout:</strong> seconds to wait per attempt. The default is 10 minutes. Set it on purpose.</li>
<li><strong>max_retries:</strong> how many times to try again. The default is 2.</li>
<li><strong>base_url:</strong> where requests are sent.</li>
</ul>
<table><thead><tr><th>Target</th><th>base_url looks like</th><th>Note</th></tr></thead><tbody>
<tr><td>Client API gateway</td><td><code>https://ai-gateway.client.example/v1</code></td><td>The key comes from the gateway team</td></tr>
<tr><td>Azure-style endpoint</td><td><code>https://your-resource.openai.azure.com/openai/v1/</code></td><td><code>model</code> is your deployment name. Older versioned endpoints use the <code>AzureOpenAI</code> class.</td></tr>
<tr><td>Local server (Ollama)</td><td><code>http://localhost:11434/v1</code></td><td>The key is ignored but must not be empty</td></tr>
</tbody></table>
<p>For one special call, <code>client.with_options(timeout=5.0)</code> gives a copy of the client with different settings.</p>` },
    { name: 'Expert', body: `<h4>One client, many calls: connection pooling</h4>
<p>The client keeps a <span class="term">connection pool</span>: a set of open HTTPS connections that it reuses. Opening a new connection costs a TCP handshake and a TLS handshake before any data moves. If you create a new client for every request, you pay that cost every time, and under load you can run out of sockets. Create one client when the app starts and share it. It is safe to share between threads.</p>
<h4>Async for many calls at once</h4>
<p><code>AsyncOpenAI</code> has the same methods, used with <code>await</code>, so one event loop can hold many calls in flight. Cap them with an <code>asyncio.Semaphore</code>, or you will hit the rate limit yourself. Close the async client before the program ends.</p>
<h4>Timeouts are a budget</h4>
<p>The worst-case wait is roughly <code>timeout x (max_retries + 1)</code> plus the backoff waits. With a 60-second timeout and 2 retries, that is three minutes. Decide how long a user may wait, then work backwards.</p>
<ul>
<li><strong>Proxies have their own clocks.</strong> Gateways and load balancers often close a connection that is silent for a while. A long non-streamed answer is silent until the end. Streaming keeps bytes moving.</li>
<li><strong>Retries multiply.</strong> If your code tries 3 times and the gateway also tries 3 times, one user click can become 9 calls. This is a <span class="term">retry storm</span>. Retry in one layer only.</li>
<li><strong>A retry can pay twice.</strong> A request that timed out on your side may have finished on the server. If your code does something for each call, such as writing a record, make that step safe to repeat.</li>
</ul>
<h4>"Compatible" does not mean identical</h4>
<p>A gateway or local server that speaks this format may not support every feature: tool calling, strict JSON output, usage in streams, or the newer parameter names. Write a small smoke test for the features you depend on and run it against every <code>base_url</code> you plan to use.</p>
<div class="callout idea">Put the model call behind one small function of your own, such as <code>ask(messages)</code>. Then a switch to another endpoint, or to the Responses API, is a change in one file.</div>
<h4>Chat Completions or Responses?</h4>
<p>The Responses API (<code>client.responses.create</code>) is where OpenAI adds its newest features. Chat Completions is the widely copied format. On a client site the choice is often made for you by what their gateway supports. Check the current docs for both.</p>
<h4>In front of the client</h4>
<p>The question you will get: <strong>"What happens to our users when the model provider is slow or down?"</strong> Bring evidence:</p>
<ul>
<li>The configuration on one slide: timeout, retries, and a <code>base_url</code> that points at <em>their</em> gateway.</li>
<li>The worst-case wait as a number of seconds, and the fallback message the user sees after it.</li>
<li>One sample log line per call: request id, model, tokens in and out, latency, number of retries.</li>
<li>Results of a load test at their expected volume: median and 95th-percentile latency, and how many 429s were seen.</li>
</ul>` }
  ],
  flow: {
    title: 'One chat call, from your code to the answer',
    steps: [
      { title: 'Build the client once', desc: 'At startup, read the key, base_url, timeout and retry count from configuration and create one shared client.' },
      { title: 'Assemble the messages', desc: 'System rules first, then the chat so far, then the new user question.' },
      { title: 'Send the request', desc: 'The SDK takes an open connection from its pool and posts JSON to base_url plus /chat/completions.' },
      { title: 'Gateway and provider checks', desc: 'The key and the rate limit are checked. On a 429 or 5xx the SDK waits and tries again.' },
      { title: 'The model generates', desc: 'Tokens are produced one by one. With streaming on, chunks are sent as they are made.' },
      { title: 'Read the result', desc: 'Take the text, check finish_reason for a cut-off answer, and read the token usage.' },
      { title: 'Log and return', desc: 'Record request id, model, tokens and latency. The connection goes back to the pool for the next call.' }
    ]
  },
  code: [
    { lang: 'python', title: 'A chat call: messages, settings, answer and usage', code: `# pip install openai
import os
from openai import OpenAI

# Take a current model name from your provider's docs (or from the client's gateway team).
MODEL = os.environ.get("CHAT_MODEL", "your-model-name")

# Reads OPENAI_API_KEY from the environment. Create it once and reuse it.
client = OpenAI()

messages = [
    {"role": "system", "content": "You are a claims assistant. Answer in two short sentences."},
    {"role": "user", "content": "What is a deductible?"},
]

resp = client.chat.completions.create(
    model=MODEL,
    messages=messages,
    temperature=0,               # repeatable answers; some reasoning models reject this
    max_completion_tokens=200,   # cap on the answer; many compatible servers use max_tokens
)

choice = resp.choices[0]
answer = choice.message.content or ""
print(answer)

# "stop" = finished normally. "length" = cut off by the token cap.
if choice.finish_reason == "length":
    print("[warning] answer was cut off: raise the cap or ask for less")

# Usage is what you pay for. Log it on every call.
if resp.usage is not None:
    u = resp.usage
    print("input:", u.prompt_tokens, "output:", u.completion_tokens, "total:", u.total_tokens)

# The model has no memory. To continue, append the answer and the next question,
# then send the whole list again.
messages.append({"role": "assistant", "content": answer})
messages.append({"role": "user", "content": "Give one example with numbers."})
follow_up = client.chat.completions.create(model=MODEL, messages=messages,
                                           max_completion_tokens=200)
print(follow_up.choices[0].message.content)` },
    { lang: 'python', title: 'A streaming loop that assembles the text and handles errors', code: `import os
import openai
from openai import OpenAI

MODEL = os.environ.get("CHAT_MODEL", "your-model-name")
client = OpenAI()

def stream_answer(question: str) -> str:
    """Print text as it arrives and return the full answer."""
    parts: list[str] = []
    usage = None
    try:
        stream = client.chat.completions.create(
            model=MODEL,
            messages=[{"role": "user", "content": question}],
            stream=True,
            stream_options={"include_usage": True},   # adds one last chunk with usage
        )
        for chunk in stream:
            # The usage chunk has an empty choices list, so check before indexing.
            if chunk.choices:
                piece = chunk.choices[0].delta.content
                if piece:                       # None or "" on the role chunk and the final chunk
                    parts.append(piece)
                    print(piece, end="", flush=True)
            if chunk.usage is not None:
                usage = chunk.usage
    except openai.RateLimitError:
        # A 429 after the SDK's own retries ran out. Tell the user; do not loop forever.
        print("[busy] rate limit reached, please try again shortly")
    except openai.APIConnectionError as err:
        # Network trouble or a timeout (APITimeoutError is a subclass of this one).
        print("[network] could not reach the model:", err.__cause__)
    except openai.APIStatusError as err:
        # Any other 4xx or 5xx. The request id lets the provider trace this call.
        print("[error] status", err.status_code, "request id:", err.request_id)
    print()
    if usage is not None:
        print("tokens in/out:", usage.prompt_tokens, usage.completion_tokens)
    return "".join(parts)    # may be partial if the stream broke half-way

if __name__ == "__main__":
    stream_answer("Explain a rate limit in one sentence.")` },
    { lang: 'python', title: 'A configured client: timeout, retries, base_url, and an async version', code: `import asyncio
import os
from openai import AsyncOpenAI, OpenAI

MODEL = os.environ.get("CHAT_MODEL", "your-model-name")

def make_client() -> OpenAI:
    """One place that decides where calls go and how patient we are."""
    return OpenAI(
        # For example the client's gateway, an Azure-style .../openai/v1/ endpoint,
        # or a local server: http://localhost:11434/v1 for Ollama.
        base_url=os.environ.get("LLM_BASE_URL"),   # None = the SDK's normal default
        api_key=os.environ["LLM_API_KEY"],         # local servers ignore it but need a value
        timeout=30.0,       # seconds per attempt; the SDK default is far longer
        max_retries=2,      # retried: connection errors, 408, 409, 429 and 5xx
    )

client = make_client()      # module level: created once, shared by every request

def quick_classify(text: str) -> str:
    # Per-call override: this call must be fast, and one retry is enough.
    fast = client.with_options(timeout=8.0, max_retries=1)
    resp = fast.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": "One word, positive or negative: " + text}],
    )
    return resp.choices[0].message.content or ""

# Async version for many calls at once. Same settings, same methods, with await.
aclient = AsyncOpenAI(
    base_url=os.environ.get("LLM_BASE_URL"),
    api_key=os.environ["LLM_API_KEY"],
    timeout=30.0,
    max_retries=2,
)

async def classify_async(text: str, limit: asyncio.Semaphore) -> str:
    async with limit:       # the semaphore keeps us under the rate limit
        resp = await aclient.chat.completions.create(
            model=MODEL,
            messages=[{"role": "user", "content": "One word, positive or negative: " + text}],
        )
        return resp.choices[0].message.content or ""

async def main() -> None:
    limit = asyncio.Semaphore(5)    # at most 5 calls in flight
    reviews = ["Great service", "Never again", "Quick and friendly"]
    labels = await asyncio.gather(*(classify_async(r, limit) for r in reviews))
    print(list(zip(reviews, labels)))
    await aclient.close()           # close async clients before the loop ends

if __name__ == "__main__":
    asyncio.run(main())` }
  ],
  pitfalls: [
    `Creating a new client inside every request. You throw away the connection pool and pay a fresh TLS handshake each time. Create one client at startup and share it.`,
    `Leaving the default timeout. Ten minutes per attempt, times three attempts, is far longer than any user or gateway will wait. Set timeout and max_retries on purpose.`,
    `Retrying in several layers. Your loop, the SDK and the gateway each retry, and one click becomes many calls. Pick one layer to own retries.`,
    `Reading <code>chunk.choices[0]</code> without a check. The usage chunk has an empty choices list, and <code>delta.content</code> can be None. Guard both.`,
    `Ignoring <code>finish_reason</code>. An answer cut off at the token cap looks fine in a quick test and breaks JSON parsing in production.`,
    `Assuming every "OpenAI-compatible" server supports every feature. Smoke-test tools, JSON output and streaming usage against each base_url you will use.`
  ],
  quiz: [
    { q: 'Your service creates a new <code>OpenAI()</code> client inside every request handler. What is the main cost?', options: ['Each request opens a new connection and repeats the TLS handshake', 'Each request is billed at a higher price for its input tokens', 'The provider blocks any key that is used by more than one client', 'The SDK refuses to retry calls that come from short-lived clients'], answer: 0, why: 'The client owns the connection pool. A new client per request cannot reuse open connections, so every call pays the setup cost again.' },
    { q: 'A streamed call asks for usage with <code>stream_options</code>. Why must the loop check <code>chunk.choices</code> before reading index 0?', options: ['The first chunk always carries two choices instead of one', 'The final usage chunk arrives with an empty choices list', 'The SDK raises an error on every chunk that holds text', 'The choices list is only filled when temperature is zero'], answer: 1, why: 'When usage is requested, one extra chunk comes at the end with usage filled in and no choices. Indexing it without a check raises an IndexError.' },
    { q: 'A client has <code>timeout=60</code> and <code>max_retries=2</code>. Every attempt times out. Roughly how long does the caller wait for the error?', options: ['About 60 seconds, because the retries run in parallel', 'About 120 seconds, plus the short backoff waits', 'About 180 seconds, plus the short backoff waits', 'About 20 seconds, because the budget is split by three'], answer: 2, why: 'Two retries means three attempts in a row. Each one can use the full 60 seconds, so the worst case is about three minutes.' },
    { q: 'Which of these errors should your code NOT retry automatically?', options: ['A 429 saying the requests-per-minute limit was passed', 'A 503 from the provider during a short outage', 'A connection timeout on a slow network link', 'A 400 saying the prompt is too long for the model'], answer: 3, why: 'A 400 means the request itself is wrong. Sending the same request again gives the same error. The other three are temporary and can succeed on a later try.' },
    { q: 'You must move a prototype from calling OpenAI directly to the client\'s approved gateway, which speaks the same format. What should change?', options: ['Every call site, rewritten against a new gateway SDK', 'The base_url and key, both read from configuration', 'The message roles, since gateways rename system', 'Nothing, since the SDK finds gateways by itself'], answer: 1, why: 'A compatible gateway only needs a different address and its own key. If both live in configuration, no call site changes.' },
    { q: 'A response comes back with <code>finish_reason</code> equal to "length". What does that tell you?', options: ['The prompt was too long and was rejected before it ran', 'The model decided the answer was complete and stopped', 'The answer hit the output token cap and was cut off', 'The stream was closed early by a proxy idle timeout'], answer: 2, why: '"length" means generation stopped because the maximum output tokens were reached. The text is incomplete, so raise the cap or ask for a shorter answer.' }
  ],
  takeaways: [
    `A chat call is a list of role-tagged messages in and one assistant message out. The model keeps no memory, so you resend the history.`,
    `Always read three things from a response: the text, the finish_reason and the usage.`,
    `Streaming sends chunks as they are written. Join the delta pieces, guard for empty choices, and ask for usage if you need it.`,
    `The SDK retries temporary failures for you. Know the defaults (2 retries, a 10-minute timeout) and change them on purpose.`,
    `base_url is the switch between the provider, a client gateway, an Azure-style endpoint and a local server. Keep it in configuration.`,
    `Create one client and reuse it. The connection pool lives inside it.`
  ],
  interview: [
    { q: 'How would you configure an LLM client for a production service?', a: `<p>I create one client at startup and share it, so the connection pool is reused. The key, base URL and model name come from configuration or a secret store. I set the timeout from the user-facing time budget and keep retries low for interactive calls, because the worst-case wait is timeout times attempts. Retries live in one layer only. Every call logs request id, model, tokens, latency and retry count.</p>` },
    { q: 'Why stream a response, apart from making the UI feel faster?', a: `<p>Streaming cuts the time to the first visible text, which is what users notice. It also keeps bytes flowing, so proxies and gateways with idle timeouts do not close a long generation. And it lets the user cancel early, which saves output tokens. The cost is more complex code: partial answers, no automatic retry once the stream has started, and usage only if you ask for it.</p>` },
    { q: 'How do you handle rate limits?', a: `<p>First I let the SDK's built-in backoff handle short bursts of 429s. For batch work I cap concurrency with a semaphore so I stay under the requests and tokens per minute I was given. For user-facing calls I keep retries low and show a clear "busy" message instead of hanging. I also read the error text, because a 429 for an exhausted quota will never succeed on retry.</p>` },
    { q: 'What does "OpenAI-compatible" mean, and what is the catch?', a: `<p>It means the server accepts the same request and response shape as Chat Completions, so the official SDK works when you change base_url. The catch is that the feature set is rarely complete. Tool calling, strict JSON output, some parameter names and usage reporting can differ. I run a smoke test of the features I rely on against each endpoint before I promise anything.</p>` }
  ],
  checklist: [
    `Read the key, base URL and model name from configuration or the client's secret store`,
    `Create one client at startup and share it across requests`,
    `Set timeout and max_retries on purpose and write down the worst-case wait`,
    `Check finish_reason and handle a cut-off answer`,
    `Log request id, model, tokens, latency and retries for every call`,
    `Guard the streaming loop against empty choices and None content`,
    `Catch connection, rate-limit and status errors separately`,
    `Run a feature smoke test against every base_url you will use`,
    `Confirm the gateway's idle timeout and rate limits with the client's platform team`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-anthropic-sdk — Anthropic SDK & Prompt Caching                  */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-anthropic-sdk'] = {
  hook: `If you send the same 40-page handbook with every question, you pay to have it read from page one every time. Prompt caching lets the model keep its place in the book.`,
  intro: `<p>The <span class="term">Anthropic SDK</span> is the Python library for calling Claude models. Its main API is the <span class="term">Messages API</span>. It looks like the chat API you already know, with a few rules of its own: the system prompt is a separate parameter, a maximum output length is required, and the answer comes back as a list of <span class="term">content blocks</span> (small typed pieces such as text or a tool request) instead of one string.</p>
<p>The second half of this lesson is <span class="term">prompt caching</span>. Many client prompts start with the same long text on every call: a policy handbook, a product catalogue, a set of tool definitions. Caching lets the provider reuse the work it already did on that long, stable start. You pay less for those tokens and the answer starts sooner.</p>
<p>Caching is simple to switch on and easy to break without noticing. One changed character near the top of the prompt and you are back to full price, with no error. So this lesson also teaches you to read the cache numbers in the usage report and to lay out prompts so the stable part always comes first.</p>
<p>Exact minimum sizes, lifetimes and prices change between models and over time. This lesson gives the durable ideas and tells you where to check the current docs.</p>`,
  realLife: {
    title: 'The handbook that stays open on the desk',
    body: `<p>Imagine a help-desk worker with a thick policy handbook. In the slow way, every time the phone rings she takes the handbook from the shelf, reads it from the first page, and only then answers. In the fast way, she reads it once and leaves it open on the desk with her notes. The next caller gets an answer much sooner. If nobody calls for a while, the desk is cleared and the next call is slow again. And if someone swaps the handbook for a new edition, even with one word changed on page one, her notes no longer match and she has to start over. That is prompt caching: the notes are the cache, the quiet time is the lifetime, and the changed word is a cache miss.</p>
<p><strong>At a client site:</strong> a hospital group ran an internal assistant that answered staff questions from a long visitor-and-safety handbook. Every question sent the full handbook. The bill was higher than planned and answers were slow to start. The FDE added a cache marker after the handbook, but the usage report still showed zero tokens read from the cache. The cause was one line at the very top of the system prompt: "Current time: ..." with the time to the second. Every request had a different first line, so no prefix ever matched. She moved the time into the user message, after the marker. On the next test, the first call wrote the cache and the second call read it. She then showed the operations lead the hit ratio from a real day of traffic instead of a promise.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Create a client</h4>
<p>Install with <code>pip install anthropic</code>. <code>anthropic.Anthropic()</code> creates a client and reads the key from the environment variable <code>ANTHROPIC_API_KEY</code>. As with any SDK, create the client once and reuse it.</p>
<h4>The Messages API in four rules</h4>
<ol>
<li><strong>The system prompt is a top-level parameter.</strong> You pass <code>system="..."</code> next to <code>messages</code>. It is not a message with a role.</li>
<li><strong>Messages are user and assistant turns.</strong> The list starts with a user turn. To continue a chat, you send the earlier turns again.</li>
<li><strong><code>max_tokens</code> is required.</strong> Every call must say the most output it will accept.</li>
<li><strong>The answer is a list of content blocks.</strong> Each block has a <code>type</code>. A plain answer has one block of type <code>text</code>. Other types exist, such as a request to use a tool.</li>
</ol>
<h4>Reading the response</h4>
<ul>
<li><code>message.content</code> is the list of blocks. Take the <code>.text</code> of the blocks whose type is <code>text</code>.</li>
<li><code>message.stop_reason</code> says why the model stopped: <code>end_turn</code> (finished), <code>max_tokens</code> (cut off by your cap), <code>stop_sequence</code> (it wrote a stop word you set) or <code>tool_use</code> (it wants a tool to be run). A few more values exist. Check the docs.</li>
<li><code>message.usage</code> holds <code>input_tokens</code> and <code>output_tokens</code>.</li>
</ul>
<h4>Side by side with the OpenAI chat API</h4>
<table><thead><tr><th>Thing</th><th>OpenAI Chat Completions</th><th>Anthropic Messages</th></tr></thead><tbody>
<tr><td>System prompt</td><td>A message with role <code>system</code></td><td>Top-level <code>system</code> parameter</td></tr>
<tr><td>Output cap</td><td>Optional</td><td><code>max_tokens</code>, required</td></tr>
<tr><td>Answer text</td><td>One string</td><td>A list of typed blocks</td></tr>
<tr><td>Why it stopped</td><td><code>finish_reason</code></td><td><code>stop_reason</code></td></tr>
<tr><td>Usage fields</td><td><code>prompt_tokens</code>, <code>completion_tokens</code></td><td><code>input_tokens</code>, <code>output_tokens</code></td></tr>
</tbody></table>
<h4>Prompt caching, the picture</h4>
<p>A <span class="term">prefix</span> is the first part of a prompt, counted from the very start. If many requests begin with the same long prefix, the provider can keep its work on that part for a short time and reuse it. You mark where the stable part ends. That mark is called a <span class="term">cache breakpoint</span>.</p>
<div class="callout idea">Caching never changes the answer. It only changes what the input costs and how fast the first word arrives.</div>
<h4>Coming from C#?</h4>
<p>Think of <code>message.content</code> as a <code>List&lt;ContentBlock&gt;</code> where each item has a <code>Type</code> property. You check the type before you read the fields, much like a <code>switch</code> on a base class. The streaming helper is used with Python's <code>with</code> block, which plays the role of <code>using</code> in C#: it closes the connection when the block ends.</p>` },
    { name: 'Intermediate', body: `<h4>Streaming</h4>
<p>The SDK has a helper for streaming: <code>client.messages.stream(...)</code>, used in a <code>with</code> block. Loop over <code>stream.text_stream</code> to get text pieces as they arrive. When the loop ends, <code>stream.get_final_message()</code> gives you the complete message, with <code>stop_reason</code> and <code>usage</code> filled in.</p>
<h4>How prompt caching works</h4>
<p>The model reads a prompt from the start, and that reading is real computing work. With caching, the provider saves the result of that work for a prefix. A later request that begins with <em>exactly</em> the same prefix skips the work. Two things improve: those input tokens are billed at a much lower rate, and the time to the first word drops.</p>
<h4>Placing a breakpoint with cache_control</h4>
<p>You add <code>"cache_control": {"type": "ephemeral"}</code> to a content block. Everything from the start of the prompt up to and including that block becomes the cached prefix. To mark the system prompt, pass <code>system</code> as a list of text blocks instead of one string, and put the marker on the last stable block.</p>
<p>The prefix is always built in the same order: <strong>tools, then system, then messages</strong>. You can place a small number of breakpoints in one request (four at the time of writing).</p>
<h4>What must stay identical</h4>
<p>A cache hit needs the prefix to match exactly, character for character. These break it:</p>
<ul>
<li>A date, time, request id or user name near the top.</li>
<li>Tool definitions that changed, or that are sent in a different order.</li>
<li>Retrieved documents placed before the breakpoint in a different order each time.</li>
<li>Extra spaces or a different line ending from a template change.</li>
</ul>
<h4>Minimum size and lifetime</h4>
<ul>
<li><strong>Minimum size.</strong> A prefix that is too short is not cached. There is no error. The request just runs at normal price. The minimum depends on the model and ranges from a few hundred to a few thousand tokens.</li>
<li><strong>Lifetime.</strong> An entry lives for a short <span class="term">time-to-live</span> (TTL), a few minutes by default. Each read resets the clock. A longer lifetime can be requested for a higher write price.</li>
</ul>
<p>Check the current docs for the exact numbers for your model.</p>
<h4>Reading the cache numbers in usage</h4>
<table><thead><tr><th>Field</th><th>Meaning</th><th>Price</th></tr></thead><tbody>
<tr><td><code>cache_creation_input_tokens</code></td><td>Tokens written to the cache by this call</td><td>A bit more than normal input</td></tr>
<tr><td><code>cache_read_input_tokens</code></td><td>Tokens read from the cache by this call</td><td>A small fraction of normal input</td></tr>
<tr><td><code>input_tokens</code></td><td>Tokens after the last breakpoint</td><td>Normal input</td></tr>
</tbody></table>
<div class="callout warn">With caching on, <code>input_tokens</code> is no longer your total input. Total input is the sum of all three fields. If both cache fields are 0, nothing was cached, and the usual reason is a prefix below the minimum size.</div>` },
    { name: 'Expert', body: `<h4>Design the prompt so the stable part comes first</h4>
<p>Sort every part of the prompt by how often it changes, slowest first.</p>
<table><thead><tr><th>Part</th><th>Changes</th><th>Where it goes</th></tr></thead><tbody>
<tr><td>Tool definitions</td><td>Per release</td><td>First (tools are always the start of the prefix)</td></tr>
<tr><td>Role and rules</td><td>Per release</td><td>System, first block</td></tr>
<tr><td>Handbook, catalogue, examples</td><td>Weekly or monthly</td><td>System, later block, then a breakpoint</td></tr>
<tr><td>Chat history</td><td>Every turn (it only grows)</td><td>Messages, with a breakpoint near the end</td></tr>
<tr><td>Today's date, user details, the new question</td><td>Every request</td><td>After the last breakpoint</td></tr>
</tbody></table>
<p>Use more than one breakpoint when parts change at different speeds. In a growing chat, a breakpoint on the latest block lets each turn reuse the turn before. The docs also describe an automatic mode, where one top-level <code>cache_control</code> field moves the breakpoint forward for you. Its support differs between cloud platforms, so check before you rely on it.</p>
<h4>The economics</h4>
<p>A cache write costs more than normal input. A cache read costs much less. So caching pays off only when a prefix is read at least once or twice before it expires.</p>
<ul>
<li><strong>Low traffic.</strong> If calls arrive further apart than the lifetime, every call pays the write price and none gets a read. That is worse than no caching. Use the longer lifetime, or switch caching off for that route.</li>
<li><strong>Parallel bursts.</strong> An entry can be read only after the first response has started. Fifty identical requests fired at the same moment can all pay for a write. Send one request first, then the rest.</li>
<li><strong>Rollouts.</strong> After a deploy that changes the system prompt, entries written for the old prompt no longer match. Expect a short cost bump after each prompt release.</li>
</ul>
<h4>Failure modes that give no error</h4>
<ul>
<li>The prefix is under the minimum size, so nothing is cached.</li>
<li>The breakpoint sits on a block that changes every request, so each call writes and none reads.</li>
<li>A setting that shapes the prompt changed, such as the tool definitions. The docs list what does this.</li>
</ul>
<div class="callout tip">Put the hit ratio on a dashboard and alert when it falls. A silent cache miss shows up as a bigger bill weeks later, unless you watch for it.</div>
<h4>In front of the client</h4>
<p>Expect two questions. First: <strong>"How much does this really save us?"</strong> Bring the hit ratio from one real day of traffic, the input cost with and without caching worked out from the provider's current price sheet, and the time to first word before and after.</p>
<p>Second: <strong>"Does caching mean the provider stores our handbook?"</strong> Explain that a processed copy of the prefix is kept for a short lifetime and is not shared with other organisations. For exact retention terms, point them to the provider's current data-handling documentation. This is general information, not legal advice, so ask them to confirm it with their own counsel or compliance team.</p>` }
  ],
  flow: {
    title: 'A cached prompt: the first call and the second call',
    steps: [
      { title: 'Lay out the prompt', desc: 'Stable parts first: tools, rules, handbook. Changing parts last: date, user details, the new question.' },
      { title: 'Mark the breakpoint', desc: 'Add cache_control to the last stable block. Everything up to it is the prefix.' },
      { title: 'First call: cache write', desc: 'The whole prompt is processed. The prefix is stored. Usage shows cache_creation_input_tokens.' },
      { title: 'Second call arrives', desc: 'It comes within the lifetime. The provider checks whether its prefix matches a stored one exactly.' },
      { title: 'Cache read', desc: 'The stored work is reused. Usage shows cache_read_input_tokens, and the lifetime clock is reset.' },
      { title: 'Only the tail is fresh', desc: 'The tokens after the breakpoint, such as the new question, are processed and billed as normal input.' },
      { title: 'Measure', desc: 'Add the three input fields, compute the hit ratio, and alert when it drops.' }
    ]
  },
  code: [
    { lang: 'python', title: 'A basic Messages call, plus streaming', code: `# pip install anthropic
import os
import anthropic

# Take a current model name from Anthropic's docs.
MODEL = os.environ.get("CLAUDE_MODEL", "your-model-name")

# Reads ANTHROPIC_API_KEY from the environment. Create it once and reuse it.
client = anthropic.Anthropic()

message = client.messages.create(
    model=MODEL,
    max_tokens=300,          # required on every call
    system="You are a hospital policy assistant. Answer in plain English.",   # top-level
    messages=[
        {"role": "user", "content": "How many visitors may a patient have at once?"},
    ],
)

# content is a list of blocks. Keep the text blocks and join them.
text = "".join(block.text for block in message.content if block.type == "text")
print(text)

# end_turn = finished. max_tokens = cut off by the cap.
print("stop_reason:", message.stop_reason)
if message.stop_reason == "max_tokens":
    print("[warning] answer was cut off")

print("input:", message.usage.input_tokens, "output:", message.usage.output_tokens)

# Streaming: the helper yields text pieces and builds the final message for you.
with client.messages.stream(
    model=MODEL,
    max_tokens=300,
    messages=[{"role": "user", "content": "Explain triage in two sentences."}],
) as stream:
    for piece in stream.text_stream:
        print(piece, end="", flush=True)
    final = stream.get_final_message()
print()
print("stop_reason:", final.stop_reason, "| output tokens:", final.usage.output_tokens)` },
    { lang: 'python', title: 'A cached system prefix with cache_control', code: `import os
from pathlib import Path
import anthropic

MODEL = os.environ.get("CLAUDE_MODEL", "your-model-name")
client = anthropic.Anthropic()

# The long, stable part. Loaded once, so every request sends exactly the same text.
HANDBOOK = Path("visitor_policy_handbook.txt").read_text(encoding="utf-8")

SYSTEM_BLOCKS = [
    {
        "type": "text",
        "text": "You are a hospital policy assistant. Answer only from the handbook.",
    },
    {
        "type": "text",
        "text": "<handbook>\\n" + HANDBOOK + "\\n</handbook>",
        # Breakpoint: everything up to and including this block is the cached prefix.
        "cache_control": {"type": "ephemeral"},
    },
]

def ask(question: str, ward: str):
    return client.messages.create(
        model=MODEL,
        max_tokens=400,
        system=SYSTEM_BLOCKS,
        messages=[
            # Anything that changes per request goes AFTER the breakpoint.
            {"role": "user", "content": "Ward: " + ward + "\\nQuestion: " + question},
        ],
    )

first = ask("Can children visit the intensive care unit?", ward="ICU")
second = ask("What are the visiting hours at weekends?", ward="General")

for name, msg in (("first", first), ("second", second)):
    u = msg.usage
    print(name,
          "| written to cache:", u.cache_creation_input_tokens,
          "| read from cache:", u.cache_read_input_tokens,
          "| not cached:", u.input_tokens)

# Expected pattern: the first call writes the prefix and the second call reads it.
# If both calls show 0 written and 0 read, the prefix is probably below the
# model's minimum cacheable size (check the current docs for that number).` },
    { lang: 'python', title: 'Cache hit ratio from usage fields (standard library, runs as is)', code: `from dataclasses import dataclass

@dataclass
class CacheStats:
    read: int = 0        # tokens served from the cache (cheap)
    written: int = 0     # tokens written to the cache (cost a bit more)
    fresh: int = 0       # tokens after the last breakpoint (normal price)
    calls: int = 0

    def add(self, usage) -> None:
        """Accepts the SDK usage object or a plain dict with the same field names."""
        def field(name: str) -> int:
            value = usage.get(name) if isinstance(usage, dict) else getattr(usage, name, None)
            return value or 0          # the cache fields can be None or missing
        self.read += field("cache_read_input_tokens")
        self.written += field("cache_creation_input_tokens")
        self.fresh += field("input_tokens")
        self.calls += 1

    @property
    def total_input(self) -> int:
        # With caching on, total input is the SUM of the three fields.
        return self.read + self.written + self.fresh

    @property
    def hit_ratio(self) -> float:
        """Share of all input tokens that were read from the cache."""
        return self.read / self.total_input if self.total_input else 0.0

    def report(self) -> str:
        return (f"calls={self.calls} total_input={self.total_input} "
                f"read={self.read} written={self.written} fresh={self.fresh} "
                f"hit_ratio={self.hit_ratio:.1%}")

if __name__ == "__main__":
    stats = CacheStats()
    # Call 1 writes the prefix. Calls 2 and 3 read it.
    stats.add({"cache_creation_input_tokens": 6000, "cache_read_input_tokens": 0, "input_tokens": 40})
    stats.add({"cache_creation_input_tokens": 0, "cache_read_input_tokens": 6000, "input_tokens": 55})
    stats.add({"cache_creation_input_tokens": 0, "cache_read_input_tokens": 6000, "input_tokens": 35})
    print(stats.report())
    # Prints: calls=3 total_input=18130 read=12000 written=6000 fresh=130 hit_ratio=66.2%
    # In a service: call stats.add(message.usage) after every request and export the ratio.` }
  ],
  pitfalls: [
    `Putting something that changes before the breakpoint. A timestamp, a request id or a user name near the top means no two prefixes ever match. Move it after the last breakpoint.`,
    `Reading only <code>input_tokens</code> for cost. With caching on, total input is that field plus the two cache fields. Reports built on one field will be badly wrong.`,
    `Assuming caching works because you added <code>cache_control</code>. A prefix under the minimum size is skipped with no error. Confirm a write and then a read in usage.`,
    `Building the prefix a little differently each time. Tools in a random order, retrieved documents shuffled, or a template that adds spaces all cause misses. Build the stable part once and reuse the same text.`,
    `Caching a low-traffic route with the default lifetime. Each call pays the write premium and the entry expires before anyone reads it.`,
    `Treating <code>message.content</code> as a string, or forgetting <code>max_tokens</code>. The content is a list of typed blocks, and the cap is required.`
  ],
  quiz: [
    { q: 'In the Anthropic Messages API, where does the system prompt go?', options: ['In the first message, with the role set to system', 'In a top-level system parameter of the request', 'In a header that the SDK adds to every request', 'In the last message, after the user question'], answer: 1, why: 'The Messages API takes the system prompt as its own parameter next to the messages list, not as a message with a role.' },
    { q: 'Two calls are sent ten seconds apart with a breakpoint after a long handbook. Both show 5,000 tokens written to the cache and 0 read. What is the most likely cause?', options: ['The handbook is smaller than the minimum cacheable size', 'The second question was longer than the first question', 'Something inside the prefix differs between the calls', 'The cache can only be read by streaming requests'], answer: 2, why: 'A write on both calls means the prefix was big enough to cache but did not match the second time. Something before the breakpoint changed, such as a timestamp.' },
    { q: 'A response shows <code>input_tokens</code> 50, <code>cache_read_input_tokens</code> 8,000 and <code>cache_creation_input_tokens</code> 0. How many input tokens did the request contain?', options: ['50 tokens in total', '7,950 tokens in total', '8,000 tokens in total', '8,050 tokens in total'], answer: 3, why: 'With caching on, total input is the sum of the three fields: 50 + 8,000 + 0. The input_tokens field only counts what comes after the last breakpoint.' },
    { q: 'Your prompt needs the current date. Where should it go when you use prompt caching?', options: ['After the last cache breakpoint, near the question', 'At the very top of the system prompt, for clarity', 'Inside the first tool definition, as a description', 'Before the handbook text, inside the cached block'], answer: 0, why: 'Anything that changes between requests must come after the breakpoint. Placed earlier, it changes the prefix and every call misses the cache.' },
    { q: 'A prefix is marked with <code>cache_control</code> but is shorter than the minimum cacheable size for the model. What happens?', options: ['The API returns a 400 error that names the block', 'The SDK pads the prefix until it is long enough', 'The request runs normally and nothing is cached', 'The prefix is cached but billed at a higher rate'], answer: 2, why: 'Short prefixes are processed without caching and without an error. You only find out by seeing zero in both cache fields of the usage.' },
    { q: 'An internal tool gets about one question an hour, and the cache lifetime in use is a few minutes. What is the effect of caching its long prefix?', options: ['Every call reads the cache, since entries never expire', 'Most calls pay the write price and none gets a read', 'Calls fail until someone warms the cache by hand', 'Answers go stale, because the output is cached too'], answer: 1, why: 'The entry expires long before the next call, so each call writes it again at a premium and nobody reads it. Caching only pays when reads happen within the lifetime.' }
  ],
  takeaways: [
    `In the Messages API, system is a top-level parameter, max_tokens is required, and the answer is a list of content blocks.`,
    `Check stop_reason on every response. max_tokens means the answer was cut off.`,
    `Prompt caching reuses the work done on a long, stable prefix. Input gets cheaper and the first word arrives sooner. The answer itself does not change.`,
    `A cache hit needs an exact match up to the breakpoint. Put stable content first and everything that changes after the last breakpoint.`,
    `Total input is input_tokens plus cache_read_input_tokens plus cache_creation_input_tokens. Track the hit ratio.`,
    `Writes cost more and reads cost less, so caching only pays when a prefix is reused within its lifetime. Check the current docs for exact sizes, lifetimes and prices.`
  ],
  interview: [
    { q: 'How does the Anthropic Messages API differ from OpenAI Chat Completions?', a: `<p>The ideas are the same: role-tagged turns in, one assistant turn out, no memory between calls. The shape differs. The system prompt is a top-level parameter, <code>max_tokens</code> is required, and the response content is a list of typed blocks instead of a string. The stop field is <code>stop_reason</code>, and usage is reported as input and output tokens, with extra cache fields when caching is used.</p>` },
    { q: 'Explain prompt caching and say when it does not help.', a: `<p>The provider stores the processed state of a prompt prefix for a short time. A later request with exactly the same prefix reads it, at a much lower input price and with a faster first token. It does not help when the prefix is below the minimum size, when something in the prefix changes on each request, or when traffic is so sparse that entries expire before they are read. In that last case it costs more, because writes carry a premium.</p>` },
    { q: 'The cache hit ratio dropped to zero after a deploy. How do you debug it?', a: `<p>I compare the exact request bodies from before and after, from the start of the prompt up to the breakpoint. I look for a new changing value near the top, a changed or re-ordered tool list, a template that altered spacing, or a breakpoint that moved onto a block that changes per request. I also check that the prefix is still above the minimum size and that the model did not change. Then I confirm the fix with two test calls: a write followed by a read.</p>` },
    { q: 'How would you lay out a multi-turn chat prompt for caching?', a: `<p>Tools first, then the system rules, then long reference material, with a breakpoint after it. The chat history follows, with another breakpoint near the latest turn, so each new turn reuses the turn before. Per-request values such as the date or user details go in the newest user message, after the last breakpoint. I then watch the three usage fields to confirm that most input is being read from the cache.</p>` }
  ],
  checklist: [
    `Read the API key and model name from configuration or the client's secret store`,
    `Pass the system prompt as a top-level parameter and set max_tokens on every call`,
    `Check stop_reason and handle a cut-off answer`,
    `Move every stable part (tools, rules, reference text, examples) to the front of the prompt`,
    `Move every per-request value after the last cache breakpoint`,
    `Mark the end of the stable prefix with cache_control`,
    `Confirm a cache write and then a cache read in usage with two test calls`,
    `Log all three input token fields and chart the hit ratio`,
    `Look up the current minimum size, lifetime and prices for your model in the docs`,
    `Send one warm-up call before a parallel batch that shares a prefix`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-dspy-handson — DSPy Hands-On: Compilation & Optimisation        */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-dspy-handson'] = {
  hook: `Stop rewording the prompt at midnight. Write down what "good" means as a function, and let a program search for the prompt that scores best.`,
  intro: `<p>This is the hands-on companion to the DSPy concepts lesson. <span class="term">DSPy</span> is a Python framework where you do not write the prompt by hand. You declare the task, and an <span class="term">optimiser</span> builds the prompt for you by trying versions and scoring them.</p>
<p>In this lesson you build one small, real program from start to finish: a router that reads a customer support ticket and picks the right queue. You will configure a language model, declare the task, collect labelled examples, write a <span class="term">metric</span> (a function that scores one answer), run an optimiser, and compare the result before and after on examples the optimiser never saw.</p>
<p>The DSPy word for running the optimiser is <span class="term">compiling</span>. The main thing a compile produces is a set of <span class="term">demonstrations</span>: worked examples that are placed inside the prompt to show the model what a good answer looks like. Some optimisers also rewrite the instructions.</p>
<p>DSPy moves fast. Optimiser names, their options and the way a model is configured have changed between versions. The code here follows the documented API at the time of writing. Check the current DSPy docs before you copy it into client work.</p>`,
  realLife: {
    title: 'Auditions with a score sheet',
    body: `<p>A school choir needs four singers to stand at the front, so that new members can copy them. The teacher could pick her favourites. Or she could hold auditions: every singer performs the same piece, a score sheet says what counts (in tune, on time, clear words), and the four best scores stand at the front. If the song changes next term, she runs the auditions again. DSPy does the second thing for prompts. The singers are candidate examples, the score sheet is your metric, and the auditions are the compile step.</p>
<p><strong>At a client site:</strong> a retailer wanted support tickets routed to four queues. The FDE's hand-written prompt looked fine in the demo, but on real tickets it kept mixing up "refund is late" (billing) with "parcel is late" (delivery). Each prompt edit fixed one case and broke another. So she changed method. With the support lead's approval she collected 200 past tickets with personal details masked, and two team leads labelled them. She split the tickets into three sets, wrote a strict metric, and compiled. In the review she showed the count of correct answers on the held-out set before and after, and the tickets that were still wrong. Two months later the client's procurement team approved a different model. She did not rewrite the prompt. She ran the same script again and compared the scores.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>The five pieces</h4>
<table><thead><tr><th>Piece</th><th>What it is</th><th>In our ticket router</th></tr></thead><tbody>
<tr><td><span class="term">LM</span></td><td>The language model DSPy will call</td><td>One configured model</td></tr>
<tr><td><span class="term">Signature</span></td><td>The task as named, typed inputs and outputs, plus a one-line instruction</td><td><code>ticket</code> in, <code>category</code> out</td></tr>
<tr><td><span class="term">Module</span></td><td>The way the task is run</td><td>Predict directly, or reason first</td></tr>
<tr><td><span class="term">Metric</span></td><td>A function that scores one prediction</td><td>Does the category equal the label?</td></tr>
<tr><td><span class="term">Optimiser</span></td><td>A search that uses examples and the metric to improve the prompt</td><td>Pick the best demonstrations</td></tr>
</tbody></table>
<h4>What "compile" really does</h4>
<p>The optimiser runs your program on training examples. It checks each run with your metric. Runs that pass are kept as demonstrations and stored inside the program. From then on, every prompt the program sends includes those demonstrations.</p>
<p>Nothing inside the model changes. No weights are trained. Only the prompt changes. That is why a compile takes minutes, not days, and why you can read the result as plain text.</p>
<h4>Three sets of examples</h4>
<p>Think of school. You learn from practice questions, you check yourself with a mock exam, and the real exam is one you have never seen.</p>
<ul>
<li><strong>Train set:</strong> the practice questions. The optimiser learns from these.</li>
<li><strong>Dev set:</strong> the mock exam. You use it to compare your own choices, such as which module or optimiser to use.</li>
<li><strong>Held-out set</strong> (also called the test set): the real exam. You use it once, at the end, for the number you report.</li>
</ul>
<div class="callout warn">If the optimiser has seen an example, a good score on that example proves nothing. A student who has seen the exam paper gets full marks and has learned little.</div>
<h4>Why not just edit the prompt by hand?</h4>
<p>Hand editing has no memory and no score. You fix one case, break two others, and do not notice. With a metric and a held-out set, every change gets a number. With an optimiser, the search for good examples is done by a program instead of by your patience.</p>
<h4>Coming from C#?</h4>
<table><thead><tr><th>C# idea</th><th>DSPy idea</th></tr></thead><tbody>
<tr><td>A method signature with typed parameters</td><td>A Signature class with input and output fields</td></tr>
<tr><td>A class that implements the method</td><td>A Module with a <code>forward</code> method</td></tr>
<tr><td>An assert in a unit test</td><td>A metric function</td></tr>
<tr><td>A build step that produces an artefact</td><td>The compile step that produces a saved program</td></tr>
</tbody></table>` },
    { name: 'Intermediate', body: `<h4>Step 1: configure the model</h4>
<p>Create an LM object with a name in the form <code>provider/model-name</code> and make it the default with <code>dspy.configure(lm=...)</code>. The API key is read from the provider's usual environment variable.</p>
<h4>Step 2: write a signature and a module</h4>
<p>A signature is a small class. The docstring is the instruction. Each field has a type. Using a <code>Literal</code> type for the output tells DSPy the only allowed values, so the model cannot invent a fifth queue. The module wraps the signature in a strategy. <code>dspy.Predict</code> asks for the answer directly. <code>dspy.ChainOfThought</code> asks for short reasoning first, then the answer.</p>
<h4>Step 3: build a small labelled set</h4>
<p>Each example is a <code>dspy.Example</code> with the input and the correct label. <code>.with_inputs("ticket")</code> tells DSPy which fields are given to the program. The other fields are the answers it is scored against.</p>
<ul>
<li>Use real tickets, with the client's permission and with personal details masked. Invented tickets are too clean.</li>
<li>Have people who do the job label them. Where two labellers disagree, you have found an unclear rule. Settle it before you optimise.</li>
<li>Start with a few dozen per category and keep the categories roughly balanced.</li>
</ul>
<h4>Step 4: write the metric</h4>
<p>DSPy calls a metric as <code>metric(example, prediction, trace=None)</code>. Return <code>True</code> or <code>False</code>, or a number. For routing, a strict equality check is right. Test the metric by hand on ten examples before you trust it.</p>
<h4>Step 5: run an optimiser</h4>
<p><code>BootstrapFewShot</code> is the simplest useful one. It runs the program on the train set, keeps the runs that pass the metric as demonstrations, and fills the remaining slots with plain labelled examples. Other optimisers search more widely or rewrite the instructions as well. Names you will meet in the docs include MIPROv2 and GEPA. Choose from the current docs, because this list changes.</p>
<h4>Step 6: compare before and after on the held-out set</h4>
<p>Run the plain program and the compiled program on the same held-out examples, with the same metric and the same model. Report both scores and the number of examples. Then read the failures. A score tells you how many are wrong. Only reading tells you why.</p>
<h4>Step 7: save and load</h4>
<p><code>compiled.save("router.json")</code> writes the learned state: the demonstrations and instructions. It does not hold your Python classes, the model choice or any API key. To load, build the same module class in code and call <code>.load("router.json")</code> on it.</p>
<div class="callout tip">Commit the saved JSON next to the code and name it with a version. It is small, readable and easy to compare in a pull request. A whole-program save format also exists, but it contains runnable code, so load one only from a source you trust.</div>` },
    { name: 'Expert', body: `<h4>What an optimisation run costs</h4>
<p>Every candidate the optimiser tries is scored by calling the model on many examples. A rough estimate before you start:</p>
<p><code>calls = candidates tried x examples scored x model calls per program run</code></p>
<p>A simple bootstrap pass is about one run over the train set. A search-based optimiser can try dozens of candidates against a validation set, which can reach thousands of calls. Demonstrations also make every later prompt longer, so the cost per production call goes up too. Estimate first, agree the budget with the client, and start with the smallest setting. DSPy caches model calls by default, so repeating an identical step is cheap.</p>
<h4>Common mistakes</h4>
<table><thead><tr><th>Mistake</th><th>What you see</th><th>Fix</th></tr></thead><tbody>
<tr><td>Tiny dev set</td><td>The score jumps around between runs</td><td>More examples. Report counts, not only percentages.</td></tr>
<tr><td>Leaking test data</td><td>A great score, then poor results in production</td><td>Split once. Remove near-duplicates across sets. Touch the held-out set once.</td></tr>
<tr><td>Metric rewards the wrong thing</td><td>The score goes up while users complain</td><td>Read twenty failures and twenty passes by hand. Tighten the metric.</td></tr>
<tr><td>Noisy metric</td><td>Different demonstrations win on every run</td><td>Make the metric a fixed rule where you can.</td></tr>
</tbody></table>
<p>Leaks are often quiet: the same customer sends the same complaint twice and one copy lands in each set. Splitting by time (older tickets for training, newer ones held out) is closer to real use than a random split.</p>
<h4>How big a difference is real?</h4>
<p>With 50 held-out tickets, one ticket is 2 points. The rough 95% margin for an accuracy <code>p</code> measured on <code>n</code> examples is <code>1.96 x sqrt(p x (1 - p) / n)</code>. At 80% on 50 examples that is about plus or minus 11 points. So "78% to 84%" on 50 tickets is not proof of anything. Because both programs ran on the same tickets, also count what was fixed and what was broken.</p>
<h4>Running it over time</h4>
<ul>
<li><strong>A compiled program fits one model.</strong> When the model changes, evaluate again and re-compile if the score drops.</li>
<li><strong>Record the recipe.</strong> Code version, data version, optimiser settings, model name and scores.</li>
<li><strong>Demonstrations are client data.</strong> The saved file holds real examples, and they are sent in every prompt. Make sure they are masked and that the client has agreed to that use.</li>
</ul>
<div class="callout idea">The optimiser will exploit any gap in your metric. If "contains the right word" counts as correct, it can learn to list every category in the answer.</div>
<h4>In front of the client</h4>
<p>The question you will get: <strong>"How do we know the new prompt is really better and not just lucky?"</strong> Bring:</p>
<ul>
<li>Before and after on a held-out set the optimiser never saw, as counts: "41 of 50, then 46 of 50".</li>
<li>The paired view: how many tickets were fixed and how many were broken.</li>
<li>Accuracy per category, because one weak queue can hide inside a good average.</li>
<li>The cost of the optimisation run and the added cost per call from the longer prompt.</li>
<li>The remaining failures, printed, and who labelled the data.</li>
</ul>` }
  ],
  flow: {
    title: 'From labelled tickets to a compiled program',
    steps: [
      { title: 'Configure the model', desc: 'Create the LM object and set it as the default. The key comes from the environment.' },
      { title: 'Declare the task', desc: 'Write a signature (ticket in, category out) and wrap it in a module.' },
      { title: 'Collect and split examples', desc: 'Real, masked, labelled tickets. Split once into train, dev and held-out sets.' },
      { title: 'Write the metric', desc: 'A function that says whether one prediction is right. Test it by hand first.' },
      { title: 'Measure the baseline', desc: 'Score the plain program. This is the "before" number.' },
      { title: 'Compile', desc: 'The optimiser runs the program on the train set and keeps passing runs as demonstrations.' },
      { title: 'Measure again', desc: 'Score the compiled program on the held-out set. Count what was fixed and what was broken.' },
      { title: 'Save and version', desc: 'Save the learned state as JSON, record the recipe, and load it in the service.' }
    ]
  },
  code: [
    { lang: 'python', title: 'End to end: configure, declare, compile, save and load', code: `# pip install dspy
# Check the current DSPy docs: optimiser names and options change between versions.
import os
from typing import Literal
import dspy

# 1. Configure the model. The name is "provider/model"; take a current one from the docs.
MODEL = os.environ.get("DSPY_MODEL", "openai/your-model-name")
dspy.configure(lm=dspy.LM(MODEL))       # the key is read from the provider's env variable

# 2. Signature: what goes in and what comes out. The docstring is the instruction.
class ClassifyTicket(dspy.Signature):
    """Route a customer support ticket to the right queue."""
    ticket: str = dspy.InputField()
    category: Literal["billing", "delivery", "technical", "account"] = dspy.OutputField()

# 3. Module: how to run it. ChainOfThought asks for short reasoning before the answer.
class TicketRouter(dspy.Module):
    def __init__(self):
        super().__init__()
        self.classify = dspy.ChainOfThought(ClassifyTicket)

    def forward(self, ticket: str):
        return self.classify(ticket=ticket)

# 4. Labelled examples. with_inputs names the fields the program is given.
def ex(ticket: str, category: str) -> dspy.Example:
    return dspy.Example(ticket=ticket, category=category).with_inputs("ticket")

trainset = [
    ex("I was charged twice for order 1182.", "billing"),
    ex("The parcel shows delivered but nothing arrived.", "delivery"),
    ex("The app crashes when I open my basket.", "technical"),
    ex("I cannot reset my password.", "account"),
    # In real work: a few dozen per category, from real tickets with personal details masked.
]

# 5. Metric: one example, one prediction, right or wrong.
def category_match(example, pred, trace=None) -> bool:
    return str(pred.category).strip().lower() == example.category

# 6. Compile: run the program on the train set, keep passing runs as demonstrations.
optimizer = dspy.BootstrapFewShot(metric=category_match,
                                  max_bootstrapped_demos=4, max_labeled_demos=8)
compiled = optimizer.compile(TicketRouter(), trainset=trainset)

# 7. Save the learned state (demonstrations and instructions) as readable JSON.
compiled.save("ticket_router_v1.json")

# 8. Load later: build the same class, then load the state on top of it.
router = TicketRouter()
router.load("ticket_router_v1.json")
print(router(ticket="My invoice shows the wrong VAT number.").category)` },
    { lang: 'python', title: 'A stricter metric and an evaluation loop for before and after', code: `# Continues the script above: TicketRouter, compiled and ex(...) are already defined.

ALLOWED = {"billing", "delivery", "technical", "account"}

def category_match(example, pred, trace=None) -> bool:
    """Strict metric. DSPy calls a metric as metric(example, prediction, trace)."""
    got = str(getattr(pred, "category", "")).strip().lower()
    if got not in ALLOWED:           # an invented queue is always wrong
        return False
    return got == example.category   # exact match, not "contains the word"

def evaluate(program, dataset):
    """Plain loop: run the program on each example and score it."""
    correct = 0
    failures = []
    for example in dataset:
        try:
            pred = program(**example.inputs())    # only the input fields are passed in
            ok = category_match(example, pred)
            got = getattr(pred, "category", None)
        except Exception as err:                  # a crash counts as a wrong answer
            ok, got = False, repr(err)
        correct += int(ok)
        if not ok:
            failures.append((example.category, got, example.ticket))
    return correct, failures

# Held-out examples: never shown to the optimiser, never used to tune your choices.
heldout = [
    ex("My refund has not reached my card after ten days.", "billing"),
    ex("The courier left the box at the wrong address.", "delivery"),
    # In real work: a few dozen per category.
]

n = len(heldout)
before, _ = evaluate(TicketRouter(), heldout)     # plain program: the baseline
after, failures = evaluate(compiled, heldout)     # compiled program
print(f"before: {before} of {n}   after: {after} of {n}")
for label, got, ticket in failures[:10]:          # always read the failures
    print("MISSED | expected", label, "| got", got, "|", ticket)

# DSPy also ships a harness that runs the same kind of loop in parallel:
#   result = dspy.Evaluate(devset=heldout, metric=category_match, num_threads=4)(compiled)
#   print(result.score)` },
    { lang: 'python', title: 'Accuracy helper in pure Python (standard library, runs as is)', code: `import math
from collections import Counter

def accuracy_report(labels: list[str], preds: list[str]) -> dict:
    """Overall accuracy, a rough 95% margin, and accuracy per class."""
    if len(labels) != len(preds) or not labels:
        raise ValueError("labels and preds must have the same non-zero length")
    n = len(labels)
    hits = [label == pred for label, pred in zip(labels, preds)]
    acc = sum(hits) / n
    # Standard error of a proportion. A small n gives a wide margin.
    margin = 1.96 * math.sqrt(acc * (1 - acc) / n)
    total = Counter(labels)
    right = Counter(label for label, ok in zip(labels, hits) if ok)
    per_class = {c: round(right[c] / total[c], 2) for c in sorted(total)}
    return {"n": n, "accuracy": acc, "margin": margin, "per_class": per_class}

def paired_change(labels: list[str], before: list[str], after: list[str]) -> dict:
    """Same examples, two programs: count what got fixed and what got broken."""
    rows = list(zip(labels, before, after))
    fixed = sum(b != label and a == label for label, b, a in rows)
    broken = sum(b == label and a != label for label, b, a in rows)
    return {"fixed": fixed, "broken": broken, "net": fixed - broken}

if __name__ == "__main__":
    labels = ["billing", "billing", "delivery", "delivery", "technical",
              "technical", "account", "account", "billing", "delivery"]
    before = ["billing", "delivery", "delivery", "billing", "technical",
              "account", "account", "account", "billing", "technical"]
    after = ["billing", "billing", "delivery", "delivery", "technical",
             "account", "account", "technical", "billing", "delivery"]
    for name, preds in (("before", before), ("after", after)):
        r = accuracy_report(labels, preds)
        print(f"{name}: {r['accuracy']:.0%} +/- {r['margin']:.0%} on n={r['n']}")
    print("per class (after):", accuracy_report(labels, after)["per_class"])
    print("change:", paired_change(labels, before, after))
    # Prints:
    # before: 60% +/- 30% on n=10
    # after: 80% +/- 25% on n=10
    # per class (after): {'account': 0.5, 'billing': 1.0, 'delivery': 1.0, 'technical': 0.5}
    # change: {'fixed': 3, 'broken': 1, 'net': 2}
    # Read it honestly: with only 10 examples the margins overlap, so this is not proof yet.` }
  ],
  pitfalls: [
    `A tiny dev or held-out set. With 20 examples, one ticket moves the score by 5 points. Collect more, and report counts next to percentages.`,
    `Leaking test data. Near-duplicate tickets in two sets, training examples reused for the final score, or tuning against the held-out set again and again all make the score look better than real use.`,
    `A metric that rewards the wrong thing. "The label appears somewhere in the output" can be gamed by listing every category. Read real passes and failures before you trust a metric.`,
    `Comparing before and after under different conditions. Use the same examples, the same metric and the same model for both numbers.`,
    `Starting a large optimisation run without an estimate. Count candidates, examples and calls first, and agree the budget.`,
    `Saving demonstrations that contain personal data. The saved file holds real examples and they are sent in every prompt. Mask them and confirm the client allows it.`
  ],
  quiz: [
    { q: 'What does compiling a program with <code>BootstrapFewShot</code> change?', options: ['The weights inside the underlying language model', 'The demonstrations stored in the program\'s prompt', 'The Python code inside the forward method', 'The labels attached to the training examples'], answer: 1, why: 'Compiling selects worked examples that pass the metric and stores them so they are included in the prompt. The model and your code are not changed.' },
    { q: 'You compared optimiser settings many times against one set of examples, and now you report the best score on that same set. What is the problem?', options: ['The score is optimistic, since your choices were fitted to that set', 'The score is too low, since repeated tuning always hurts accuracy', 'The score is invalid, since a metric may only be run one time', 'The score is fine, since the optimiser never trained on those labels'], answer: 0, why: 'Picking the best of many tries against one set fits your choices to that set. An honest number needs examples that played no part in any decision.' },
    { q: 'On 40 held-out tickets, accuracy moves from 80% to 85% after compiling. What is the best reading?', options: ['A clear win that is safe to present as proven', 'Proof that the optimiser overfitted the train set', 'Two more tickets were right, which may be noise', 'A sign that the metric rewards the wrong thing'], answer: 2, why: 'Five points on 40 examples is two tickets. That is well inside the margin of error for a set this small, so you need more examples or a paired look at fixed and broken cases.' },
    { q: 'A metric counts an answer as correct when the right label appears anywhere in the output. What may the optimiser learn to do?', options: ['Return shorter answers to save output tokens', 'Refuse tickets that look hard to classify', 'Ignore the demonstrations in the prompt', 'List several categories in every answer'], answer: 3, why: 'An optimiser pushes the score up by any route the metric allows. Naming every category always contains the right one, so a loose metric rewards a useless answer.' },
    { q: 'What does a state-only save such as <code>compiled.save("router.json")</code> contain?', options: ['The API key and the model provider settings', 'The learned demonstrations and instructions', 'The Python source of the module classes', 'The full train, dev and held-out data sets'], answer: 1, why: 'The JSON holds what the optimiser learned. You still need your class definitions in code, and you configure the model and key separately.' },
    { q: 'The client will switch to a different language model next month. What should you do with the compiled program?', options: ['Keep it as it is, since compiled prompts fit any model', 'Delete the labelled data, since it has done its job', 'Re-evaluate on the held-out set and re-compile if needed', 'Raise the temperature so the old examples still fit'], answer: 2, why: 'Demonstrations are chosen by running one specific model. A new model may respond differently, so measure again and re-compile if the score falls.' }
  ],
  takeaways: [
    `A DSPy program is a signature (the task), a module (the strategy), a metric (what good means) and an optimiser (the search).`,
    `Compiling changes the prompt, mainly its demonstrations. It does not train the model.`,
    `Keep three sets: train for the optimiser, dev for your choices, held-out for the one number you report.`,
    `The metric is the real specification. The optimiser will exploit any gap in it, so read the failures yourself.`,
    `Small sets give noisy scores. Report counts, a margin, and what was fixed and broken.`,
    `Save the compiled state with its recipe, and evaluate again whenever the model or the data changes.`
  ],
  interview: [
    { q: 'What does it mean to "compile" a DSPy program?', a: `<p>It means running an optimiser that uses training examples and a metric to improve the prompts of the program. The simplest optimisers run the program on the examples, keep the runs that the metric accepts, and store them as demonstrations. Others also search over instruction wording. The model weights do not change. The output is a program whose prompts now carry what was learned, and it can be saved as a small JSON file.</p>` },
    { q: 'How would you design a metric for a ticket router?', a: `<p>I start with exact match on the category after normalising case and spaces, and I count any value outside the allowed list as wrong. Then I ask what a mistake costs the business. If sending a fraud report to the general queue is far worse than other errors, I report per-category accuracy and may weight that error more. I test the metric by hand on a sample of real outputs before I let an optimiser chase it.</p>` },
    { q: 'Your optimised program scores 95% in development and does poorly in production. What went wrong?', a: `<p>The usual causes are leakage and mismatch. Near-duplicates may sit in both the train and the evaluation sets, or the settings were tuned repeatedly against the set used for the final score. The data may also not look like production: invented or old tickets, or missing categories. Or the metric is loose and was gamed. I would build a fresh held-out set from recent production tickets, split by time, and read the failures.</p>` },
    { q: 'How do you keep the cost of optimisation under control?', a: `<p>I estimate the calls first: candidates tried, times examples scored, times model calls per run. I begin with the cheapest optimiser and the smallest budget setting, on a modest train set, and only scale up if the held-out score justifies it. I keep the call cache on so repeated steps are not paid for twice. I also track the added cost per production call, because more demonstrations mean a longer prompt.</p>` }
  ],
  checklist: [
    `Collect real labelled examples with the client's permission and mask personal details`,
    `Split once into train, dev and held-out sets and remove near-duplicates across them`,
    `Write the metric and check it by hand on ten real outputs`,
    `Record the baseline score before any optimisation`,
    `Estimate the number of model calls and agree the budget`,
    `Run the optimiser on the train set only`,
    `Compare before and after on the held-out set, as counts`,
    `Read the remaining failures and share them with the client`,
    `Save the compiled state with the code version, data version and model name`,
    `Evaluate again whenever the model or the data changes`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-edge-client-stacks — FDE Edge: Messy, Undocumented Client Stacks */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-edge-client-stacks'] = {
  hook: `The client's most important system has no documentation, and the one engineer who understands it is on leave. Your integration is due in two weeks.`,
  intro: `<p>Tutorials show clean APIs with tidy docs. Client sites show you something else: systems that have been patched for fifteen years, field names nobody can explain, and three sources that disagree about the same customer. The people who know the answers are busy running the business. This is normal. Working well inside it is the edge that makes a forward deployed engineer worth sending.</p>
<p>You will meet three old styles again and again. <span class="term">SOAP</span> is an older kind of web service that sends and receives XML wrapped in an "envelope". <span class="term">CSV over SFTP</span> means a text file of rows dropped on a secure file server, often once a night. And <span class="term">old REST</span> means an HTTP API built before the team had conventions, so every endpoint behaves a little differently.</p>
<p>This lesson gives you a method. Start read-only. Find the system the business treats as the truth. Collect real requests and responses, with permission. Write down what every field means. Then hide the mess behind one thin <span class="term">adapter</span> (a small piece of code that translates their shape into yours) and pin it in place with tests.</p>
<p>One rule sits above the method: you work with the access you were given, through the client's approved process, and you never widen that access quietly.</p>`,
  realLife: {
    title: 'The old house with no wiring diagram',
    body: `<p>An electrician is called to a hundred-year-old house. There is no wiring diagram, and the owner only knows that "the kitchen light sometimes flickers". A careless electrician starts cutting into walls. A good one switches nothing off at first. She tests each socket with a meter, which only reads. She labels what she finds and draws her own diagram. Then she fits one new fuse box between the old wiring and the new appliances, so a fault on the old side cannot burn out the new side. Reading before touching, her own diagram, and one box in between: that is this whole lesson.</p>
<p><strong>At a client site:</strong> a logistics firm wanted an assistant that could answer "where is my shipment?". Shipment status lived in three places: a warehouse system behind a SOAP service, a carrier's nightly CSV file on an SFTP server, and an old REST API where status <code>7</code> meant delivered. Nobody could say which one was right when they disagreed. The FDE asked for read-only access to the test systems and, with the platform team's approval, a masked week of gateway logs. The samples showed two date formats and a "no date" value written as <code>9999-12-31</code>. She kept a glossary, had the operations lead confirm each meaning, and wrote an adapter with tests built from the recorded samples. Three months later the warehouse team renamed a field. The nightly test against their test system failed the same night, before any customer saw a wrong answer.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>What "messy" looks like</h4>
<ul>
<li>Field names nobody can explain: <code>STAT_CD</code>, <code>FLG2</code>, <code>CUST_NO_OLD</code>.</li>
<li>The same date in three formats, depending on which system wrote it.</li>
<li>Magic values: <code>9999-12-31</code> for "no end date", status <code>7</code> for "delivered".</li>
<li>Numbers stored as text, with commas: <code>"1,250.5"</code>.</li>
<li>An empty string, <code>"NULL"</code>, <code>"N/A"</code> and a missing field that all mean "no value".</li>
<li>Documentation that describes the system as it was five years ago.</li>
</ul>
<h4>Four words you need</h4>
<ul>
<li><span class="term">System of record</span>: the one system the business treats as the truth for a piece of data. If two systems disagree, this one wins.</li>
<li><span class="term">Adapter</span>: a small piece of code that takes their odd shape and returns your clean shape.</li>
<li><span class="term">Contract test</span>: a test that checks the other system still sends what you depend on.</li>
<li><span class="term">Field glossary</span>: your own table of what each of their fields means, and who confirmed it.</li>
</ul>
<h4>The golden rules</h4>
<ol>
<li><strong>Read-only first.</strong> Look before you change anything. Reading cannot break their data.</li>
<li><strong>Ask, do not probe.</strong> Get access through their normal request process. Do not go looking for ways in.</li>
<li><strong>Evidence beats memory.</strong> A real response from the system is worth more than what someone remembers about it.</li>
<li><strong>Keep the mess at the edge.</strong> Odd names and formats stop at the adapter. The rest of your code never sees them.</li>
</ol>
<h4>What to ask for on day one</h4>
<ul>
<li>A named contact for each system, and a backup person.</li>
<li>Read-only access to a test environment, through the client's access process.</li>
<li>Twenty to fifty real sample payloads with personal details masked, including the ugly ones.</li>
<li>Any existing documents, even stale ones: API description files, old emails, a spreadsheet of codes.</li>
<li>The limits: calls per minute, maintenance windows, when nightly jobs run.</li>
<li>Who owns each piece of data, and which system is the system of record for it.</li>
<li>How changes are announced, and to whom.</li>
</ul>
<div class="callout warn">Client data access is always with the client's permission and through their approved process. If a door is open that should not be, tell them. Do not walk through it.</div>
<h4>Coming from C#?</h4>
<p>The adapter here is the mapping layer you would write between a DTO and a domain model. Python's <code>@dataclass(frozen=True)</code> is close to a C# <code>record</code>: a small, typed, read-only data holder. The standard-library XML parser <code>ElementTree</code> plays the role of <code>XDocument</code>.</p>` },
    { name: 'Intermediate', body: `<h4>Step 1: find the system of record</h4>
<p>Ask one question about each field you need: "If these two systems disagree, which one does the business believe?" Then follow the data backwards. Where is it first typed in or first created? Copies further down the line are often late, trimmed or reformatted.</p>
<h4>Step 2: capture real requests, with permission</h4>
<table><thead><tr><th>Source</th><th>What it shows you</th><th>Take care</th></tr></thead><tbody>
<tr><td>Server or application logs</td><td>Real requests, errors and timings</td><td>May hold personal data. Ask for a masked extract.</td></tr>
<tr><td>Browser dev tools (Network tab)</td><td>The exact calls their existing web app makes</td><td>Use your own approved test account, in the test environment only.</td></tr>
<tr><td>API gateway logs</td><td>Which endpoints are used, how often, error rates</td><td>Often has paths and status codes but not bodies.</td></tr>
</tbody></table>
<p>Save the samples as files. They become your test data and your proof.</p>
<h4>Step 3: write a thin adapter</h4>
<p>One adapter per source. Raw payload in, your clean type out. All renaming, date parsing, number cleaning and magic-value handling lives here. No business rules. When something is wrong, raise an error that names the field, so the log says exactly what to fix.</p>
<h4>Step 4: wrap the three old styles</h4>
<table><thead><tr><th>Style</th><th>What to handle in the wrapper</th></tr></thead><tbody>
<tr><td>SOAP / XML</td><td>Namespaces on every tag. Errors that arrive as a "fault" element in the body, so the status code alone does not tell you. Their description file (a WSDL) lists the operations.</td></tr>
<tr><td>CSV over SFTP</td><td>Is the file complete, or still being written? Check for a "done" marker or a row count. Watch encoding, the delimiter and changed column headers. Loading the same file twice must not double the data.</td></tr>
<tr><td>Old REST</td><td>Errors hidden inside a 200 response. Odd paging. Field names whose casing differs between endpoints.</td></tr>
</tbody></table>
<h4>Step 5: keep a field glossary</h4>
<table><thead><tr><th>Their field</th><th>Our field</th><th>Format</th><th>Meaning</th><th>Confirmed by</th></tr></thead><tbody>
<tr><td><code>STAT_CD</code></td><td><code>status</code></td><td>1, 4 or 7</td><td>created, in transit, delivered</td><td>Ops lead, 3 Nov</td></tr>
<tr><td><code>SHIP_DT</code></td><td><code>shipped_on</code></td><td>Day/month/year or ISO</td><td><code>9999-12-31</code> = not shipped</td><td>Warehouse dev, 4 Nov</td></tr>
</tbody></table>
<p>The "confirmed by" column matters most. A guess with a name and a date next to it is a fact you can defend.</p>
<h4>Step 6: pin it with contract tests</h4>
<p>Turn the recorded samples into tests: this exact payload must produce this exact clean record. Run them on every code change. Then run a small set against the client's test system on a schedule, so a change on their side is caught on the day it happens.</p>
<div class="callout tip">Keep the ugliest samples. The one payload with a blank date and a comma in the weight will teach your adapter more than fifty clean ones.</div>` },
    { name: 'Expert', body: `<h4>Flaky endpoints: timeouts, retries and a circuit breaker</h4>
<ul>
<li><strong>Timeout on every call.</strong> Without one, a hung legacy call holds your worker for ever.</li>
<li><strong>Retry only what is safe.</strong> A read can be repeated. A write can be repeated only if it is <span class="term">idempotent</span>, meaning doing it twice has the same effect as doing it once.</li>
<li><strong>Back off with jitter.</strong> Wait longer after each failure, plus a small random extra called <span class="term">jitter</span>, so many callers do not all retry at the same instant.</li>
<li><strong>Circuit breaker.</strong> After several failures in a row, stop calling for a cool-down period and fail at once instead. That state is called "open". After the cool-down, let one trial call through ("half-open"). If it works, go back to normal ("closed").</li>
</ul>
<div class="callout warn">The breaker protects them as much as you. An old system may have little spare capacity, and your new AI feature can quietly become its biggest caller. Agree a calls-per-minute cap with the system owner and enforce it in your code.</div>
<h4>Drift and unknown values</h4>
<p>Be a <span class="term">tolerant reader</span>: ignore fields you do not use, and be strict about the ones you do. When a value is not in the glossary, do not guess. Reject that one record with a clear reason and count it. In a batch, move bad rows to a <span class="term">quarantine</span> (a holding place for review), so one bad row does not fail the whole nightly file and no bad row disappears silently.</p>
<h4>Traps in the meaning of data</h4>
<table><thead><tr><th>Trap</th><th>What goes wrong</th></tr></thead><tbody>
<tr><td>Local time with no time zone</td><td>Events shift by hours, or by a day near midnight</td></tr>
<tr><td>IDs treated as numbers</td><td>Leading zeros vanish and <code>000481</code> no longer matches</td></tr>
<tr><td>Day/month order</td><td><code>03/04</code> is read as March in one system, April in another</td></tr>
<tr><td>Decimal comma or point</td><td><code>1.250</code> is read as one and a quarter, not 1,250</td></tr>
</tbody></table>
<h4>Never widen your access silently</h4>
<p>You will find things: a password in an old wiki page, a test login that can also see production. Do not use them, not even "just to check". Report them to your client contact. If you need more access, ask in writing, with the reason, the scope and an end date. This is <span class="term">least privilege</span>: only the access the task needs. Data-handling rules differ by country and industry. This is general information, not legal advice, so confirm what applies with the client's counsel or compliance team.</p>
<h4>In front of the client</h4>
<p>Two questions will come. <strong>"Can your integration harm our core system?"</strong> Show the read-only scope of your account, the agreed call-rate cap, and the timeout and circuit breaker settings. <strong>"How will you know when we change something?"</strong> Show the glossary with a named person beside each meaning, the number of contract tests and when they last ran, and one week of real numbers: records read, records parsed, and records quarantined, listed by reason.</p>` }
  ],
  flow: {
    title: 'From an unknown system to a tested adapter',
    steps: [
      { title: 'Ask and get access', desc: 'A named contact and read-only test access, through the client\'s approved process.' },
      { title: 'Find the system of record', desc: 'For each field, learn which system the business believes when two disagree.' },
      { title: 'Capture real samples', desc: 'With permission: masked log extracts, dev tools on a test account, gateway logs.' },
      { title: 'Write the glossary', desc: 'Their field, your field, format, meaning, and who confirmed it.' },
      { title: 'Build a thin adapter', desc: 'Raw payload in, clean typed record out. Errors name the field.' },
      { title: 'Pin it with contract tests', desc: 'Recorded samples must map to exact records. Run on every change and on a schedule.' },
      { title: 'Protect both sides', desc: 'Timeouts, capped retries with jitter, a circuit breaker and an agreed call rate.' },
      { title: 'Watch for drift', desc: 'Count unknown values and quarantined records. Report them to the data owner.' }
    ]
  },
  code: [
    { lang: 'python', title: 'An adapter that turns messy legacy JSON or XML into one clean dataclass', code: `# legacy_adapter.py  -  standard library only
import json
import xml.etree.ElementTree as ET
from dataclasses import dataclass
from datetime import date, datetime
from decimal import Decimal, InvalidOperation

class PayloadError(ValueError):
    """Raised with the field name, so the log says exactly what was wrong."""

@dataclass(frozen=True)
class Shipment:
    shipment_id: str           # kept as text: IDs can have leading zeros
    status: str                # created, in_transit or delivered
    weight_kg: Decimal
    shipped_on: date | None    # None = not shipped yet

STATUS_MAP = {"1": "created", "4": "in_transit", "7": "delivered"}   # from the glossary
EMPTY = {"", "NULL", "N/A", "9999-12-31"}        # their ways of saying "no value"
DATE_FORMATS = ("%Y-%m-%d", "%d/%m/%Y")          # day first: confirmed in the glossary

def _clean(value) -> str:
    return "" if value is None else str(value).strip()

class LegacyShipmentAdapter:
    """Turns the legacy JSON or XML shape into one clean Shipment."""

    def from_json(self, raw: str) -> Shipment:
        try:
            data = json.loads(raw)
        except json.JSONDecodeError as err:
            raise PayloadError("body: not valid JSON") from err
        if not isinstance(data, dict):
            raise PayloadError("body: expected one JSON object")
        return self._build({k.upper(): v for k, v in data.items()})   # their casing varies

    def from_xml(self, raw: str) -> Shipment:
        try:
            root = ET.fromstring(raw)    # for XML you do not trust, read the Python XML security notes
        except ET.ParseError as err:
            raise PayloadError("body: not valid XML") from err
        # Drop the namespace part of each tag: "{urn:wh}SHIP_NO" becomes "SHIP_NO".
        return self._build({el.tag.split("}")[-1].upper(): el.text for el in root.iter()})

    def _build(self, f: dict) -> Shipment:
        ship_id = _clean(f.get("SHIP_NO"))
        if not ship_id:
            raise PayloadError("SHIP_NO: missing")
        code = _clean(f.get("STAT_CD"))
        if code not in STATUS_MAP:
            raise PayloadError("STAT_CD: unknown code " + repr(code))
        try:
            weight = Decimal(_clean(f.get("WGT")).replace(",", ""))   # "1,250.5" -> 1250.5
        except InvalidOperation as err:
            raise PayloadError("WGT: not a number") from err
        if not weight.is_finite() or weight <= 0:
            raise PayloadError("WGT: must be a positive number")
        return Shipment(ship_id, STATUS_MAP[code], weight, self._date(_clean(f.get("SHIP_DT"))))

    @staticmethod
    def _date(text: str) -> date | None:
        if text in EMPTY:
            return None
        for fmt in DATE_FORMATS:
            try:
                return datetime.strptime(text, fmt).date()
            except ValueError:
                continue
        raise PayloadError("SHIP_DT: unknown date format " + repr(text))` },
    { lang: 'python', title: 'A contract test built from recorded samples', code: `# test_legacy_adapter.py  -  run with: python -m unittest test_legacy_adapter -v
# The samples are payloads recorded from the client's test system (with permission, masked).
import unittest
from datetime import date
from decimal import Decimal
from legacy_adapter import LegacyShipmentAdapter, PayloadError, Shipment

JSON_SAMPLE = '{"ship_no": "000481", "STAT_CD": "7", "wgt": "1,250.5", "SHIP_DT": "03/11/2026"}'
XML_SAMPLE = """<ns:Shipment xmlns:ns="urn:warehouse:v1">
  <ns:SHIP_NO>000481</ns:SHIP_NO><ns:STAT_CD>7</ns:STAT_CD>
  <ns:WGT>1250.5</ns:WGT><ns:SHIP_DT>2026-11-03</ns:SHIP_DT>
</ns:Shipment>"""
NOT_SHIPPED = '{"SHIP_NO": "000482", "STAT_CD": "1", "WGT": "12", "SHIP_DT": "NULL"}'

class LegacyShipmentContract(unittest.TestCase):
    def setUp(self):
        self.adapter = LegacyShipmentAdapter()
        self.expected = Shipment("000481", "delivered", Decimal("1250.5"), date(2026, 11, 3))

    def test_json_sample_maps_to_clean_shipment(self):
        self.assertEqual(self.adapter.from_json(JSON_SAMPLE), self.expected)

    def test_xml_and_json_agree(self):
        # Two sources, one meaning: both must give the same clean record.
        self.assertEqual(self.adapter.from_xml(XML_SAMPLE), self.expected)

    def test_leading_zeros_survive(self):
        self.assertEqual(self.adapter.from_json(JSON_SAMPLE).shipment_id, "000481")

    def test_null_marker_means_no_date(self):
        self.assertIsNone(self.adapter.from_json(NOT_SHIPPED).shipped_on)

    def test_unknown_status_fails_loudly_and_names_the_field(self):
        bad = JSON_SAMPLE.replace('"7"', '"Q"')
        with self.assertRaises(PayloadError) as ctx:
            self.adapter.from_json(bad)
        self.assertIn("STAT_CD", str(ctx.exception))

    def test_bad_weight_is_rejected(self):
        for value in ("", "abc", "-5", "NaN"):
            bad = JSON_SAMPLE.replace("1,250.5", value)
            with self.assertRaises(PayloadError, msg=value):
                self.adapter.from_json(bad)

    def test_extra_fields_are_ignored(self):
        # A tolerant reader: a new field on their side must not break us.
        extra = JSON_SAMPLE.replace("}", ', "NEW_FLAG": "Y"}')
        self.assertEqual(self.adapter.from_json(extra), self.expected)

if __name__ == "__main__":
    unittest.main()
# Result when run: Ran 7 tests ... OK` },
    { lang: 'python', title: 'Retries with backoff and a small circuit breaker for a flaky endpoint', code: `import random
import time

class CircuitOpenError(RuntimeError):
    """We are not calling the legacy system right now. Fail fast."""

class CircuitBreaker:
    """Single-threaded sketch. In a threaded service, guard the state with a lock."""

    def __init__(self, max_failures: int = 3, cooldown_s: float = 30.0, clock=time.monotonic):
        self.max_failures = max_failures
        self.cooldown_s = cooldown_s
        self.clock = clock
        self.failures = 0
        self.opened_at = None            # None = closed, calls are allowed

    def call(self, fn, *args, **kwargs):
        if self.opened_at is not None:
            if self.clock() - self.opened_at < self.cooldown_s:
                raise CircuitOpenError("cooling down, not calling")
            # Cool-down is over: half-open. This one trial call is let through.
        try:
            result = fn(*args, **kwargs)
        except Exception:
            self.failures += 1
            if self.failures >= self.max_failures:
                self.opened_at = self.clock()    # open (or re-open) the circuit
            raise
        self.failures = 0                # any success closes the circuit
        self.opened_at = None
        return result

def call_with_retry(fn, attempts: int = 3, base_delay_s: float = 0.5, sleep=time.sleep):
    """Retry a READ-ONLY call with exponential backoff and jitter."""
    for attempt in range(1, attempts + 1):
        try:
            return fn()
        except CircuitOpenError:
            raise                        # never retry against an open circuit
        except (TimeoutError, ConnectionError):
            if attempt == attempts:
                raise
            delay = base_delay_s * 2 ** (attempt - 1)         # 0.5s, 1s, 2s ...
            sleep(delay + random.uniform(0, delay / 2))       # jitter spreads callers out

if __name__ == "__main__":
    calls = {"n": 0}
    def flaky_lookup():
        calls["n"] += 1
        if calls["n"] < 3:
            raise TimeoutError("legacy system did not answer")
        return {"SHIP_NO": "000481", "STAT_CD": "7"}

    breaker = CircuitBreaker(max_failures=5, cooldown_s=30.0)
    result = call_with_retry(lambda: breaker.call(flaky_lookup), sleep=lambda s: None)
    print(result, "after", calls["n"], "calls")
    # Prints: {'SHIP_NO': '000481', 'STAT_CD': '7'} after 3 calls

    def always_down():
        raise ConnectionError("refused")
    down = CircuitBreaker(max_failures=2, cooldown_s=30.0)
    for _ in range(3):
        try:
            down.call(always_down)
        except CircuitOpenError:
            print("open: failed fast, legacy system not called")
        except ConnectionError:
            print("called and failed")
    # Prints "called and failed" twice, then "open: failed fast, legacy system not called"` }
  ],
  pitfalls: [
    `Asking for write access on day one. You do not yet know what a write does downstream. Start read-only and widen access later, in writing, when a need is proven.`,
    `Trusting the document, or one person's memory, over real payloads. Old docs describe an old system. Collect samples and let them settle arguments.`,
    `Guessing what a code or date means. Is <code>03/04</code> March or April? Ask, and write down who confirmed it and when.`,
    `Letting legacy field names spread through your code. If <code>STAT_CD</code> appears outside the adapter, every change on their side becomes a hunt through your whole codebase.`,
    `Retrying hard against a struggling system, or retrying a write that is not safe to repeat. Cap retries, add jitter and a circuit breaker, and retry only reads or idempotent writes.`,
    `Dropping bad records silently, or failing a whole nightly file for one bad row. Quarantine the bad rows, count them by reason and report the counts.`
  ],
  quiz: [
    { q: 'Two client systems hold different addresses for the same customer. What should you establish first?', options: ['Which one runs on the newer database engine', 'Which one the business treats as the system of record', 'Which one answers API calls with lower latency', 'Which one your adapter happens to call first'], answer: 1, why: 'The system of record is the source the business itself trusts for that data. Technical age or speed says nothing about which value is right.' },
    { q: 'Why should all field renaming and format parsing live inside one thin adapter?', options: ['So the legacy system responds faster under heavy load', 'So business rules can sit next to the parsing code', 'So a change on their side is fixed in a single place', 'So the client no longer has to keep a field glossary'], answer: 2, why: 'If their names and formats stop at the adapter, a renamed field or new date format means one small change, not a search through the whole codebase.' },
    { q: 'You run a small set of contract tests every night against the client\'s test system. What are they there to catch?', options: ['A renamed or reformatted field, before production breaks', 'A capacity limit on the legacy database server itself', 'A wrong business rule somewhere in your own service', 'A spelling mistake in a row of the field glossary'], answer: 0, why: 'A contract test checks that the other side still sends the shape you depend on. Run on a schedule, it reports a change on the day it appears.' },
    { q: 'While exploring a client wiki you find a working production database password. What is the right action?', options: ['Use it once, read-only, to confirm the field types', 'Save it in your notes in case your access is delayed', 'Share it with your team so the work is not blocked', 'Report it to your client contact and do not use it'], answer: 3, why: 'Access you were not given is not yours to use, even to read. Reporting it protects the client and keeps their trust in you.' },
    { q: 'A circuit breaker around a legacy endpoint is in the "open" state. What happens to the next call?', options: ['It is sent with a doubled timeout to give more time', 'It fails at once and the legacy system is not called', 'It is held in a queue and replayed after recovery', 'It is retried three times with a short random wait'], answer: 1, why: 'Open means "stop calling for now". Calls fail fast during the cool-down, which spares both your workers and the struggling system.' },
    { q: 'The adapter receives status code "Q", which is not in the glossary. What is the best behaviour?', options: ['Map it to the most common status so the flow continues', 'Drop the record without a trace to keep the logs clean', 'Reject the record with a clear reason and count it', 'Ask a language model to guess what the code may mean'], answer: 2, why: 'A guess turns an unknown into wrong data that looks valid. A clear rejection with a count gives the data owner something to confirm and you something to fix.' }
  ],
  takeaways: [
    `Messy, undocumented systems are the normal case at a client. A calm method beats heroics.`,
    `Start read-only, through the approved process, and find the system of record before you write any code.`,
    `Real captured payloads are your documentation, your test data and your proof.`,
    `One thin adapter per source keeps their names and formats out of the rest of your code.`,
    `A glossary with "confirmed by" names and contract tests on a schedule turn guesses into facts and surprises into alerts.`,
    `Protect the legacy system from yourself with timeouts, capped retries, a circuit breaker and an agreed call rate. Never widen your access silently.`
  ],
  interview: [
    { q: 'How do you approach integrating with a system that has no documentation?', a: `<p>I start by asking for a named contact and read-only access to a test environment through the client's process. I find out which system is the system of record for each field I need. I collect real, masked payloads from logs, the gateway or dev tools on a test account, and build a glossary where each meaning is confirmed by a named person. Then I write one thin adapter per source with contract tests from the recorded samples, and add timeouts, capped retries and a circuit breaker.</p>` },
    { q: 'What is a contract test, and how is it different from a unit test?', a: `<p>A unit test checks that my own code does what I intended. A contract test checks an agreement between two systems: that the other side still sends the fields, formats and codes I rely on. I build them from recorded real payloads and also run a few against the provider's test system on a schedule. When they fail, it usually means the other side changed, and I learn that before production does.</p>` },
    { q: 'Explain the circuit breaker pattern. Why are retries alone not enough?', a: `<p>Retries help with short blips. When a system is truly down or overloaded, retries add load and keep my own workers stuck waiting. A circuit breaker counts failures. After a threshold it opens and calls fail at once for a cool-down period. Then it lets a single trial call through, and closes again on success. It gives the struggling system room to recover and keeps my service responsive with a clear fallback.</p>` },
    { q: 'You notice your test account can see more data than you were granted. What do you do?', a: `<p>I stop, I do not look further, and I report it to my client contact, in writing, with what I saw and how I came across it. I ask them to correct the scope. If the work truly needs wider access, I request it with a reason, a scope and an end date. Using access I was not given, even with good intent, breaks the trust the whole engagement depends on, and it may break rules I do not know about.</p>` },
    { q: 'How do you safely consume a nightly CSV file delivered over SFTP?', a: `<p>First I make sure the file is complete, using a done-marker, a row count trailer or a stable size. I check encoding, delimiter and headers against what I expect. Each row goes through the adapter. Bad rows are quarantined and counted by reason instead of failing the batch or vanishing. Loading is idempotent, keyed on the file name or a checksum plus the record key, so the same file arriving twice does not double the data.</p>` }
  ],
  checklist: [
    `Ask for a named contact and read-only test access through the client's access process`,
    `Identify the system of record for every field you need`,
    `Collect masked real payloads, including the ugly ones, and save them as files`,
    `Start a field glossary and get each meaning confirmed by a named person`,
    `Write one thin adapter per source that returns your clean type`,
    `Add contract tests from the recorded samples and run them on every change`,
    `Set a timeout, capped retries and a circuit breaker on every legacy call`,
    `Agree a call-rate cap with the system owner and enforce it in code`,
    `Quarantine and count bad records instead of dropping them`,
    `Request any wider access in writing before you use it`
  ]
};
