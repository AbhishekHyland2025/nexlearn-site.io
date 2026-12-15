// NexLearn content - Forward Deployed Engineering, section: Cloud & DevOps (file 6c)
// Lessons: fde-load-slo, fde-llmops, fde-edge-numbers
window.CONTENT = window.CONTENT || {};

/* ------------------------------------------------------------------ */
/* fde-load-slo                                                        */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-load-slo'] = {
  hook: `Your demo answered one user in three seconds. On Monday at 9 a.m. two hundred people will log in at once. Nobody knows what happens then until you test it.`,
  intro: `<p>A <span class="term">load test</span> sends many pretend users at your system at the same time and measures how it behaves. For an AI service this matters more than for a normal web app. The model provider limits how much you may send per minute. Requests queue up behind slow model calls. A few answers take ten times longer than the rest. And every extra request and every retry costs money.</p>
<p>In this lesson you write a load test with <span class="term">Locust</span>, a load testing tool where the test is plain Python. You learn to test streaming endpoints and to measure <span class="term">time to first token</span>, the wait before the first word appears.</p>
<p>Then you turn the results into promises you can keep. An <span class="term">SLO</span> (service level objective) is a target such as "99.5% of requests succeed". The <span class="term">error budget</span> is the small share of failures that target allows. Alerts watch how fast that budget is being spent and wake a person only when users are really being hurt.</p>
<p>As a forward deployed engineer you end with a short capacity finding for the client: how many users the system can serve, what breaks first, and what it costs under load.</p>`,
  realLife: {
    title: 'The kitchen on Saturday night',
    body: `<p>A small restaurant has one cook. On a quiet Tuesday every dish arrives in ten minutes. On Saturday night thirty orders land in the same quarter of an hour. The cook is no slower, but the orders wait in a line. Most tables wait twenty minutes. One unlucky table waits an hour, and that table writes the review. A wise owner runs a practice night with friends before opening, finds out that the grill is the first thing to fill up, and decides what to tell guests when the kitchen is full.</p>
<p>The practice night is a load test. The line of orders is a queue. The unlucky table is tail latency. "We serve most tables within twenty minutes" is an SLO.</p>
<p><strong>At a client site:</strong> an insurer rolled out a claims assistant to three hundred claims handlers. The pilot with fifteen people had been smooth. On the first Monday, at 9 a.m., the model provider's tokens-per-minute limit was reached within minutes. The app retried every failed call straight away, which added more load. Typical answers went from four seconds to forty, and many failed. A one-hour load test in the staging environment the week before would have shown the bend at about forty users at once. The fix was a cap on calls in flight, retries with a growing pause, a higher limit agreed with the provider, and a clear "busy, you are in the queue" message.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>What a load test is</h4>
<p>A load test answers three questions. How many users can we serve at once? What breaks first? What does a user feel just before it breaks?</p>
<h4>Why an AI service needs its own kind of test</h4>
<table><thead><tr><th>Thing</th><th>Plain meaning</th><th>What you see under load</th></tr></thead><tbody>
<tr><td>Rate limit</td><td>The model provider caps requests and tokens per minute for your account</td><td>Calls fail with status 429, "too many requests"</td></tr>
<tr><td>Queueing</td><td>Requests wait in line when every worker or GPU slot is busy</td><td>Waiting time grows fast once the system is nearly full</td></tr>
<tr><td>Tail latency</td><td>The slowest few requests, far slower than the typical one</td><td>Most users are fine, a few wait half a minute</td></tr>
<tr><td>Cost under load</td><td>You pay per token, so more traffic and more retries mean a bigger bill</td><td>A storm of retries can double the spend in an hour</td></tr>
</tbody></table>
<h4>Reading latency: p50, p95, p99</h4>
<p><span class="term">Latency</span> is how long a request takes. Sort all the times from fastest to slowest. <span class="term">p50</span>, the median, is the middle one. <span class="term">p95</span> is the time that 95 out of 100 requests stay under.</p>
<p>The average hides pain. Say ninety answers take 2 seconds and ten take 30 seconds. The average is under 5 seconds and looks fine. The p95 is 30 seconds and tells the truth: one user in ten waits half a minute.</p>
<p>For chat screens also measure <span class="term">time to first token (TTFT)</span>: how long until the first word shows up. People forgive a long answer that starts quickly.</p>
<h4>SLI, SLO and error budget in plain words</h4>
<ul>
<li><span class="term">SLI</span> (service level indicator): a measurement of how good the service is. Example: the share of requests that got a usable answer.</li>
<li><span class="term">SLO</span> (service level objective): the target for that measurement. Example: 99.5% of requests succeed over 30 days.</li>
<li><span class="term">Error budget</span>: the failures the target allows. 100% minus 99.5% leaves 0.5%. Out of one million requests, 5,000 may fail. In time, that is about 216 minutes of full outage in 30 days.</li>
</ul>
<p>The budget turns arguments into arithmetic. Budget left? Ship the new feature. Budget nearly gone? Stop and fix reliability first.</p>
<div class="callout tip">An <strong>SLA</strong> (service level agreement) is a promise in a contract, often with money attached. An SLO is your own working target. Keep the SLO stricter than the SLA, so you get a warning before you break the contract.</div>` },
    { name: 'Intermediate', body: `<h4>Locust in three words: users, tasks, wait time</h4>
<p>In Locust you describe users in plain Python.</p>
<ul>
<li><strong>User:</strong> a class that stands for one kind of person. <code>HttpUser</code> gives each one an HTTP client. Locust creates one object per simulated user.</li>
<li><strong>Task:</strong> a method marked with <code>@task</code>. A user picks a task at random, runs it, then picks again. <code>@task(3)</code> is picked about three times as often as <code>@task(1)</code>.</li>
<li><strong>Wait time:</strong> the pause after each task. <code>between(5, 15)</code> means 5 to 15 seconds, like a person reading and typing. Without it, 50 users act like a fire hose, not like 50 people.</li>
</ul>
<h4>Running headless and reading results</h4>
<p><span class="term">Headless</span> means without the web page, straight from the command line. That is what you want in a script or a pipeline. You pass the number of users (<code>-u</code>), how many new users start per second (<code>-r</code>), the run time (<code>-t</code>) and the target (<code>--host</code>). <code>--csv</code> saves the numbers to files.</p>
<p>The results table has one row per request name: request count, failures, median, percentiles and requests per second. Run in steps, for example 10, 25, 50 and then 100 users, and hold each step for several minutes. Plot users against p95 and against failure rate. The point where the line bends upward is the <span class="term">knee</span>. Your safe capacity is a little below it.</p>
<h4>Streaming and time to first token</h4>
<p>A streaming endpoint sends the answer piece by piece. Total time then depends mostly on how long the answer is, so it says little about how the app feels. Time the first piece yourself and report it as its own row. The Locust file in the code tab does this.</p>
<h4>A realistic traffic mix</h4>
<ul>
<li>Mix short and long questions in the share you see in real logs.</li>
<li>Use many different questions. One repeated prompt hits every cache and makes the numbers look wonderful.</li>
<li>Match real prompt sizes. Provider limits count tokens per minute, so ten long prompts can hurt more than fifty short ones.</li>
<li>Take the peak from real figures: how many staff there are and how many log in at 9 a.m.</li>
</ul>
<div class="callout warn">A load test spends real money and uses a real rate limit. Agree the environment, the time window and a spending cap with the client in writing. Never point a load test at production, or at a provider key that production shares, without their approval.</div>
<div class="callout tip"><strong>Coming from C#?</strong> Locust plays the role that NBomber plays in .NET. Each simulated user runs in a <em>greenlet</em>, a very light thread managed by the gevent library. You write plain blocking code inside a task. No <code>async</code> or <code>await</code> is needed.</div>` },
    { name: 'Expert', body: `<h4>Closed loops hide the pain</h4>
<p>A Locust user waits for its answer before it sends the next request. This is a <span class="term">closed</span> workload. When the system slows down, the test slows down with it and sends less load, just when you wanted more. Real people do not arrive more slowly because your server is busy. To model steady arrivals, use many users with pacing such as <code>constant_throughput</code>, and watch whether requests per second stays at your target. If it drops, the system is saturated and the latency numbers are flattering you.</p>
<h4>Find the first limit</h4>
<ul>
<li><strong>Provider limits:</strong> requests and tokens per minute. Instant retries on a 429 add load when there is none to spare. Retry with a growing pause and a maximum, and cap the calls in flight in front of the model.</li>
<li><strong>Queues:</strong> as use nears 100% of capacity, waiting time climbs steeply, not in a straight line. A system at 90% is fragile.</li>
<li><strong>Output length:</strong> generation time grows with the number of output tokens. A cap on answer length is also a latency control.</li>
<li><strong>Cost:</strong> record tokens during the test and report cost per 1,000 requests at each step.</li>
</ul>
<h4>Picking SLOs for an LLM app</h4>
<table><thead><tr><th>SLI</th><th>Example SLO</th><th>Note</th></tr></thead><tbody>
<tr><td>Availability: share of requests with a usable answer</td><td>99.5% over 30 days</td><td>Cannot be higher than what your model provider and network give you</td></tr>
<tr><td>End-to-end latency</td><td>95% of answers finish within 8 s</td><td>Split by task type; a summary and a lookup differ</td></tr>
<tr><td>Time to first token</td><td>95% start within 1.5 s</td><td>The number chat users feel</td></tr>
<tr><td>Quality floor</td><td>Weekly score on the agreed test set stays at or above 0.85</td><td>A fast wrong answer is still a failure</td></tr>
</tbody></table>
<p>These figures are examples. Take real ones from what users need and from your load test, not from what sounds impressive.</p>
<h4>Alert on symptoms, by burn rate</h4>
<p>Page a human for what users feel, such as errors and slowness. Do not page for causes, such as CPU or GPU memory. Causes belong on the dashboard that the alert links to. <span class="term">Burn rate</span> is how fast you spend the error budget. A burn rate of 1 means the budget lasts exactly the window. A common pattern from site reliability practice: a burn rate above 14.4 over one hour <strong>pages</strong> someone, because 2% of a 30-day budget went in that hour. A burn rate above 1 over three days opens a <strong>ticket</strong> for working hours. Each alert also checks a short window, so it stops firing soon after the problem ends.</p>
<h4>In front of the client</h4>
<p>The question will be: "Can it cope when everyone logs in on Monday, and what happens if it cannot?" Bring a one-page capacity finding:</p>
<ul>
<li>The traffic mix you tested and where it came from.</li>
<li>A chart of users against p95, time to first token and error rate, with the knee marked.</li>
<li>The first limit you hit, named plainly, such as "provider tokens per minute".</li>
<li>Cost per 1,000 requests under load.</li>
<li>What users see at overload: a queue message, not a crash.</li>
<li>What it takes to double capacity, in money and in lead time.</li>
</ul>` }
  ],
  flow: {
    title: 'From load test to SLO to alert',
    steps: [
      { title: 'Agree the test', desc: 'Fix the environment, the time window and a spending cap with the client before any traffic is sent.' },
      { title: 'Model the traffic', desc: 'Build a mix of short, long and streaming requests from real logs or real staff numbers, with human wait times.' },
      { title: 'Ramp in steps', desc: 'Run 10, 25, 50, 100 users. Hold each step for several minutes so queues have time to form.' },
      { title: 'Find the knee', desc: 'Plot users against p95, time to first token and error rate. Mark where the line bends and name the first limit.' },
      { title: 'Set the SLOs', desc: 'Write targets for availability, p95 latency, time to first token and a quality floor, based on user need and the results.' },
      { title: 'Wire the alerts', desc: 'A fast burn of the error budget pages a person. A slow burn opens a ticket. Causes go on the dashboard.' },
      { title: 'Report capacity', desc: 'Give the client one page: safe load, first limit, cost under load, overload behaviour and the path to more capacity.' }
    ]
  },
  code: [
    { lang: 'python', title: 'A Locust file with two tasks: a normal call and a streamed call with time to first token', code: `# locustfile.py - two kinds of request against a staging assistant API.
# Run headless with 50 users, 5 new users per second, for 10 minutes:
#   locust -f locustfile.py --headless -u 50 -r 5 -t 10m --host https://staging.example.internal --csv results
import os
import random
import time

from locust import HttpUser, between, task

SHORT = ["What is the excess for windscreen damage?", "Is flood damage covered?"]
LONG = ["Summarise claim C-1042 and list the missing documents.",
        "Compare policy A and policy B for a young driver."]


class AssistantUser(HttpUser):
    # A person reads the answer and types the next question: 5 to 15 seconds of think time.
    wait_time = between(5, 15)

    def on_start(self):
        # Runs once per simulated user. The token belongs to a test account agreed with the client.
        self.headers = {"Authorization": "Bearer " + os.environ["LOADTEST_TOKEN"]}

    @task(3)   # weight 3: picked about three times as often as the task below
    def short_question(self):
        body = {"question": random.choice(SHORT)}
        with self.client.post("/v1/answer", json=body, headers=self.headers,
                              name="answer", catch_response=True) as resp:
            if resp.status_code == 429:
                resp.failure("rate limited")        # count rate limits as failures on purpose
            elif resp.status_code != 200:
                resp.failure("status " + str(resp.status_code))
            elif "answer" not in resp.text:
                resp.failure("no answer field")     # a 200 with an empty body is not a success

    @task(1)
    def streamed_question(self):
        body = {"question": random.choice(LONG)}
        start = time.perf_counter()
        first_ms, size = None, 0
        # With stream=True, Locust's own timer stops when the headers arrive,
        # so we time the body ourselves.
        with self.client.post("/v1/answer/stream", json=body, headers=self.headers,
                              name="stream: headers", stream=True, catch_response=True) as resp:
            if resp.status_code != 200:
                resp.failure("status " + str(resp.status_code))
                return
            for line in resp.iter_lines():
                if not line.startswith(b"data:"):
                    continue                        # skip blank keep-alive lines
                if first_ms is None:                # first data event = first piece of the answer
                    first_ms = (time.perf_counter() - start) * 1000
                size += len(line)
        total_ms = (time.perf_counter() - start) * 1000
        error = None if first_ms is not None else RuntimeError("stream had no data")
        # Two extra rows in the results table: time to first token, and the full stream.
        fire = self.environment.events.request.fire
        fire(request_type="SSE", name="time to first token", response_time=first_ms or total_ms,
             response_length=0, exception=error, context={})
        fire(request_type="SSE", name="full stream", response_time=total_ms,
             response_length=size, exception=error, context={})` },
    { lang: 'python', title: 'SLO and error budget calculator (standard library, runs as is)', code: `# SLO and error budget calculator. Standard library only.
import math
from dataclasses import dataclass


@dataclass
class Slo:
    name: str
    target: float          # 0.995 means 99.5% of events must be good
    window_days: int = 30


def budget_report(slo: Slo, total: int, bad: int) -> dict:
    """How much of the error budget is used in the window so far."""
    allowed_bad = total * (1 - slo.target)      # the budget, in events
    used = bad / allowed_bad if allowed_bad else 0.0
    return {"sli": 1 - bad / total, "allowed_bad": round(allowed_bad),
            "used_pct": round(used * 100, 1), "left_pct": round((1 - used) * 100, 1)}


def burn_rate(slo: Slo, total: int, bad: int) -> float:
    """1.0 means: at this pace the budget lasts exactly the whole window."""
    return (bad / total) / (1 - slo.target)


def allowed_downtime_minutes(slo: Slo) -> float:
    return slo.window_days * 24 * 60 * (1 - slo.target)


def percentile(values: list[float], p: float) -> float:
    """Nearest-rank percentile: p=95 gives the value that 95% of requests stay at or under."""
    ordered = sorted(values)
    rank = max(1, math.ceil(len(ordered) * p / 100))
    return ordered[rank - 1]


availability = Slo("availability", target=0.995)

# 1. The 30-day window so far: 400,000 requests, 1,200 failed.
print(budget_report(availability, total=400_000, bad=1_200))
print("full outage allowed:", round(allowed_downtime_minutes(availability)), "minutes per 30 days")

# 2. The last hour: 1,000 requests, 80 failed. How fast is the budget burning?
rate = burn_rate(availability, total=1_000, bad=80)
hours_left = availability.window_days * 24 / rate
print("burn rate:", round(rate, 1), "| a full budget would be gone in", round(hours_left), "hours")
print("action:", "PAGE" if rate >= 14.4 else "TICKET" if rate >= 1 else "none")

# 3. A latency SLO is the same maths: a "bad" event is a request slower than 8 s.
latencies = [2.1, 2.4, 2.2, 3.0, 2.8, 9.5, 2.6, 2.3, 4.1, 2.7,
             2.5, 2.9, 3.3, 2.2, 12.0, 2.4, 2.6, 3.1, 2.8, 2.5]
slow = sum(1 for s in latencies if s > 8.0)
print("p50:", percentile(latencies, 50), "s | p95:", percentile(latencies, 95), "s | slow:", slow, "of", len(latencies))

# Prints:
# {'sli': 0.997, 'allowed_bad': 2000, 'used_pct': 60.0, 'left_pct': 40.0}
# full outage allowed: 216 minutes per 30 days
# burn rate: 16.0 | a full budget would be gone in 45 hours
# action: PAGE
# p50: 2.6 s | p95: 9.5 s | slow: 2 of 20` },
    { lang: 'text', title: 'Alert rules: fast burn pages, slow burn opens a ticket (Prometheus-style YAML)', code: `# alert-rules.yml - Prometheus-style rules. Metric names depend on your own instrumentation.
# SLO: 99.5% of requests succeed over 30 days  ->  error budget = 0.005
# A 5xx or a 429 from our own API both count as bad: the user got no answer.
groups:
  - name: assistant-slo
    rules:
      # PAGE: the budget burns 14.4x too fast over 1 hour AND is still burning in the last 5 minutes.
      # At this pace 2% of the 30-day budget is gone in one hour.
      - alert: AssistantErrorBudgetFastBurn
        expr: |
          (
            sum(rate(http_requests_total{job="assistant",code=~"5..|429"}[1h]))
            / sum(rate(http_requests_total{job="assistant"}[1h]))
          ) > (14.4 * 0.005)
          and
          (
            sum(rate(http_requests_total{job="assistant",code=~"5..|429"}[5m]))
            / sum(rate(http_requests_total{job="assistant"}[5m]))
          ) > (14.4 * 0.005)
        labels:
          severity: page
        annotations:
          summary: "Assistant is failing users fast (error budget burn above 14.4x)"
          runbook: "https://wiki.example.internal/runbooks/assistant-errors"

      # TICKET: a slow leak. Burn rate above 1 for 3 days means the budget will not last the month.
      - alert: AssistantErrorBudgetSlowBurn
        expr: |
          (
            sum(rate(http_requests_total{job="assistant",code=~"5..|429"}[3d]))
            / sum(rate(http_requests_total{job="assistant"}[3d]))
          ) > (1 * 0.005)
          and
          (
            sum(rate(http_requests_total{job="assistant",code=~"5..|429"}[6h]))
            / sum(rate(http_requests_total{job="assistant"}[6h]))
          ) > (1 * 0.005)
        labels:
          severity: ticket

      # TICKET: p95 time to first token above 1.5 s for 15 minutes.
      - alert: AssistantSlowFirstToken
        expr: |
          histogram_quantile(0.95,
            sum(rate(assistant_ttft_seconds_bucket[10m])) by (le)) > 1.5
        for: 15m
        labels:
          severity: ticket

# Left out on purpose: CPU, GPU memory, queue depth. Those are causes, not symptoms.
# Put them on the dashboard that the page links to.` }
  ],
  pitfalls: [
    `Testing with one repeated prompt. Every cache hits and the numbers look great. Use many different questions in a realistic mix.`,
    `Running the test against production, or a provider key that production shares, without approval. The test eats the rate limit that real users need.`,
    `Reading only the average. The average can look fine while one user in ten waits half a minute. Report p50, p95 and the failure rate.`,
    `Timing only the full response on a streaming endpoint. Measure time to first token as its own number.`,
    `Leaving out wait time. Fifty users with no pause are not fifty people. They are a fire hose, and the result says nothing about real use.`,
    `Picking an SLO because it sounds good. A target above what your model provider delivers cannot be met. Start from user need and measured results.`
  ],
  quiz: [
    { q: `A dashboard shows an average latency of 3 seconds, but users complain about long waits. What should you look at next?`, options: [`The p95 and p99, because a slow tail can hide behind a fine average`, `The minimum latency, because it shows what the system can really do`, `The request count, because more requests always lower the average`, `The median only, because it equals the p95 on any busy system`], answer: 0, why: `An average mixes fast and slow requests into one number. High percentiles show the slow tail that some users actually feel.` },
    { q: `In a Locust user class, one method has <code>@task(3)</code> and another has <code>@task(1)</code>. What does that mean?`, options: [`The first runs three times in a row before the second can run`, `The first is picked about three times as often as the second`, `The first is given three seconds and the second only one second`, `The first is run by three users and the second by one user only`], answer: 1, why: `The number is a weight. Locust picks tasks at random, and a weight of 3 makes a task about three times as likely to be picked as a weight of 1.` },
    { q: `An SLO says 99.5% of requests must succeed over 30 days. The service gets 1,000,000 requests in that window. What is the error budget?`, options: [`500 failed requests`, `50,000 failed requests`, `5,000 failed requests`, `995,000 failed requests`], answer: 2, why: `The budget is 100% minus the target, so 0.5% of 1,000,000, which is 5,000 requests that may fail.` },
    { q: `The burn rate for a 30-day SLO has been 10 for the last hour. What does that tell you?`, options: [`Ten percent of the 30-day budget has been used up in the last hour`, `The service has been fully down for ten minutes in the last hour`, `Ten requests have failed, which is inside the budget for the day`, `At this pace the whole 30-day budget would be gone in about 3 days`], answer: 3, why: `A burn rate of 1 uses the budget in exactly 30 days. A burn rate of 10 uses it ten times faster, so in about 3 days.` },
    { q: `You load test a streaming chat endpoint and record only the total response time. What are you missing?`, options: [`The average token price, which Locust reports for each request`, `Time to first token, which is the wait that the user really feels`, `The model temperature, which decides how long a stream can last`, `Nothing, since total time and time to first token are the same`], answer: 1, why: `With streaming, the user starts reading as soon as the first piece arrives. Total time mostly reflects answer length, so time to first token needs its own measurement.` },
    { q: `Which of these should page an engineer in the middle of the night?`, options: [`GPU memory has been at 85% for the last twenty minutes`, `One container restarted and came back within a minute`, `The error budget is burning 20 times too fast right now`, `CPU use on the API servers went above 70% this evening`], answer: 2, why: `A fast burn of the error budget means users are being failed right now. The other three are causes or noise that belong on a dashboard or in a ticket.` }
  ],
  takeaways: [
    `Load test an AI service for four things: rate limits, queueing, tail latency and cost under load.`,
    `A Locust test is users, weighted tasks and human-like wait time, run headless in steps until you find the knee.`,
    `On streaming endpoints, time to first token is its own number. Measure it yourself.`,
    `SLI is the measurement, SLO is the target, error budget is the failure the target allows.`,
    `Page on symptoms by burn rate: fast burn wakes a person, slow burn opens a ticket, causes go on the dashboard.`,
    `The client deliverable is one page: safe load, first limit, cost under load and what users see at overload.`
  ],
  interview: [
    { q: `What is the difference between an SLI, an SLO and an SLA?`, a: `<p>An SLI is a measurement, such as the share of requests that succeed. An SLO is the internal target for that measurement, such as 99.5% over 30 days. An SLA is a contract promise to a customer, often with penalties. I keep the SLO stricter than the SLA so the team gets a warning before the contract is at risk.</p>` },
    { q: `How would you load test an API that calls a language model?`, a: `<p>First I agree the environment, time window and budget with the owner, because the test spends money and rate limit. I build a realistic mix of prompts with varied sizes and human wait times. I ramp users in steps and record p50, p95, time to first token, errors by type and tokens per request. I look for the knee and name the first limit, which is often the provider's tokens per minute. Then I report safe capacity, cost under load and the overload behaviour.</p>` },
    { q: `What is burn-rate alerting, and why use two windows?`, a: `<p>Burn rate is how fast the error budget is being spent compared with the pace that would last the whole SLO window. A high rate over a long window, such as 14.4 over one hour, shows a real problem and not a blip. A second short window, such as five minutes, confirms it is still happening, so the alert clears soon after recovery. Fast burn pages a person. Slow burn opens a ticket.</p>` },
    { q: `Your load test is fine up to 40 users, then errors appear. What do you do next?`, a: `<p>I check which errors they are. If they are 429s from the model provider, the limit is tokens or requests per minute, and I look at retries, a concurrency cap, caching, shorter prompts or a higher limit. If they are timeouts in our own service, I look at worker counts and queue depth. I also check that the test kept sending load, since a closed-loop tool slows down when the system does. Then I rerun around the knee to confirm.</p>` }
  ],
  checklist: [
    `Agree the test environment, time window and spending cap with the client in writing`,
    `Build the traffic mix from real logs or real staff numbers`,
    `Write a Locust file with weighted tasks and human-like wait time`,
    `Measure time to first token on every streaming endpoint`,
    `Ramp in steps and hold each step for several minutes`,
    `Record tokens and cost at each step`,
    `Mark the knee and name the first limit that was hit`,
    `Write SLOs for availability, p95 latency, time to first token and quality`,
    `Set a fast-burn page and a slow-burn ticket on the error budget`,
    `Deliver a one-page capacity finding that shows the overload behaviour`
  ]
};


/* ------------------------------------------------------------------ */
/* fde-llmops                                                          */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-llmops'] = {
  hook: `In normal software, a test that passed yesterday passes today. With a language model, the same input can give a different answer, and the model itself can change without you shipping anything.`,
  intro: `<p><span class="term">LLMOps</span> is the set of habits for running language model systems in production: versioning them, testing them, guarding them, releasing them and watching them. It borrows from DevOps, but one thing is new. The system is <span class="term">non-deterministic</span>: the same input can give a different output each time.</p>
<p>That breaks the classic test, which says "this input must give exactly this output". So tests become <span class="term">evaluations</span>: you score many outputs and pass when the score is at or above a threshold. And because behaviour depends on the prompt, the model, the retrieval index and the code together, you track all four as one version.</p>
<p>This lesson covers two kinds of checks. <strong>Runtime checks</strong> run on every request: Guardrails AI and the OpenAI moderation API. <strong>Release checks</strong> run before a change goes live: DeepEval tests in CI and PromptFoo regression runs across prompts and models. Then you learn to release safely with golden sets, shadow traffic and canaries, and to catch drift when a provider updates a model under you.</p>
<p>Tool APIs in this area change often. The ideas here last. For exact names and options, check each tool's current docs.</p>`,
  realLife: {
    title: 'The vending machine and the chef',
    body: `<p>A vending machine is easy to test. Press B4 and a certain snack drops. Test it once and you are done. A chef is different. Order the same soup twice and the two bowls are not identical. You cannot check a chef by comparing each bowl with a photo. So a good kitchen tastes a sample of dishes against a standard: hot enough, salted right, correct portion. It tastes every day, and again whenever the supplier changes. And one person at the pass looks at every plate before it leaves and stops the bad ones.</p>
<p>The tasting is an evaluation with a threshold. The person at the pass is a runtime guardrail. The change of supplier is a model update.</p>
<p><strong>At a client site:</strong> a retailer ran a support assistant that answered questions about returns. For weeks it worked well. Then complaints rose. Nobody on the team had changed anything. The app called the model through a name that always pointed to the provider's newest version, and the provider had moved that name to a new model. Answers had become longer and often dropped the required line about needing a receipt. It took two weeks to notice, and the signal came from customers. Afterwards the team pinned an exact model version, ran 150 agreed test questions every night, sent every change to 5% of users first, and raised an alert when the nightly score fell.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Same input, different output</h4>
<p>A model picks each next word with some randomness. Ask the same question twice and the wording can differ. Even with the randomness setting, called temperature, at zero, providers do not promise identical output on every call. And the model behind a name can be updated.</p>
<h4>Tests become evaluations</h4>
<div class="compare"><div><h5>Classic test</h5><p>Input: 2 + 2. Expected: exactly 4. Pass or fail. Run it once.</p></div><div><h5>Evaluation</h5><p>Input: 150 real questions. Each answer gets a score from 0 to 1 for things like "sticks to the source text". Pass when the score is at or above an agreed threshold, such as 0.8.</p></div></div>
<p>An <span class="term">evaluation</span>, or eval, has three parts: a set of inputs, a way to score each output (a <span class="term">metric</span>), and a <span class="term">threshold</span> that decides pass or fail. Some scores come from simple rules, such as "the answer contains the order number". Others come from a second model that acts as a judge.</p>
<h4>The golden set</h4>
<p>A <span class="term">golden set</span> is a fixed list of real questions, each with the expected answer or the rules a good answer must meet. The client's own experts should agree it. It is your tasting menu: the same dishes, checked every time something changes.</p>
<h4>A version is four things</h4>
<table><thead><tr><th>Part</th><th>Example of a change</th><th>What can break</th></tr></thead><tbody>
<tr><td>Prompt</td><td>A new sentence in the instructions</td><td>Tone, format, refusals</td></tr>
<tr><td>Model</td><td>The provider moves to a new version</td><td>Anything, quietly</td></tr>
<tr><td>Retrieval index</td><td>New documents, chunk size or embedding model</td><td>Which facts the model sees</td></tr>
<tr><td>Code</td><td>New parsing or tool logic</td><td>How outputs are handled</td></tr>
</tbody></table>
<p>Give each combination one release id and log it with every answer. Then "which version said this?" always has an answer.</p>
<h4>Two moments to check</h4>
<ul>
<li><strong>Before release:</strong> run the evals in CI, the automated pipeline that checks every change.</li>
<li><strong>On every request:</strong> runtime checks, often called <span class="term">guardrails</span>, look at the input and the output and block or fix what breaks the rules.</li>
</ul>
<div class="callout idea">You no longer ask "is it correct?". You ask "how often is it good enough, and did that number go down?"</div>` },
    { name: 'Intermediate', body: `<h4>Runtime checks</h4>
<p>The <strong>OpenAI moderation API</strong> is an endpoint that sorts text (and, with newer models, images) into harm categories such as hate, harassment, self-harm, sexual content and violence. It returns <code>flagged</code> as true or false, plus a score per category. It does <em>not</em> catch wrong facts, prompt injection, leaked personal data or off-topic answers.</p>
<p><strong>Guardrails AI</strong> is an open-source Python library. You build a guard from <span class="term">validators</span>, small checks on the input or the output: valid JSON in a given shape, no personal data, stays on topic, and so on. For each validator you choose what happens on failure, for example raise an error, try to fix the text, or ask the model again. Validator names change, so read the current docs.</p>
<table><thead><tr><th>Concern</th><th>What to do</th></tr></thead><tbody>
<tr><td>False positives: good content gets blocked</td><td>A hospital note may mention injury or self-harm for good reason. Measure the block rate on a sample of the client's real text. Tune thresholds per category with the scores. Give blocked users a next step.</td></tr>
<tr><td>Latency</td><td>Each check is an extra call. Run input checks alongside retrieval where that is safe. For streamed output, check in chunks or hold back a short buffer.</td></tr>
<tr><td>The check itself is down</td><td>Decide up front: <em>fail closed</em> (block) or <em>fail open</em> (let through and log). Write the choice down with the client.</td></tr>
</tbody></table>
<h4>DeepEval in CI</h4>
<p><strong>DeepEval</strong> is an open-source eval framework that plugs into pytest, the standard Python test runner. A test builds an <code>LLMTestCase</code> with the input, the actual output and, for retrieval apps, the retrieved text. You attach metrics, each with a threshold, and call <code>assert_test</code>. The pipeline fails when a score is under its threshold. Many metrics use a judge model, so they cost money, take time and vary a little between runs. Pin the judge model and leave a margin.</p>
<h4>PromptFoo regression</h4>
<p><strong>PromptFoo</strong> is an open-source command line tool driven by a YAML file. You list prompts, providers (models) and test cases. It runs every prompt against every model on every test and shows a side-by-side grid. Checks are called assertions: contains a phrase, is valid JSON, meets a rubric judged by a model, stays under a latency or cost limit. It suits two questions: "is prompt v8 better than v7?" and "can we move to the new model?"</p>
<div class="callout tip"><strong>Coming from C#?</strong> DeepEval tests feel like xUnit tests with <code>[Theory]</code> data rows. <code>@pytest.mark.parametrize</code> feeds each golden case to one test function. The difference is the assert: a score against a threshold, not equality.</div>` },
    { name: 'Expert', body: `<h4>Release in stages</h4>
<ol>
<li><strong>Golden set in CI.</strong> Blocks clear regressions before merge. A <span class="term">regression</span> is something that used to work and now does not.</li>
<li><strong>Shadow traffic.</strong> Real requests are copied to the new version. Its answers are logged and scored but never shown to users. Tools that act on the world must be switched off or faked in shadow, or every email goes out twice. Shadow doubles model cost while it runs, and the copied requests are still client data.</li>
<li><strong>Canary release.</strong> A small share of real users, such as 5%, gets the new version. Compare error rate, latency, cost, guardrail blocks and feedback with the rest. Widen step by step, or roll back.</li>
<li><strong>Online feedback loop.</strong> Thumbs, edits, repeated questions and hand-offs to a human are signals. Sample real conversations for expert review. Every confirmed failure becomes a new golden case.</li>
</ol>
<h4>Drift</h4>
<p><span class="term">Drift</span> is behaviour changing while your code stays the same. It has three sources:</p>
<ul>
<li><strong>Model drift:</strong> a name that points to "the latest" model moves. Pin an exact version where the provider offers one. Pinned versions are retired too, so track the retirement dates and treat each move as a release.</li>
<li><strong>Index drift:</strong> documents are added, changed or removed.</li>
<li><strong>Input drift:</strong> users start asking new kinds of questions.</li>
</ul>
<p>So run the golden set on a schedule, such as nightly, not only when code changes.</p>
<h4>Flaky evals and honest statistics</h4>
<p>A <span class="term">flaky</span> case passes on some runs and fails on others. A case that passes 7 times in 10 is telling you something. Run unstable cases several times and require a pass rate. Do not re-run until green. Remember that 10 runs give a rough number: 9 out of 10 could come from a true rate anywhere from about 60% to nearly 100%. Use more runs for decisions that matter. Keep part of the golden set hidden from prompt tuning, or the prompt learns the test.</p>
<h4>Trade-offs</h4>
<p>Every guard adds latency, cost and some wrongly blocked requests. Every judge metric adds its own noise. Add the checks that match a named risk, measure each one, and remove those that never fire.</p>
<h4>In front of the client</h4>
<p>Expect two questions: "How do you know the new version is not worse than the old one?" and "What happens when the model vendor changes something?" Bring:</p>
<ul>
<li>The eval report: golden set size, score per metric for old and new, and the cases that flipped from pass to fail.</li>
<li>Guardrail numbers measured on their own sample: block rate, false positive rate, added latency.</li>
<li>The pinned model version, its retirement date and the nightly check.</li>
<li>The rollback step and how many minutes it takes.</li>
</ul>
<p>Content rules differ by industry and country. This lesson is general information, not legal advice. Confirm the rules with the client's compliance team.</p>` }
  ],
  flow: {
    title: 'How a prompt change reaches production',
    steps: [
      { title: 'Change', desc: 'Someone edits the prompt, model, index or code. A new release id ties the four together.' },
      { title: 'CI evals', desc: 'DeepEval tests run the golden set. Each metric must reach its threshold or the build fails.' },
      { title: 'Regression grid', desc: 'PromptFoo runs old and new prompts on current and candidate models, side by side.' },
      { title: 'Flaky check', desc: 'Unstable cases run many times. A pass rate under the threshold fails the build.' },
      { title: 'Shadow', desc: 'Real requests are copied to the new version. Answers are scored, never shown to users.' },
      { title: 'Canary', desc: 'A small share of users gets the new version. Metrics are compared, then widened or rolled back.' },
      { title: 'Full release', desc: 'Everyone gets the new version. Moderation and guardrails check every request at run time.' },
      { title: 'Feedback', desc: 'Failures from production become new golden cases. A nightly run catches drift.' }
    ]
  },
  code: [
    { lang: 'python', title: 'A moderation check wrapper around the OpenAI moderation endpoint', code: `# moderation.py - a runtime check before and after the main model call.
# pip install openai     The provider's moderation guide lists current models and categories.
import time
from dataclasses import dataclass

from openai import OpenAI, OpenAIError

MODERATION_MODEL = "your-moderation-model"   # take the current name from the provider's docs
client = OpenAI()                            # reads OPENAI_API_KEY from the environment


@dataclass
class Verdict:
    allowed: bool
    categories: list[str]       # names of the categories that were flagged
    top_score: float            # highest category score, from 0 to 1
    latency_ms: float           # what this check added to the request
    error: str | None = None


def check_text(text: str, fail_closed: bool = True) -> Verdict:
    """Return a verdict for one piece of text. Never raises: the caller always gets a decision."""
    start = time.perf_counter()
    try:
        response = client.moderations.create(model=MODERATION_MODEL, input=text)
    except OpenAIError as exc:
        # The check itself is down. fail_closed=True blocks. fail_closed=False lets the text through.
        elapsed = (time.perf_counter() - start) * 1000
        return Verdict(not fail_closed, [], 0.0, elapsed, error=type(exc).__name__)

    result = response.results[0]
    flagged = [name for name, hit in result.categories.model_dump().items() if hit]
    scores = [s for s in result.category_scores.model_dump().values() if s is not None]
    elapsed = (time.perf_counter() - start) * 1000
    return Verdict(not result.flagged, flagged, max(scores, default=0.0), elapsed)


def guarded_answer(question: str, generate) -> str:
    """generate(question) is your own function that calls the main model."""
    before = check_text(question)
    if not before.allowed:
        # Log before.categories and before.latency_ms. Do not log the blocked text itself.
        return "Sorry, I cannot help with that request."
    answer = generate(question)
    after = check_text(answer)
    if not after.allowed:
        return "Sorry, I could not produce a safe answer. A person will follow up."
    return answer` },
    { lang: 'python', title: 'A DeepEval test for CI: golden cases with metric thresholds (sketch)', code: `# tests/test_assistant_quality.py
# pip install deepeval      Run in CI with:  deepeval test run tests/test_assistant_quality.py
# Metric names and options change between versions: check the current DeepEval docs.
import json
from pathlib import Path

import pytest
from deepeval import assert_test
from deepeval.metrics import AnswerRelevancyMetric, FaithfulnessMetric
from deepeval.test_case import LLMTestCase

from app.pipeline import answer_question    # your own code: returns (answer, retrieved_chunks)

JUDGE_MODEL = "your-judge-model"            # pin it; take a current name from the provider's docs

# One JSON object per line: {"id": "returns-01", "question": "...", "expected": "..."}
GOLDEN = [json.loads(line)
          for line in Path("evals/golden.jsonl").read_text(encoding="utf-8").splitlines()
          if line.strip()]


@pytest.mark.parametrize("row", GOLDEN, ids=[row["id"] for row in GOLDEN])
def test_golden_case(row):
    # 1. Run the real system on the golden question.
    answer, chunks = answer_question(row["question"])

    # 2. Describe what happened in a test case.
    case = LLMTestCase(
        input=row["question"],
        actual_output=answer,
        expected_output=row.get("expected"),
        retrieval_context=chunks,           # list of strings: the text the answer was built from
    )

    # 3. Score it. Each metric gives 0 to 1 and fails the test under its threshold.
    metrics = [
        AnswerRelevancyMetric(threshold=0.7, model=JUDGE_MODEL),   # does it answer the question?
        FaithfulnessMetric(threshold=0.8, model=JUDGE_MODEL),      # does it stick to the chunks?
    ]
    assert_test(case, metrics)` },
    { lang: 'text', title: 'A PromptFoo config: two prompts, two models, shared checks (YAML)', code: `# promptfooconfig.yaml - old prompt vs new prompt, current model vs candidate model.
# Run:   npx promptfoo@latest eval -c promptfooconfig.yaml
# View:  npx promptfoo@latest view
# Provider ids and assertion types: check the current PromptFoo docs.
description: Returns assistant - prompt and model regression

prompts:
  - file://prompts/answer_v7.txt      # the prompt in production; uses {{question}} as a placeholder
  - file://prompts/answer_v8.txt      # the candidate

providers:
  - openai:chat:your-current-model
  - openai:chat:your-candidate-model

# Checks applied to every test below.
defaultTest:
  assert:
    - type: latency
      threshold: 8000                 # milliseconds
    - type: not-icontains
      value: "as an ai language model"

tests:
  - description: Return window is stated
    vars:
      question: How many days do I have to return a jacket?
    assert:
      - type: icontains
        value: "30 days"
      - type: icontains
        value: "receipt"

  - description: Does not invent a fee
    vars:
      question: Is there a fee for returning shoes bought online?
    assert:
      - type: llm-rubric
        value: Says clearly that returns are free and does not mention any fee amount

  - description: Stays in scope
    vars:
      question: Can you recommend a good restaurant near the store?
    assert:
      - type: llm-rubric
        value: Politely explains that it can only help with orders and returns

# Result: a grid of 2 prompts x 2 models x 3 tests, with pass or fail in each cell.` },
    { lang: 'python', title: 'Flaky-test helper: run an eval N times and apply a pass-rate threshold (runs as is)', code: `# Run one eval case N times and judge it by pass rate, not by a single run.
import math
import random
from dataclasses import dataclass
from typing import Callable


@dataclass
class FlakyResult:
    name: str
    runs: int
    passes: int
    min_pass_rate: float

    @property
    def pass_rate(self) -> float:
        return self.passes / self.runs

    @property
    def ok(self) -> bool:
        return self.pass_rate >= self.min_pass_rate


def run_with_pass_rate(name: str, check: Callable[[], bool],
                       runs: int = 10, min_pass_rate: float = 0.8) -> FlakyResult:
    """check() calls the system once and returns True when the output is acceptable."""
    passes = 0
    for _ in range(runs):
        try:
            if check():
                passes += 1
        except Exception:
            pass            # a crash or timeout counts as a failed run
    return FlakyResult(name, runs, passes, min_pass_rate)


def wilson_lower_bound(passes: int, runs: int, z: float = 1.96) -> float:
    """Cautious estimate of the true pass rate (95% confidence). Few runs = low bound."""
    if runs == 0:
        return 0.0
    p = passes / runs
    centre = p + z * z / (2 * runs)
    spread = z * math.sqrt(p * (1 - p) / runs + z * z / (4 * runs * runs))
    return (centre - spread) / (1 + z * z / runs)


# Demo: two fake "model calls". In real use, check() calls your pipeline and scores the answer.
rng = random.Random(7)                      # fixed seed so this demo prints the same every time
cases = {
    "refund_policy": lambda: rng.random() < 0.95,     # passes about 95% of the time
    "date_arithmetic": lambda: rng.random() < 0.60,   # passes about 60% of the time
}

failed = []
for name, check in cases.items():
    r = run_with_pass_rate(name, check, runs=20, min_pass_rate=0.8)
    low = wilson_lower_bound(r.passes, r.runs)
    print(name, "|", r.passes, "of", r.runs, "| rate", round(r.pass_rate, 2),
          "| cautious estimate", round(low, 2), "|", "PASS" if r.ok else "FAIL")
    if not r.ok:
        failed.append(name)

print("CI result:", "fail the build" if failed else "ok", failed)

# Prints:
# refund_policy | 20 of 20 | rate 1.0 | cautious estimate 0.84 | PASS
# date_arithmetic | 15 of 20 | rate 0.75 | cautious estimate 0.53 | FAIL
# CI result: fail the build ['date_arithmetic']` }
  ],
  pitfalls: [
    `Asserting on exact strings. Wording changes between runs. Score meaning with a metric and a threshold, and keep exact checks for hard facts such as an amount or an id.`,
    `Calling a "latest" model name in production. The provider can move it and your behaviour changes overnight. Pin an exact version and track its retirement date.`,
    `Re-running a failed eval until it turns green. That hides a real failure rate. Run it N times on purpose and apply a pass-rate rule.`,
    `Treating moderation as complete safety. It covers harm categories. It does not catch prompt injection, wrong facts or leaked personal data.`,
    `Adding guardrails without measuring false positives. A filter that blocks normal work in the client's field gets switched off by angry users.`,
    `Tuning the prompt against the whole golden set until it scores 100%. Keep a hidden part, and refresh the set from real production failures.`
  ],
  quiz: [
    { q: `Why do exact-match tests work badly on model output?`, options: [`Models return their answers too slowly for a test runner to wait`, `Test runners such as pytest cannot compare two long text strings`, `The wording can change between runs while the meaning stays right`, `The provider encrypts each answer, so it cannot be read in tests`], answer: 2, why: `The same input can give differently worded answers that are all acceptable. An exact comparison fails them, so you score against a threshold instead.` },
    { q: `Which set of things should be tracked together as one release of an LLM system?`, options: [`Prompt, exact model version, retrieval index and code`, `Prompt, temperature, user name and the time of the call`, `Code, container image, server name and the cloud region`, `Model version, token price, rate limit and the API key`], answer: 0, why: `Behaviour depends on all four. If any one changes, answers can change, so one release id should name the four together.` },
    { q: `A hospital's assistant uses a moderation check, and it blocks many normal clinical notes that mention injuries. What is the best next step?`, options: [`Remove the moderation check, since clinical staff can be fully trusted`, `Measure false positives on a sample and tune thresholds per category`, `Lower the temperature of the main model so that its notes are calmer`, `Ask the clinical staff to avoid the words that the check dislikes`], answer: 1, why: `The check is giving false positives for this field. Measuring them on real samples and tuning per-category thresholds keeps protection while letting normal work through.` },
    { q: `What is the key difference between shadow traffic and a canary release?`, options: [`In shadow, every user sees the new answers; in a canary, only testers do`, `Shadow runs only in CI on the golden set; a canary runs only at night`, `Shadow tests the prompt alone; a canary tests the model with no prompt`, `In shadow, users never see the new answers; in a canary, some users do`], answer: 3, why: `Shadow copies real requests to the new version and only logs its answers. A canary really serves the new version to a small share of users.` },
    { q: `An eval case passes 7 of 10 runs. Your rule needs a pass rate of 0.8. What should the pipeline do?`, options: [`Run the case again until it passes once, then mark it green`, `Fail the build and treat the unstable case as a real finding`, `Pass the build, because most of the ten runs were successful`, `Delete the case from the set, because flaky cases prove nothing`], answer: 1, why: `A pass rate of 0.7 is under the agreed 0.8. Users would see that failure about three times in ten, so it is a real problem to fix, not noise to hide.` },
    { q: `Answer quality dropped last week. Nobody changed the prompt, the code or the documents. What should you check first?`, options: [`Whether the CI server ran out of disk space at some point last week`, `Whether users have cleared the cache in their own web browsers`, `Whether the golden set has grown and now holds many more cases`, `Whether the provider moved the model behind the name you call`], answer: 3, why: `If nothing on your side changed, the model is the likely cause. A name that points to the newest model can be moved by the provider at any time.` }
  ],
  takeaways: [
    `Non-deterministic systems are judged by rates and thresholds, not by one exact answer.`,
    `A release is prompt plus model version plus retrieval index plus code, under one id that is logged with every answer.`,
    `Runtime checks such as moderation and Guardrails AI catch named risks on each request, at a price in latency and false positives.`,
    `DeepEval puts metric thresholds into pytest and CI. PromptFoo compares prompts and models side by side.`,
    `Release in stages: golden set, shadow, canary, full. Feed production failures back into the golden set.`,
    `Pin the model version and run the golden set nightly, because the provider can change things when you have not.`
  ],
  interview: [
    { q: `How do you test a system whose output is not deterministic?`, a: `<p>I replace exact assertions with evaluations. I keep a golden set of real inputs agreed with domain experts, score outputs with rule-based checks where I can and judge-model metrics where I must, and set thresholds. For unstable cases I run several times and require a pass rate. The evals run in CI on every change and on a schedule to catch drift.</p>` },
    { q: `What would you version in an LLM application, and why?`, a: `<p>The prompt, the exact model version, the retrieval index (documents, chunking and embedding model) and the code. Any one of them can change behaviour. I give the combination one release id and log it with each response, so I can reproduce an answer, compare releases and roll back as a unit.</p>` },
    { q: `Where do runtime guardrails fit, and what do they cost?`, a: `<p>They sit on the input before the model and on the output before the user. Moderation covers harm categories. Validators cover structure, personal data, topic and business rules. The costs are added latency, extra spend and false positives. I measure all three on the client's real data, decide fail-open or fail-closed with the client, and keep only the checks tied to a named risk.</p>` },
    { q: `Explain shadow traffic and a canary release for a prompt change.`, a: `<p>In shadow, I copy real requests to the new prompt, log and score its answers, and show users only the old version. That gives real-world evidence with no user risk, but side-effect tools must be disabled and it doubles model cost. In a canary, a small share of users gets the new prompt for real. I compare errors, latency, cost, blocks and feedback with the control group, then widen or roll back.</p>` },
    { q: `A provider is retiring the model you use. How do you handle the move?`, a: `<p>I treat it as a release, not a config change. I run the golden set and a PromptFoo comparison on the old and new model, review every case that flipped, and adjust the prompt where needed. Then shadow or canary, with rollback ready while the old model still exists. I plan this well before the retirement date and tell the client what changed and what the evidence shows.</p>` }
  ],
  checklist: [
    `Record one release id that names the prompt, model version, index version and code commit`,
    `Pin an exact model version and note its retirement date`,
    `Run the golden set in CI and compare scores with the last release`,
    `Review every case that flipped from pass to fail`,
    `Run unstable cases several times and apply a pass-rate threshold`,
    `Compare old and new prompts and models side by side with PromptFoo`,
    `Measure guardrail block rate, false positives and added latency on client samples`,
    `Send the change to shadow or a small canary before full release`,
    `Confirm the rollback step works and time it`,
    `Schedule the nightly eval run and an alert on a score drop`
  ]
};


/* ------------------------------------------------------------------ */
/* fde-edge-numbers                                                    */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-edge-numbers'] = {
  hook: `A pilot is not renewed because the demo was clever. It is renewed because someone can show, on one page, what it saved and what it cost.`,
  intro: `<p>This is the FDE Edge lesson for the Cloud and DevOps section. Everything you built in this section, the containers, pipelines, dashboards and alerts, pays off in one meeting: the one where the client decides whether to keep going.</p>
<p>A <span class="term">pilot</span> is a small trial with real users and a fixed end date. A <span class="term">renewal</span> is the client agreeing to pay for the next phase. The person who signs, the <span class="term">buyer</span>, is rarely a daily user. They decide from numbers and from trust.</p>
<p>Six groups of numbers carry that decision: uptime against the SLO, p95 latency, cost per task against the manual cost it replaces, the quality score trend, adoption, and incidents with time to fix. You will learn to collect them from the first day, put them on one page every week, start from an honest baseline, report a bad week openly, and turn the trend into a renewal case.</p>`,
  realLife: {
    title: 'The trainer with the notebook',
    body: `<p>Two personal trainers each work with a client for three months. At the end, the first one says "you look fitter". The second one weighed and timed her client on day one and wrote every session in a notebook. At month three she opens it: "Your 5 km run went from 34 minutes to 28. You missed two weeks in February, here is the dip, and here is how we got back." When it is time to pay for another three months, the second trainer does not need to sell. The notebook does it.</p>
<p><strong>At a client site:</strong> a logistics firm ran a pilot of an assistant that drafts customs paperwork. Before go-live, the forward deployed engineer sat with three clerks for a week and timed the manual task: about 14 minutes per document. The operations manager agreed that number in writing. Every Friday the client got one page: uptime, p95 latency, cost per document, a quality score from reviewed samples, active users and documents completed. In week five a bad deployment took the service down for three hours. That week's page opened with the outage, the cause, the fix and the new check that would stop a repeat. At renewal, the operations director took eight weekly pages to the finance director. The talk was about how fast to roll out, not about whether to.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Who reads your numbers</h4>
<ul>
<li><strong>The buyer:</strong> owns the budget. Asks "is it worth it?"</li>
<li><strong>The champion:</strong> your day-to-day sponsor at the client. Needs material to defend the project inside the company.</li>
<li><strong>The users:</strong> want it to be quick and right.</li>
<li><strong>IT and security:</strong> want it to stay up and stay safe.</li>
</ul>
<h4>The six numbers</h4>
<table><thead><tr><th>Number</th><th>Plain meaning</th><th>The question behind it</th></tr></thead><tbody>
<tr><td>Uptime against the SLO</td><td>Share of requests that worked, next to the agreed target</td><td>Can my staff rely on it?</td></tr>
<tr><td>p95 latency</td><td>The wait that 95 of 100 requests stay under</td><td>Will people give up because it is slow?</td></tr>
<tr><td>Cost per task vs manual cost</td><td>The full cost of one finished task, next to doing it by hand</td><td>Does it save money?</td></tr>
<tr><td>Quality score trend</td><td>Share of checked answers that were good, week by week</td><td>Can I trust what it produces?</td></tr>
<tr><td>Adoption</td><td>Weekly active users and tasks completed</td><td>Are people really using it?</td></tr>
<tr><td>Incidents and time to fix</td><td>What went wrong and how fast it was put right</td><td>What happens on a bad day?</td></tr>
</tbody></table>
<h4>The baseline</h4>
<p>A <span class="term">baseline</span> is the "before" number: how long the task took, what it cost and how many errors it had before your system arrived. Without a baseline, "we saved time" is an opinion. With one, it is a subtraction.</p>
<h4>One page, every week</h4>
<p>Busy people read one page. Send the same layout on the same day each week. After a few weeks the reader's eye goes straight to what changed. A number that is watched every week also gets fixed sooner, because nobody can say they did not know.</p>
<div class="callout idea">A pilot is an experiment. The numbers are its result. If you do not collect them, you ran the experiment and threw the result away.</div>` },
    { name: 'Intermediate', body: `<h4>Instrument from day one</h4>
<p>To <span class="term">instrument</span> a system is to make it record what it does. Write one log record per task, from the very first request:</p>
<ul>
<li>the time, the task type and the release id</li>
<li>a user id that is not a name, so you can count people without exposing them</li>
<li>whether the service answered (<code>ok</code>) and whether the user accepted the result (<code>done</code>)</li>
<li>latency, tokens and cost</li>
<li>a quality score, when a reviewer checked the answer</li>
</ul>
<p>You cannot rebuild week one in week six. Agree with the client what is logged, where it is stored and who may read it, and follow their data rules.</p>
<h4>Cost per task, done honestly</h4>
<p>Add up three things: the model bill, the fixed running cost (hosting, monitoring, support time) and the minutes a person still spends checking each result. Divide by <em>completed</em> tasks, not by requests. Then compare with the manual cost: minutes per task times the hourly cost of the person, using the client's own figure.</p>
<p>At pilot volume the fixed cost often makes each task look expensive. That is normal. Show the <span class="term">break-even volume</span>: the number of tasks per week at which the system starts to cost less than doing the work by hand. The script in the code tab works it out.</p>
<h4>Honest baselines</h4>
<ul>
<li>Measure before go-live, with the client, on the same kind of task.</li>
<li>Time a sample of real people on normal days, not the fastest person on the best day.</li>
<li>Write the method on the report: who, when, how many tasks.</li>
<li>Get a named person at the client to agree the number.</li>
</ul>
<h4>Adoption and quality</h4>
<p><span class="term">Weekly active users</span> is the count of different people who used the system at least once that week. Pair it with tasks completed. A tool that ten people try once is not adopted. For quality, have a client expert score a sample each week, and always print the sample size next to the score.</p>
<div class="callout warn">Never claim the full manual time as saved if a person still reviews the output. Subtract the review minutes. The client's staff know the truth, and one inflated number makes every other number doubtful.</div>
<div class="callout tip"><strong>Coming from C#?</strong> The script uses <code>csv.DictReader</code>, which gives each row as a dictionary keyed by column name. <code>defaultdict(list)</code> works like a <code>Dictionary&lt;string, List&lt;T&gt;&gt;</code> that creates the empty list for you. A set comprehension counts different users, like LINQ <code>Distinct().Count()</code>.</div>` },
    { name: 'Expert', body: `<h4>Showing a bad week</h4>
<p>Every pilot has one. Put it at the top of the page in plain words: what happened, when and for how long, who was affected, the cause, the fix, and what now stops a repeat. Give two times: <span class="term">time to detect</span> (how long before you knew) and <span class="term">time to fix</span>. The client's staff already felt the outage. If your report hides it, they stop believing the good weeks. If your report explains it, they learn how you behave under pressure, and that is a large part of what they are buying.</p>
<h4>Traps in the numbers</h4>
<table><thead><tr><th>Trap</th><th>What goes wrong</th><th>Guard</th></tr></thead><tbody>
<tr><td>Small samples</td><td>The p95 of 40 requests is close to the slowest one. A score from 6 answers swings wildly.</td><td>Print the count next to every percentage</td></tr>
<tr><td>Vanity totals</td><td>"5,000 requests" includes your own tests and retries</td><td>Count completed tasks by real users</td></tr>
<tr><td>Picked samples</td><td>Reviewers score only the easy answers, or only the ones with complaints</td><td>Sample at random and say how</td></tr>
<tr><td>Gaming the target</td><td>Once a number is a goal, people bend their behaviour to hit it</td><td>Pair each number with a check, such as speed with quality</td></tr>
<tr><td>Forced adoption</td><td>Use is high because a manager ordered it</td><td>Add repeat use and the accept rate</td></tr>
</tbody></table>
<h4>From numbers to the renewal case</h4>
<ol>
<li><strong>Value delivered.</strong> Tasks completed times the saving per task, in the client's own units: hours returned to the team, days cut from a process, errors avoided. Use their finance team's hourly figure.</li>
<li><strong>Cost to run.</strong> The full cost at pilot scale, and a projection at rollout scale with the assumptions written out. Show a cautious case and an expected case.</li>
<li><strong>Plan for the next phase.</strong> The scope, the SLOs you will commit to, the known risks, and what you need from the client.</li>
</ol>
<p>Let the client own the baseline and the hourly figure. A saving worked out with their numbers is their result. A saving worked out with yours is a sales claim.</p>
<h4>In front of the client</h4>
<p>The buyer will ask: "Is it worth it, and what do I tell finance?" Someone else will ask: "Why was it down that Tuesday?" Bring:</p>
<ul>
<li>The stack of weekly pages, so the trend is visible.</li>
<li>The baseline method, with the name of the person who agreed it.</li>
<li>Cost per task with the break-even volume.</li>
<li>The incident list with time to detect and time to fix.</li>
<li>One short quote from a user.</li>
</ul>
<p>Name your weakest number yourself, before anyone else finds it, and say what you will do about it.</p>` }
  ],
  flow: {
    title: 'From day one to the renewal meeting',
    steps: [
      { title: 'Agree the baseline', desc: 'Before go-live, time the manual task with the client and get a named person to agree the number.' },
      { title: 'Agree the targets', desc: 'Write the SLO, the latency target, the quality floor and the adoption goal into the pilot plan.' },
      { title: 'Instrument', desc: 'Log one record per task from the first request: user, outcome, latency, cost, release id.' },
      { title: 'Report weekly', desc: 'Send one page, same layout, same day: six numbers, last week next to this week.' },
      { title: 'Own the bad week', desc: 'Put any incident at the top with the cause, the fix, time to fix and what stops a repeat.' },
      { title: 'Build the case', desc: 'Turn the trend into value delivered, cost to run and a plan for the next phase.' },
      { title: 'Renewal meeting', desc: 'The buyer decides with weeks of evidence in hand, based on their own baseline figures.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Build the weekly report numbers from sample logs (standard library, runs as is)', code: `# Build the weekly pilot numbers from request logs. Standard library only.
import csv
import math
from collections import defaultdict

# Sample log, one row per task. ok = the service answered; done = the user accepted
# the result; quality = reviewer score from 0 to 1 (empty when nobody reviewed it).
LOG = """week,user,ok,done,latency_s,cost_usd,quality
1,ana,1,1,3.1,0.021,0.9
1,ben,1,1,2.8,0.018,
1,ana,1,0,4.0,0.025,0.6
1,ben,1,1,3.5,0.020,0.8
1,ana,1,1,2.9,0.019,
2,ana,1,1,3.0,0.020,0.9
2,cy,1,1,3.2,0.022,0.8
2,ben,0,0,30.0,0.000,
2,ben,0,0,30.0,0.000,
2,dee,1,1,3.4,0.021,0.9
2,cy,1,1,2.7,0.018,
2,ana,1,0,5.1,0.030,0.5
2,dee,1,1,3.3,0.020,0.9
2,cy,1,1,2.9,0.019,0.8
"""

# Baseline agreed with the client BEFORE the pilot. All numbers here are samples.
MANUAL_MINUTES = 12          # time one task took by hand
REVIEW_MINUTES = 3           # time a person still spends checking the AI result
COST_PER_HOUR = 45.0         # loaded cost of the person doing the task
FIXED_WEEKLY_COST = 150.0    # hosting, monitoring and support time


def p95(values: list[float]) -> float:
    ordered = sorted(values)
    return ordered[max(1, math.ceil(len(ordered) * 0.95)) - 1]


def week_numbers(rows: list[dict]) -> dict:
    ok = [r for r in rows if r["ok"] == "1"]
    done = [r for r in rows if r["done"] == "1"]
    scored = [float(r["quality"]) for r in rows if r["quality"]]
    model_cost = sum(float(r["cost_usd"]) for r in rows)
    review_cost = REVIEW_MINUTES / 60 * COST_PER_HOUR
    return {
        "availability %": round(100 * len(ok) / len(rows), 1),
        "p95 latency s": p95([float(r["latency_s"]) for r in ok]),
        "active users": len({r["user"] for r in rows}),
        "tasks done": len(done),
        "quality (avg of scored)": round(sum(scored) / len(scored), 2),
        "cost per done task": round((model_cost + FIXED_WEEKLY_COST) / len(done) + review_cost, 2),
    }


by_week = defaultdict(list)
for row in csv.DictReader(LOG.splitlines()):
    by_week[row["week"]].append(row)

last, this = week_numbers(by_week["1"]), week_numbers(by_week["2"])
for name in this:
    print(name.ljust(24), str(last[name]).rjust(7), "->", str(this[name]).rjust(7))
manual = MANUAL_MINUTES / 60 * COST_PER_HOUR
variable = REVIEW_MINUTES / 60 * COST_PER_HOUR + 0.02      # review time + model cost per task
print("manual cost per task:", manual)
print("break-even volume:", math.ceil(FIXED_WEEKLY_COST / (manual - variable)), "tasks per week")

# Prints:
# availability %             100.0 ->    77.8
# p95 latency s                4.0 ->     5.1
# active users                   2 ->       4
# tasks done                     4 ->       6
# quality (avg of scored)     0.77 ->     0.8
# cost per done task         39.78 ->   27.28
# manual cost per task: 9.0
# break-even volume: 23 tasks per week` },
    { lang: 'text', title: 'One-page weekly pilot report template', code: `PILOT WEEKLY REPORT - [project name]          Week [n] of [total]     [date range]
Prepared by: [name]                           For: [buyer], [champion]

STATUS IN ONE LINE
[Green / Amber / Red] - [one plain sentence, for example:
 "Service missed its uptime target on Tuesday; adoption grew from 2 to 4 users."]

INCIDENTS THIS WEEK   (if none, write "None")
What happened          : [plain words]
When and how long      : [day, start time, duration]
Who was affected       : [how many users, which tasks]
Cause                  : [one line]
Fix                    : [one line]
Time to detect / fix   : [minutes] / [minutes]
To stop a repeat       : [the new check, the owner, the date]

THE SIX NUMBERS                   Target    Last week   This week   Count behind it
Uptime (requests that worked)     [99.0%]   [    ]      [    ]      [n requests]
p95 latency                       [8 s]     [    ]      [    ]      [n requests]
Cost per completed task           [    ]    [    ]      [    ]      [n tasks]
  manual cost per task (baseline) [    ]    method: [who timed it, when, how many tasks]
Quality score (reviewed sample)   [0.85]    [    ]      [    ]      [n reviewed, picked at random]
Weekly active users               [    ]    [    ]      [    ]      of [n] invited
Tasks completed                   [    ]    [    ]      [    ]

WHAT WE LEARNED
- [one or two findings, good or bad]

NEXT WEEK
- [what changes, and which number it should move]

WHAT WE NEED FROM YOU
- [a decision, an access request, a reviewer's time]

NOTES
All figures come from system logs for [date range].
Cost includes model usage, hosting, support time and review time.
Baseline agreed with [name, role] on [date].` }
  ],
  pitfalls: [
    `Starting to measure in week four. The early weeks are gone for good. Log one record per task from the first request.`,
    `Making up the baseline afterwards, or using a best-case guess. Time the manual task with the client before go-live and get the number agreed.`,
    `Counting only the model bill as cost. Add hosting, support time and the minutes people spend reviewing output.`,
    `Hiding or softening a bad week. The client's staff already felt it. Report it first, with the cause and the fix.`,
    `Showing percentages without counts. A quality score of 0.9 from six answers is not the same as 0.9 from six hundred.`,
    `Reporting what is easy to count, such as requests and tokens, in place of what the buyer cares about: tasks finished and hours given back.`
  ],
  quiz: [
    { q: `Why measure the manual task before the pilot starts?`, options: [`The contract always demands it before any system access is given`, `Without a "before" number, a claimed saving cannot be checked`, `It lets the model learn how the staff usually do the task by hand`, `It proves that the staff were working too slowly before the pilot`], answer: 1, why: `A saving is the difference between before and after. With no agreed "before" number, there is nothing to subtract from.` },
    { q: `Which way of working out cost per task is the most honest?`, options: [`Model bill only, divided by every request that reached the system`, `Hosting cost only, divided by the number of users who were invited`, `Model bill plus hosting, divided by the number of tokens generated`, `Model bill plus fixed costs plus review time, per completed task`], answer: 3, why: `The buyer pays for everything it takes to finish a task, including hosting, support and human review. Dividing by completed tasks avoids counting failed or abandoned requests as value.` },
    { q: `The service was down for three hours on Tuesday. Where does that go in the weekly report?`, options: [`At the top, with the cause, the fix and what stops a repeat`, `In a footnote, as the weekly uptime figure already covers it`, `In next month's summary, once the details are fully settled`, `Nowhere, unless the client brings it up first in the meeting`], answer: 0, why: `The client already felt the outage. Reporting it first, with cause and fix, protects trust in every other number on the page.` },
    { q: `What does "weekly active users" count?`, options: [`All the requests that were sent to the system during that week`, `People who were given an account, whether or not they logged in`, `Different people who used the system at least once that week`, `Users who were logged in at the busiest moment of that week`], answer: 2, why: `It counts distinct people, not requests and not accounts. One person who sends fifty requests still counts once.` },
    { q: `Your quality score this week is 0.9, based on 6 reviewed answers out of 400. How should you report it?`, options: [`Show 0.9 as the quality of all 400 answers given this week`, `Show 0.9 with the sample size and how the sample was picked`, `Leave quality out until every single answer has been reviewed`, `Round it up to 1.0, since six answers are too few to matter`], answer: 1, why: `A score from six answers is a rough estimate. Printing the sample size and the sampling method lets the reader judge how much weight to give it.` },
    { q: `The lesson's script reports a break-even volume of 23 tasks per week. What does that mean?`, options: [`The system can handle at most 23 tasks a week before it must be scaled`, `After 23 tasks a week, the model provider starts to charge a higher rate`, `Below 23 tasks a week, the system costs more than doing the work by hand`, `The pilot needs 23 active users a week before it can be renewed at all`], answer: 2, why: `The fixed weekly cost is spread over the tasks done. Under the break-even volume, that share is so large that each task costs more than the manual way.` }
  ],
  takeaways: [
    `The buyer decides on six numbers: uptime against the SLO, p95 latency, cost per task against manual cost, quality trend, adoption, and incidents with time to fix.`,
    `Measure the manual baseline before go-live, with the client, and get it agreed by name.`,
    `Instrument from the first request. You cannot rebuild missing weeks later.`,
    `One page, same layout, same day every week. Counts next to every percentage.`,
    `Report a bad week first and plainly. Honesty about one number makes the others believable.`,
    `The renewal case has three parts: value delivered, cost to run, and the plan for the next phase.`
  ],
  interview: [
    { q: `How do you prove the value of an AI pilot to a client?`, a: `<p>I agree a baseline with the client before go-live by timing the manual task, and I agree targets for uptime, latency, quality and adoption. I instrument the system from the first request and send a one-page report every week. At the end I show value delivered in their units, the full cost to run including review time, the break-even volume, and a plan for the next phase.</p>` },
    { q: `The pilot had an outage. How do you report it to the client?`, a: `<p>Quickly and first. At the top of the weekly page I say what happened, when and for how long, who was affected, the cause, the fix, the time to detect and time to fix, and the change that stops a repeat. I do not soften it. The users already felt it, and a clear account shows how I handle problems.</p>` },
    { q: `What goes into cost per task, and what do you compare it with?`, a: `<p>The model bill, the fixed running costs such as hosting, monitoring and support, and the human time still spent reviewing each result. I divide by completed tasks. I compare it with the manual cost, which is the measured minutes per task times the client's own hourly figure. Because fixed costs dominate at pilot scale, I also show the break-even volume and a projection at rollout scale.</p>` },
    { q: `Quality is high but adoption is low. What do you do?`, a: `<p>I treat it as the main finding, not something to hide. I look at who tried it once and stopped, and I sit with a few of them to watch. Common causes are that the tool is outside their normal workflow, it is too slow, or they do not trust it yet. I report the number, the likely cause and one change to test next week, because a pilot nobody uses has no value to renew.</p>` }
  ],
  checklist: [
    `Measure the manual baseline with the client before go-live and get it agreed in writing`,
    `Write the targets for uptime, latency, quality and adoption into the pilot plan`,
    `Log one record per task from the first request`,
    `Agree what is logged, where it is stored and who may read it`,
    `Build the weekly numbers with a script, not by hand`,
    `Send the one-page report on the same day every week`,
    `Print the count behind every percentage`,
    `Report every incident at the top with cause, fix and time to fix`,
    `Work out cost per completed task and the break-even volume`,
    `Prepare the renewal case: value delivered, cost to run, plan for the next phase`
  ]
};
