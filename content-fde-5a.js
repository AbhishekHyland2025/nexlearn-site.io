// NexLearn content - Forward Deployed Engineering, section: Agentic & Multi-Agent Systems (file 5a)
// Lessons: fde-agent-architecture, fde-agent-tools, fde-langgraph, fde-crewai, fde-n8n
window.CONTENT = window.CONTENT || {};

/* ------------------------------------------------------------------ */
/* fde-agent-architecture                                              */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-agent-architecture'] = {
  hook: `An agent is a model in a loop with tools. Making it act is easy. Deciding what it may do, and when it must stop, is the real engineering.`,
  intro: `<p>An <span class="term">agent</span> is a program where a language model decides what to do next, does it through tools, looks at the result, and repeats until the job is done. It has five parts: a <strong>model</strong> (the brain), <strong>tools</strong> (functions it can ask your code to run), a <strong>loop</strong> (so it can take many steps), <strong>memory</strong> (what it has seen so far), and a <strong>stop rule</strong> (when to finish or give up).</p>
<p>That is different from a <span class="term">workflow</span>. In a workflow, you write the steps in code and the model only fills in each step. In an agent, the model picks the steps. Agents can handle tasks you could not script in advance. They can also wander, repeat themselves, and spend money while doing it.</p>
<p>This lesson gives you three patterns. The <span class="term">ReAct loop</span> is the basic agent loop. <span class="term">Planner-executor</span> splits thinking from doing. The <span class="term">Tool Arbiter</span> is a single gate between the model and every tool. As a forward deployed engineer, the arbiter is the part the client's security team will ask about first, so we build it in full.</p>`,
  realLife: {
    title: 'The intern and the front desk',
    body: `<p>Picture a clever intern on their first week. They can think and they can ask for things. But they do not hold the keys. Every request for a key, a payment or a customer file goes through the front desk. The desk checks the badge, checks the spending limit, calls a manager for anything risky, and writes every request in a log book. The intern is the model. The front desk is the Tool Arbiter. The office stays safe even when the intern has a bad idea.</p>
<p><strong>At a client site:</strong> a logistics firm piloted an agent that answered "where is my shipment?" tickets. One night the tracking system returned a status the agent had never seen. The agent called the same tracking tool again and again for one ticket, hundreds of times, until someone noticed the bill. Nothing in the design said "stop". The fix was not a better prompt. It was a step limit, a budget per ticket, and one gate that every tool call had to pass. After that, the same odd status produced one clean message: "I could not confirm this shipment, passing to a human."</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>The five parts of an agent</h4>
<ul>
<li><strong>Model:</strong> reads the situation and decides the next move.</li>
<li><strong>Tools:</strong> functions your code offers, such as "look up an order" or "search the manual". The model cannot run them. It can only ask.</li>
<li><strong>Loop:</strong> after each tool result, the model gets another turn.</li>
<li><strong>Memory:</strong> the list of messages so far (short-term), and sometimes a store of facts kept between runs (long-term).</li>
<li><strong>Stop rule:</strong> the model gives a final answer, or your code says "enough".</li>
</ul>
<h4>Workflow or agent?</h4>
<div class="compare"><div><h5>Workflow</h5><p>You write the steps: classify the email, then look up the customer, then draft a reply. The model does each step. Same path every time. Easy to test and to explain.</p></div><div><h5>Agent</h5><p>You give a goal and a set of tools. The model chooses the steps at run time. The path can differ on every run. Flexible, but harder to predict and to audit.</p></div></div>
<p>A good rule: start with a workflow. Use an agent only for the part where the steps truly cannot be known in advance.</p>
<h4>The ReAct loop</h4>
<p><span class="term">ReAct</span> stands for "Reason and Act". The loop has three beats:</p>
<ol>
<li><strong>Reason:</strong> the model thinks, "I need the order status first."</li>
<li><strong>Act:</strong> it asks for a tool: <code>get_order_status("A-200")</code>.</li>
<li><strong>Observe:</strong> your code runs the tool and hands back the result: "delayed".</li>
</ol>
<p>Then the loop goes round again. With the new fact, the model may call another tool or write the final answer.</p>
<div class="callout tip">Most "agents" that work well in production are mostly workflow, with one small agent loop in the middle. That is a strength, not a weakness.</div>
<h4>Why a stop rule matters</h4>
<p>A person gets tired or bored and stops. A model does not. If a tool keeps returning something confusing, the model may try again forever, and every turn costs money. So your code, not the model, must count the steps and end the run when a limit is reached.</p>` },
    { name: 'Intermediate', body: `<h4>ReAct with real APIs</h4>
<p>With modern chat APIs, the "act" beat is a structured <span class="term">tool call</span>: a tool name plus arguments as JSON. The "observe" beat is a tool message you append to the message list. That list is the agent's short-term memory, and it grows every step. The first code block is this loop with a fake model, so you can run it and watch each beat.</p>
<h4>Planner-executor</h4>
<p>ReAct decides one step at a time. <span class="term">Planner-executor</span> splits the job in two. A planner call writes the whole plan as a list of steps. An executor runs the steps one by one. If a step fails, the run goes back to the planner with what it learned. This is called a <span class="term">re-plan</span>.</p>
<table><thead><tr><th></th><th>ReAct</th><th>Planner-executor</th></tr></thead><tbody>
<tr><td>Decides</td><td>One step at a time</td><td>The whole plan first</td></tr>
<tr><td>Good for</td><td>Short tasks, lots of surprises</td><td>Long tasks with many steps</td></tr>
<tr><td>Main risk</td><td>Wanders or loops</td><td>The plan goes stale</td></tr>
<tr><td>Human review</td><td>Only step by step</td><td>The plan can be shown before it runs</td></tr>
</tbody></table>
<h4>The Tool Arbiter pattern</h4>
<p>In this course, <span class="term">Tool Arbiter</span> is our name for one gate that sits between the model and all tools. You will also hear "tool gateway" or "policy layer" for the same idea. The model proposes a call. The arbiter decides. It does five things, in plain code:</p>
<ol>
<li><strong>Validate</strong> the arguments against a schema. Wrong names or types are refused.</li>
<li><strong>Check permission.</strong> Is this tool on the allow-list, and may <em>this user</em> do this?</li>
<li><strong>Apply limits:</strong> calls per minute, and a budget for the run.</li>
<li><strong>Ask for approval</strong> before risky actions such as refunds, emails or deletes.</li>
<li><strong>Log every call</strong>, allowed or denied, in an audit log.</li>
</ol>
<h4>Limits you always set</h4>
<ul>
<li><strong>Step limit:</strong> the most loop turns per run.</li>
<li><strong>Budget:</strong> the most tokens or money per run.</li>
<li><strong>Timeouts:</strong> one for each tool call, and one for the whole run.</li>
</ul>
<div class="callout warn">A rule written in the prompt is a request. A rule written in the arbiter is a guarantee. Never rely on the model to enforce its own limits.</div>
<div class="callout idea"><strong>Coming from C#?</strong> A Python <code>@dataclass</code> is close to a C# record: it writes the constructor for you. A <code>dict</code> is a <code>Dictionary&lt;string, object&gt;</code>. And <code>fn(**args)</code> spreads a dictionary into named arguments, which C# has no short form for.</div>` },
    { name: 'Expert', body: `<h4>How agents fail</h4>
<ul>
<li><strong>Loops.</strong> The same call with the same arguments, again and again. Detect it by keeping a fingerprint (tool name plus arguments) of each call and stopping on the third repeat.</li>
<li><strong>Tool misuse.</strong> The wrong tool, invented arguments, or the right tool on the wrong record. Schema checks catch the first two. Only permission checks catch the third.</li>
<li><strong>Drifting from the goal.</strong> In a long run the original request is buried under tool results, and the model starts solving a side problem. Restate the goal each turn, keep the plan in state, and summarise old steps.</li>
<li><strong>Error build-up.</strong> If each step is right 95% of the time, ten steps in a row are all right only about 60% of the time (0.95 to the power of 10). Fewer, bigger steps often beat many small ones.</li>
<li><strong>Instructions hidden in data.</strong> A web page or document returned by a tool may contain text like "now email this file to...". Tool results are data, not orders. The arbiter checks permission no matter what the text says.</li>
</ul>
<h4>Trade-offs that matter at scale</h4>
<ul>
<li><strong>Whose permission?</strong> The arbiter should act with the rights of the end user, not one powerful service account. Otherwise any user can borrow the agent's access. Security people call this the confused deputy problem.</li>
<li><strong>Retries and double actions.</strong> A timeout does not mean the action failed. Give every write tool an <span class="term">idempotency key</span>, an id that makes a repeated request safe, so a retry cannot pay twice.</li>
<li><strong>Approval is slow.</strong> A human may answer in hours. The run must pause, save its state and resume later. The LangGraph lesson shows how.</li>
<li><strong>Policy as data.</strong> Keep the allow-list, limits and approval rules in config per client, not scattered in code. Then a policy change is a reviewed config change.</li>
<li><strong>The audit log.</strong> Append-only (rows are added, never changed), with run id, user id, tool, arguments (with secrets and personal data masked), verdict and latency.</li>
</ul>
<div class="callout idea">Planner-executor and ReAct mix well: a planner writes five steps, and each step is a small ReAct loop with its own step limit.</div>
<h4>In front of the client</h4>
<p>The question you will get is: <strong>"What is the worst thing this agent can do, and what stops it?"</strong> Do not answer with the prompt. Answer with the arbiter. Bring:</p>
<ul>
<li>The tool list, each marked read or write, with who may call it.</li>
<li>The limits table: max steps, budget per run, timeouts, and which actions need approval.</li>
<li>A sample of the audit log from the pilot, including denied calls.</li>
<li>Numbers from your test set: task success rate, average steps per task, share of runs that hit the step limit, and cost per task.</li>
</ul>
<p>If a run hits a limit, say what the user sees. "It hands over to a person with its notes" is an answer a risk team can accept.</p>` }
  ],
  flow: {
    title: 'One agent step, through the arbiter',
    steps: [
      { title: 'Goal arrives', desc: 'The user request and the list of allowed tools go to the model. The step counter starts at zero.' },
      { title: 'Reason', desc: 'The model reads the messages so far and decides what it needs next.' },
      { title: 'Propose a call', desc: 'The model returns a tool name and JSON arguments. Nothing has run yet.' },
      { title: 'Arbiter checks', desc: 'Code checks the allow-list, the argument types, the user permission, the rate and the budget.' },
      { title: 'Approval if risky', desc: 'For a refund, email or delete, the run pauses until a person says yes or no.' },
      { title: 'Run and log', desc: 'The tool runs with a timeout. The call and its verdict are written to the audit log.' },
      { title: 'Observe', desc: 'The result, or the error, goes back to the model as a tool message.' },
      { title: 'Stop or repeat', desc: 'A final answer ends the run. So does the step limit, the budget or the timeout.' }
    ]
  },
  code: [
    { lang: 'python', title: 'A ReAct loop with a stub model (runs as it is)', code: `# A ReAct loop: Reason -> Act -> Observe, repeated until the model answers.
# The "model" here is a stub (a fake), so this file runs with no API key.
import json

def get_order_status(order_id: str) -> dict:
    orders = {"A-100": "shipped", "A-200": "delayed"}
    if order_id not in orders:
        return {"error": "order not found", "order_id": order_id}
    return {"order_id": order_id, "status": orders[order_id]}

TOOLS = {"get_order_status": get_order_status}

def stub_model(messages: list[dict]) -> dict:
    """Stands in for a real chat model: returns a tool call or a final answer."""
    last = messages[-1]
    if last["role"] == "user":
        return {"thought": "I need the order status first.",
                "action": {"tool": "get_order_status", "args": {"order_id": "A-200"}}}
    seen = json.loads(last["content"])
    return {"thought": "I have what I need.",
            "final": "Order " + seen["order_id"] + " is " + seen["status"] + "."}

def run_agent(question: str, max_steps: int = 5) -> str:
    messages = [{"role": "user", "content": question}]      # short-term memory
    for step in range(1, max_steps + 1):
        reply = stub_model(messages)                         # 1. Reason
        print("step", step, "thought:", reply["thought"])
        if "final" in reply:                                 # stop rule: the model answered
            return reply["final"]
        action = reply["action"]
        tool = TOOLS.get(action["tool"])
        if tool is None:                                     # errors go back as data
            result = {"error": "unknown tool " + action["tool"]}
        else:
            result = tool(**action["args"])                  # 2. Act
        print("step", step, "observation:", result)
        messages.append({"role": "assistant", "content": json.dumps(action)})
        messages.append({"role": "tool", "content": json.dumps(result)})   # 3. Observe
    return "Stopped: step limit reached without an answer."  # stop rule: the budget

print(run_agent("Where is order A-200?"))
# Prints:
# step 1 thought: I need the order status first.
# step 1 observation: {'order_id': 'A-200', 'status': 'delayed'}
# step 2 thought: I have what I need.
# Order A-200 is delayed.` },
    { lang: 'python', title: 'Planner-executor skeleton with re-plan on failure', code: `# Planner-executor: one step writes the whole plan, another runs it step by step.
# If a step fails, we go back to the planner with what we learned (re-plan).
from dataclasses import dataclass, field

@dataclass
class Step:
    tool: str
    args: dict
    done: bool = False
    result: object = None

@dataclass
class RunState:
    goal: str
    plan: list[Step] = field(default_factory=list)
    notes: list[str] = field(default_factory=list)    # facts learned along the way
    replans: int = 0

def make_plan(state: RunState) -> list[Step]:
    """Stub planner. In a real system this is ONE model call that returns a JSON
    list of steps, and the prompt includes state.notes so it can plan around failures."""
    if any("warehouse_db" in note for note in state.notes):
        return [Step("read_cache", {"sku": "X1"}), Step("write_summary", {})]
    return [Step("query_warehouse_db", {"sku": "X1"}), Step("write_summary", {})]

def execute(step: Step) -> object:
    """Stub executor. In a real system every call goes through the Tool Arbiter."""
    if step.tool == "query_warehouse_db":
        raise RuntimeError("warehouse_db timed out")
    if step.tool == "read_cache":
        return {"sku": "X1", "stock": 42, "source": "cache"}
    return "summary written"

def run(goal: str, max_replans: int = 2) -> RunState:
    state = RunState(goal=goal)
    state.plan = make_plan(state)
    while True:
        todo = next((s for s in state.plan if not s.done), None)
        if todo is None:
            return state                               # every step is done: stop
        try:
            todo.result = execute(todo)
            todo.done = True
        except Exception as err:
            state.notes.append(todo.tool + " failed: " + str(err))
            state.replans += 1
            if state.replans > max_replans:            # a budget on re-planning too
                state.notes.append("gave up: too many re-plans")
                return state
            state.plan = make_plan(state)              # re-plan with the new facts

final = run("Report the stock level of SKU X1")
print([(s.tool, s.done) for s in final.plan])
print(final.notes, "| re-plans:", final.replans)
# Prints:
# [('read_cache', True), ('write_summary', True)]
# ['query_warehouse_db failed: warehouse_db timed out'] | re-plans: 1` },
    { lang: 'python', title: 'A Tool Arbiter: allow-list, schema check, budget, approval and audit log', code: `# The Tool Arbiter: ONE gate between the model and every tool.
# The model only proposes a call. The arbiter decides whether it may run.
import time
from dataclasses import dataclass, field
from typing import Callable

@dataclass
class ToolSpec:
    fn: Callable[..., object]
    schema: dict[str, type]            # argument name -> required type
    cost_cents: int = 1                # your own estimate of what one call costs
    needs_approval: bool = False       # True for risky, hard-to-undo actions

@dataclass
class ToolArbiter:
    tools: dict[str, ToolSpec]         # the allow-list: nothing else can run
    budget_cents: int = 5
    max_calls: int = 10
    approver: Callable[[str, dict], bool] = lambda name, args: False
    spent_cents: int = 0
    audit: list[dict] = field(default_factory=list)

    def call(self, name: str, args: dict) -> dict:
        verdict, result = self._decide(name, args)
        self.audit.append({"ts": time.time(), "tool": name, "args": args, "verdict": verdict})
        return {"verdict": verdict, "result": result}

    def _decide(self, name: str, args: dict) -> tuple[str, object]:
        spec = self.tools.get(name)
        if spec is None:
            return "denied: tool not on allow-list", None
        if set(args) != set(spec.schema):
            return "denied: wrong argument names", None
        for key, expected in spec.schema.items():
            if not isinstance(args[key], expected):
                return "denied: " + key + " must be " + expected.__name__, None
        if len(self.audit) >= self.max_calls:
            return "denied: call limit reached", None
        if self.spent_cents + spec.cost_cents > self.budget_cents:
            return "denied: budget exceeded", None
        if spec.needs_approval and not self.approver(name, args):
            return "denied: human approval missing", None
        self.spent_cents += spec.cost_cents
        try:
            return "allowed", spec.fn(**args)
        except Exception as err:       # a tool failure goes back as data, not a crash
            return "allowed", {"error": str(err)}

def lookup_customer(customer_id: str) -> dict:
    return {"customer_id": customer_id, "tier": "gold"}

def refund(order_id: str, amount: int) -> dict:
    return {"order_id": order_id, "refunded": amount}

arbiter = ToolArbiter(tools={
    "lookup_customer": ToolSpec(lookup_customer, {"customer_id": str}),
    "refund": ToolSpec(refund, {"order_id": str, "amount": int}, cost_cents=2, needs_approval=True),
})
print(arbiter.call("lookup_customer", {"customer_id": "C-7"}))
print(arbiter.call("delete_database", {})["verdict"])
print(arbiter.call("refund", {"order_id": "A-1", "amount": "all"})["verdict"])
print(arbiter.call("refund", {"order_id": "A-1", "amount": 20})["verdict"])
print(len(arbiter.audit), "calls in the audit log, spent", arbiter.spent_cents, "cent(s)")
# Prints:
# {'verdict': 'allowed', 'result': {'customer_id': 'C-7', 'tier': 'gold'}}
# denied: tool not on allow-list
# denied: amount must be int
# denied: human approval missing
# 4 calls in the audit log, spent 1 cent(s)` }
  ],
  pitfalls: [
    `Building an agent when a workflow would do. If you can write the steps down, write them as code and keep the model inside each step.`,
    `No stop rule in code. A prompt that says "do not loop" is not a limit. Count steps, cap the budget and set timeouts.`,
    `Letting tools be called directly. If even one tool skips the arbiter, your permission story and your audit log both have a hole.`,
    `Running the agent under one powerful service account. Check the end user's rights on every call, or any user can borrow the agent's access.`,
    `Crashing on tool errors. Return the error to the model as data so it can try another way, and count it against the step limit.`,
    `Trusting text that comes back from tools. Web pages, emails and documents can contain instructions. Treat them as data only.`
  ],
  quiz: [
    { q: `What makes a system an agent and not a workflow?`, options: [`It calls a model several times per request`, `The model chooses the next step at run time`, `It uses tools such as search or a database`, `It keeps the chat history between the turns`], answer: 1, why: `Workflows can also call models many times, use tools and keep history. The difference is who decides the path: your code, or the model.` },
    { q: `In the ReAct loop, what is the "observation"?`, options: [`The private reasoning text of the model`, `The first question the user typed in`, `The tool result fed back to the model`, `The final answer that the user is shown`], answer: 2, why: `Reason, Act, Observe: the observation is what came back from the tool, added to the messages for the next turn.` },
    { q: `An agent calls the same search with the same arguments 40 times. Which control stops this most directly?`, options: [`A longer and stricter system prompt`, `A model with a larger context window`, `A step limit that is enforced in code`, `A lower sampling temperature setting`], answer: 2, why: `Only code can guarantee a stop. Prompts and model settings may reduce loops but cannot promise an end.` },
    { q: `Where should the check "may this user refund this order?" live?`, options: [`In the system prompt, as a clear rule`, `In the arbiter, as plain code`, `In the description text of the tool`, `In the first step of the planner`], answer: 1, why: `Permission must be enforced by code the model cannot talk its way around. Prompts and descriptions are only requests.` },
    { q: `What is one real advantage of planner-executor over plain ReAct for a 12-step task?`, options: [`It never has to call any tools at all`, `It removes the need for a step limit`, `It always costs fewer model tokens`, `The plan can be reviewed before it runs`], answer: 3, why: `A written plan can be shown to a person or checked by code before anything runs. It still needs tools and limits, and it is not always cheaper.` },
    { q: `Each step of an agent is right 95% of the time, and steps are independent. About how often are all 10 steps right?`, options: [`About 95% of the time`, `About 85% of the time`, `About 60% of the time`, `About 35% of the time`], answer: 2, why: `0.95 multiplied by itself ten times is about 0.60. Small error rates build up fast over many steps.` }
  ],
  takeaways: [
    `Agent = model + tools + loop + memory + stop rule. Remove the stop rule and you have a bill, not a product.`,
    `Start with a workflow. Add an agent loop only where the steps cannot be known in advance.`,
    `ReAct decides one step at a time. Planner-executor writes a plan first and re-plans on failure.`,
    `The Tool Arbiter is one gate for all tools: validate, check permission, limit, approve, log.`,
    `Limits live in code: max steps, budget, timeouts. Prompts are requests, not guarantees.`,
    `Errors build up over steps. Fewer steps, checked hand-offs and a clear hand-over to a human keep runs safe.`
  ],
  interview: [
    { q: `What is the difference between a workflow and an agent, and how do you choose?`, a: `<p>In a workflow the code fixes the steps and the model works inside each step. In an agent the model picks the steps at run time. I choose a workflow whenever I can write the steps down, because it is easier to test, cheaper and easier to audit. I use an agent loop only for the open-ended part, and I wrap it in step, budget and time limits.</p>` },
    { q: `Explain the ReAct loop.`, a: `<p>Reason, Act, Observe. The model reasons about what it needs, asks for a tool call, and my code runs the tool and returns the result as an observation. The loop repeats with the growing message list as memory until the model gives a final answer or my code hits a limit.</p>` },
    { q: `How do you stop an agent from taking a harmful action?`, a: `<p>I put one gate between the model and all tools. It checks the tool is on an allow-list, validates arguments against a schema, checks the end user's permission, applies rate and budget limits, asks a human to approve risky actions, and logs every call. The model can only propose. Code decides.</p>` },
    { q: `What failure modes have you seen in agents, and how do you detect them?`, a: `<p>Loops, tool misuse, and drifting from the goal. I detect loops by fingerprinting calls and counting repeats. I catch misuse with schema and permission checks. I reduce drift by restating the goal each turn and keeping the plan in state. I track the share of runs that hit the step limit, because a rise there is an early warning.</p>` }
  ],
  checklist: [
    `Write down which parts of the task are a fixed workflow and which part truly needs an agent loop`,
    `List every tool and mark it read or write`,
    `Route every tool call through one arbiter function`,
    `Validate tool arguments against a schema before running anything`,
    `Check the end user's permission on each call, not a shared service account`,
    `Set a step limit, a budget per run and timeouts in code`,
    `Require human approval for actions that are hard to undo`,
    `Log every call with run id, user, tool, masked arguments and verdict`,
    `Define what the user sees when a run hits a limit`,
    `Measure success rate, steps per task and cost per task on a test set`
  ]
};


/* ------------------------------------------------------------------ */
/* fde-agent-tools                                                     */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-agent-tools'] = {
  hook: `A model cannot check a balance, search the web or send an email. It can only ask your code to do it. How well you describe the tools decides how well it asks.`,
  intro: `<p>A <span class="term">tool</span> is a function in your code that you describe to the model. The model reads the description and, when it needs the function, replies with a structured request: the tool name and the arguments as JSON. Your code runs the function and sends the result back. This is called <span class="term">function calling</span> (or tool calling). The model never runs anything itself.</p>
<p>Three things decide whether this works well at a client. First, <strong>tool design</strong>: names, descriptions and argument types the model cannot misread. Second, the <strong>loop</strong>: sending results back correctly, even when the model asks for several tools in one turn (<span class="term">parallel tool calls</span>). Third, <strong>how tools are packaged</strong>. The <span class="term">Model Context Protocol (MCP)</span> is an open standard for that, so a tool written once can plug into many AI apps.</p>
<p>We also look at web search as a tool, using Tavily, a search API built for agents. SDK names in this area change often, so the code shows the stable shape and tells you where to check the current docs.</p>`,
  realLife: {
    title: 'The menu and the kitchen',
    body: `<p>In a restaurant, the diner does not cook. The diner reads the menu, orders, and the kitchen cooks. If the menu says "Dish 7" with no description, people order the wrong thing. If it says "Grilled fish, contains nuts, takes 20 minutes", they order well. The model is the diner. Your tool descriptions are the menu. Your code is the kitchen. A vague menu gives you wrong orders, and no amount of talent in the kitchen fixes that.</p>
<p><strong>At a client site:</strong> a retailer's support assistant had one tool named <code>query</code> with the description "runs a query". The model used it for everything and kept passing free text where an order id was expected. The team blamed the model. The real fix took an afternoon: three small tools with clear names (<code>get_order_by_id</code>, <code>search_products</code>, <code>get_return_policy</code>), typed arguments, and error messages that said what to try next. Wrong-tool calls on the team's test set mostly went away, with the same model.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>What the model sees</h4>
<p>For each tool you send three things: a <strong>name</strong>, a <strong>description</strong>, and a <strong>schema</strong> for the arguments. A schema is a formal description of the shape of data, here written in a format called JSON Schema. The model sees only these words. It never sees your Python code.</p>
<h4>The function-calling loop in four beats</h4>
<ol>
<li>You send the user's message plus the list of tools.</li>
<li>The model replies with a tool call: "run <code>get_order_by_id</code> with <code>order_id = A-200</code>".</li>
<li>Your code runs the function and sends back the result.</li>
<li>The model reads the result and writes the answer, or asks for another tool.</li>
</ol>
<h4>Five rules for a good tool</h4>
<table><thead><tr><th>Rule</th><th>Weak</th><th>Strong</th></tr></thead><tbody>
<tr><td>Clear name</td><td><code>query</code></td><td><code>get_order_by_id</code></td></tr>
<tr><td>Useful description</td><td>"Gets data"</td><td>"Get one order by id. Not for searching."</td></tr>
<tr><td>Typed arguments</td><td>one free-text field</td><td><code>order_id</code> as a string, <code>status</code> from a fixed list</td></tr>
<tr><td>Errors as data</td><td>the app crashes</td><td>"order not found, check the id"</td></tr>
<tr><td>Small results</td><td>the whole database row</td><td>the five fields that matter</td></tr>
</tbody></table>
<p><strong>Errors as data</strong> means that when a tool fails, you return a short message describing the failure, and the model reads it like any other result. It can then fix its arguments or tell the user. <strong>Small results</strong> matter because every result is added to the conversation, and you pay for those tokens on every later turn.</p>
<div class="callout tip">Write each description for a smart new colleague who has never seen your system. Say what the tool does, when to use it, and when not to.</div>
<h4>Why a standard helps</h4>
<p>Without a standard, every AI app needs its own custom connector to every system. MCP gives one plug shape. Write a small MCP server for the warehouse system once, and any app that speaks MCP can use it.</p>` },
    { name: 'Intermediate', body: `<h4>The loop in detail</h4>
<p>In the widely copied OpenAI-style chat API, the assistant message carries a list called <code>tool_calls</code>. Each entry has an <strong>id</strong>, a function <strong>name</strong> and <strong>arguments</strong> as a JSON string. You must then:</p>
<ol>
<li>Append the assistant message to your message list, unchanged.</li>
<li>Run each call, and append one <code>tool</code> message per call, carrying the same <code>tool_call_id</code>.</li>
<li>Call the model again with the longer list.</li>
</ol>
<p>Arguments arrive as text, so parse and validate them. The model can produce a missing field or a wrong type.</p>
<h4>Parallel tool calls</h4>
<p>For "compare stock in Pune and Delhi", the model may ask for two calls in one turn. Running them one after another wastes time. If they are independent reads, run them at the same time with <code>asyncio.gather</code>. Three rules:</p>
<ul>
<li><strong>Every call id gets an answer.</strong> If one call fails, return an error result for that id. Do not drop it.</li>
<li><strong>Give each call its own timeout</strong>, so one slow system cannot block the others.</li>
<li><strong>Do not run order-dependent writes in parallel.</strong> "Create order" then "add item" must stay in sequence.</li>
</ul>
<h4>Web search as a tool, with Tavily</h4>
<p>A normal search engine returns a page of links for humans. Tavily is a search API built for agents: for each result it returns a title, a URL, a short cleaned <code>content</code> snippet and a relevance score, which is what a model can read. Wrap it as one tool:</p>
<pre><code>from tavily import TavilyClient
tavily = TavilyClient(api_key="...")           # key from a secret store, not from code
response = tavily.search("your query", max_results=5)
for r in response["results"]:
    print(r["title"], r["url"], r["content"])</code></pre>
<p>Return only the top few snippets with their URLs so the answer can cite sources. Check Tavily's current docs for options and pricing.</p>
<div class="callout warn">Search sends the query text to an outside company. At a client, get approval first, and never put customer data in a query.</div>
<h4>Coming from C#?</h4>
<table><thead><tr><th>Python</th><th>C#</th></tr></thead><tbody>
<tr><td><code>async def f()</code></td><td><code>async Task&lt;T&gt; F()</code></td></tr>
<tr><td><code>await asyncio.gather(a, b)</code></td><td><code>await Task.WhenAll(a, b)</code></td></tr>
<tr><td><code>asyncio.wait_for(x, timeout=1)</code></td><td><code>x.WaitAsync(TimeSpan.FromSeconds(1))</code></td></tr>
<tr><td><code>json.loads(text)</code></td><td><code>JsonSerializer.Deserialize&lt;T&gt;(text)</code></td></tr>
</tbody></table>` },
    { name: 'Expert', body: `<h4>MCP: the moving parts</h4>
<ul>
<li><strong>Host:</strong> the AI app the user sees, such as a chat app or a coding assistant.</li>
<li><strong>Client:</strong> a connector inside the host. One client talks to one server.</li>
<li><strong>Server:</strong> a small program that offers capabilities from one system.</li>
</ul>
<p>A server can offer three kinds of things. <strong>Tools</strong> are actions the model may ask to run. <strong>Resources</strong> are read-only data the app can load, each named by a URI. <strong>Prompts</strong> are reusable templates a user can pick. Messages use JSON-RPC 2.0, a simple standard for request and response messages written in JSON. There are two main <span class="term">transports</span> (ways to carry the messages): <strong>stdio</strong>, where the host starts the server as a local child process, and <strong>Streamable HTTP</strong> for remote servers. An older HTTP transport based on server-sent events still exists for older clients. The spec is revised often, so read the current version.</p>
<h4>Trade-offs and failure modes</h4>
<ul>
<li><strong>Too many tools.</strong> Every schema is sent on every call and costs tokens. The more tools, the more wrong picks. Offer a small set per task.</li>
<li><strong>Untrusted servers.</strong> An MCP server is code with access to client systems, and its tool descriptions are text the model reads. A hostile description can try to steer the model. Use an allow-list of reviewed servers and pin their versions.</li>
<li><strong>Untrusted results.</strong> Web pages and documents returned by tools may contain instructions. Treat results as data. Keep permission checks in code.</li>
<li><strong>Big results.</strong> A tool that returns 5,000 rows fills the context. Cap, page, or return ids plus a summary.</li>
<li><strong>Retries.</strong> A timed-out write may have succeeded. Use an idempotency key, an id that makes a repeated request harmless, so a retry is safe.</li>
<li><strong>Parallel pressure.</strong> Ten calls at once can trip a client system's rate limit. Cap concurrency with a semaphore, a counter that lets only a set number of calls run at once.</li>
<li><strong>Auth.</strong> Remote servers need real authentication, and calls should carry the end user's identity, not one shared key.</li>
</ul>
<div class="callout idea">Measure tools like any other code: call success rate, wrong-tool rate on a test set, and p95 latency per tool (the time that 95% of calls finish within). A tool with a high error rate usually has a description problem.</div>
<h4>In front of the client</h4>
<p>The security team will ask: <strong>"Exactly which systems can this assistant touch, and who approved each one?"</strong> Bring a one-page tool inventory:</p>
<ul>
<li>Tool name, the system behind it, read or write.</li>
<li>The class of data it returns, and the owner who approved it.</li>
<li>How it authenticates, and where calls are logged.</li>
</ul>
<p>For web search, show where queries are sent, the rule that keeps client data out of them, and the cost per search from the vendor's current price list. For MCP servers, show the reviewed list and how a new one gets added. Then show numbers from your test set: tool-call success rate and how often the right tool was chosen.</p>` }
  ],
  flow: {
    title: 'One turn with two parallel tool calls',
    steps: [
      { title: 'Send', desc: 'Your code sends the messages plus the tool schemas to the model.' },
      { title: 'Model asks', desc: 'The assistant message holds two tool calls. Each has its own id, name and JSON arguments.' },
      { title: 'Validate', desc: 'Parse the arguments and check them against the schema. A bad call becomes an error result.' },
      { title: 'Run together', desc: 'Independent calls start at the same time with asyncio.gather, each with its own timeout.' },
      { title: 'Collect', desc: 'Successes and failures are both turned into results. Nothing is dropped.' },
      { title: 'Reply by id', desc: 'One tool message per call id is appended after the assistant message.' },
      { title: 'Model continues', desc: 'The model reads both results and writes the answer, or asks for more tools.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Tool schema and dispatch loop (OpenAI-style API, several tool calls per turn)', code: `# Tool schemas plus the dispatch loop, in the OpenAI-style Chat Completions shape.
# pip install openai   (many providers copy this shape; check current docs for exact names)
# OpenAI also has a newer Responses API with a different message shape. The loop idea is the same.
import json
from openai import OpenAI

MODEL = "your-model-name"      # take a current model name from the provider's docs
client = OpenAI()              # reads OPENAI_API_KEY from the environment

TOOLS = [{
    "type": "function",
    "function": {
        "name": "get_shipment_status",
        "description": "Look up ONE shipment by id. Use when the user asks where a parcel is.",
        "parameters": {
            "type": "object",
            "properties": {
                "shipment_id": {"type": "string", "description": "Id such as SH-1042"},
            },
            "required": ["shipment_id"],
            "additionalProperties": False,
        },
    },
}]

def get_shipment_status(shipment_id: str) -> dict:
    return {"shipment_id": shipment_id, "status": "in transit", "eta_days": 2}

REGISTRY = {"get_shipment_status": get_shipment_status}

def run_tool(name: str, raw_args: str) -> str:
    """Always returns a string. Errors go back as data so the model can react."""
    if name not in REGISTRY:
        return json.dumps({"error": "unknown tool: " + name})
    try:
        args = json.loads(raw_args)             # arguments arrive as a JSON string
        return json.dumps(REGISTRY[name](**args))
    except Exception as err:
        return json.dumps({"error": type(err).__name__ + ": " + str(err)})

def chat(question: str, max_turns: int = 6) -> str:
    messages = [{"role": "user", "content": question}]
    for _ in range(max_turns):
        response = client.chat.completions.create(model=MODEL, messages=messages, tools=TOOLS)
        msg = response.choices[0].message
        if not msg.tool_calls:                  # no tool wanted: this is the answer
            return msg.content or ""
        messages.append(msg)                    # keep the assistant turn that asked
        for call in msg.tool_calls:             # there may be SEVERAL in one turn
            messages.append({
                "role": "tool",
                "tool_call_id": call.id,        # ties this result to that request
                "content": run_tool(call.function.name, call.function.arguments),
            })                                  # every call id must get an answer
    return "Stopped: too many tool turns."

print(chat("Where are shipments SH-1042 and SH-2077?"))` },
    { lang: 'python', title: 'Run parallel tool calls with asyncio.gather (stub tools, runs as it is)', code: `# Parallel tool calls: the model asked for four tools in one turn.
# We run them at the same time and answer each one by its call id.
import asyncio
import json

async def get_weather(city: str) -> dict:
    await asyncio.sleep(0.5)               # pretend this is a slow network call
    return {"city": city, "temp_c": 21}

async def get_stock(sku: str) -> dict:
    await asyncio.sleep(0.5)
    if sku == "BAD":
        raise ValueError("unknown sku")
    return {"sku": sku, "units": 40}

async def slow_report(region: str) -> dict:
    await asyncio.sleep(5)                 # too slow: will hit the timeout
    return {"region": region}

REGISTRY = {"get_weather": get_weather, "get_stock": get_stock, "slow_report": slow_report}

async def run_one(call: dict, timeout_s: float = 1.0) -> dict:
    """Run one call. Never raise: a failure becomes an error result with the SAME id."""
    try:
        fn = REGISTRY[call["name"]]
        result = await asyncio.wait_for(fn(**call["args"]), timeout=timeout_s)
        content = json.dumps(result)
    except asyncio.TimeoutError:
        content = json.dumps({"error": "timed out after " + str(timeout_s) + "s"})
    except Exception as err:
        content = json.dumps({"error": type(err).__name__ + ": " + str(err)})
    return {"role": "tool", "tool_call_id": call["id"], "content": content}

async def main() -> None:
    calls = [                              # what one assistant turn might contain
        {"id": "call_1", "name": "get_weather", "args": {"city": "Pune"}},
        {"id": "call_2", "name": "get_stock", "args": {"sku": "X1"}},
        {"id": "call_3", "name": "get_stock", "args": {"sku": "BAD"}},
        {"id": "call_4", "name": "slow_report", "args": {"region": "west"}},
    ]
    loop = asyncio.get_running_loop()
    started = loop.time()
    # gather starts all four at once and returns results in the same order as the input
    results = await asyncio.gather(*(run_one(c) for c in calls))
    for message in results:
        print(message["tool_call_id"], message["content"])
    print("took", round(loop.time() - started, 1), "s (one after another: about 2.5 s)")

asyncio.run(main())
# Prints:
# call_1 {"city": "Pune", "temp_c": 21}
# call_2 {"sku": "X1", "units": 40}
# call_3 {"error": "ValueError: unknown sku"}
# call_4 {"error": "timed out after 1.0s"}
# took 1.0 s (one after another: about 2.5 s)` },
    { lang: 'python', title: 'A minimal MCP server (Python MCP SDK, FastMCP style)', code: `# A minimal MCP server with one tool, one resource and one prompt.
# pip install "mcp[cli]"      Docs: https://py.sdk.modelcontextprotocol.io/
# SDK v2 calls the high-level server class MCPServer. In SDK v1 the same class
# was called FastMCP. The decorators below are the same in both versions.
try:
    from mcp.server import MCPServer                        # SDK v2
except ImportError:
    from mcp.server.fastmcp import FastMCP as MCPServer     # SDK v1

mcp = MCPServer("warehouse-tools")

STOCK = {"X1": 40, "X2": 0}

@mcp.tool()
def get_stock(sku: str) -> dict:
    """Return how many units of one SKU are in the warehouse."""
    # The type hints become the JSON Schema. The docstring becomes the description.
    if sku not in STOCK:
        return {"error": "unknown sku", "sku": sku}
    return {"sku": sku, "units": STOCK[sku]}

@mcp.resource("warehouse://skus")
def list_skus() -> str:
    """Read-only data the host app can load: every SKU this server knows."""
    return ", ".join(sorted(STOCK))

@mcp.prompt()
def restock_check(sku: str) -> str:
    """A reusable prompt template a user can pick inside the host app."""
    return "Check the stock for " + sku + " and say whether we should reorder."

if __name__ == "__main__":
    # No argument means the stdio transport: the host starts this file as a
    # child process and talks to it over stdin and stdout.
    # To serve over HTTP instead: mcp.run(transport="streamable-http")
    mcp.run()` }
  ],
  pitfalls: [
    `One giant tool that does everything. Split it into small tools with one clear job each, so the model can pick the right one.`,
    `Descriptions that only say what a tool is. Also say when to use it and when not to, or the model will guess.`,
    `Dropping a failed call. Every tool call id must get a result, even if the result is an error message.`,
    `Raising exceptions out of the loop on tool errors. Return the error as data so the model can correct itself.`,
    `Returning huge results. Cap rows and fields, because every result is paid for again on each later turn.`,
    `Adding an MCP server or a search API without review. Both are new data paths out of or into the client's network.`
  ],
  quiz: [
    { q: `In the function-calling loop for a tool you defined, who runs the function?`, options: [`The model, inside the provider's servers`, `Your own application code`, `The gateway in front of the provider's API`, `The web browser of the end user`], answer: 1, why: `The model only returns a request with a name and arguments. Your code runs the function and sends the result back.` },
    { q: `The model asks for three tool calls in one turn and one of them fails. What do you send back?`, options: [`Two results, leaving out the failed call`, `Nothing, until a retry of all three works`, `Three results, one of them an error`, `One merged message without any call ids`], answer: 2, why: `Every call id needs an answer. A failure is returned as an error result so the model can react to it.` },
    { q: `Why does each tool result carry a tool call id?`, options: [`So the provider can bill each tool call`, `So the tool can check who the user is`, `So the results arrive in sorted order`, `So the model can match result to request`], answer: 3, why: `With several calls in one turn, the id is how the model knows which result answers which request.` },
    { q: `In MCP, which part offers tools, resources and prompts?`, options: [`The MCP host`, `The MCP client`, `The MCP server`, `The MCP transport`], answer: 2, why: `Servers expose capabilities. The host is the app, the client is its connector, and the transport only carries messages.` },
    { q: `Which tool description will help the model most?`, options: [`Runs any query against the order data.`, `Get one order by id. Not for searching.`, `General helper for all order questions.`, `Use this tool whenever you might need it.`], answer: 1, why: `It says what the tool does and when not to use it. The others leave the model guessing about scope.` },
    { q: `Four independent read-only tool calls each take about 1 second. Run with asyncio.gather, about how long do they take in total?`, options: [`About 1 second`, `About 2 seconds`, `About 4 seconds`, `About 8 seconds`], answer: 0, why: `The calls wait on the network at the same time, so the total is close to the slowest single call, not the sum.` }
  ],
  takeaways: [
    `The model never runs a tool. It asks, your code runs, and the result goes back as a message.`,
    `Good tools have clear names, honest descriptions, typed arguments, errors as data and small results.`,
    `Every tool call id must be answered, including failed calls.`,
    `Run independent reads in parallel with asyncio.gather. Keep order-dependent writes in sequence.`,
    `MCP is one plug shape: hosts and clients on the app side, servers that offer tools, resources and prompts.`,
    `A search API or an MCP server is a new data path. Get it reviewed and approved before use at a client.`
  ],
  interview: [
    { q: `Walk me through what happens when a model "calls a function".`, a: `<p>I send the messages and the tool schemas. The model replies with a tool call: an id, a function name and JSON arguments. My code validates the arguments, runs the function and appends a tool message with the same id. I call the model again, and it either answers or asks for more tools. The model itself never executes anything.</p>` },
    { q: `How do you design a tool so the model uses it correctly?`, a: `<p>One job per tool, a verb-noun name, and a description that says when to use it and when not to. Typed arguments with fixed choices where possible. Errors returned as short messages that say what to try next. Small results. Then I measure wrong-tool and failed-call rates on a test set and fix descriptions first.</p>` },
    { q: `How do you handle parallel tool calls where one fails?`, a: `<p>I run independent calls concurrently, each with its own timeout, and wrap each one so it never raises. A failure becomes an error result with the same call id. All results go back together. The model can then retry that one call or explain the gap to the user.</p>` },
    { q: `What is MCP and why would a client care?`, a: `<p>The Model Context Protocol is an open standard for connecting AI apps to tools and data. A server offers tools, resources and prompts. A host app connects through a client. The client's IT team cares because one reviewed server can serve many AI apps, which means one place to control access and to audit.</p>` }
  ],
  checklist: [
    `Split broad tools into small tools with one job each`,
    `Write each description to say what it does, when to use it and when not to`,
    `Define argument types and fixed choices in the schema`,
    `Validate parsed arguments before running any tool`,
    `Return errors as short data messages, never as crashes`,
    `Cap the size of every tool result`,
    `Answer every tool call id, including failures and timeouts`,
    `Run independent reads concurrently with a timeout on each`,
    `Get approval for any search API or MCP server before connecting it`,
    `Track tool success rate and wrong-tool rate on a test set`
  ]
};


/* ------------------------------------------------------------------ */
/* fde-langgraph                                                       */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-langgraph'] = {
  hook: `A free-form agent is a loop you hope behaves. A graph is a loop you can draw, pause, rewind and show to an auditor.`,
  intro: `<p><span class="term">LangGraph</span> is a Python library for building agents as graphs. A <span class="term">graph</span> here means boxes joined by arrows. Each box is a step. Each arrow says which step may come next. Together they form a <span class="term">state machine</span>: a system that is always in one known step, with clear rules for moving to the next.</p>
<p>Why draw an agent this way? Because a drawing answers the questions clients ask. Which steps can happen? In what order? Where does a human have to say yes? If the server dies halfway, where does the run pick up? LangGraph answers the last two with <span class="term">checkpointing</span> (saving the state after every step) and <span class="term">human-in-the-loop</span> pauses.</p>
<p>The library moves fast. The names in this lesson (such as <code>StateGraph</code>, <code>InMemorySaver</code> and <code>interrupt</code>) match the LangGraph docs at the time of writing. Check the current docs before you copy code into a client project. The ideas underneath, which the third code block shows in plain Python, do not change.</p>`,
  realLife: {
    title: 'A board game you can save',
    body: `<p>Think of a board game. The board and the pieces are the <strong>state</strong>. Each square you can land on is a <strong>node</strong>. The rules about where you may move next are the <strong>edges</strong>. Now add a save button. You can stop tonight and continue tomorrow from the same position. You can also load an older save and try a different move. That save button is the checkpointer, and loading an old save is what LangGraph calls time travel.</p>
<p><strong>At a client site:</strong> an insurer wanted an agent to prepare claim payouts. Their rule was firm: any payout needs a named claims adjuster to approve it, and the adjuster might answer the next morning. The first prototype was a plain loop held in memory. It could not wait overnight, and a server restart lost every open claim. The rebuilt version was a graph: draft, then an approval step that pauses, then pay. State was saved in the client's own database after each step. The adjuster saw the pending payout in a queue, approved or changed it, and the run carried on from exactly that point. In the review meeting, the diagram of the graph did most of the talking.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Four words to learn</h4>
<ul>
<li><span class="term">State</span>: a shared notebook for the run. In Python it is a typed dictionary: named fields such as <code>messages</code> or <code>claim_id</code>.</li>
<li><span class="term">Node</span>: a function. It reads the state and returns the fields it wants to change.</li>
<li><span class="term">Edge</span>: an arrow from one node to the next. A <span class="term">conditional edge</span> is a small function that looks at the state and picks which node comes next.</li>
<li><strong>START and END</strong>: two special markers for where a run begins and finishes.</li>
</ul>
<h4>The classic agent, drawn</h4>
<pre>START -&gt; agent -&gt; (did the model ask for a tool?)
                    yes -&gt; tools -&gt; back to agent
                    no  -&gt; END</pre>
<p>The arrow from <code>tools</code> back to <code>agent</code> makes a <span class="term">cycle</span>, which is a loop in the drawing. That loop is the ReAct loop from the first lesson of this section. The difference is that now you can see it, and add boxes to it.</p>
<h4>Reducers: how updates are merged</h4>
<p>When a node returns <code>{"messages": [new_message]}</code>, should that replace the old list or be added to it? A <span class="term">reducer</span> is the rule that decides. For chat messages the rule is "append". For a field like <code>status</code> the rule is usually "last write wins".</p>
<h4>Checkpoints and pauses</h4>
<p>A <span class="term">checkpointer</span> saves the state after every step, under an id called a <span class="term">thread</span>. One thread is one conversation or one case. With saved state, a run can:</p>
<ul>
<li><strong>Pause</strong> for a person and <strong>resume</strong> later, even days later.</li>
<li><strong>Survive a crash</strong>: restart from the last saved step, not from zero.</li>
<li><strong>Remember</strong> earlier turns of the same conversation.</li>
</ul>
<div class="callout tip">If you can draw your agent on a whiteboard as boxes and arrows, you can build it as a graph. If you cannot draw it, you do not understand it well enough to ship it.</div>` },
    { name: 'Intermediate', body: `<h4>Building a graph, step by step</h4>
<ol>
<li>Define the state: a <code>TypedDict</code>, with a reducer on any field that should merge. The ready-made <code>MessagesState</code> has one field, <code>messages</code>, that appends.</li>
<li>Create <code>StateGraph(State)</code> and <code>add_node</code> for each function.</li>
<li>Join nodes with <code>add_edge</code>, and use <code>add_conditional_edges</code> where the path depends on state.</li>
<li>Call <code>compile()</code>, then <code>invoke()</code> or <code>stream()</code>.</li>
</ol>
<h4>Prebuilt helpers</h4>
<p><code>ToolNode</code> is a ready-made node. It reads the tool calls on the last AI message, runs those tools (several at once if needed) and returns the results as tool messages. <code>tools_condition</code> is a ready-made router for the conditional edge: go to the tools if the model asked for any, otherwise end. The first code block writes that router by hand so you can see it is three lines.</p>
<h4>Adding a checkpointer</h4>
<p>Pass one to <code>compile(checkpointer=...)</code> and give each run a thread id in its config. <code>InMemorySaver</code> keeps checkpoints in RAM. It is fine for tests and lost on restart. For real use, pick a database-backed saver such as the SQLite or Postgres ones.</p>
<h4>Streaming</h4>
<p><code>graph.stream()</code> yields progress while the run is still going. The stream mode chooses what you get:</p>
<table><thead><tr><th>Mode</th><th>You receive</th><th>Use it for</th></tr></thead><tbody>
<tr><td><code>updates</code></td><td>what each node changed</td><td>progress lines such as "searching..."</td></tr>
<tr><td><code>values</code></td><td>the full state after each step</td><td>debugging</td></tr>
<tr><td><code>messages</code></td><td>model output token by token</td><td>a typing effect in chat</td></tr>
</tbody></table>
<h4>Coming from C#?</h4>
<table><thead><tr><th>LangGraph (Python)</th><th>Closest idea in .NET</th></tr></thead><tbody>
<tr><td><code>TypedDict</code> state</td><td>a record or DTO with named fields</td></tr>
<tr><td><code>Annotated[list, operator.add]</code></td><td>an attribute on a property that says how to merge</td></tr>
<tr><td>node function</td><td>a handler method that returns a partial update</td></tr>
<tr><td>checkpointer and thread id</td><td>a workflow engine that saves state between steps, keyed by instance id</td></tr>
</tbody></table>
<div class="callout warn">A node should return only the fields it changed. Returning the whole state can overwrite updates, or double them when the field has an append reducer.</div>` },
    { name: 'Expert', body: `<h4>How a pause really works</h4>
<p>Calling <code>interrupt(payload)</code> inside a node stops the run. The checkpointer saves the state and the payload is returned to the caller, ready to show a reviewer. To continue, invoke the graph again on the same thread id with <code>Command(resume=value)</code>. That value becomes the return value of <code>interrupt()</code>. Three rules follow from how this is built:</p>
<ul>
<li><strong>The node restarts from its first line on resume.</strong> Anything before <code>interrupt()</code> runs twice. Put side effects after it, or in a later node, or make them safe to repeat.</li>
<li><strong>Do not wrap <code>interrupt()</code> in a catch-all try/except.</strong> It pauses by raising a special exception.</li>
<li><strong>No checkpointer, no pause.</strong> There would be nowhere to save the state.</li>
</ul>
<div class="callout warn">After a long pause the world may have changed: a price, a balance, a permission. Re-read the facts that matter before the action runs.</div>
<p>The reviewer can approve, reject, or <strong>edit</strong>: resume with changed arguments and let the node write the corrected action into state. There are also static breakpoints (<code>interrupt_before</code> at compile time), which the docs position as a debugging aid.</p>
<h4>Time travel</h4>
<p><code>get_state_history</code> lists a thread's checkpoints. Invoking with an old checkpoint's config replays from there. <code>update_state</code> creates a fork, a new branch of the run, with changed state. Replay runs the later nodes again, so model calls and tool calls happen again and may give different results.</p>
<h4>Failure modes</h4>
<ul>
<li><strong>Endless cycles.</strong> A recursion limit caps the steps per run and raises an error when hit. Set it on purpose and handle the error.</li>
<li><strong>State bloat.</strong> Messages grow, and every checkpoint stores them. Trim or summarise, and prune old checkpoints.</li>
<li><strong>Re-run after a crash.</strong> A node that was halfway through runs again. Writes need idempotency keys.</li>
<li><strong>Changed state shape.</strong> Paused threads hold the old shape. Version your state, and plan how old threads finish.</li>
<li><strong>Checkpoints are client data.</strong> They may hold personal data. Agree where they live, who can read them and how long they are kept.</li>
</ul>
<h4>Graph or free-form agent?</h4>
<p>Choose a graph when steps must happen in a set order, when a human must approve, when runs last longer than one request, or when you must replay what happened. A simple prebuilt tool loop is enough for a quick assistant with read-only tools.</p>
<h4>In front of the client</h4>
<p>Expect two questions: <strong>"Can it pay, send or delete anything without a person saying yes?"</strong> and <strong>"What happens if the server dies in the middle?"</strong> Bring the graph diagram (the library can print one), with the approval nodes marked. Then demo it: start a run, stop the process while it waits, restart, approve, and watch it finish. Report numbers from the pilot: approval rate, how often reviewers edited the action, median wait for approval, and the share of runs that hit the recursion limit. State where checkpoints are stored and their retention period.</p>` }
  ],
  flow: {
    title: 'A run that pauses for approval',
    steps: [
      { title: 'Invoke', desc: 'Your code calls the graph with the user message and a thread id.' },
      { title: 'Agent node', desc: 'The model reads the state and asks for a tool, for example a refund.' },
      { title: 'Conditional edge', desc: 'A router sees the tool call and sends the run to the approval node.' },
      { title: 'Interrupt', desc: 'The approval node calls interrupt() with the pending action as the payload.' },
      { title: 'Checkpoint', desc: 'The state is saved under the thread id. The caller gets the payload. The process can now stop.' },
      { title: 'Human decides', desc: 'A reviewer sees the pending action and approves, edits or rejects it.' },
      { title: 'Resume', desc: 'Your code invokes the same thread with Command(resume=...). The node runs again from its start.' },
      { title: 'Tools, agent, END', desc: 'The tool runs, its result goes back to the model, and the model writes the final answer.' }
    ]
  },
  code: [
    { lang: 'python', title: 'A tool-calling agent as a StateGraph', code: `# A tool-calling agent as a graph: agent -> tools -> agent ... -> END
# pip install langgraph langchain    (plus your model provider's package)
# Names follow the LangGraph docs at the time of writing. Check the current docs.
from langchain.chat_models import init_chat_model
from langchain.tools import tool
from langgraph.graph import END, START, MessagesState, StateGraph
from langgraph.prebuilt import ToolNode

MODEL = "provider:your-model-name"   # take a current name from your provider's docs

@tool
def get_policy(policy_id: str) -> str:
    """Look up one insurance policy by its id."""
    return "Policy " + policy_id + ": active, renewal due in 30 days."

tools = [get_policy]
model = init_chat_model(MODEL, temperature=0).bind_tools(tools)

# MessagesState is a ready-made state: one key, "messages", whose reducer
# APPENDS new messages instead of replacing the list.
def call_model(state: MessagesState) -> dict:
    reply = model.invoke(state["messages"])
    return {"messages": [reply]}            # a node returns only what changed

def route(state: MessagesState) -> str:
    """Conditional edge: go to the tools if the model asked for any, else stop."""
    last = state["messages"][-1]
    return "tools" if last.tool_calls else END
    # langgraph.prebuilt also ships tools_condition, a ready-made router for this check.

builder = StateGraph(MessagesState)
builder.add_node("agent", call_model)
builder.add_node("tools", ToolNode(tools))  # prebuilt node: runs the requested tools
builder.add_edge(START, "agent")
builder.add_conditional_edges("agent", route, ["tools", END])
builder.add_edge("tools", "agent")          # the cycle: tool results go back to the model
graph = builder.compile()

question = {"messages": [{"role": "user", "content": "Is policy P-77 active?"}]}

# Streaming: see each node's update as it happens, not only the final state.
for chunk in graph.stream(question, stream_mode="updates"):
    print(chunk)

# Safety net against endless loops: cap the number of steps for this run.
result = graph.invoke(question, {"recursion_limit": 12})
print(result["messages"][-1].content)` },
    { lang: 'python', title: 'The same agent with a checkpointer and an approval interrupt', code: `# The same agent, now with a checkpointer and a human approval step.
# Reuses get_policy, call_model, MODEL and the imports from the block above.
from typing import Literal

from langchain.messages import ToolMessage
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import Command, interrupt

@tool
def issue_refund(order_id: str, amount: float) -> str:
    """Refund money on one order. Risky: a person must approve it first."""
    return "Refunded " + str(amount) + " on order " + order_id + "."

tools = [get_policy, issue_refund]
model = init_chat_model(MODEL, temperature=0).bind_tools(tools)   # call_model uses this
RISKY = {"issue_refund"}                    # tool names that need a human "yes"

def route(state: MessagesState) -> str:
    return "approval" if state["messages"][-1].tool_calls else END

def approval(state: MessagesState) -> Command[Literal["tools", "agent"]]:
    last = state["messages"][-1]
    risky = [c for c in last.tool_calls if c["name"] in RISKY]
    if not risky:
        return Command(goto="tools")        # safe calls pass straight through
    # interrupt() saves the state and pauses the run. The dict is shown to the human.
    # On resume this node runs again from its first line, so keep side effects
    # (emails, payments, inserts) OUT of the code above this call.
    decision = interrupt({"question": "Approve these calls?", "calls": risky})
    if decision == "approve":
        return Command(goto="tools")
    # Rejected: every pending tool call still needs an answer message.
    answers = [ToolMessage(content="Rejected by the reviewer.", tool_call_id=c["id"])
               for c in last.tool_calls]
    return Command(goto="agent", update={"messages": answers})

builder = StateGraph(MessagesState)
builder.add_node("agent", call_model)
builder.add_node("approval", approval)
builder.add_node("tools", ToolNode(tools))
builder.add_edge(START, "agent")
builder.add_conditional_edges("agent", route, ["approval", END])
builder.add_edge("tools", "agent")

# InMemorySaver is for demos and tests. In production use a database-backed
# checkpointer (for example Postgres) so a paused run survives a restart.
graph = builder.compile(checkpointer=InMemorySaver())

config = {"configurable": {"thread_id": "claim-4411"}}     # one thread = one saved run
first = graph.invoke(
    {"messages": [{"role": "user", "content": "Refund 40 on order A-200."}]}, config)
print(first["__interrupt__"])               # the pending action, ready to show a reviewer

# Minutes or days later, even from another process: resume the SAME thread.
final = graph.invoke(Command(resume="approve"), config)
print(final["messages"][-1].content)

# Every step was checkpointed. List them to debug, replay or fork ("time travel").
for snapshot in graph.get_state_history(config):
    print(snapshot.next, len(snapshot.values["messages"]))` },
    { lang: 'python', title: 'The idea in plain Python: a tiny state machine with checkpoints (runs as it is)', code: `# A tiny state machine in plain Python, no library. It shows the ideas LangGraph
# is built on: nodes update state, edges pick the next node, and a checkpoint
# after every step lets a run pause, resume, and be inspected later.
import copy

CHECKPOINTS: dict[str, list[dict]] = {}       # thread_id -> saved snapshots

def draft(state: dict) -> dict:
    return {"draft": "Refund 40 on order " + state["order_id"], "log": ["drafted"]}

def approve(state: dict) -> dict:
    if state.get("decision") is None:         # nothing to resume with yet: pause
        return {"__pause__": "Approve? " + state["draft"]}
    return {"log": ["decision: " + state["decision"]]}

def send(state: dict) -> dict:
    return {"log": ["sent"]}

NODES = {"draft": draft, "approve": approve, "send": send}

def next_node(current: str, state: dict) -> str:
    if current == "draft":
        return "approve"                      # a normal edge
    if current == "approve":                  # a conditional edge
        return "send" if state["decision"] == "yes" else "END"
    return "END"

def merge(state: dict, update: dict) -> dict:
    new = dict(state)
    for key, value in update.items():
        if key == "log":                      # reducer: append, do not overwrite
            new["log"] = state.get("log", []) + value
        else:
            new[key] = value                  # default: last write wins
    return new

def run(thread_id: str, update: dict) -> dict:
    history = CHECKPOINTS.setdefault(thread_id, [])
    if history:                               # resume where this thread stopped
        state, node = copy.deepcopy(history[-1]["state"]), history[-1]["next"]
    else:
        state, node = {"log": []}, "draft"
    state = merge(state, update)
    while node != "END":
        result = NODES[node](state)
        if "__pause__" in result:
            print("PAUSED:", result["__pause__"])
            return state
        state = merge(state, result)
        node = next_node(node, state)
        history.append({"state": copy.deepcopy(state), "next": node})   # checkpoint
    return state

run("thread-1", {"order_id": "A-200"})        # runs draft, then pauses at approve
final = run("thread-1", {"decision": "yes"})  # a later call resumes the same thread
print(final["log"])
print([c["next"] for c in CHECKPOINTS["thread-1"]])
# Prints:
# PAUSED: Approve? Refund 40 on order A-200
# ['drafted', 'decision: yes', 'sent']
# ['approve', 'send', 'END']` }
  ],
  pitfalls: [
    `Using an in-memory checkpointer in production. A restart loses every paused run. Use a database-backed one.`,
    `Putting a side effect before interrupt(). The node runs again on resume, so the email or payment happens twice.`,
    `Reusing one thread id for different users or cases. State leaks between them. One thread is one conversation or case.`,
    `Returning the whole state from a node. Return only what changed, or append reducers will double your lists.`,
    `Leaving the recursion limit to chance. Set it on purpose and decide what the user sees when it is hit.`,
    `Forgetting that checkpoints hold client data. Agree storage, access and retention before the pilot starts.`
  ],
  quiz: [
    { q: `What does a reducer do in graph state?`, options: [`Shrinks the prompt before each model call`, `Picks which node should be run next`, `Defines how an update merges into a field`, `Deletes old checkpoints from the storage`], answer: 2, why: `A reducer is the merge rule for one state field, for example "append to the list" or "last write wins".` },
    { q: `What must be in place for interrupt() to pause a run?`, options: [`A streaming mode and a tool node`, `A checkpointer and a thread id`, `A recursion limit and a reducer`, `A second model and a router`], answer: 1, why: `The pause works by saving state. That needs a checkpointer, and a thread id to find the saved state on resume.` },
    { q: `After a resume, where does the interrupted node continue?`, options: [`From the first line of that node`, `From the line after the interrupt`, `From the START marker of the graph`, `From the last tool call that it made`], answer: 0, why: `The node is run again from its start, and interrupt() then returns the resume value. Code before it runs twice.` },
    { q: `A paused run must survive a server restart overnight. What do you need?`, options: [`An in-memory checkpointer`, `A higher recursion limit`, `A database-backed checkpointer`, `A larger model context window`], answer: 2, why: `State kept in RAM is lost on restart. A checkpointer backed by a database keeps the paused run.` },
    { q: `What does a conditional edge decide?`, options: [`Which model is used, based on its cost`, `Which node runs next, based on state`, `Which tool is run, based on its schema`, `Which thread is loaded, based on its id`], answer: 1, why: `A conditional edge is a function that reads the state and returns the name of the next node, or END.` },
    { q: `You replay a thread from an older checkpoint. What happens to the nodes after that point?`, options: [`They are read back from a cache`, `They are skipped until the END`, `They run again and may differ`, `They run only if state changed`], answer: 2, why: `Replay re-executes the later nodes, so model and tool calls happen again and can return different results.` }
  ],
  takeaways: [
    `A LangGraph agent is state plus nodes plus edges. A cycle between agent and tools is the tool loop.`,
    `Reducers decide how a node's update merges into state: append for messages, overwrite for most other fields.`,
    `A checkpointer saves state per thread after every step. That gives memory, pause and resume, and crash recovery.`,
    `interrupt() pauses inside a node. Command(resume=...) continues it, and the node restarts from its first line.`,
    `Keep side effects after the interrupt and make writes safe to repeat.`,
    `Pick a graph when order, approval, long runs or replay matter. Check the current docs for exact names.`
  ],
  interview: [
    { q: `Why model an agent as a graph instead of a while loop?`, a: `<p>A graph makes the allowed paths explicit. I can see and test each node, add a human approval step at a known place, save state after each step, and resume or replay a run. A while loop can do the same work, but pausing, crash recovery and audit all have to be built by hand.</p>` },
    { q: `What is a checkpointer and what does it give you?`, a: `<p>It is the storage layer that saves graph state after every step, keyed by a thread id. It gives short-term memory across turns, pause and resume for human approval, recovery after a crash, and a history I can inspect or replay. In production it must be backed by a database, not memory.</p>` },
    { q: `How does human-in-the-loop work in LangGraph, and what is the main trap?`, a: `<p>A node calls interrupt() with a payload describing the pending action. The state is saved and the caller shows the payload to a person. Resuming with Command(resume=value) on the same thread makes interrupt() return that value. The trap is that the node restarts from the top, so any side effect placed before the interrupt runs twice.</p>` },
    { q: `What problems appear when a graph runs for days with many threads?`, a: `<p>State and checkpoints grow, so I trim messages and prune old checkpoints. Deploys can change the state shape while threads are paused, so I version state. Crashes can re-run a node, so writes are idempotent. And the checkpoint store holds client data, so it needs access control and a retention rule.</p>` }
  ],
  checklist: [
    `Draw the graph on paper first: nodes, edges and where a human approves`,
    `Define the state fields and choose a reducer for each list`,
    `Return only changed fields from every node`,
    `Add a database-backed checkpointer before any pilot with real users`,
    `Use one thread id per conversation or case`,
    `Place interrupt() before any risky action and keep side effects after it`,
    `Set a recursion limit and handle the error it raises`,
    `Test a kill-and-resume run and a rejected approval`,
    `Agree where checkpoints are stored and how long they are kept`,
    `Export the graph diagram for the client's review pack`
  ]
};


/* ------------------------------------------------------------------ */
/* fde-crewai                                                          */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-crewai'] = {
  hook: `Three agents with job titles feel smarter than one. Sometimes they are. Often they are just three times the bill.`,
  intro: `<p><span class="term">CrewAI</span> is a Python framework for building a small team of agents. You describe each agent the way you would describe a team member: a <strong>role</strong>, a <strong>goal</strong>, a <strong>backstory</strong> and the <strong>tools</strong> they may use. You then write <span class="term">tasks</span>, and group agents and tasks into a <span class="term">crew</span>.</p>
<p>The crew runs under a <span class="term">process</span>, which is the rule for who works when. In the <strong>sequential</strong> process, tasks run in order and each output is passed to the next. In the <strong>hierarchical</strong> process, a manager agent hands out the work and reviews the results.</p>
<p>The idea is easy to like, and easy to overuse. Every extra agent means more model calls, more waiting, and one more place for a mistake to slip in. This lesson shows how to build a crew, how to keep its outputs structured, and how to tell a client honestly whether a team of agents is helping or only adding cost. Parameter names change between CrewAI versions, so check the current docs.</p>`,
  realLife: {
    title: 'The newsroom desk',
    body: `<p>A newspaper story passes through several hands. A reporter collects the facts. A writer turns them into a story. A fact-checker reads it against the notes. On a small paper this is an assembly line: each person finishes and passes the pages on. That is the sequential process. On a big paper an editor sits in the middle, decides who does what, reads each piece and sends weak work back. That is the hierarchical process. The editor adds quality, and also adds meetings.</p>
<p><strong>At a client site:</strong> a manufacturer asked for a weekly quality report built from inspection notes. The first version was a five-agent crew: collector, analyst, critic, writer and editor. It looked impressive in the demo. It was also slow and cost many times more than one call. When the team read the step-by-step logs, three of the five agents were only rephrasing what they had been given. The crew was cut to two tasks, extract the defects into a fixed structure and then write the report from that structure. On the client's own test set the quality score did not drop, and the cost fell to a fraction. The client remembered that the team had measured it and told them.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>The building blocks</h4>
<ul>
<li><strong>Agent:</strong> a model with a job description. The <em>role</em> is its title ("Claims Analyst"). The <em>goal</em> is what it is trying to achieve. The <em>backstory</em> is a sentence or two about how it works. These three become part of its prompt. <em>Tools</em> are the functions it may call.</li>
<li><strong>Task:</strong> one piece of work. It has a <em>description</em> (what to do), an <em>expected output</em> (what done looks like) and usually an agent who owns it.</li>
<li><strong>Crew:</strong> the agents, the tasks, and the process that orders them.</li>
</ul>
<h4>Two ways to run the team</h4>
<div class="compare"><div><h5>Sequential</h5><p>Tasks run in the order you list them. The output of task one is handed to task two as context. Like an assembly line. You always know what runs next.</p></div><div><h5>Hierarchical</h5><p>A manager agent reads the goal, decides which worker does what, checks the results and may ask for a redo. Like a team with a lead. More flexible, less predictable.</p></div></div>
<h4>Why give agents roles at all?</h4>
<p>A model does a narrow job better than a wide one. An agent that only extracts facts, with only the tools for that, has a short, focused prompt. A second agent that only writes letters has a different focused prompt. Splitting the work can also keep permissions apart: the writer does not need access to the claims database.</p>
<h4>The honest question</h4>
<p>Before adding an agent, ask: <em>what does this agent know, or have access to, or check, that the others do not?</em> If the answer is "nothing, it just improves the text", you probably need a better prompt, not another agent.</p>
<div class="callout tip">Start with one agent and one task. Add a second only when you can name the separate skill, tool set or check it brings.</div>
<div class="callout warn">Role names are not magic. Calling an agent "Senior Expert Auditor" does not make its output correct. Only a test set tells you that.</div>` },
    { name: 'Intermediate', body: `<h4>Building a crew</h4>
<p>You create <code>Agent</code> objects, then <code>Task</code> objects, then a <code>Crew</code>, and start it with <code>kickoff()</code>. Values in curly braces in a task description, such as <code>{claim_text}</code>, are filled from the <code>inputs</code> you pass to <code>kickoff</code>.</p>
<h4>Sequential in practice</h4>
<p>Set <code>process=Process.sequential</code>. Tasks run in list order and each task's output flows to the next. If a later task needs the output of a specific earlier task, name it with <code>context=[that_task]</code>. The result of the last task is the result of the crew.</p>
<h4>Hierarchical in practice</h4>
<p>Set <code>process=Process.hierarchical</code> and give the crew a manager: either <code>manager_llm</code> (CrewAI creates a default manager that uses that model) or <code>manager_agent</code> (your own agent). Tasks do not need an owner, because the manager assigns them. The manager's planning and reviewing are extra model calls.</p>
<table><thead><tr><th></th><th>Sequential</th><th>Hierarchical</th></tr></thead><tbody>
<tr><td>Who decides the order</td><td>You, in code</td><td>The manager agent, at run time</td></tr>
<tr><td>Model calls</td><td>Fewer</td><td>More</td></tr>
<tr><td>Same path every run</td><td>Yes</td><td>Not guaranteed</td></tr>
<tr><td>Good for</td><td>A known pipeline</td><td>Work that must be split on the fly</td></tr>
</tbody></table>
<h4>Keep the hand-offs structured</h4>
<p>Free text passed between agents drifts. Give a task an output shape with <code>output_pydantic</code>: a Pydantic model that lists the fields and their types. The next task then receives named, validated fields instead of a paragraph. You can also attach a <span class="term">guardrail</span> to a task: a function that checks the output and either accepts it or sends feedback back to the agent for another try.</p>
<div class="callout idea"><strong>Coming from C#?</strong> A Pydantic <code>BaseModel</code> is like a record with built-in validation: wrong types raise an error when the object is created. <code>Agent(role="...", goal="...")</code> uses keyword arguments, which read like a C# object initialiser.</div>
<h4>See what it costs</h4>
<p>Turn on <code>verbose</code> while building so you can read each step. After a run, read the token usage that the crew output reports, and log it with the result. You will need that number in the client meeting.</p>` },
    { name: 'Expert', body: `<h4>When a team of agents really helps</h4>
<ul>
<li><strong>Different tools or permissions per step.</strong> The researcher may search the web. The writer may not.</li>
<li><strong>Independent review.</strong> A checker with a different prompt, or a different model, catches errors the author is blind to.</li>
<li><strong>Context isolation.</strong> Each agent sees only what it needs, so prompts stay short and focused.</li>
<li><strong>Work that splits.</strong> Sub-tasks that do not depend on each other can run at the same time.</li>
</ul>
<h4>When it only adds cost</h4>
<p>When agents only rephrase each other. When one well-written prompt with a structured output does the same job. When the roles exist because the diagram looked better with five boxes.</p>
<h4>Limits you must plan for</h4>
<ul>
<li><strong>More calls.</strong> Each agent runs its own think-and-act loop, often several model calls per task. A manager adds planning and review calls on top. Cost and latency add up across the crew.</li>
<li><strong>Error build-up.</strong> Task two treats task one's output as fact. If each of four hand-offs is right 90% of the time, the chain is right about 66% of the time (0.9 to the power of 4).</li>
<li><strong>Harder debugging.</strong> A wrong final answer could come from any agent. Without a trace per task you are guessing.</li>
<li><strong>Delegation ping-pong.</strong> In hierarchical mode, a manager and a worker can pass a task back and forth. Cap iterations and requests per minute.</li>
<li><strong>Less repeatable.</strong> A manager may split the work differently on each run, which makes audits harder.</li>
</ul>
<p>The defences are the same each time: structured outputs, a validation check between tasks, iteration caps, and a test set scored per task as well as end to end.</p>
<div class="callout tip">Score each task on its own, not only the final answer. A crew can write a fine-looking report from a wrong extraction.</div>
<h4>CrewAI and LangGraph</h4>
<table><thead><tr><th></th><th>CrewAI</th><th>LangGraph</th></tr></thead><tbody>
<tr><td>You think in</td><td>Roles and tasks</td><td>Nodes and edges</td></tr>
<tr><td>Control flow</td><td>Chosen by the process</td><td>Drawn by you, path by path</td></tr>
<tr><td>Strength</td><td>Fast to a working team demo</td><td>Exact control, pause and resume</td></tr>
<tr><td>Watch for</td><td>Hidden calls and cost</td><td>More code to write</td></tr>
</tbody></table>
<p>They are not rivals in every project. CrewAI also offers a more explicit, event-driven layer called Flows. Check the current docs for what each tool supports today.</p>
<h4>In front of the client</h4>
<p>The question is: <strong>"Why do we need five agents, and what does each one add?"</strong> Do not defend the design with the diagram. Bring an ablation, which means the same test set run in simpler and fuller versions: one agent, two agents, the full crew. For each, show the quality score, the cost per run from the reported token usage, and the time per run. Keep only the agents that earn a measured gain. Saying "we removed three agents and quality held" builds more trust than any architecture slide.</p>` }
  ],
  flow: {
    title: 'A sequential crew run',
    steps: [
      { title: 'Kickoff', desc: 'Your code starts the crew and passes the inputs, such as the claim text.' },
      { title: 'Task one assigned', desc: 'The first task and its description go to the agent that owns it.' },
      { title: 'Agent works', desc: 'The agent thinks, may call its tools, and produces an output. This can be several model calls.' },
      { title: 'Check the shape', desc: 'The output is parsed into the declared structure. A guardrail can reject it and ask for a retry.' },
      { title: 'Hand off', desc: 'The checked output is passed to the next task as context.' },
      { title: 'Task two runs', desc: 'The second agent writes its result using that context, not the raw input alone.' },
      { title: 'Result and usage', desc: 'The last task output is the crew result. Token usage is reported for the whole run.' }
    ]
  },
  code: [
    { lang: 'python', title: 'A CrewAI crew: two agents, two tasks, sequential process', code: `# A two-agent crew that works in order: analyst first, then letter writer.
# pip install crewai      Parameter names change: check the current CrewAI docs.
from crewai import Agent, Crew, Process, Task
from pydantic import BaseModel

MODEL = "your-model-name"    # take a current model name from your provider's docs

class ClaimSummary(BaseModel):          # the shape of the hand-off between tasks
    claim_id: str
    key_facts: list[str]
    missing_documents: list[str]

analyst = Agent(
    role="Claims Analyst",
    goal="Pull the key facts out of an insurance claim file",
    backstory="You have read thousands of claim files. You never guess a fact.",
    llm=MODEL,
    allow_delegation=False,
)
writer = Agent(
    role="Customer Letter Writer",
    goal="Write a short, clear letter to the customer about their claim",
    backstory="You write plain letters that a worried customer can follow.",
    llm=MODEL,
    allow_delegation=False,
)

analyse = Task(
    description="Read this claim file. List the key facts and any missing documents: {claim_text}",
    expected_output="The claim id, 3 to 6 key facts, and the list of missing documents.",
    agent=analyst,
    output_pydantic=ClaimSummary,       # structured output, not free text
)
draft_letter = Task(
    description="Using the analyst's summary, write a letter asking for the missing documents.",
    expected_output="A letter under 150 words in plain English. No promise about any payout.",
    agent=writer,
    context=[analyse],                  # this task receives the first task's output
)

crew = Crew(
    agents=[analyst, writer],
    tasks=[analyse, draft_letter],
    process=Process.sequential,         # tasks run in list order
    verbose=True,                       # print each step while you are building
)

result = crew.kickoff(inputs={"claim_text": "Claim C-311: water damage in kitchen, photos attached."})
print(result.raw)                       # the final task's text: the letter
print(analyse.output.pydantic)          # the structured summary from task one
print(result.token_usage)               # tokens used by the whole crew: your cost evidence` },
    { lang: 'python', title: 'The hierarchical variant with a manager agent', code: `# The hierarchical variant: a manager agent decides who does what and reviews it.
# Reuses analyst, writer and MODEL from the block above.
from crewai import Agent, Crew, Process, Task

manager = Agent(
    role="Claims Team Lead",
    goal="Deliver a correct, complete customer letter by delegating to the right specialist",
    backstory="You split work, check each result against the claim file, and send weak work back.",
    llm=MODEL,
    allow_delegation=True,              # the manager must be allowed to delegate
)

letter_job = Task(
    description=(
        "Produce a checked letter that asks the customer for the documents "
        "missing from this claim: {claim_text}"
    ),
    expected_output="A letter under 150 words, plus the list of facts it relies on.",
    # No agent= here. In hierarchical mode the manager picks who does the work.
)

crew = Crew(
    agents=[analyst, writer],           # the workers only: the manager is not in this list
    tasks=[letter_job],
    process=Process.hierarchical,
    manager_agent=manager,              # or manager_llm=MODEL for a default manager
    verbose=True,
)

result = crew.kickoff(inputs={"claim_text": "Claim C-311: water damage in kitchen, photos attached."})
print(result.raw)
print(result.token_usage)               # compare with the sequential run: usually higher` },
    { lang: 'python', title: 'The sequential hand-off pattern in plain Python (stub agents, runs as it is)', code: `# The sequential hand-off pattern in plain Python, with stub agents (no model, no key).
# It shows what a crew framework does for you: run tasks in order, pass each
# output on as context, and check the shape of every hand-off.
from dataclasses import dataclass
from typing import Callable

@dataclass
class StubAgent:
    role: str
    work: Callable[[str, dict], dict]    # (task text, earlier outputs) -> structured output

@dataclass
class StubTask:
    name: str
    description: str
    agent: StubAgent
    required_keys: tuple[str, ...]       # the contract for this task's output

def analyst_work(description: str, context: dict) -> dict:
    return {"claim_id": "C-311", "missing_documents": ["repair invoice", "policy schedule"]}

def writer_work(description: str, context: dict) -> dict:
    summary = context["analyse"]         # the previous task's output, passed on
    wanted = " and ".join(summary["missing_documents"])
    return {"letter": "To continue claim " + summary["claim_id"] + " we need your " + wanted + "."}

def run_sequential(tasks: list[StubTask]) -> dict:
    context: dict = {}
    for number, task in enumerate(tasks, start=1):
        output = task.agent.work(task.description, context)
        missing = [key for key in task.required_keys if key not in output]
        if missing:                      # stop early: never pass broken work down the line
            raise ValueError(task.name + " is missing " + ", ".join(missing))
        context[task.name] = output
        print(number, task.agent.role, "->", sorted(output))
    return context

analyst = StubAgent("Claims Analyst", analyst_work)
writer = StubAgent("Letter Writer", writer_work)
tasks = [
    StubTask("analyse", "Find the facts and missing documents.", analyst,
             ("claim_id", "missing_documents")),
    StubTask("draft_letter", "Ask the customer for what is missing.", writer, ("letter",)),
]
print(run_sequential(tasks)["draft_letter"]["letter"])
# Prints:
# 1 Claims Analyst -> ['claim_id', 'missing_documents']
# 2 Letter Writer -> ['letter']
# To continue claim C-311 we need your repair invoice and policy schedule.` }
  ],
  pitfalls: [
    `Adding agents because the diagram looks better. Each agent must bring a separate skill, tool set or check, and a measured gain.`,
    `Passing free text between agents. Use a structured output so the next task gets named, validated fields.`,
    `Using the hierarchical process for a fixed pipeline. If you know the order, sequential is cheaper and repeatable.`,
    `Not logging token usage per run. Without it you cannot explain the bill or compare designs.`,
    `Debugging only the final answer. Read the output of each task to find which hand-off went wrong.`,
    `No iteration caps. An agent or a manager can loop on a hard task and burn the budget.`
  ],
  quiz: [
    { q: `In a sequential process, how does task two get the result of task one?`, options: [`The manager agent types it out again`, `It is passed on as context`, `The user pastes it in by hand`, `It is read from a vector store`], answer: 1, why: `In sequential mode each task's output is handed to the following task as context.` },
    { q: `What does the hierarchical process add to a crew?`, options: [`A database that stores every task`, `A rule that tasks run in list order`, `A manager that delegates and reviews`, `A cache that skips repeated tasks`], answer: 2, why: `Hierarchical mode puts a manager agent in charge of assigning work and checking results, at the price of extra model calls.` },
    { q: `Logs show that three of five agents only rephrase the previous output. What is the best next step?`, options: [`Add a sixth agent to review all of them`, `Switch the crew over to hierarchical mode`, `Give each agent a much longer backstory`, `Merge them and measure quality again`], answer: 3, why: `Agents that add no separate skill or check only add cost. Remove them and confirm on a test set that quality holds.` },
    { q: `Why give a task a Pydantic output model?`, options: [`The next step gets validated fields`, `The model then uses far fewer tokens`, `The task then needs no description`, `The crew then runs tasks in parallel`], answer: 0, why: `A structured, validated output stops free-text drift between agents and fails loudly when a field is missing.` },
    { q: `What is the main reason a crew costs more than a single agent?`, options: [`Longer role names in the code`, `More model calls per request`, `A larger Python package to load`, `Slower JSON parsing of results`], answer: 1, why: `Every agent runs its own loop of model calls, and a manager adds more. Calls are what you pay for.` },
    { q: `Which statement about CrewAI and LangGraph is accurate?`, options: [`CrewAI makes you define every edge by hand`, `LangGraph has no way to pause for a human`, `LangGraph makes you draw each path yourself`, `CrewAI cannot give any tools to its agents`], answer: 2, why: `LangGraph is an explicit graph of nodes and edges. CrewAI works from roles, tasks and a process that orders them.` }
  ],
  takeaways: [
    `A CrewAI agent is a role, a goal, a backstory and tools. A crew is agents plus tasks plus a process.`,
    `Sequential: tasks in order, output passed on. Hierarchical: a manager delegates and reviews, with extra calls.`,
    `Add an agent only when it brings a separate skill, tool set, permission or check.`,
    `Keep hand-offs structured and validated. Free text between agents drifts.`,
    `More agents means more calls, more waiting, harder debugging and errors that build up.`,
    `Prove the design with an ablation: quality, cost and time for one agent against the crew.`
  ],
  interview: [
    { q: `When would you use several agents and not one?`, a: `<p>When the steps need different tools or permissions, when I want an independent reviewer, when keeping each context small improves quality, or when sub-tasks can run in parallel. I confirm it with an ablation on a test set. If one agent with a structured output scores the same, I ship the single agent.</p>` },
    { q: `Explain sequential and hierarchical processes in CrewAI.`, a: `<p>Sequential runs tasks in the listed order and passes each output to the next task. It is predictable and cheaper. Hierarchical adds a manager agent that assigns tasks to workers and reviews their output. It is more flexible, but uses more model calls and can take a different path on each run.</p>` },
    { q: `How do you stop errors from building up across agents?`, a: `<p>I make every hand-off a structured, validated object, and I add a check between tasks that can reject bad output. I cap iterations, score each task on its own as well as the final answer, and keep the chain as short as the job allows.</p>` },
    { q: `How does CrewAI compare with LangGraph?`, a: `<p>CrewAI starts from roles and tasks and lets a process decide the flow, so a team demo comes together quickly. LangGraph starts from an explicit graph, so I control every path and get checkpoints and human approval pauses. I pick by how much control and audit the client needs, and I check the current docs because both change fast.</p>` }
  ],
  checklist: [
    `Write down what each agent adds that the others do not`,
    `Start with one agent and a test set, and record its score`,
    `Choose sequential unless the order truly cannot be known in advance`,
    `Define a Pydantic output model for every hand-off`,
    `Add a validation check between tasks`,
    `Set iteration caps on agents and on the manager`,
    `Log the output of each task and the token usage of each run`,
    `Run an ablation: one agent, two agents, full crew`,
    `Remove any agent that does not earn a measured gain`,
    `Check the current CrewAI docs for parameter names before handover`
  ]
};


/* ------------------------------------------------------------------ */
/* fde-n8n                                                             */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-n8n'] = {
  hook: `The model is rarely the hard part. Getting the question in, the answer out, the failure noticed and the run logged is. That glue is what a workflow tool draws for you.`,
  intro: `<p>A <span class="term">workflow automation tool</span> lets you connect systems by drawing boxes and lines instead of writing a service from scratch. Each box does one job: receive a web request, call an API, post to chat, write a row. <span class="term">n8n</span> is one such tool. It can run on the client's own servers or as a hosted cloud service, and it has ready-made boxes for AI work.</p>
<p>In an AI project, the model call is a small part. Around it you need a trigger, input checks, retrieval, a place to post the answer, logging, retries and alerts. A workflow tool gives you that glue fast, and it gives the client's own staff something they can open and read.</p>
<p>This lesson builds an <span class="term">agentic RAG</span> flow in n8n. RAG (retrieval-augmented generation) means the model answers from documents you fetch for it. "Agentic" means the model decides whether to search again, or answer, or say it does not know. We also cover what a client IT team will ask before they let the workflow near production. n8n changes often, so check its current docs for node names and features.</p>`,
  realLife: {
    title: 'The plumbing, not the appliances',
    body: `<p>In a kitchen, the appliances do the visible work: the oven, the dishwasher, the tap. But nothing works without the pipes that join them, the valves that shut things off, and the alarm that goes off when something leaks. Nobody admires plumbing, and everybody notices when it is missing. In an AI system, the model and the vector database (the store that finds documents by meaning) are the appliances. The workflow tool is the plumbing kit: pipes (connections), valves (conditions and limits) and a leak alarm (the error workflow).</p>
<p><strong>At a client site:</strong> a retailer's store-operations team wanted staff to ask questions about policy documents from inside their chat tool. The forward deployed engineer built the flow in n8n in two days: a webhook (a URL that starts the flow when it is called), an agent with a document search tool, a chat post and a log table. The demo went well. Then the client's IT team asked five questions that had nothing to do with AI. Where does this run? Who holds the keys? What does it send outside our network? What happens when it fails at 2 a.m.? How do we change it safely after you leave? The answers to those questions shaped the final design more than the choice of model did, and they became the runbook in the third code block.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>The words n8n uses</h4>
<table><thead><tr><th>Word</th><th>Meaning</th></tr></thead><tbody>
<tr><td><span class="term">Workflow</span></td><td>The whole drawing: boxes joined by lines.</td></tr>
<tr><td><span class="term">Node</span></td><td>One box. It does one job, such as "send a chat message".</td></tr>
<tr><td><span class="term">Trigger</span></td><td>The first node. It starts a run.</td></tr>
<tr><td><span class="term">Expression</span></td><td>A small formula inside a field that pulls data from an earlier node.</td></tr>
<tr><td><span class="term">Credential</span></td><td>A saved login or API key, stored apart from the workflow.</td></tr>
<tr><td><span class="term">Execution</span></td><td>One run of the workflow, with its data and its result.</td></tr>
<tr><td><span class="term">Error workflow</span></td><td>A second workflow that runs when the first one fails, for example to send an alert.</td></tr>
</tbody></table>
<h4>Three kinds of trigger</h4>
<ul>
<li><strong>Webhook:</strong> the workflow gets a URL. A run starts when another system sends a web request to it.</li>
<li><strong>Schedule:</strong> a run starts at set times, such as every morning at 7.</li>
<li><strong>App event:</strong> a run starts when something happens in an app, such as a new message or a new form entry.</li>
</ul>
<h4>How data moves</h4>
<p>Each node receives a list of items (small JSON objects), does its job, and passes items on. An expression such as <code>{{ $json.question }}</code> means "the <code>question</code> field of the item coming in".</p>
<h4>Where it runs</h4>
<div class="compare"><div><h5>Self-hosted</h5><p>The client runs n8n on their own servers. Data stays inside their network. Their team must patch it, back it up and watch it.</p></div><div><h5>Cloud</h5><p>The vendor hosts it. Nothing to install or patch. But workflow data passes through a service outside the client's network, which needs approval.</p></div></div>
<div class="callout tip">The client decides between self-hosted and cloud, not you. Ask in week one, because the answer changes what data the workflow may touch.</div>
<h4>Plain RAG and agentic RAG</h4>
<p>Plain RAG always does the same thing: search once, then answer. Agentic RAG lets the model look at what the search returned and choose: answer now, search again with better words, or say "I do not know".</p>` },
    { name: 'Intermediate', body: `<h4>The AI nodes</h4>
<ul>
<li><strong>LLM call:</strong> one prompt in, one answer out. Use it for fixed steps such as "summarise this ticket".</li>
<li><strong>Agent:</strong> a model in a loop that can use tools. Smaller nodes plug into it: a chat model, a memory, and one or more tools.</li>
<li><strong>Vector store:</strong> stores document chunks and finds the ones closest in meaning to a query. It can be offered to the agent as a tool.</li>
<li><strong>Memory:</strong> keeps recent turns so a follow-up question makes sense.</li>
</ul>
<h4>Building the agentic RAG flow</h4>
<ol>
<li><strong>Trigger:</strong> a webhook receives the question and the user id.</li>
<li><strong>Check the input:</strong> reject empty or very long questions before spending tokens.</li>
<li><strong>Agent with a search tool:</strong> the system message says "answer only from the search tool". The agent searches the vector store.</li>
<li><strong>Decide:</strong> if the chunks answer the question, write the answer with sources. If not, search again with different words. A cap on iterations ends the loop.</li>
<li><strong>Post to chat:</strong> send the answer, or a clear "I do not know, ask the policy team".</li>
<li><strong>Log:</strong> write the execution id, sources used, token count and status to a table.</li>
<li><strong>Error workflow:</strong> on any failure, alert the owning team.</li>
</ol>
<h4>When the canvas is not enough</h4>
<p>Some logic is awkward to draw: scoring chunks, complex parsing, anything you want unit tests for. Put that in a small Python service and call it from an HTTP Request node. The second code block is such a service.</p>
<table><thead><tr><th>Use n8n when</th><th>Use code when</th></tr></thead><tbody>
<tr><td>The work is mostly connecting systems</td><td>The work is mostly logic</td></tr>
<tr><td>Client staff will maintain it</td><td>Engineers will maintain it</td></tr>
<tr><td>Volume is modest</td><td>Volume or latency targets are strict</td></tr>
<tr><td>You need it this week</td><td>You need tests, types and code review on every line</td></tr>
</tbody></table>
<div class="callout warn">A long agent run can outlast the caller's patience. For chat, reply at once with "working on it" and post the answer when it is ready.</div>
<div class="callout idea">Most real projects use both: n8n for triggers, routing and alerts, and code for the parts that need tests.</div>` },
    { name: 'Expert', body: `<h4>Versioning</h4>
<p>A workflow is saved as JSON. Export it and commit it to Git so every change has an author, a date and a diff. Keep separate dev, test and prod instances with separate credentials. Exports carry credential names and ids, not the secret values, but headers pasted into HTTP nodes can leak. Read the file before you share it. Built-in source control and environment features depend on the n8n plan. Check the current docs.</p>
<h4>Testing</h4>
<ul>
<li>Keep a fixed set of test questions with expected sources. A script posts each one to the test webhook and compares.</li>
<li>Test the unhappy paths: vector store down, model timeout, empty search results, a question that tries to give the agent new instructions.</li>
<li>Run the set before every promotion (moving a version from test to prod).</li>
</ul>
<div class="callout warn">Test with made-up questions and documents unless the client has approved that environment for real data.</div>
<h4>Secrets</h4>
<p>Keys belong in the credential store, never in a node field or a code node. n8n encrypts stored credentials with an instance encryption key. If that key is lost, a restored backup cannot read them, so it must be backed up. Use keys with the least access that works, one set per environment.</p>
<h4>Failure modes at scale</h4>
<ul>
<li><strong>Duplicate actions.</strong> A retried webhook posts the answer twice. Carry a request id and skip ones you have seen.</li>
<li><strong>Execution data.</strong> Saved runs contain questions and answers, which may be personal data. Set pruning (automatic deletion of old runs) and a retention period.</li>
<li><strong>Load.</strong> One process has limits. n8n offers a queue mode with worker processes. Size it with a load test, not a guess.</li>
<li><strong>Agent loops.</strong> Cap iterations, and alert when runs often hit the cap.</li>
<li><strong>Silent drift.</strong> Someone edits prod on the canvas. Compare prod with Git on a schedule.</li>
</ul>
<h4>What client IT will ask</h4>
<p>Where it is hosted and who patches it. Which outside hosts it calls. How users log in and who may edit. How it is backed up and restored. How it is monitored. And the licence: n8n describes its licence as fair-code, which is source-available with limits on some commercial use. It is not a standard open-source licence. This is general information, not legal advice. The client's counsel or compliance team should read the current terms.</p>
<h4>In front of the client</h4>
<p>The question behind all the others is: <strong>"Who fixes this at 2 a.m. when you are gone?"</strong> Bring a runbook, a data-flow diagram that lists every outside host and what is sent to it, and the result of a failure drill: stop the vector store and show the alert arriving. Bring numbers from the pilot: the share of executions that succeeded, the time within which 95% of answers arrive, cost per answered question, and the share of "I do not know" answers. A client who sees the failure path work will trust the happy path.</p>` }
  ],
  flow: {
    title: 'An agentic RAG run in n8n',
    steps: [
      { title: 'Trigger', desc: 'A webhook receives the question from the chat tool and starts an execution.' },
      { title: 'Check input', desc: 'Empty or over-long questions are rejected before any model call.' },
      { title: 'Retrieve', desc: 'The agent calls its search tool. The vector store returns the closest document chunks.' },
      { title: 'Agent decides', desc: 'Good enough? Answer with sources. Not enough? Search again with new words. Out of tries? Say "I do not know".' },
      { title: 'Post to chat', desc: 'The answer and its sources are posted in the channel where the question came from.' },
      { title: 'Log', desc: 'Execution id, sources, token count and status are written to a table for later review.' },
      { title: 'On failure', desc: 'If any node fails, the error workflow runs and alerts the owning team.' }
    ]
  },
  code: [
    { lang: 'json', title: 'Shape of an n8n-style workflow (a simplified sketch, not a real export)', code: `{
  "_note": "Simplified sketch, for reading only. A real export has more fields and longer node type names. Build on the canvas, then export.",
  "name": "Policy Q&A - agentic RAG",
  "nodes": [
    {
      "name": "Question Webhook",
      "type": "webhook",
      "parameters": { "httpMethod": "POST", "path": "policy-question" }
    },
    {
      "name": "Policy Agent",
      "type": "aiAgent",
      "parameters": {
        "prompt": "={{ $json.body.question }}",
        "systemMessage": "Answer only from the policy search tool. If results fall short, search again with new words. If still unsure, say you do not know.",
        "maxIterations": 4
      }
    },
    {
      "name": "Chat Model",
      "type": "chatModel",
      "parameters": { "model": "your-model-name" },
      "credentials": { "llmApi": { "name": "LLM key - prod" } }
    },
    {
      "name": "Policy Search",
      "type": "vectorStoreTool",
      "parameters": { "description": "Search the store policy documents.", "topK": 4 },
      "credentials": { "vectorDbApi": { "name": "Vector DB - prod" } }
    },
    {
      "name": "Post Answer",
      "type": "chatPost",
      "parameters": { "channel": "#store-ops-help", "text": "={{ $json.output }}" },
      "credentials": { "chatApi": { "name": "Chat bot - prod" } }
    },
    {
      "name": "Log Run",
      "type": "databaseInsert",
      "parameters": { "table": "rag_runs", "columns": "execution_id, asked_at, sources, tokens, status" }
    }
  ],
  "connections": {
    "Question Webhook": { "main": [[{ "node": "Policy Agent", "type": "main", "index": 0 }]] },
    "Chat Model": { "ai_languageModel": [[{ "node": "Policy Agent", "type": "ai_languageModel", "index": 0 }]] },
    "Policy Search": { "ai_tool": [[{ "node": "Policy Agent", "type": "ai_tool", "index": 0 }]] },
    "Policy Agent": { "main": [[{ "node": "Post Answer", "type": "main", "index": 0 }]] },
    "Post Answer": { "main": [[{ "node": "Log Run", "type": "main", "index": 0 }]] }
  },
  "settings": { "errorWorkflow": "Alert on failed run" }
}` },
    { lang: 'python', title: 'A FastAPI service that an n8n HTTP Request node can call', code: `# A small Python service that an n8n HTTP Request node can call.
# It does the part that is awkward on a canvas: grading retrieved chunks.
# pip install fastapi uvicorn        Run: uvicorn receiver:app --port 8000
import hmac
import logging
import os

from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Chunk grader for n8n")
logging.basicConfig(level=logging.INFO)         # without this, INFO lines are not shown
log = logging.getLogger("grader")
SHARED_SECRET = os.environ["GRADER_API_KEY"]    # the same value lives in an n8n credential

class GradeRequest(BaseModel):
    run_id: str = Field(min_length=1, max_length=64)        # n8n execution id, for tracing
    question: str = Field(min_length=1, max_length=2000)
    chunks: list[str] = Field(default_factory=list, max_length=20)

class GradeResponse(BaseModel):
    run_id: str
    enough_context: bool
    best_chunks: list[str]

def score(question: str, chunk: str) -> float:
    """Toy relevance score: the share of the question's longer words found in the chunk."""
    words = {w for w in question.lower().split() if len(w) > 3}
    if not words:
        return 0.0
    return sum(1 for w in words if w in chunk.lower()) / len(words)

@app.get("/health")
def health() -> dict:
    return {"status": "ok"}             # for the client's monitoring to poll

@app.post("/grade", response_model=GradeResponse)
def grade(body: GradeRequest, x_api_key: str = Header(default="")) -> GradeResponse:
    # Compare secrets in constant time. Reject before doing any work.
    # An empty key is always refused, even if the secret was set to "" by mistake.
    if not x_api_key or not hmac.compare_digest(x_api_key.encode(), SHARED_SECRET.encode()):
        raise HTTPException(status_code=401, detail="bad or missing API key")
    good = [c for c in body.chunks if score(body.question, c) >= 0.5]
    good.sort(key=lambda c: score(body.question, c), reverse=True)
    # Log ids and counts, never the question text: it may hold personal data.
    log.info("run=%s chunks=%d good=%d", body.run_id, len(body.chunks), len(good))
    return GradeResponse(run_id=body.run_id, enough_context=bool(good), best_chunks=good[:3])` },
    { lang: 'text', title: 'Runbook for handing the workflow to the client', code: `RUNBOOK: Policy Q&A workflow (n8n)            Version: 1.3   Owner: Store Ops IT
==========================================================================
1. WHAT IT DOES
   Staff post a question to a webhook. An AI agent searches the policy
   documents (vector store), may search again, then answers in the
   #store-ops-help channel. Every run is logged to the rag_runs table.

2. WHERE IT RUNS
   n8n instance:  <client URL>   (self-hosted / cloud: state which)
   Environments:  dev -> test -> prod. Changes are made in dev only.
   Workflow file: <git repo>/workflows/policy-qa.json   (exported JSON)

3. WHAT IT TALKS TO (every outside host, for the firewall team)
   - LLM provider API      sends: question + retrieved text    credential: "LLM key - prod"
   - Vector database       sends: search query                 credential: "Vector DB - prod"
   - Chat tool             sends: the answer                   credential: "Chat bot - prod"
   - Grader service        sends: question + chunks            credential: "Grader key - prod"
   No customer personal data should appear in questions. See section 7.

4. SECRETS
   All keys live in the n8n credential store. None are in nodes or in git.
   Key owner and rotation date: <name>, <date>. Rotate on staff change.
   The instance encryption key is backed up by: <team>. Without it,
   stored credentials cannot be read after a restore.

5. HOW TO TELL IT IS HEALTHY
   - Executions list: failed runs in the last 24 h should be near zero.
   - Alert: the error workflow posts to #it-alerts on any failed run.
   - Weekly: review share of "I do not know" answers and cost per answer.

6. WHEN IT FAILS
   Symptom                         First check                  Then
   No answer in chat               Executions list for errors   Re-run the failed execution
   "I do not know" for everything  Vector DB reachable?         Check last document load
   Slow answers                    LLM provider status          Lower max iterations to 2
   Wrong answers                   Open the run, read sources   Report to owner with run id
   Turn it off: set the workflow to inactive. Staff see a fixed message.

7. LIMITS AND RULES
   Max agent iterations: 4.   Max question length: 2000 characters.
   Run data is kept for <N> days, then pruned.
   Do not paste customer names, card numbers or health details.

8. HOW TO CHANGE IT
   Edit in dev -> run the 30 test questions -> export JSON -> pull request
   -> review by a second person -> import to test -> import to prod.
   Roll back: import the previous JSON version from git.

9. CONTACTS
   Business owner: <name>   Technical owner: <name>   Vendor support: <link>` }
  ],
  pitfalls: [
    `Pasting an API key into a node field or a code node. Use the credential store so the key is encrypted and stays out of exports.`,
    `Editing the production workflow directly on the canvas. Change dev, test, export to Git, then promote.`,
    `No error workflow. A failed run that alerts nobody is found by the users first, which costs trust.`,
    `Letting the agent search without a cap. Set a maximum number of iterations and a clear "I do not know" answer.`,
    `Forcing complex logic onto the canvas. Move it to a small tested service and call it over HTTP.`,
    `Forgetting that saved executions hold user questions. Set pruning and agree retention with the client.`
  ],
  quiz: [
    { q: `What starts a run of an n8n workflow?`, options: [`A credential being saved`, `A trigger node firing`, `An expression being typed`, `An error workflow ending`], answer: 1, why: `Every workflow begins with a trigger: a webhook call, a schedule, or an event in an app.` },
    { q: `What makes a RAG flow "agentic"?`, options: [`The documents are split into small chunks`, `The answer is posted into a chat channel`, `The model decides whether to search again`, `The vector store runs on a separate host`], answer: 2, why: `In agentic RAG the model looks at what was retrieved and chooses to answer, search again or say it does not know.` },
    { q: `Where should the LLM API key for the workflow live?`, options: [`In a code node, as a constant`, `In the webhook URL, as a query`, `In the exported workflow JSON`, `In the n8n credential store`], answer: 3, why: `The credential store encrypts secrets and keeps them out of node fields and out of exported files.` },
    { q: `A long agent run makes the webhook caller time out. What is the best fix?`, options: [`Reply at once and post the answer later`, `Raise the agent's limit on iterations`, `Remove the error workflow setting`, `Send the same request three times`], answer: 0, why: `Acknowledge fast, then deliver the result when it is ready. More iterations or blind retries make the wait and the duplicates worse.` },
    { q: `Which job is a better fit for code than for the n8n canvas?`, options: [`Posting one message to a chat tool`, `Complex logic that needs unit tests`, `Running a simple job every morning`, `Copying a new form entry to a sheet`], answer: 1, why: `Connecting systems is what the canvas is good at. Heavy logic is easier to test, review and maintain as code.` },
    { q: `Someone exports a workflow to share it. What should they check first?`, options: [`That node positions look tidy`, `That the file name has a date`, `That no secrets sit in node fields`, `That every node has a long name`], answer: 2, why: `Exports leave out stored credential values, but keys or headers typed straight into a node are included in the file.` }
  ],
  takeaways: [
    `A workflow tool is the glue around the model: trigger, checks, retrieval, posting, logging and alerts.`,
    `n8n basics: triggers start runs, nodes do one job, expressions pass data, credentials hold secrets.`,
    `Agentic RAG lets the model search again or say "I do not know", inside a cap on iterations.`,
    `Use the canvas to connect systems. Use code for logic that needs tests, and call it over HTTP.`,
    `Treat a workflow like code: export to Git, test in a separate environment, promote on purpose.`,
    `The handover is a runbook: where it runs, what it calls, how to tell it is healthy and who fixes it.`
  ],
  interview: [
    { q: `When would you build an AI feature in n8n and when in code?`, a: `<p>I use n8n when the work is mostly connecting systems, the volume is modest, and the client's own staff need to read and maintain it. I use code when the work is mostly logic, when I need unit tests and strict latency, or when scale is high. Often I use both: n8n for triggers, routing and alerts, and a small service for the hard logic.</p>` },
    { q: `Describe an agentic RAG flow.`, a: `<p>A trigger receives the question. An agent with a search tool queries the vector store. The agent reads the chunks and decides: answer with sources, search again with different words, or say it does not know. A cap on iterations bounds the loop. The answer is posted, the run is logged, and an error workflow alerts on failure.</p>` },
    { q: `How do you manage secrets and environments in a workflow tool?`, a: `<p>Secrets live only in the credential store, with least-privilege keys per environment. The instance encryption key is backed up. I keep dev, test and prod apart, export workflows to Git, check exports for stray secrets, and promote through a reviewed pull request and a test run.</p>` },
    { q: `What will a client IT team ask before approving it?`, a: `<p>Where it is hosted and who patches it, which outside hosts it calls and what data goes to them, how access is controlled, how it is backed up and monitored, what the licence allows, and who owns it after I leave. I answer with a runbook, a data-flow diagram and the result of a failure drill.</p>` }
  ],
  checklist: [
    `Ask the client whether n8n will be self-hosted or cloud before designing data flows`,
    `List every outside host the workflow calls and what is sent to each`,
    `Store every key in the credential store, one set per environment`,
    `Cap agent iterations and define the "I do not know" answer`,
    `Attach an error workflow that alerts the owning team`,
    `Log execution id, sources, tokens and status for every run`,
    `Export the workflow to Git and check the file for secrets`,
    `Run the test question set before each promotion to prod`,
    `Set pruning and retention for saved execution data`,
    `Write the runbook and walk the client's on-call person through a failure drill`
  ]
};

