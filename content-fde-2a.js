// NexLearn content — Forward Deployed Engineering, section: Backend & API Engineering (file 2a)
// Lessons: fde-python-core, fde-python-oop, fde-python-typing, fde-python-testing, fde-python-logging
window.CONTENT = window.CONTENT || {};

/* ------------------------------------------------------------------ */
/* fde-python-core — Core Python, File Handling & JSON                 */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-python-core'] = {
  hook: `Most client AI work starts with a messy export file, not a model. Python lets you read it, clean it and write tidy JSON in about twenty lines.`,
  intro: `<p><span class="term">Python</span> is the main language of AI work. Model SDKs (the code kits that providers ship), data tools and evaluation tools almost always appear in Python first. As a forward deployed engineer you will write Python on day one at a client: to open the file they sent you, to reshape it, and to feed it into a model.</p>
<p>This lesson covers the core of the language. You will learn how to store values in <span class="term">variables</span> (names that point at values), the four built-in containers (list, tuple, dict, set), how to cut pieces out of them with <span class="term">slicing</span>, how to write functions, and how to split code across files with imports.</p>
<p>Then you will do the job that fills most of a first week on site: reading and writing files, and working with <span class="term">JSON</span>, the text format that almost every API and model uses to pass data around. You will also meet <span class="term">JSON Lines</span>, a simple "one record per line" file format that AI pipelines love.</p>
<p>If you write C#, most ideas here are already in your head. The spelling is different, and a few things will surprise you. We call those out with "Coming from C#?" notes and a full section on the classic gotchas.</p>`,
  realLife: {
    title: 'Name tags on jars, and 40,000 claim notes',
    body: `<p><strong>The analogy.</strong> Picture a kitchen shelf full of jars. In Python a variable is not a jar. It is a <em>name tag</em> tied to a jar. You can tie two tags to the same jar. If you add sugar through the tag called <code>a</code>, the person who looks through the tag called <code>b</code> sees the sugar too, because there is only one jar. Most "why did my data change?" bugs in Python come from forgetting this picture.</p>
<p><strong>At a client site.</strong> An insurer gives you an export of 40,000 claim notes, with permission to use them for a proof of concept. It is one file with one JSON object per line. Some lines are empty, some claims appear twice, and a few are cut off in the middle. Before any model sees this data, you write a short Python script: open the file, read it line by line, skip the broken lines, drop the repeats with a set of claim ids, and write a clean file. You also print three numbers: lines read, lines skipped, lines written. The client's data owner asks "how many did you drop, and why?" and you can answer in one sentence. That small script, and that answer, is what earns trust in week one.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Variables: names that point at values</h4>
<p>You make a variable by writing a name, an equals sign and a value: <code>tickets = 42</code>. There is no type keyword. The value decides the type. The same name can later point at a different kind of value, which is why Python is called a <span class="term">dynamically typed</span> language.</p>
<table><thead><tr><th>Type</th><th>Example</th><th>What it is</th></tr></thead><tbody>
<tr><td><code>str</code></td><td><code>"open"</code></td><td>Text. Single or double quotes both work.</td></tr>
<tr><td><code>int</code></td><td><code>42</code></td><td>A whole number of any size.</td></tr>
<tr><td><code>float</code></td><td><code>7.5</code></td><td>A number with a decimal point.</td></tr>
<tr><td><code>bool</code></td><td><code>True</code>, <code>False</code></td><td>Yes or no. Note the capital letter.</td></tr>
<tr><td><code>None</code></td><td><code>None</code></td><td>"No value here". Like <code>null</code>.</td></tr>
</tbody></table>
<h4>f-strings: values inside text</h4>
<p>Put the letter <code>f</code> before a string, and anything inside curly braces is replaced by its value: <code>f"{name} has {count} tickets"</code>. You can format too: <code>{price:.2f}</code> shows two decimal places. You will build every prompt this way.</p>
<h4>The four containers</h4>
<table><thead><tr><th>Container</th><th>Looks like</th><th>Use it when</th></tr></thead><tbody>
<tr><td><span class="term">list</span></td><td><code>[1, 2, 3]</code></td><td>Order matters and the items will change.</td></tr>
<tr><td><span class="term">tuple</span></td><td><code>("page", 3)</code></td><td>A small fixed group that must not change.</td></tr>
<tr><td><span class="term">dict</span></td><td><code>{"id": 7}</code></td><td>You look things up by a key. This is the shape of JSON.</td></tr>
<tr><td><span class="term">set</span></td><td><code>{"a", "b"}</code></td><td>You need "no repeats" or a fast "have I seen this?" check.</td></tr>
</tbody></table>
<h4>Indentation is the grammar</h4>
<p>Python has no curly braces around blocks. A colon starts a block, and the lines that belong to it are pushed in by four spaces. Where a line sits decides when it runs.</p>
<pre>for ticket in tickets:
    print(ticket)      # inside the loop: runs for every ticket
print("done")          # outside the loop: runs once</pre>
<div class="callout warn">Never mix tabs and spaces. Set your editor to insert four spaces when you press Tab. An <code>IndentationError</code> almost always means one line is pushed in by a different amount than its neighbours.</div>
<h4>Coming from C#?</h4>
<table><thead><tr><th>C#</th><th>Python</th></tr></thead><tbody>
<tr><td><code>var count = 5;</code></td><td><code>count = 5</code> (no <code>var</code>, no semicolon)</td></tr>
<tr><td><code>$"Hi {name}"</code></td><td><code>f"Hi {name}"</code></td></tr>
<tr><td><code>List&lt;int&gt;</code></td><td><code>list</code>, written <code>[1, 2, 3]</code></td></tr>
<tr><td><code>Dictionary&lt;string, int&gt;</code></td><td><code>dict</code>, written <code>{"a": 1}</code></td></tr>
<tr><td><code>HashSet&lt;string&gt;</code></td><td><code>set</code>, written <code>{"a", "b"}</code></td></tr>
<tr><td><code>null</code>, <code>true</code>, <code>false</code></td><td><code>None</code>, <code>True</code>, <code>False</code></td></tr>
<tr><td><code>&amp;&amp;</code>, <code>||</code>, <code>!</code></td><td><code>and</code>, <code>or</code>, <code>not</code></td></tr>
<tr><td><code>{ ... }</code> blocks</td><td>A colon, then indented lines</td></tr>
<tr><td><code>foreach (var x in xs)</code></td><td><code>for x in xs:</code></td></tr>
<tr><td><code>xs.Where(...).Select(...)</code></td><td>A comprehension: <code>[f(x) for x in xs if ok(x)]</code></td></tr>
<tr><td><code>using (var f = ...)</code></td><td><code>with open(...) as f:</code></td></tr>
<tr><td><code>JsonSerializer.Deserialize</code></td><td><code>json.loads</code></td></tr>
<tr><td><code>PascalCase</code> method names</td><td><code>snake_case</code> function names</td></tr>
</tbody></table>` },
    { name: 'Intermediate', body: `<h4>Slicing: cut out a piece</h4>
<p>A <span class="term">slice</span> takes part of a list or string: <code>items[start:stop]</code>. Counting starts at 0, and the <code>stop</code> position is <em>not</em> included. So <code>items[1:3]</code> gives items 1 and 2. Leave a side empty to mean "from the start" or "to the end". Negative numbers count from the back: <code>items[-1]</code> is the last item and <code>items[-2:]</code> is the last two. A slice always makes a new list, so the original is untouched.</p>
<h4>Comprehensions: a loop in one line</h4>
<p>A <span class="term">comprehension</span> builds a new container from an old one. Read it as "give me <em>this</em>, for each item, if it passes the test": <code>[t["id"] for t in tickets if t["status"] == "open"]</code>. Curly braces with a colon build a dict, and curly braces without a colon build a set. If a comprehension needs two <code>for</code> parts and an <code>if</code>, write a normal loop. The reader matters more than the line count.</p>
<h4>Functions</h4>
<p>Define a function with <code>def</code>. Parameters can have default values, and the caller can pass them by name (a <span class="term">keyword argument</span>): <code>summarize(scores, top=2)</code>. A function can return several values separated by commas. Python packs them into a tuple and the caller unpacks them: <code>avg, best = summarize(scores)</code>. The first string inside a function is its <span class="term">docstring</span>, the help text that editors show.</p>
<h4>Modules and imports</h4>
<p>Every <code>.py</code> file is a <span class="term">module</span>. A folder of modules is a <span class="term">package</span>. You bring code in with <code>import json</code> (then write <code>json.loads</code>) or <code>from pathlib import Path</code> (then write just <code>Path</code>). The line <code>if __name__ == "__main__":</code> means "run this part only when the file is started directly, not when another file imports it". Keep each project in its own <span class="term">virtual environment</span> (a private folder of installed packages, made with <code>python -m venv .venv</code>) so two client projects never fight over library versions.</p>
<h4>Files: pathlib and with</h4>
<p><code>Path</code> from the <code>pathlib</code> module is an object for a file path. Join parts with a slash: <code>Path("data") / "claims.jsonl"</code>. Open files inside a <code>with</code> block. When the block ends, Python closes the file for you, even if an error happened inside. Modes are <code>"r"</code> read (the default), <code>"w"</code> write and wipe, and <code>"a"</code> append to the end.</p>
<div class="callout warn">Always pass <code>encoding="utf-8"</code> when you open a text file. Without it, Python may pick an encoding based on the machine it runs on. A script that works on your laptop can then scramble accented names on the client's Windows server.</div>
<h4>JSON in four functions</h4>
<table><thead><tr><th>Function</th><th>Direction</th></tr></thead><tbody>
<tr><td><code>json.loads(text)</code></td><td>String to Python object ("s" means string)</td></tr>
<tr><td><code>json.dumps(obj)</code></td><td>Python object to string</td></tr>
<tr><td><code>json.load(file)</code></td><td>Open file to Python object</td></tr>
<tr><td><code>json.dump(obj, file)</code></td><td>Python object to open file</td></tr>
</tbody></table>
<p>A JSON object becomes a <code>dict</code>, an array becomes a <code>list</code>, <code>true</code> becomes <code>True</code> and <code>null</code> becomes <code>None</code>.</p>
<h4>JSON Lines</h4>
<p>A <span class="term">JSON Lines</span> file (<code>.jsonl</code>) holds one complete JSON object on each line. You can add a record by appending one line, and you can read a huge file one line at a time. Training data, evaluation sets and batch model jobs commonly use this format.</p>` },
    { name: 'Expert', body: `<h4>Names, objects and the copy trap</h4>
<p>Every value in Python is an object, and a variable is a reference to it. <code>b = a</code> never copies data. It ties a second name to the same object. This is harmless for <span class="term">immutable</span> objects (ones that cannot change: <code>str</code>, <code>int</code>, <code>tuple</code>) and risky for <span class="term">mutable</span> ones (<code>list</code>, <code>dict</code>, <code>set</code>). Function arguments work the same way: the function receives the same object, so appending to a list parameter changes the caller's list.</p>
<ul>
<li><code>a.copy()</code> or <code>a[:]</code> makes a <span class="term">shallow copy</span>: a new outer container whose inner objects are still shared.</li>
<li><code>copy.deepcopy(a)</code> copies everything, all the way down.</li>
<li><code>==</code> asks "same value?". <code>is</code> asks "same object?". Use <code>is</code> only for <code>None</code>.</li>
</ul>
<h4>Why mutable defaults bite</h4>
<p>A default value is created once, when the <code>def</code> line runs, not on each call. So <code>def add(item, bucket=[])</code> has one list for the whole life of the program. In a long-running service this means data from one customer's request can show up in the next customer's request. The fix is always the same: default to <code>None</code> and create the list inside the function.</p>
<h4>Truthiness</h4>
<p>In an <code>if</code>, these count as false: <code>None</code>, <code>False</code>, <code>0</code>, <code>0.0</code>, <code>""</code> and any empty container. Everything else is true, including the string <code>"0"</code>. So <code>if not count:</code> treats a real zero like a missing value. When zero or an empty string is a valid answer, test <code>if count is None:</code> instead.</p>
<h4>Files and JSON at scale</h4>
<table><thead><tr><th>Problem</th><th>What goes wrong</th><th>What to do</th></tr></thead><tbody>
<tr><td>Huge file</td><td><code>read()</code> or <code>json.load</code> pulls it all into memory</td><td>Loop over the file line by line; prefer JSON Lines</td></tr>
<tr><td>Crash mid-write</td><td>A half-written file that looks finished</td><td>Write to a temp file, then rename it with <code>os.replace</code></td></tr>
<tr><td>Types JSON lacks</td><td><code>json.dumps</code> raises <code>TypeError</code> on a date, set or <code>Decimal</code></td><td>Convert first, or pass <code>default=str</code></td></tr>
<tr><td>Round trip changes data</td><td>Tuples come back as lists; dict keys come back as strings</td><td>Do not rely on those types surviving</td></tr>
<tr><td>Money as <code>float</code></td><td><code>0.1 + 0.2</code> is not exactly <code>0.3</code></td><td>Use whole cents or <code>decimal.Decimal</code></td></tr>
<tr><td>Slow lookups</td><td><code>x in big_list</code> scans every item</td><td>Use a set or dict for "have I seen it?"</td></tr>
</tbody></table>
<div class="callout idea">A JSON Lines file that was cut off loses at most its last line. A cut-off JSON array is one broken document. That is why long jobs write JSON Lines.</div>
<h4>In front of the client</h4>
<p>The question you will hear from a .NET or Java shop: <em>"Why are you bringing Python into our estate?"</em> A fair answer: the model SDKs, evaluation tools and data libraries arrive in Python first, so the AI part moves faster there. You keep it at the edge, as a small service or job with a clear JSON contract, and their core systems stay in the language their team knows.</p>
<p>The second question: <em>"What did your script do to our data?"</em> Bring evidence, not adjectives: the counts of rows read, skipped and written; a file of the rejected rows with a reason for each; and proof that running the script twice gives the same output. A data owner trusts a number they can check far more than a promise that the data is clean.</p>` }
  ],
  flow: {
    title: 'From a client export to clean JSON Lines',
    steps: [
      { title: 'Open safely', desc: 'Build the path with pathlib and open the file in a with block, with encoding set to utf-8.' },
      { title: 'Read line by line', desc: 'Loop over the file object. Only one line is in memory at a time, so file size does not matter.' },
      { title: 'Parse', desc: 'Turn each line into a dict with json.loads. Catch the error for broken lines and count them.' },
      { title: 'Clean', desc: 'Strip spaces from strings. Use .get with a default for keys that may be missing.' },
      { title: 'Deduplicate', desc: 'Keep a set of ids you have seen. Skip a record if its id is already in the set.' },
      { title: 'Reshape', desc: 'Build the output dict with only the fields the next step needs, using clear key names.' },
      { title: 'Write', desc: 'Append one json.dumps line per record to the output file, and rejected rows to a second file.' },
      { title: 'Report', desc: 'Print rows read, skipped and written. These three numbers are what you show the data owner.' }
    ]
  },
  code: [
    { lang: 'python', title: 'A tour of core Python: types, containers, slicing, comprehensions, functions', code: `# tour.py -- run with: python tour.py   (standard library only)

# --- Variables: no type keyword. The value decides the type.
client = "demo-bank"           # str
tickets = 42                   # int
avg_minutes = 7.5              # float
is_live = True                 # bool
owner = None                   # "no value", like null in C#

# --- f-strings: put values inside text with {}
print(f"{client.upper()} has {tickets} tickets, avg {avg_minutes:.1f} min")
# DEMO-BANK has 42 tickets, avg 7.5 min

# --- List: ordered, changeable. Like List<T>.
scores = [72, 95, 88, 61, 79]
scores.append(90)
print(scores[0], scores[-1])              # 72 90   (-1 means the last item)
print(scores[1:3])                        # [95, 88]  start at 1, stop BEFORE 3
print(scores[:2], scores[-2:])            # [72, 95] [79, 90]

# --- Tuple: ordered, cannot change. Good for fixed pairs.
point = ("page", 3)
kind, number = point                      # unpacking: two names in one line

# --- Dict: key -> value. Like Dictionary<K, V>.
ticket = {"id": 101, "status": "open", "tags": ["billing"]}
ticket["priority"] = "high"               # add or replace a key
print(ticket.get("owner", "unassigned"))  # unassigned  (no KeyError)
for key, value in ticket.items():
    print(key, "=", value)

# --- Set: no duplicates, fast "is it in here?" checks. Like HashSet<T>.
seen = {"a@x.test", "b@x.test"}
seen.add("a@x.test")                      # already there, nothing happens
print(len(seen), "b@x.test" in seen)      # 2 True

# --- Comprehensions: build a list, dict or set in one readable line
passed = [s for s in scores if s >= 75]               # like LINQ Where
doubled = [s * 2 for s in scores]                     # like LINQ Select
length_by_word = {w: len(w) for w in ["rag", "agent"]}
print(passed)                             # [95, 88, 79, 90]
print(length_by_word)                     # {'rag': 3, 'agent': 5}


# --- Functions: def, default values, keyword arguments, two return values
def summarize(values, top=3):
    """Return the average and the top N values."""
    average = sum(values) / len(values)
    return round(average, 1), sorted(values, reverse=True)[:top]


avg, best = summarize(scores, top=2)      # the tuple is unpacked into two names
print(avg, best)                          # 80.8 [95, 90]` },
    { lang: 'python', title: 'Files and JSON: pathlib, with-blocks, load/dump and JSON Lines', code: `# files_json.py -- standard library only
import json                      # import a whole module
import tempfile
from pathlib import Path         # import one name from a module


def main() -> None:
    # A temp folder, so this example never touches your real files.
    work = Path(tempfile.mkdtemp())
    notes = work / "notes.txt"   # the / operator joins path parts

    # --- Text files. "with" closes the file for you, even after an error.
    with notes.open("w", encoding="utf-8") as f:
        f.write("first line\\n")
        f.write("second line\\n")

    with notes.open(encoding="utf-8") as f:      # default mode is "r" (read)
        for line in f:                           # one line at a time
            print(line.strip())

    print(notes.read_text(encoding="utf-8").splitlines())   # small file: one call
    # ['first line', 'second line']

    # --- JSON: Python dict/list <-> text
    config = {"model": "your-model-name", "max_tokens": 500, "tags": ["poc"]}
    config_path = work / "config.json"
    with config_path.open("w", encoding="utf-8") as f:
        json.dump(config, f, indent=2)           # dump  -> writes to a file

    with config_path.open(encoding="utf-8") as f:
        loaded = json.load(f)                    # load  -> reads from a file
    print(loaded["max_tokens"] + 1)              # 501  (a real int, not text)

    text = json.dumps({"ok": True, "owner": None})   # dumps -> returns a string
    print(text)                                  # {"ok": true, "owner": null}
    print(json.loads(text))                      # {'ok': True, 'owner': None}

    # --- JSON Lines (.jsonl): one JSON object per line. Easy to append and stream.
    rows = [{"id": 1, "q": "reset password"}, {"id": 2, "q": "close account"}]
    log_path = work / "questions.jsonl"
    with log_path.open("a", encoding="utf-8") as f:      # "a" = append
        for row in rows:
            f.write(json.dumps(row) + "\\n")

    with log_path.open(encoding="utf-8") as f:
        back = [json.loads(line) for line in f if line.strip()]
    print(len(back), back[1]["q"])               # 2 close account

    print(sorted(p.name for p in work.glob("*.json*")))
    # ['config.json', 'questions.jsonl']


if __name__ == "__main__":       # true only when you run this file directly
    main()` },
    { lang: 'python', title: 'Five gotchas that catch every newcomer (run it and read the output)', code: `import copy

# 1. Mutable default argument: the default list is made ONCE and then shared.
def add_tag_bad(tag, tags=[]):
    tags.append(tag)
    return tags

print(add_tag_bad("a"))   # ['a']
print(add_tag_bad("b"))   # ['a', 'b']   <- surprise: the old list came back

def add_tag_good(tag, tags=None):
    if tags is None:      # make a fresh list on every call
        tags = []
    tags.append(tag)
    return tags

print(add_tag_good("a"), add_tag_good("b"))   # ['a'] ['b']

# 2. Assignment copies the REFERENCE, not the data.
original = {"name": "poc", "steps": ["load", "embed"]}
alias = original                  # same object, two names
shallow = original.copy()         # new dict, but the inner list is still shared
deep = copy.deepcopy(original)    # everything copied

alias["name"] = "pilot"
shallow["steps"].append("index")
deep["steps"].append("ship")
print(original)   # {'name': 'pilot', 'steps': ['load', 'embed', 'index']}
print(alias is original, shallow is original)   # True False

# 3. Truthiness: empty things, zero and None count as False.
for value in [0, "", [], {}, None, "0", [0]]:
    print(repr(value), bool(value))
# 0, '', [], {} and None are False. '0' and [0] are True: they are not empty.

def describe(count=None):
    if not count:            # BUG: a real 0 is treated like "not given"
        return "unknown"
    return str(count)

def describe_fixed(count=None):
    if count is None:        # only None means "not given"
        return "unknown"
    return str(count)

print(describe(0), describe_fixed(0))   # unknown 0

# 4. == compares values. "is" asks: are these the very same object?
a, b = [1, 2], [1, 2]
print(a == b, a is b)     # True False

# 5. Indentation IS the syntax. Where a line sits decides when it runs.
total = 0
for n in [1, 2, 3]:
    total += n
print(total)   # 6, printed once. Indent this line and it prints three times.` }
  ],
  pitfalls: [
    `Using a list or dict as a default argument, as in <code>def f(x, items=[])</code>. The default is created once and shared by every call. Default to <code>None</code> and create the list inside.`,
    `Thinking <code>b = a</code> makes a copy. It makes a second name for the same object. Use <code>.copy()</code> for a shallow copy or <code>copy.deepcopy</code> when there are lists or dicts inside.`,
    `Writing <code>if not value:</code> when 0 or an empty string is a valid value. Test <code>value is None</code> when you mean "not given".`,
    `Opening text files without <code>encoding="utf-8"</code>. The script works on your machine and scrambles names on the client's server.`,
    `Loading a multi-gigabyte file with <code>read()</code> or <code>json.load</code>. Read line by line, and ask for JSON Lines exports when you can.`,
    `Comparing values with <code>is</code>. It checks "same object", not "same value", and can give different answers for equal values. Use <code>==</code>, and keep <code>is</code> for <code>None</code>.`
  ],
  quiz: [
    { q: 'Given <code>scores = [10, 20, 30, 40]</code>, what does <code>scores[1:3]</code> return?', options: ['[20, 30]', '[10, 20, 30]', '[20, 30, 40]', '[10, 20]'], answer: 0, why: 'Counting starts at 0 and the stop position is not included, so you get the items at positions 1 and 2.' },
    { q: 'A function is defined as <code>def add(item, bucket=[])</code> and appends item to bucket. You call it twice with one argument each. What happens?', options: ['Each call gets a new empty list, so each result holds one item', 'Both calls share one list, so the second result holds both items', 'Python raises an error, as a list cannot be a default value', 'The second call clears the list first, so only one item is kept'], answer: 1, why: 'The default list is created once when the function is defined. Every call that does not pass a bucket reuses that same list.' },
    { q: 'You run <code>a = {"tags": ["x"]}</code>, then <code>b = a.copy()</code>, then <code>b["tags"].append("y")</code>. What is <code>a["tags"]</code> now?', options: ['["x"], because copy() duplicates everything inside the dict', '["y"], because append replaces the items that were there', '["x", "y"], because the inner list is shared by both dicts', 'An error is raised, because a copied dict is read-only'], answer: 2, why: 'copy() is a shallow copy. The outer dict is new, but both dicts still point at the same inner list.' },
    { q: 'Why is JSON Lines a better fit than one big JSON array for a 5 GB export?', options: ['Its files are compressed, so they take much less room on disk', 'It keeps Python types such as sets and dates without any change', 'A JSON array is limited to a fixed number of objects per file', 'You can read and write it one record at a time, not all at once'], answer: 3, why: 'Each line is a complete JSON object, so you can stream the file line by line and append records without loading everything.' },
    { q: 'With <code>count = 0</code>, the code <code>if not count: print("missing")</code> runs. What happens?', options: ['It prints missing, because 0 counts as false in an if test', 'Nothing prints, because only None counts as false in Python', 'It raises a TypeError, because not needs a True or False value', 'Nothing prints, because not only works on strings and lists'], answer: 0, why: 'Zero, empty strings, empty containers and None are all treated as false. Use "is None" when zero is a valid value.' },
    { q: 'What is the reliable way to make sure a file is closed even if an error happens while you read it?', options: ['Call f.close() on the line right after the reading code', 'Open the file inside a with block, which closes it on exit', 'Set the file variable to None once the reading is done', 'Open the file in read mode, since read mode cannot leak'], answer: 1, why: 'A with block closes the file when the block ends, whether it ended normally or with an exception. A close() call after the read is skipped if the read raises.' }
  ],
  takeaways: [
    `A variable is a name tied to an object. Assignment never copies. Two names can point at one list.`,
    `List for ordered things, tuple for fixed groups, dict for lookups by key, set for "no repeats" and fast membership checks.`,
    `Slices stop before the stop position. Negative positions count from the end.`,
    `Open files with <code>pathlib</code>, a <code>with</code> block and <code>encoding="utf-8"</code>, every time.`,
    `<code>loads</code> and <code>dumps</code> work with strings. <code>load</code> and <code>dump</code> work with files. JSON Lines is one object per line.`,
    `Never use a mutable default argument, and use <code>is None</code> when zero or empty is a real value.`
  ],
  interview: [
    { q: 'When would you pick a list, a tuple, a set or a dict?', a: `<p>A list when order matters and items change. A tuple for a small fixed group, such as a pair of coordinates, or when I need something that can be a dict key. A set when I need uniqueness or a fast membership test. A dict when I look things up by key, which is also the natural shape for JSON data.</p>` },
    { q: 'Explain the mutable default argument problem.', a: `<p>Default values are evaluated once, when the function is defined. If the default is a list or dict, every call that does not pass that argument shares the same object, so data leaks between calls. The fix is to default to <code>None</code> and create a new list inside the function.</p>` },
    { q: 'What is the difference between a shallow copy and a deep copy?', a: `<p>A shallow copy creates a new outer container but keeps references to the same inner objects, so changing a nested list changes it in both. A deep copy, made with <code>copy.deepcopy</code>, copies every level. I use a deep copy when I am about to change nested data that someone else still holds.</p>` },
    { q: 'How would you process a 10 GB JSON Lines file on a laptop?', a: `<p>Stream it. Open it in a <code>with</code> block and loop over the file object so only one line is in memory. Parse each line with <code>json.loads</code>, catch and count bad lines, and write results out as I go. If I need to remove duplicates I keep only a set of ids in memory, not the records. I print counts at the end so the run can be checked.</p>` },
    { q: 'What is the difference between == and is?', a: `<p><code>==</code> compares values. <code>is</code> checks whether two names point at the very same object. Two separate lists with the same items are equal but not identical. I use <code>is</code> only for <code>None</code> checks.</p>` }
  ],
  checklist: [
    `Install Python 3.11 or newer and create a virtual environment for the project.`,
    `Run all three code blocks and compare the output with the comments.`,
    `Confirm with the client where their export may be stored before you copy it anywhere.`,
    `Write a script that reads a JSON Lines file line by line inside a with block.`,
    `Pass encoding="utf-8" on every open call.`,
    `Remove duplicates with a set of ids, not by scanning a list.`,
    `Replace every mutable default argument with None.`,
    `Save rejected rows to a separate file with a reason for each.`,
    `Print rows read, skipped and written at the end of every run.`,
    `Run the script twice and check that the output is the same.`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-python-oop — Python OOP, Errors, Decorators, Context Managers   */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-python-oop'] = {
  hook: `"Try again if the network blips", "time this call" and "close this no matter what" are each one line in Python, once you know decorators and context managers.`,
  intro: `<p>A script that works once on your laptop is not something you can hand to a client. Client code must survive bad input, a network that drops, and a new engineer reading it six months later. This lesson gives you the five Python tools that turn a script into code you can leave behind.</p>
<p><span class="term">Classes</span> group data and the functions that work on it. <span class="term">Exceptions</span> are how Python reports and handles errors. <span class="term">Decorators</span> wrap a function with extra behaviour, such as timing or retrying, without touching its body. <span class="term">Context managers</span> are the machinery behind the <code>with</code> block: they guarantee clean-up. <span class="term">Dataclasses</span> write the boring parts of a data-holding class for you.</p>
<p>None of these are advanced tricks. Every Python library you will use at a client, from model SDKs to web frameworks, is built from them. Once you can read them, the libraries stop looking like magic. If you know C#, you already know most of the ideas under other names, and the "Coming from C#?" table maps them across.</p>`,
  realLife: {
    title: 'A phone case, a door closer, and a 2 a.m. timeout',
    body: `<p><strong>The analogy.</strong> A <em>decorator</em> is like a phone case. The phone inside is unchanged, but now every drop goes through the case first. You can put the same case on many phones. A <em>context manager</em> is like the spring arm on a fire door. You walk through and do whatever you came to do. The door closes behind you every time, even if you ran out in a panic. You never have to remember to close it.</p>
<p><strong>At a client site.</strong> A logistics firm runs a nightly job you built. It fetches delivery problems from a carrier's API, asks a model to summarise them, and writes a report for the morning shift. One night the carrier's API timed out once at 2 a.m. The first version of the job crashed, left a database connection open and left half a report on disk. The morning team opened a broken file.</p>
<p>The fix was four small changes from this lesson. A <code>@retry</code> decorator on the API call, so one timeout is retried with a short wait. <code>with</code> blocks around the connection and the file, so both are closed whatever happens. A custom <code>CarrierFeedError</code>, so the on-call engineer sees which part failed. And a <code>Shipment</code> dataclass in place of loose dicts, so a misspelled field is caught at once. The next timeout was retried, logged, and nobody noticed.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Classes and objects</h4>
<p>A <span class="term">class</span> is a blueprint. An <span class="term">object</span> (also called an instance) is one thing built from it. The special method <code>__init__</code> runs when you create an object, and it sets up the data. Every method takes <code>self</code> as its first parameter. <code>self</code> is the object itself. Python passes it for you when you write <code>doc.preview()</code>.</p>
<pre>class Document:
    def __init__(self, name, text):
        self.name = name
        self.text = text

doc = Document("faq.txt", "How do I reset my password")</pre>
<h4>Properties</h4>
<p>A <span class="term">property</span> is a method that you read like a plain field. Mark it with <code>@property</code>, and callers write <code>doc.word_count</code> with no brackets. Use it for values worked out from other data.</p>
<h4>Inheritance and duck typing</h4>
<p><span class="term">Inheritance</span> means a class builds on another: <code>class Contract(Document)</code> gets everything <code>Document</code> has, and can replace (<em>override</em>) methods. Call <code>super()</code> to reach the parent's version.</p>
<p>Python also uses <span class="term">duck typing</span>: "if it walks like a duck and quacks like a duck, treat it as a duck". A function that calls <code>item.preview()</code> accepts any object that has a <code>preview</code> method. The object does not need to share a parent class or declare an interface.</p>
<h4>Errors are objects too</h4>
<p>When something goes wrong, Python creates an <span class="term">exception</span> object and stops the normal flow. If nobody handles it, the program ends and prints a <span class="term">traceback</span>, the list of calls that led to the error. Read a traceback from the bottom: the last line names the error, and the lines above show where it happened. You handle an exception with <code>try</code> and <code>except</code>.</p>
<h4>Dataclasses</h4>
<p>Many classes only hold data. Writing <code>__init__</code> by hand for those is dull and easy to get wrong. Put <code>@dataclass</code> above the class, list the fields with their types, and Python writes <code>__init__</code>, a readable print form and equality for you.</p>
<h4>Coming from C#?</h4>
<table><thead><tr><th>C#</th><th>Python</th></tr></thead><tbody>
<tr><td>Constructor</td><td><code>__init__(self, ...)</code></td></tr>
<tr><td><code>this</code> (implicit)</td><td><code>self</code> (written out as the first parameter)</td></tr>
<tr><td><code>private</code></td><td>No keyword. A leading underscore, <code>_name</code>, means "internal, please do not touch"</td></tr>
<tr><td><code>interface</code></td><td>Duck typing, or a <code>Protocol</code> (next lesson)</td></tr>
<tr><td><code>try / catch / finally</code></td><td><code>try / except / else / finally</code></td></tr>
<tr><td><code>throw new X()</code>, <code>throw;</code></td><td><code>raise X()</code>, bare <code>raise</code></td></tr>
<tr><td><code>using</code> and <code>IDisposable</code></td><td><code>with</code> and <code>__enter__</code> / <code>__exit__</code></td></tr>
<tr><td><code>record</code></td><td><code>@dataclass(frozen=True)</code></td></tr>
<tr><td><code>ToString()</code></td><td><code>__repr__</code> or <code>__str__</code></td></tr>
</tbody></table>
<div class="callout warn">A Python decorator such as <code>@retry</code> looks like a C# attribute such as <code>[Retry]</code>, but it is not the same thing. An attribute is a label that other code may read later. A decorator runs at once and <em>replaces</em> the function with a wrapped version.</div>` },
    { name: 'Intermediate', body: `<h4>The four parts of error handling</h4>
<table><thead><tr><th>Block</th><th>Runs when</th><th>Typical use</th></tr></thead><tbody>
<tr><td><code>try</code></td><td>Always, first</td><td>The risky step, and only that step</td></tr>
<tr><td><code>except SomeError</code></td><td>That error type was raised in <code>try</code></td><td>Handle it, or wrap it and raise again</td></tr>
<tr><td><code>else</code></td><td><code>try</code> finished with no error</td><td>The work that depends on success</td></tr>
<tr><td><code>finally</code></td><td>Always, last</td><td>Clean up: close, release, stop a timer</td></tr>
</tbody></table>
<p>Catch the narrowest error you can. <code>except json.JSONDecodeError</code> says exactly what you expect to go wrong. A bare <code>except:</code> hides typos and real bugs.</p>
<h4>Custom exceptions and "raise from"</h4>
<p>Make one base class for your app, such as <code>class PipelineError(Exception)</code>, and derive specific errors from it. Callers can then catch everything of yours with one line. When you turn a low-level error into your own, write <code>raise BadRecordError(...) from err</code>. The original error stays attached as the <em>cause</em>, so the traceback shows both. Inside an <code>except</code> block, a bare <code>raise</code> sends the same error onwards unchanged.</p>
<h4>Decorators, step by step</h4>
<p>In Python a function is a value. You can pass it to another function and return it from one. A <span class="term">decorator</span> is a function that takes a function and returns a new one that wraps it. Writing <code>@timed</code> above <code>def fetch()</code> is exactly the same as writing <code>fetch = timed(fetch)</code> after it.</p>
<ul>
<li>The wrapper takes <code>*args, **kwargs</code> ("any positional and any named arguments") so it can wrap any function.</li>
<li><code>@functools.wraps(func)</code> copies the original name and docstring onto the wrapper. Without it, every decorated function reports its name as "wrapper" in logs and debuggers.</li>
<li>A decorator that takes settings, such as <code>@retry(times=4)</code>, has three layers: a function that takes the settings and returns a decorator, which returns the wrapper.</li>
</ul>
<h4>Context managers</h4>
<p>An object works in a <code>with</code> block if it has two methods. <code>__enter__</code> runs at the start, and its return value is what you get after <code>as</code>. <code>__exit__</code> runs at the end, always, and receives the error if there was one. The shortcut is <code>@contextlib.contextmanager</code> on a function with one <code>yield</code>: code before the <code>yield</code> is "enter" and code after it is "exit". Put the <code>yield</code> inside <code>try/finally</code> so the exit part runs after an error too.</p>
<h4>Dataclass details</h4>
<ul>
<li>Fields with defaults must come after fields without.</li>
<li>For a list or dict default, write <code>field(default_factory=list)</code>. A plain <code>= []</code> is refused with an error, which protects you from the shared-list bug of the last lesson.</li>
<li><code>@dataclass(frozen=True)</code> blocks changes after creation. Use it for settings and for anything you pass between threads.</li>
<li>Add a <code>__post_init__</code> method to check values right after creation.</li>
</ul>
<div class="callout tip">A dataclass does not check types when the program runs. <code>Chunk(page="three")</code> is accepted. Type checkers catch that in your own code (next lesson), and Pydantic checks data that arrives from outside.</div>` },
    { name: 'Expert', body: `<h4>Retrying without making things worse</h4>
<p>A retry is a bet that the failure is temporary. Bet only where that can be true.</p>
<table><thead><tr><th>Failure</th><th>Retry?</th><th>Why</th></tr></thead><tbody>
<tr><td>Timeout, dropped connection</td><td>Yes</td><td>Often gone a moment later</td></tr>
<tr><td>Rate limit or "server busy" reply</td><td>Yes, after a wait</td><td>The server asked you to slow down</td></tr>
<tr><td>Bad request, failed validation</td><td>No</td><td>The same input fails the same way</td></tr>
<tr><td>Wrong key, no permission</td><td>No</td><td>Retrying cannot fix access</td></tr>
</tbody></table>
<ul>
<li><strong>Back off with jitter.</strong> Wait longer after each failure and add a small random amount (<span class="term">jitter</span>). Without it, a hundred workers that failed together all retry at the same instant and knock the service over again.</li>
<li><strong>Cap attempts and total time.</strong> A user waiting on a chat screen cannot wait through five long retries.</li>
<li><strong>Retries multiply.</strong> If the SDK retries 3 times, your decorator 3 times and the caller 3 times, one outage becomes 27 calls. Many provider SDKs already retry. Check the current docs and retry in one layer only.</li>
<li><strong>Idempotency.</strong> An action is <span class="term">idempotent</span> if doing it twice has the same effect as doing it once. Reading is safe to retry. "Send the email" or "create the payment" is not, unless the receiving API supports an idempotency key that lets it spot the repeat.</li>
</ul>
<h4>Exception design</h4>
<p>Never write a bare <code>except:</code>. It also catches Ctrl+C and exit requests. <code>except Exception</code> belongs only at the outer edge of a job or request, where you log the error with its traceback and then fail cleanly. Catching and ignoring an error deep inside turns a loud failure into wrong data, which is far worse in front of a client. Python 3.11 added <code>ExceptionGroup</code> and <code>except*</code> for code that runs several tasks at once and may get several errors together.</p>
<h4>Decorator and context manager traps</h4>
<ul>
<li>Decorators stack from the bottom up. With <code>@timed</code> above <code>@retry</code>, the timer measures all attempts together.</li>
<li>A normal wrapper around an <code>async def</code> function returns before the real work runs, so a timer shows almost zero and a retry catches nothing. Async functions need an <code>async def</code> wrapper that uses <code>await</code>.</li>
<li>The decorator line runs once, at import time. Anything it stores is shared by all calls, and by all threads.</li>
<li>If <code>__exit__</code> returns a true value, the error is swallowed. Return <code>False</code> unless hiding the error is the whole point.</li>
</ul>
<h4>In front of the client</h4>
<p>The operations lead will ask: <em>"What happens when the model provider is down at 2 a.m.?"</em> Do not answer "we have retries". Bring a one-page table: which errors are retried, how many times, the longest total wait, and what happens after the last failure (the item goes to a queue for later, a fallback answer is shown, an alert is raised). Bring a test that fakes an outage and shows the code following that table, plus the log lines of each attempt.</p>
<p>The follow-up is sharper: <em>"Can a retry send the same email or payment twice?"</em> Have the list of actions that change something, and for each one say how a repeat is prevented. If you cannot say, that action should not be retried automatically.</p>` }
  ],
  flow: {
    title: 'What happens when a decorated call fails and is retried',
    steps: [
      { title: 'Decorate', desc: 'At import time the @retry line runs once. The name now points at the wrapper, not the original function.' },
      { title: 'Call', desc: 'Your code calls the function by name. The wrapper receives the arguments and starts attempt 1.' },
      { title: 'Try', desc: 'The wrapper calls the real function inside a try block and waits for a result or an error.' },
      { title: 'Catch', desc: 'A ConnectionError is raised. It is in the allowed list, so the except block takes it.' },
      { title: 'Back off', desc: 'The wrapper sleeps: a bit longer after each failure, plus a small random amount.' },
      { title: 'Try again', desc: 'The loop calls the real function again. On success the value is returned to the caller.' },
      { title: 'Give up', desc: 'On the last attempt a bare raise sends the error up, with its original traceback.' },
      { title: 'Clean up', desc: 'On the way out, every finally block and with block runs, closing files and connections.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Classes, properties, inheritance, duck typing and dataclasses', code: `from dataclasses import dataclass, field


class Document:
    def __init__(self, name: str, text: str) -> None:
        self.name = name              # self is this object, like "this" in C#
        self.text = text

    @property
    def word_count(self) -> int:      # read it like a field: doc.word_count
        return len(self.text.split())

    def preview(self, limit: int = 20) -> str:
        return self.text[:limit]

    def __repr__(self) -> str:        # what print() and the debugger show
        return f"Document({self.name!r}, {self.word_count} words)"


class Contract(Document):             # inheritance: a Contract is a Document
    def __init__(self, name: str, text: str, party: str) -> None:
        super().__init__(name, text)  # run the parent's __init__ first
        self.party = party

    def preview(self, limit: int = 20) -> str:        # override
        return f"[{self.party}] " + super().preview(limit)


class Transcript:                     # NOT a Document, but it has preview()
    def preview(self, limit: int = 20) -> str:
        return "caller: hello there"[:limit]


def show_all(items) -> None:
    # Duck typing: anything with a preview() method works. No interface needed.
    for item in items:
        print(item.preview(13))


doc = Document("faq.txt", "How do I reset my password today")
print(doc)                            # Document('faq.txt', 7 words)
show_all([doc, Contract("nda.txt", "This agreement is made", "Acme"), Transcript()])
# How do I rese
# [Acme] This agreemen
# caller: hello


@dataclass
class Chunk:                          # __init__, __repr__ and == are written for you
    doc_name: str
    text: str
    page: int = 1                                     # a simple default
    tags: list[str] = field(default_factory=list)     # a fresh list per object


@dataclass(frozen=True)
class ModelConfig:                    # frozen: cannot change after creation
    name: str
    max_tokens: int = 500


a = Chunk("faq.txt", "reset steps")
b = Chunk("faq.txt", "reset steps")
print(a == b)                         # True   (compared field by field)
a.tags.append("auth")
print(b.tags, a.tags)                 # [] ['auth']   (each object has its own list)
print(a)      # Chunk(doc_name='faq.txt', text='reset steps', page=1, tags=['auth'])
cfg = ModelConfig("your-model-name")
try:
    cfg.max_tokens = 9000
except AttributeError as err:         # FrozenInstanceError is a kind of AttributeError
    print("blocked:", type(err).__name__)             # blocked: FrozenInstanceError` },
    { lang: 'python', title: 'Exceptions (try/except/else/finally, custom errors, raise from) and context managers', code: `import json
import time
from contextlib import contextmanager


class PipelineError(Exception):
    """Base class for every error our own code raises."""


class BadRecordError(PipelineError):
    def __init__(self, line_no: int, reason: str) -> None:
        super().__init__(f"line {line_no}: {reason}")
        self.line_no = line_no


def parse_record(line: str, line_no: int) -> dict:
    try:
        record = json.loads(line)
    except json.JSONDecodeError as err:
        # "from err" keeps the original error attached as the cause.
        raise BadRecordError(line_no, "not valid JSON") from err
    if "id" not in record:
        raise BadRecordError(line_no, "missing id")
    return record


def load(lines: list[str]) -> list[dict]:
    good, checked = [], 0
    for no, line in enumerate(lines, start=1):
        try:
            record = parse_record(line, no)
        except BadRecordError as err:      # catch only what you can handle
            print("skipped:", err, "| cause:", type(err.__cause__).__name__)
        else:                              # runs only when try had no error
            good.append(record)
        finally:                           # runs always, error or not
            checked += 1
    print("checked", checked)
    return good


print(load(['{"id": 1}', '{oops', '{"name": "x"}']))
# skipped: line 2: not valid JSON | cause: JSONDecodeError
# skipped: line 3: missing id | cause: NoneType
# checked 3
# [{'id': 1}]


# --- A context manager as a class: __enter__ runs at "with", __exit__ at the end.
class Timer:
    def __enter__(self):
        self.start = time.perf_counter()
        return self                        # this becomes the name after "as"

    def __exit__(self, exc_type, exc, tb):
        self.seconds = time.perf_counter() - self.start
        return False                       # False = do not hide the error


# --- The same idea as a function: before yield = enter, after yield = exit.
@contextmanager
def step(name: str):
    print("start", name)
    try:
        yield
    finally:                               # runs even if the body raised
        print("end", name)


with Timer() as t, step("embed"):
    total = sum(range(1000))
print(total, t.seconds >= 0)               # 499500 True` },
    { lang: 'python', title: 'Decorators: a timer and a retry with backoff, using functools.wraps', code: `import functools
import random
import time


def timed(func):
    """Print how long the wrapped function took."""
    @functools.wraps(func)                # keep func's name and docstring
    def wrapper(*args, **kwargs):         # accept any arguments, pass them on
        start = time.perf_counter()
        try:
            return func(*args, **kwargs)
        finally:
            ms = (time.perf_counter() - start) * 1000
            print(f"{func.__name__} took {ms:.1f} ms")
    return wrapper


def retry(times=3, delay=0.01, on=(Exception,)):
    """A decorator WITH settings: a function that returns a decorator."""
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except on as err:
                    if attempt == times:
                        raise             # out of tries: let the error through
                    # wait longer each time, plus a little random "jitter"
                    wait = delay * 2 ** (attempt - 1) + random.uniform(0, delay)
                    print(f"attempt {attempt} failed ({err}), waiting {wait:.3f}s")
                    time.sleep(wait)
        return wrapper
    return decorator


calls = {"n": 0}


@timed                                    # applied second (outer layer)
@retry(times=4, on=(ConnectionError,))    # applied first (inner layer)
def flaky_fetch(url: str) -> str:
    """Pretend network call that fails twice, then works."""
    calls["n"] += 1
    if calls["n"] < 3:
        raise ConnectionError("network blip")
    return f"200 OK from {url}"


print(flaky_fetch("https://example.com/health"))
print(flaky_fetch.__name__, "|", flaky_fetch.__doc__)
# attempt 1 failed (network blip), waiting 0.0..s
# attempt 2 failed (network blip), waiting 0.0..s
# flaky_fetch took ... ms
# 200 OK from https://example.com/health
# flaky_fetch | Pretend network call that fails twice, then works.` }
  ],
  pitfalls: [
    `Writing a bare <code>except:</code> or <code>except Exception: pass</code>. It hides real bugs and turns a crash into silent wrong data. Catch the specific error and log anything you did not expect.`,
    `Forgetting <code>@functools.wraps</code>. Every decorated function then shows up as "wrapper" in logs, tracebacks and docs.`,
    `Retrying every error. A bad request or a wrong API key fails the same way each time. Retry only timeouts, dropped connections and "slow down" replies.`,
    `Retrying an action that is not idempotent, such as sending an email or creating a payment, with no way for the other side to spot the repeat.`,
    `Writing <code>tags = []</code> at class level in a plain class. Every object then shares that one list. Set it in <code>__init__</code>, or use a dataclass with <code>field(default_factory=list)</code>.`,
    `Putting a normal (non-async) timing or retry wrapper on an <code>async def</code> function. It measures and catches nothing, because the real work runs later.`
  ],
  quiz: [
    { q: 'In a <code>try / except / else / finally</code> statement, when does the <code>else</code> block run?', options: ['Only when the except block has handled an exception', 'Only when the try block finished with no exception', 'Always, straight after the finally block has finished', 'Only when the try block returned the value None'], answer: 1, why: 'else is the "it worked" branch. It runs only if try raised nothing. finally is the block that always runs.' },
    { q: 'What does <code>functools.wraps</code> do inside a decorator?', options: ['Makes the wrapped function faster by caching its results', 'Lets the wrapper accept any positional and named arguments', 'Catches the exceptions raised inside the original function', 'Copies the original name and docstring onto the wrapper'], answer: 3, why: 'Without wraps, the decorated function reports the wrapper\'s name and has no docstring, which confuses logs and tools.' },
    { q: 'Inside a <code>@dataclass</code> you write the field <code>tags: list[str] = []</code>. What happens?', options: ['Python raises an error and tells you to use default_factory', 'Every object quietly shares the same single list of tags', 'Each object is given its own new empty list automatically', 'The field is skipped and left out of the generated __init__'], answer: 0, why: 'Dataclasses refuse list, dict and set defaults for exactly this reason. field(default_factory=list) builds a fresh list per object.' },
    { q: 'Which failure is a good candidate for an automatic retry?', options: ['A validation error saying a required field is missing', 'An authentication error caused by a wrong API key', 'A timeout or a "slow down" reply from the server', 'Any exception at all, just to be on the safe side'], answer: 2, why: 'Only temporary failures can succeed on a second try. Bad input and bad credentials fail the same way every time.' },
    { q: 'A context manager\'s <code>__exit__</code> method returns <code>True</code>. What is the effect?', options: ['The body of the with block is run a second time', 'The name after as is set to True for the caller', 'An exception raised in the with body is swallowed', 'The exception is raised again with a new traceback'], answer: 2, why: 'A true return value tells Python the error was handled, so it does not continue upwards. Return False unless that is what you want.' },
    { q: 'A function loops over items and calls <code>item.preview()</code> on each. With duck typing, which objects may be passed in?', options: ['Any object that has a preview method', 'Only objects whose class inherits Document', 'Only objects registered with an interface', 'Only objects made by a dataclass'], answer: 0, why: 'Duck typing cares about what an object can do, not what it inherits from. Having the method is enough.' }
  ],
  takeaways: [
    `<code>__init__</code> builds the object, <code>self</code> is the object, and a property is a method you read like a field.`,
    `Duck typing: if the object has the method you call, it works. No shared parent is needed.`,
    `<code>try</code> the risky step, <code>except</code> the narrow error, <code>else</code> on success, <code>finally</code> always.`,
    `A decorator replaces a function with a wrapped version. <code>@d</code> above <code>f</code> means <code>f = d(f)</code>. Always use <code>functools.wraps</code>.`,
    `A <code>with</code> block guarantees clean-up through <code>__enter__</code> and <code>__exit__</code>, even when an error is raised.`,
    `Retry only temporary failures, back off with jitter, retry in one layer, and never blindly retry an action that changes something.`
  ],
  interview: [
    { q: 'What is a decorator and how does it work?', a: `<p>A decorator is a function that takes a function and returns a new function, usually a wrapper that adds behaviour before or after calling the original. The <code>@name</code> line is shorthand for <code>f = name(f)</code>. The wrapper takes <code>*args, **kwargs</code> so it fits any signature, and I use <code>functools.wraps</code> so the original name and docstring are kept. Typical uses are timing, retries, caching and access checks.</p>` },
    { q: 'How does a with statement work under the hood?', a: `<p>Python calls <code>__enter__</code> on the object and binds its return value to the name after <code>as</code>. It runs the body. Then it always calls <code>__exit__</code>, passing the exception details if one was raised. If <code>__exit__</code> returns a true value the exception is suppressed; otherwise it continues upwards. <code>contextlib.contextmanager</code> lets me write the same thing as a function with one <code>yield</code> inside <code>try/finally</code>.</p>` },
    { q: 'How would you design a retry for calls to a model API?', a: `<p>Retry only temporary failures: timeouts, connection errors, rate-limit and overloaded replies. Use exponential backoff with jitter, a small cap on attempts, and a cap on total time that fits the user's patience. I check whether the SDK already retries so I do not stack layers. For calls that cause side effects, I need an idempotency key or I do not retry. After the last failure I raise a clear custom error and let the caller choose a fallback.</p>` },
    { q: 'When would you use a dataclass, and what does it not do?', a: `<p>I use a dataclass for objects that mainly hold data: it generates <code>__init__</code>, <code>__repr__</code> and equality, and <code>frozen=True</code> makes it read-only. It does not validate types at run time, so for data coming from outside, such as an API reply or model output, I use Pydantic at the boundary and plain dataclasses inside.</p>` },
    { q: 'Why is a bare except a bad idea?', a: `<p>It catches everything, including Ctrl+C and system exit, and it hides bugs such as a misspelled variable. The program carries on with wrong data and no trace. I catch specific exception types where I can act on them, and keep one broad <code>except Exception</code> at the top of a job or request that logs the traceback and fails cleanly.</p>` }
  ],
  checklist: [
    `Run the three code blocks and match the output to the comments.`,
    `Create one base exception class for your project and derive specific errors from it.`,
    `Replace every bare except with a named exception type.`,
    `Wrap every file, connection and lock in a with block.`,
    `Add functools.wraps to every decorator you write.`,
    `List which errors your retry handles, the number of attempts and the longest total wait.`,
    `Check whether the provider SDK already retries before adding your own layer.`,
    `Mark every action that changes something and decide how a repeat is prevented.`,
    `Turn loose dicts that cross function boundaries into dataclasses.`,
    `Write a test that fakes an outage and shows the retry and the final failure.`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-python-typing — Type Hints & mypy                               */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-python-typing'] = {
  hook: `Python will let you pass text where a number belongs, and only complain when that line runs, perhaps at 2 a.m. in production. Type hints move that discovery to your editor.`,
  intro: `<p>Python is <span class="term">dynamically typed</span>: it checks what kind of value you have only at the moment a line runs. That makes small scripts quick to write. It also means a mistake in a rarely used branch can sit unnoticed for months.</p>
<p><span class="term">Type hints</span> are optional labels you add to your code that say what kind of value a variable, a parameter or a return value should be. Python itself does not enforce them. A separate tool called a <span class="term">type checker</span> reads your code without running it and reports where the labels and the code disagree. The best-known checker is <span class="term">mypy</span>. Pyright is another you will meet, and it powers the checks in some editors.</p>
<p>For a forward deployed engineer, hints do two jobs. They catch bugs before a client sees them. And they are documentation that cannot go stale: when you hand the code to the client's team, every function says what it takes and what it gives back, and a tool proves it.</p>
<p>Hints stop at the edge of your program. Data that arrives while the program runs, such as a model's reply or an API response, was never seen by the checker. For that edge you use <span class="term">Pydantic</span>, a library that checks real data against a typed model at run time.</p>`,
  realLife: {
    title: 'A spell-checker for code, and an inherited script at a hospital',
    body: `<p><strong>The analogy.</strong> A spell-checker reads your email before you send it. It does not send the email, and it does not stop you from sending it. It underlines the words that look wrong. A type checker does the same for code. It reads every line, including the ones your tests never reach, and underlines the places where you promised a number and supplied text. Just as a spell-checker cannot tell whether your email is true, a type checker cannot tell whether your logic is right. It catches one kind of mistake, cheaply and everywhere.</p>
<p><strong>At a client site.</strong> A hospital asks you to extend a set of Python scripts that a previous supplier left behind. They match incoming lab reports to patient records. There are no type hints, and about once a month the job crashes with <code>'NoneType' object has no attribute ...</code>. Nobody knows which function sometimes returns <code>None</code>.</p>
<p>You do not rewrite it. You add hints to the handful of functions that everything else calls, and you turn on mypy: strict for your new module, relaxed for the old folder. The first run lists the places where a "maybe missing" record is used as if it were always there. One of them is the monthly crash. You fix those before go-live, add mypy to the build, and show the client's lead a simple chart: open type errors per week, going down. That chart is evidence that the code is getting safer to change.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Dynamic versus static</h4>
<p>In C#, the compiler refuses to build if you pass a <code>string</code> to a method that wants an <code>int</code>. That is <span class="term">static typing</span>: types are checked before the program runs. Python has no such step. It runs the file, and you find out when the bad line is reached. If that line sits in an error branch that runs once a month, you find out once a month.</p>
<h4>What a hint looks like</h4>
<p>A hint goes after a colon. A function's return type goes after an arrow.</p>
<pre>def cost_usd(tokens: int, price_per_1k: float) -> float:
    return tokens / 1000 * price_per_1k

retries: int = 3</pre>
<p>Read the first line as: "tokens is a whole number, price_per_1k is a decimal number, and the function gives back a decimal number".</p>
<h4>Hints do nothing when the program runs</h4>
<p>This is the part that surprises C# developers. Python stores the hints and then ignores them. <code>retries: int = "three"</code> runs with no complaint. So who reads the hints?</p>
<ul>
<li><strong>Your editor</strong>, for auto-complete and red underlines.</li>
<li><strong>A type checker</strong> such as mypy, which you run yourself and in the build.</li>
<li><strong>Your teammates</strong>, and the client's engineers after you leave.</li>
<li><strong>Some libraries</strong>, such as Pydantic and FastAPI, which read hints at run time to check data.</li>
</ul>
<h4>The everyday types</h4>
<table><thead><tr><th>Hint</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>int</code>, <code>float</code>, <code>str</code>, <code>bool</code></td><td>The basic types</td></tr>
<tr><td><code>list[str]</code></td><td>A list where every item is text</td></tr>
<tr><td><code>dict[str, int]</code></td><td>A dict with text keys and whole-number values</td></tr>
<tr><td><code>tuple[str, int]</code></td><td>A pair: text first, then a whole number</td></tr>
<tr><td><code>str | None</code></td><td>Text, or nothing. The old spelling is <code>Optional[str]</code></td></tr>
<tr><td><code>Any</code></td><td>"Do not check this". The off switch. Avoid it</td></tr>
</tbody></table>
<div class="callout tip">Start by hinting function signatures: the parameters and the return type. The checker can work out most local variables from there by itself.</div>
<h4>Coming from C#?</h4>
<table><thead><tr><th>C#</th><th>Python</th></tr></thead><tbody>
<tr><td>The compiler checks types on every build</td><td>You run <code>mypy</code> as a separate step</td></tr>
<tr><td><code>string?</code></td><td><code>str | None</code></td></tr>
<tr><td><code>List&lt;string&gt;</code></td><td><code>list[str]</code></td></tr>
<tr><td><code>interface IChatClient</code></td><td><code>class ChatClient(Protocol)</code></td></tr>
<tr><td><code>dynamic</code></td><td><code>Any</code></td></tr>
<tr><td>Nullable warnings when you skip a null check</td><td>mypy errors when you skip a <code>None</code> check</td></tr>
</tbody></table>` },
    { name: 'Intermediate', body: `<h4>None and narrowing</h4>
<p>A function that may find nothing should say so: <code>-> str | None</code>. (The <code>|</code> spelling works from Python 3.10. <code>Optional[str]</code> means exactly the same.) The checker then refuses <code>result.upper()</code> until you have ruled out <code>None</code>. An <code>if result is None: return</code> line does that. After it, the checker knows <code>result</code> is a <code>str</code>. This is called <span class="term">narrowing</span>, and it removes the most common crash in Python code.</p>
<h4>Four tools for precise shapes</h4>
<ul>
<li><span class="term">Literal</span>: only the listed values are allowed. <code>Literal["system", "user", "assistant"]</code> catches a misspelled role before the API rejects it.</li>
<li><span class="term">TypedDict</span>: a plain dict with known keys and a type for each. Good for JSON-shaped data that must stay a dict, such as chat messages.</li>
<li><span class="term">Protocol</span>: describes what an object can do, by listing methods. Any class with matching methods fits, with no inheritance. It is duck typing that a checker can verify, and it is how you describe "any model client".</li>
<li><span class="term">Generics</span>: a placeholder type, such as <code>T</code>, that links input and output. <code>first_or(items: list[T], default: T) -> T</code> says "whatever is in the list is what you get back".</li>
</ul>
<h4>Running mypy</h4>
<p>Install it into your project's environment with <code>pip install mypy</code>, then run <code>mypy src</code>. Each problem is one line with the same shape:</p>
<pre>file.py:14: error: what is wrong  [error-code]</pre>
<p>Go to that file and line, read the message, and fix the code or the hint. If you truly must silence one line, write <code># type: ignore[error-code]</code> with the specific code and a reason, never a bare ignore. To see what the checker thinks a value is, put <code>reveal_type(x)</code> in the code and run mypy again.</p>
<h4>Strict mode</h4>
<p><code>mypy --strict</code> turns on a bundle of extra checks. The main effects: every function must have hints, calling an unhinted function from hinted code is reported, and values of type <code>Any</code> are not allowed to slip through quietly. Use strict for all new code.</p>
<div class="callout warn">By default, mypy does not look inside a function that has no hints at all. A codebase with zero hints can report "no issues" and prove nothing. Strict mode, or the <code>check_untyped_defs</code> setting, closes that gap.</div>
<h4>Typing an old codebase step by step</h4>
<ol>
<li>Get mypy passing on a small part first, with a config file checked into the repository.</li>
<li>Tell mypy to ignore errors in the old folders for now, and be strict in new ones (see the config in the code tab).</li>
<li>Add hints to the most-imported modules first. Every caller gets checked against them.</li>
<li>Add hints whenever you touch an old function.</li>
<li>Run mypy in the build so no new errors arrive, and pin its version so results do not shift under you.</li>
</ol>
<p>This approach is called <span class="term">gradual typing</span>: the typed part grows while the system keeps working.</p>` },
    { name: 'Expert', body: `<h4>What the checker cannot see</h4>
<p>mypy reasons about your source code. It knows nothing about the data that arrives at run time. <code>json.loads</code> returns <code>Any</code>, and <code>Any</code> is contagious: anything you read from it is also <code>Any</code>, and every check downstream silently switches off. A <code>cast(Ticket, data)</code> does not help. It is a promise to the checker, and no check happens when the program runs.</p>
<p>So the rule is: <strong>validate at the edges, trust types in the core</strong>. Wherever outside data enters (a model reply, an HTTP body, a config file, a queue message), parse it into a Pydantic model. If it does not fit, you get a clear error at the door. Past the door, the rest of the code handles a typed object and mypy can vouch for it.</p>
<table><thead><tr><th>Tool</th><th>Checked at run time?</th><th>Use it for</th></tr></thead><tbody>
<tr><td><code>TypedDict</code></td><td>No</td><td>Dicts you pass straight to an SDK or serialize as they are</td></tr>
<tr><td><code>dataclass</code></td><td>No</td><td>Internal objects built by your own, already checked code</td></tr>
<tr><td>Pydantic model</td><td>Yes</td><td>Anything that crosses the edge of your program</td></tr>
</tbody></table>
<h4>Trade-offs and sharp corners</h4>
<ul>
<li><strong>Protocol versus base class.</strong> A Protocol matches by shape, so you can describe a vendor's client without touching its code. A base class matches by name and can share code. For "anything I can call <code>complete</code> on", choose a Protocol.</li>
<li><strong>Lists are invariant.</strong> A <code>list[Contract]</code> is not accepted where <code>list[Document]</code> is expected, because the function could append a plain Document to it. If you only read the items, ask for <code>Sequence[Document]</code> instead.</li>
<li><strong>Libraries without hints.</strong> Some have separate hint packages. Others need a per-module "ignore missing imports" setting. Scope that setting to the one library, never to the whole project.</li>
<li><strong>Ignore comments rot.</strong> Strict mode reports ignore comments that no longer hide anything, so they get removed.</li>
</ul>
<h4>At scale</h4>
<p>On a large repository mypy keeps a cache, so later runs only re-check what changed, and it offers a daemon mode that stays loaded in memory for faster checks. New mypy versions find new errors, so an unpinned version can turn the build red on a day when nobody changed anything. Pin it and upgrade on purpose. If the client's team already uses a different checker, use theirs. One checker in the build is better than two that disagree.</p>
<div class="callout idea">Passing the type checker means "the pieces fit together". It does not mean "the answer is right". You still need tests for logic and evals for model quality.</div>
<h4>In front of the client</h4>
<p>The engineering lead who will own your code asks: <em>"How do we know a change will not break it after you leave?"</em> Bring numbers from the build: mypy runs on every change; new code passes strict mode; the count of ignore comments and the list of folders not yet checked, both written down and shrinking. Show one real bug the checker caught before release.</p>
<p>Expect two more questions. <em>"Do hints slow the code down?"</em> No. They are not checked while the program runs. <em>"So is mypy enough?"</em> No, and say so before they find out: hints cover your code, Pydantic covers incoming data, tests cover logic. Show where each of the three sits in the build.</p>` }
  ],
  flow: {
    title: 'From untyped code to checked code',
    steps: [
      { title: 'Hint one function', desc: 'Add types to the parameters and the return value of a function that many others call.' },
      { title: 'Run mypy', desc: 'The checker reads every file without running it and compares each call against the hints.' },
      { title: 'Read the error', desc: 'Each line gives a file, a line number, a message and an error code in square brackets.' },
      { title: 'Fix code or hint', desc: 'Either the code has a real bug, or the hint was too narrow. Fix whichever is wrong.' },
      { title: 'Guard the edges', desc: 'Parse model replies, API bodies and config with Pydantic so run-time data matches the types.' },
      { title: 'Go strict on new code', desc: 'Turn on strict mode for new modules and tell mypy to ignore the old folders for now.' },
      { title: 'Add to the build', desc: 'Run a pinned mypy version on every change so a new type error blocks the merge.' },
      { title: 'Shrink the old area', desc: 'Each time you touch an old module, add hints and take it off the ignore list.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Everyday hints: Optional with |, Literal, TypedDict, Protocol and a generic', code: `from typing import Literal, Protocol, TypedDict, TypeVar

# --- Variables and functions. Hints go after a colon; the return type after ->
retries: int = 3
names: list[str] = ["ana", "raj"]
prices: dict[str, float] = {"small": 0.5, "large": 2.0}


def find_owner(ticket_id: int, owners: dict[int, str]) -> str | None:
    """Return the owner, or None when nobody owns the ticket."""
    return owners.get(ticket_id)


owner = find_owner(7, {1: "ana"})
# owner is "str | None", so the checker makes you handle None before using it.
print(owner.upper() if owner is not None else "unassigned")    # unassigned

# --- Literal: only these exact values are allowed
Role = Literal["system", "user", "assistant"]


# --- TypedDict: a plain dict with known keys. Good for JSON-shaped data.
class Message(TypedDict):
    role: Role
    content: str


def make_message(role: Role, content: str) -> Message:
    return {"role": role, "content": content}


# --- Protocol: "anything with this method". Duck typing a checker can verify.
class ChatClient(Protocol):
    def complete(self, messages: list[Message]) -> str: ...


class FakeClient:                      # no inheritance needed: the shape matches
    def complete(self, messages: list[Message]) -> str:
        return "echo: " + messages[-1]["content"]


def ask(client: ChatClient, question: str) -> str:
    return client.complete([make_message("user", question)])


print(ask(FakeClient(), "hello"))                    # echo: hello

# --- Generics: one function for any item type, and the type flows through
T = TypeVar("T")


def first_or(items: list[T], default: T) -> T:
    return items[0] if items else default


print(first_or(names, "nobody"), first_or([], 0))    # ana 0
# Python 3.12+ has a shorter form:  def first_or[T](items: list[T], default: T) -> T

# Hints are NOT checked when the program runs. This line works without complaint:
retries = "three"      # a type checker reports it; plain Python does not
print(type(retries).__name__)                        # str` },
    { lang: 'text', title: 'A seeded bug: what Python shows, what mypy shows, and a gradual-typing config', code: `# billing.py -- three seeded type bugs (line numbers on the left)
 1  def cost_usd(tokens: int, price_per_1k: float) -> float:
 2      return tokens / 1000 * price_per_1k
 3
 4  def find_plan(name: str, plans: dict[str, float]) -> float | None:
 5      return plans.get(name)
 6
 7  def label(total: float) -> str:
 8      if total > 100:
 9          return "high"
10      return 0
11
12  plans = {"basic": 0.5}
13  print(label(5.0))
14  print(cost_usd("1200", 0.5))
15  print(find_plan("pro", plans) + 1.0)

# Plain Python: prints a wrong label, then crashes. It never reaches line 15.
$ python billing.py
0
Traceback (most recent call last):
  ...
TypeError: unsupported operand type(s) for /: 'str' and 'int'

# mypy: finds all three without running anything.
# (Wording differs a little between mypy versions; the shape is always
#  file:line: error: message  [error-code])
$ mypy billing.py
billing.py:10: error: Incompatible return value type (got "int", expected "str")  [return-value]
billing.py:14: error: Argument 1 to "cost_usd" has incompatible type "str"; expected "int"  [arg-type]
billing.py:15: error: Unsupported operand types for + ("None" and "float")  [operator]
billing.py:15: note: Left operand is of type "float | None"
Found 3 errors in 1 file (checked 1 source file)

# pyproject.toml -- strict for new code, relaxed for the old folder (gradual typing)
[tool.mypy]
python_version = "3.11"
strict = true

[[tool.mypy.overrides]]
module = "legacy.*"
ignore_errors = true` },
    { lang: 'python', title: 'Types at the edge: Pydantic checks real data, typed code handles the rest', code: `# pip install pydantic     (version 2 API shown; check the current docs)
from typing import Literal

from pydantic import BaseModel, Field, ValidationError


class Ticket(BaseModel):
    """The shape we accept from outside. Checked when the program RUNS."""
    id: int
    priority: Literal["low", "medium", "high"]
    summary: str = Field(min_length=1, max_length=200)
    tags: list[str] = Field(default_factory=list)   # a fresh list per object


def parse_ticket(raw_json: str) -> Ticket | None:
    """The edge: untrusted text comes in, a checked object (or None) goes out."""
    try:
        return Ticket.model_validate_json(raw_json)
    except ValidationError as err:
        for problem in err.errors():        # one dict per failed field
            print("rejected:", problem["loc"], problem["msg"])
        return None


def route(ticket: Ticket) -> str:
    """The core: plain typed code. mypy knows priority is one of three words."""
    return "pager" if ticket.priority == "high" else "queue"


# A model or an API sent this text. The id arrived as a string.
good = parse_ticket('{"id": "17", "priority": "high", "summary": "ATM offline"}')
if good is not None:                        # mypy makes you handle the None case
    print(good.id + 1, route(good))         # 18 pager   ("17" became the int 17)
    print(good.model_dump())                # back to a plain dict for JSON or logs

parse_ticket('{"id": 18, "priority": "urgent", "summary": ""}')
# Prints one line per problem, along the lines of:
# rejected: ('priority',) Input should be 'low', 'medium' or 'high'
# rejected: ('summary',) String should have at least 1 character` }
  ],
  pitfalls: [
    `Believing hints are enforced when the program runs. They are not. Without a checker in the build, a hint is only a comment.`,
    `Silencing errors with <code>Any</code> or a bare <code># type: ignore</code>. Each one switches checking off for everything it touches. Fix the cause, or ignore one specific error code with a reason.`,
    `Trusting <code>json.loads</code> output or a model reply because the variable has a hint. The hint is a wish. Validate outside data with Pydantic.`,
    `Returning <code>None</code> from a function hinted as <code>-> str</code>, or hinting <code>str | None</code> and never checking for <code>None</code> at the call site.`,
    `Turning on strict mode across a large old codebase in one go. Thousands of errors appear and the team switches the checker off. Go folder by folder.`,
    `Leaving mypy unpinned. A new release finds new errors and the build fails on a day when nobody changed the code.`
  ],
  quiz: [
    { q: 'What happens when plain Python runs the line <code>count: int = "five"</code>?', options: ['It raises a TypeError as soon as the line executes', 'It runs fine, as hints are not checked at run time', 'It converts the text to the number 5 automatically', 'It refuses to start and prints a syntax error'], answer: 1, why: 'Python stores hints but does not enforce them. Only a type checker such as mypy, or a library such as Pydantic, acts on them.' },
    { q: 'A function returns <code>str | None</code>, and mypy reports an error on <code>result.upper()</code>. What is the right fix?', options: ['Change the return hint to plain str so mypy goes quiet', 'Add a type: ignore comment to that one line of code', 'Wrap the value in str() so it is always some string', 'Check that result is not None before calling upper'], answer: 3, why: 'The checker found a real risk: result may be None. Handling that case fixes the bug. The other options hide it, and str(None) would give the text "None".' },
    { q: 'A class <code>FakeClient</code> does not inherit from the Protocol <code>ChatClient</code>. When will mypy still accept it as a <code>ChatClient</code>?', options: ['When it has the listed methods with matching types', 'Never, since it must inherit from the Protocol by name', 'When it is registered with the Protocol at start-up', 'When it is marked with the dataclass decorator'], answer: 0, why: 'Protocols match by shape. If the methods are there with compatible types, the class fits, with no inheritance needed.' },
    { q: 'Your code passes mypy in strict mode. Why do you still validate a model\'s JSON reply with Pydantic?', options: ['mypy only checks functions that sit outside of classes', 'Pydantic makes mypy run faster on a large codebase', 'mypy cannot see the data that arrives at run time', 'mypy ignores every hint that uses the | spelling'], answer: 2, why: 'A type checker reads source code only. Whether real incoming data matches the types can only be checked while the program runs.' },
    { q: 'You inherit 50,000 lines of Python with no hints. What is a sensible first move with mypy?', options: ['Turn on strict mode everywhere and block merges until it passes', 'Add Any to every parameter so that mypy reports zero errors', 'Check new code strictly and let the old folders pass for now', 'Hold off on hints until the whole codebase can be rewritten'], answer: 2, why: 'Gradual typing gets value at once without stopping work. Strict everywhere on day one produces a wall of errors, and Any everywhere checks nothing.' },
    { q: 'What does the hint <code>Literal["low", "high"]</code> allow?', options: ['Any string that is written in lower case', 'Only one of those two exact strings', 'A string that can never be changed later', 'Either a string or a list of two strings'], answer: 1, why: 'Literal limits a value to the exact values listed, so a typo such as "hihg" is reported by the checker.' }
  ],
  takeaways: [
    `Type hints are labels. Python ignores them when running; a type checker reads them without running your code.`,
    `Hint function signatures first. <code>str | None</code> forces you to handle the missing case.`,
    `<code>Literal</code> for fixed choices, <code>TypedDict</code> for JSON-shaped dicts, <code>Protocol</code> for "anything with these methods".`,
    `mypy errors have one shape: file, line, message, error code. Fix the cause; do not reach for <code>Any</code>.`,
    `Type an old codebase gradually: strict for new code, relaxed for old folders, checked in the build.`,
    `Hints cover your code. Pydantic covers data that arrives at run time. Tests cover logic. You need all three.`
  ],
  interview: [
    { q: 'Python is dynamically typed. Why bother with type hints?', a: `<p>Hints let a checker find a whole class of bugs without running the code, including in branches that tests miss: wrong argument types, unhandled <code>None</code>, misspelled keys. They give editors accurate auto-complete, and they document every function in a way a tool keeps honest. On client work that matters because someone else will maintain the code.</p>` },
    { q: 'What is the difference between a Protocol and an abstract base class?', a: `<p>A Protocol uses structural typing: any class with the right methods matches, without inheriting. A base class uses nominal typing: a class matches only if it inherits from it. I use a Protocol to describe things I do not own, such as "any LLM client with a complete method", which also makes fakes for tests trivial. I use a base class when I want to share real code between subclasses.</p>` },
    { q: 'How would you introduce mypy to a large untyped codebase?', a: `<p>Gradually. I commit a config file, get mypy passing on a small part, and set the old folders to ignore errors while new modules are strict. I hint the most-imported modules first because that checks every caller. I add mypy to CI with a pinned version so no new errors get in, and add hints to old code whenever it is touched. I track the ignored folders and ignore comments as a shrinking list.</p>` },
    { q: 'If the code passes mypy, why would you still need Pydantic?', a: `<p>mypy checks source code, not data. A JSON reply from a model or an API is <code>Any</code> to the checker, and a hint on it is only a claim. Pydantic validates the real data at run time and either gives me a typed object or a clear error. So I validate at the edges and rely on static types inside.</p>` }
  ],
  checklist: [
    `Add hints to the parameters and return value of every new function.`,
    `Mark every "may be missing" result as <code>| None</code> and handle it at the call site.`,
    `Describe each outside client with a Protocol so tests can pass in a fake.`,
    `Run mypy locally before every commit.`,
    `Commit a mypy config: strict for new code, relaxed for old folders.`,
    `Pin the mypy version in the development requirements.`,
    `Add mypy to the build so a new type error blocks the merge.`,
    `Parse every model reply, API body and config file with a Pydantic model.`,
    `Replace each bare ignore comment with a specific error code and a reason.`,
    `Track unchecked folders and ignore comments as a list that must shrink.`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-python-testing — pytest & Mocking API Calls                     */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-python-testing'] = {
  hook: `You cannot assert that a model's answer equals a fixed string when it words things differently each time. So you test everything around the model, and your unit tests never call it.`,
  intro: `<p>A <span class="term">test</span> is a small piece of code that runs your real code and checks the result. Tests are how you know a change did not break something, and how the client's team will know after you leave. <span class="term">pytest</span> is the most widely used test tool for Python. You write plain functions with plain <code>assert</code> lines, and pytest finds and runs them.</p>
<p>AI applications add a twist. The model is slow, costs money per call, needs a secret key, and gives slightly different answers each time. If your tests call it, they become slow, costly and <span class="term">flaky</span> (they pass or fail at random). The answer is to replace the model with a stand-in during tests. A <span class="term">mock</span> or <span class="term">fake</span> is an object that looks like the real client to your code but returns whatever you tell it to.</p>
<p>That leaves a fair question: if the model is replaced, what is being tested? Everything else, and that is most of your code: building the prompt, parsing the reply, choosing which tool to run, retrying on failure, and falling back when things go wrong. Whether the model's answers are <em>good</em> is a different question with a different tool, called <span class="term">evals</span> (scored runs against the real model, covered in a later lesson). This lesson draws that line clearly.</p>`,
  realLife: {
    title: 'A flight simulator, and a QA lead with a hard question',
    body: `<p><strong>The analogy.</strong> Pilots practise an engine failure many times before they ever meet one. They do not switch off a real engine over a real city to do it. They use a simulator: the cockpit is real, the pilot's actions are real, and the world outside is scripted. A mocked test is the same deal. Your code is real. The model on the other end is a script you wrote: "this time answer normally, this time time out, this time reply with nonsense". You get to rehearse the bad days safely, as often as you like.</p>
<p><strong>At a client site.</strong> You are building a support-ticket triage service for a retailer. Their QA lead, who has tested software for fifteen years, asks: "How do you test something that answers differently every time?" You show two layers. First, about forty unit tests that run in a couple of seconds on every change, with no API key on the build machine. They cover reply parsing, prompt building, the retry path and the fallback label. Second, a nightly eval: a few hundred labelled tickets sent to the real model, with a pass rate that must stay above an agreed line.</p>
<p>Three weeks later the model provider has a bad hour. Calls time out. The service retries, then falls back to the "other" queue, as designed. Nobody had seen that path run in production before. It worked the first time because a test with a fake client had been running it on every change.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>What a test looks like</h4>
<p>Most tests have three steps. People call them <strong>arrange, act, assert</strong>: set things up, run the code, check the result.</p>
<pre>def test_parse_label_reads_json():
    reply = '{"label": "billing"}'        # arrange
    label = parse_label(reply)             # act
    assert label == "billing"              # assert</pre>
<p>If the <code>assert</code> line is true, the test passes. If it is false, pytest marks the test as failed and shows you both values.</p>
<h4>How pytest finds tests</h4>
<ul>
<li>Files named <code>test_something.py</code> (or <code>something_test.py</code>).</li>
<li>Inside them, functions whose names start with <code>test_</code>.</li>
<li>Run <code>pytest</code> in the project folder. A dot is printed for each pass and an <code>F</code> for each failure.</li>
</ul>
<h4>Why unit tests must not call the real model</h4>
<table><thead><tr><th>Problem</th><th>What it does to your tests</th></tr></thead><tbody>
<tr><td>Slow</td><td>Seconds per call. People stop running the tests.</td></tr>
<tr><td>Costs money</td><td>Every run of the build is billed.</td></tr>
<tr><td>Needs a secret key</td><td>The key must sit on every laptop and build machine.</td></tr>
<tr><td>Answers vary</td><td>A test passes today and fails tomorrow with no code change.</td></tr>
<tr><td>Outages</td><td>The provider has a bad day and your build goes red.</td></tr>
</tbody></table>
<h4>Stand-ins: fake and mock</h4>
<p>A <span class="term">fake</span> is a small class you write that has the same methods as the real client and returns scripted replies. A <span class="term">mock</span> is a ready-made object from Python's <code>unittest.mock</code> module that accepts any call, records it, and returns what you configured. Both let you ask afterwards: "what was I called with, and how many times?"</p>
<h4>The trick that makes it possible</h4>
<p>If a function creates its own API client inside, a test cannot swap it. So pass the client in as a parameter: <code>classify(ticket_text, client)</code>. Production passes the real client. Tests pass a fake. This is called <span class="term">dependency injection</span>: the things a function depends on are handed to it from outside.</p>
<div class="callout tip">If code is hard to test, that is feedback about the design. The usual fix is to pass in the thing that talks to the outside world.</div>
<h4>Coming from C#?</h4>
<table><thead><tr><th>xUnit / Moq</th><th>pytest</th></tr></thead><tbody>
<tr><td><code>[Fact]</code> method</td><td>A function named <code>test_...</code></td></tr>
<tr><td><code>[Theory]</code> with <code>[InlineData]</code></td><td><code>@pytest.mark.parametrize</code></td></tr>
<tr><td><code>Assert.Equal(a, b)</code></td><td><code>assert a == b</code></td></tr>
<tr><td><code>Assert.Throws&lt;T&gt;</code></td><td><code>with pytest.raises(T):</code></td></tr>
<tr><td>Constructor set-up, <code>IClassFixture</code></td><td>Fixtures</td></tr>
<tr><td><code>new Mock&lt;IClient&gt;()</code></td><td><code>Mock()</code> or a hand-written fake</td></tr>
</tbody></table>` },
    { name: 'Intermediate', body: `<h4>Fixtures: set-up you ask for by name</h4>
<p>A <span class="term">fixture</span> is a function marked with <code>@pytest.fixture</code> that prepares something a test needs. A test asks for it by listing the fixture's name as a parameter. pytest runs the fixture and passes in the result. If the fixture uses <code>yield</code> where you would expect <code>return</code>, the code after the <code>yield</code> runs as clean-up when the test ends. Put shared fixtures in a file named <code>conftest.py</code> and every test in that folder can use them.</p>
<h4>Three built-in fixtures you will use daily</h4>
<table><thead><tr><th>Fixture</th><th>What it gives you</th></tr></thead><tbody>
<tr><td><code>tmp_path</code></td><td>A new, empty temporary folder (a <code>Path</code>) that belongs to this one test</td></tr>
<tr><td><code>monkeypatch</code></td><td>A way to swap an attribute or environment variable (<code>setattr</code>, <code>setenv</code>, <code>delenv</code>) that is undone when the test ends</td></tr>
<tr><td><code>caplog</code></td><td>The log records written during the test, so you can assert on them</td></tr>
</tbody></table>
<h4>Parametrize: one test, many inputs</h4>
<p><code>@pytest.mark.parametrize("reply, expected", [...])</code> runs the same test once for each row. This is perfect for a parser: list every odd reply the model has ever sent you, with the result you want. Each row is reported as its own test.</p>
<h4>Mock and patch</h4>
<ul>
<li><code>Mock()</code> creates an object that accepts any method call. Set <code>client.complete.return_value = "..."</code> to fix what it returns.</li>
<li><code>side_effect</code> scripts behaviour. Give it an exception and the call raises it. Give it a list and each call takes the next item; an exception in the list is raised when its turn comes.</li>
<li>Afterwards, check the calls: <code>client.complete.call_count</code>, <code>assert_called_once_with(...)</code>, <code>assert_not_called()</code>.</li>
<li><code>patch("module.name")</code> replaces an object for the length of a <code>with</code> block, then puts the original back. Patch the name in the module <em>where your code looks it up</em>. If <code>triage.py</code> says <code>from time import sleep</code>, you patch <code>triage.sleep</code>, not <code>time.sleep</code>.</li>
</ul>
<h4>Testing retries and error paths</h4>
<p>Script the failures: first reply raises a timeout, second reply is good. Then assert three things: the final result, the number of calls made, and that the wait happened. Replace <code>time.sleep</code> so the test does not really wait. Also test the path where every attempt fails, and assert that your own clear error comes out.</p>
<div class="callout warn">Error paths are the code that runs least in production and matters most when it does. If you only test the happy path, the first real outage becomes your test run, with the client watching.</div>
<h4>Useful commands</h4>
<ul>
<li><code>pytest -x</code> stops at the first failure.</li>
<li><code>pytest -k retry</code> runs only tests with "retry" in their name.</li>
<li><code>pytest --lf</code> re-runs only what failed last time.</li>
<li><code>pytest -m "not live"</code> skips tests you marked as <code>live</code>.</li>
</ul>` },
    { name: 'Expert', body: `<h4>What to unit test, and what needs evals</h4>
<table><thead><tr><th>Question</th><th>Same answer every run?</th><th>Tool</th></tr></thead><tbody>
<tr><td>Does a broken or odd reply get parsed safely?</td><td>Yes</td><td>Unit test</td></tr>
<tr><td>Does the prompt contain the right documents, in order, within the size limit?</td><td>Yes</td><td>Unit test</td></tr>
<tr><td>When the model asks for tool X with these arguments, is the right function called and bad input refused?</td><td>Yes</td><td>Unit test</td></tr>
<tr><td>Are timeouts retried, and is the fallback used after the last one?</td><td>Yes</td><td>Unit test</td></tr>
<tr><td>Is the answer correct, grounded in the sources and in the right tone?</td><td>No</td><td>Eval</td></tr>
<tr><td>Does the model pick the right tool for a vague question?</td><td>No</td><td>Eval</td></tr>
</tbody></table>
<p>The rule: if your code decides it, unit test it. If the model decides it, measure it with an eval over many examples and agree a pass rate.</p>
<h4>How mocks lie</h4>
<ul>
<li><strong>A plain Mock accepts anything.</strong> If your code calls <code>client.complet()</code> by mistake, a plain <code>Mock()</code> happily answers. Build mocks from the real class with <code>create_autospec(RealClient)</code> or <code>Mock(spec=RealClient)</code>, so a wrong method name fails the test.</li>
<li><strong>Mocks drift.</strong> The provider changes its reply format, your mock still returns the old one, and every test stays green while production breaks. Keep a few tests marked <code>live</code> that call the real API with made-up data. Run them on a schedule, not on every change.</li>
<li><strong>Over-mocking.</strong> A test that mocks five things and asserts their call order checks the set-up, not the behaviour. Prefer one fake at the outer edge and real code inside.</li>
</ul>
<div class="compare"><div><h5>Hand-written fake</h5><p>A small class with the same methods. Readable and reusable across tests, and it can hold simple state. Costs a few lines to write.</p></div><div><h5>Mock from unittest.mock</h5><p>No class to write, and built-in call checks. Easy to misuse without <code>spec</code>, and long mock set-ups are hard to read.</p></div></div>
<h4>Keeping tests stable</h4>
<p>Tests go flaky when they depend on the clock, random numbers, test order or the network. Pass those in or patch them. For prompts, a <span class="term">snapshot test</span> stores the full prompt text in a file and fails when it changes, so an accidental edit shows up in code review. Async code needs a pytest plugin to run <code>async def</code> tests, and <code>AsyncMock</code> for awaited calls.</p>
<h4>In the build</h4>
<p>Run unit tests on every change, on a machine with no API key. Then nothing can call a provider by accident. Run live tests and evals as separate jobs, with the key taken from the build system's secret store. If you record real replies for replay, remove secrets and client data before committing them.</p>
<h4>In front of the client</h4>
<p>The QA or risk lead will ask: <em>"How do you test a system whose answers change?"</em> Answer with the two layers and bring evidence for each. For unit tests: how many, how long they take, and the failure paths covered (timeout, rate limit, malformed reply, empty input). For evals: the size of the data set, the pass rate and the agreed threshold. Keep the two numbers apart. A green build says the plumbing works. It says nothing about answer quality.</p>
<p>The security lead will ask: <em>"Do your tests send our data to the model provider?"</em> The answer should be a flat no: unit tests use fakes and made-up data, and live tests use only data the client has approved for that purpose.</p>` }
  ],
  flow: {
    title: 'How a test with a fake model client runs',
    steps: [
      { title: 'Collect', desc: 'pytest finds files named test_*.py and the functions inside them that start with test_.' },
      { title: 'Prepare fixtures', desc: 'For each test, pytest runs the fixtures named in its parameters, such as tmp_path or monkeypatch.' },
      { title: 'Script the fake', desc: 'The test builds a fake client and tells it what to do: reply normally, raise a timeout, return nonsense.' },
      { title: 'Call the real code', desc: 'The test calls your real function and passes the fake in where the real client would go.' },
      { title: 'Code runs as usual', desc: 'Your function builds the prompt, calls the client, parses the reply and retries on failure.' },
      { title: 'Assert', desc: 'The test checks the result, and also what the fake received: the prompt text and the number of calls.' },
      { title: 'Clean up', desc: 'Patches are undone and fixture clean-up runs, so the next test starts from a clean state.' },
      { title: 'Report', desc: 'pytest prints passes and failures. In the build, one failure blocks the merge.' }
    ]
  },
  code: [
    { lang: 'python', title: 'triage.py: the code under test (the model client is passed in)', code: `# triage.py -- label a support ticket with an LLM. The client is passed in.
import json
import time
from pathlib import Path
from typing import Protocol

LABELS = {"billing", "technical", "account", "other"}


class LLMClient(Protocol):
    def complete(self, prompt: str) -> str: ...


class TransientError(Exception):
    """A failure worth retrying: timeout, rate limit, overloaded server."""


class TriageError(Exception):
    """We could not get a usable answer."""


def load_tickets(path: Path) -> list[str]:
    """Read ticket texts from a JSON Lines file, skipping blank lines."""
    with path.open(encoding="utf-8") as f:
        return [json.loads(line)["text"] for line in f if line.strip()]


def build_prompt(ticket_text: str) -> str:
    return (
        "Classify the support ticket into one label.\\n"
        f"Allowed labels: {', '.join(sorted(LABELS))}\\n"
        'Reply with JSON only, like {"label": "billing"}.\\n'
        f"<ticket>{ticket_text.strip()}</ticket>"
    )


def parse_label(reply: str) -> str:
    """Turn the model's reply into a label. Broken or unknown replies become 'other'."""
    try:
        label = json.loads(reply)["label"]
    except (json.JSONDecodeError, KeyError, TypeError):
        return "other"
    label = str(label).strip().lower()
    return label if label in LABELS else "other"


def classify(ticket_text: str, client: LLMClient, max_attempts: int = 3) -> str:
    if not ticket_text.strip():
        raise ValueError("ticket_text is empty")
    prompt = build_prompt(ticket_text)
    for attempt in range(1, max_attempts + 1):
        try:
            return parse_label(client.complete(prompt))
        except TransientError as err:
            if attempt == max_attempts:
                raise TriageError(f"gave up after {attempt} attempts") from err
            time.sleep(2 ** attempt)      # wait 2s, then 4s, before the next try
    raise AssertionError("unreachable")` },
    { lang: 'python', title: 'test_triage.py: fixtures, parametrize, a fake client, Mock, patch and tmp_path', code: `# test_triage.py -- run with:  pytest -q     (no network, no API key needed)
from unittest.mock import Mock, patch

import pytest

import triage


class FakeClient:      # a hand-made stand-in: scripted replies, records every prompt
    def __init__(self, replies):
        self.replies = list(replies)
        self.prompts = []

    def complete(self, prompt: str) -> str:
        self.prompts.append(prompt)
        reply = self.replies.pop(0)
        if isinstance(reply, Exception):      # a scripted failure
            raise reply
        return reply


@pytest.fixture
def no_sleep(monkeypatch):     # swap time.sleep for a recorder: retry tests run at once
    waits = []
    monkeypatch.setattr(triage.time, "sleep", waits.append)   # undone after the test
    return waits


@pytest.mark.parametrize("reply, expected", [
    ('{"label": "billing"}', "billing"),
    ('{"label": " Technical "}', "technical"),    # messy case and spaces
    ('{"label": "refund"}', "other"),             # not an allowed label
    ("Sure! The label is billing.", "other"),     # not JSON at all
    ('["billing"]', "other"),                     # JSON, but the wrong shape
])
def test_parse_label(reply, expected):
    assert triage.parse_label(reply) == expected


def test_prompt_contains_ticket_and_every_label():
    prompt = triage.build_prompt("  I was charged twice  ")
    assert "<ticket>I was charged twice</ticket>" in prompt
    assert all(label in prompt for label in triage.LABELS)


def test_retries_then_succeeds(no_sleep):
    client = FakeClient([triage.TransientError("rate limited"), '{"label": "billing"}'])
    assert triage.classify("charged twice", client) == "billing"
    assert len(client.prompts) == 2 and no_sleep == [2]   # one wait of 2 seconds


def test_gives_up_after_max_attempts():
    client = Mock()
    client.complete.side_effect = triage.TransientError("timeout")
    with patch("triage.time.sleep") as fake_sleep:        # replaced only inside this block
        with pytest.raises(triage.TriageError, match="gave up after 3"):
            triage.classify("hello", client)
    assert client.complete.call_count == 3
    assert fake_sleep.call_count == 2                     # no wait after the last try


def test_empty_ticket_never_calls_the_api():
    client = Mock()
    with pytest.raises(ValueError):
        triage.classify("   ", client)
    client.complete.assert_not_called()


def test_load_tickets(tmp_path):
    file = tmp_path / "tickets.jsonl"                     # a fresh folder per test
    file.write_text('{"text": "a"}\\n\\n{"text": "b"}\\n', encoding="utf-8")
    assert triage.load_tickets(file) == ["a", "b"]` },
    { lang: 'text', title: 'Config, everyday commands and a CI job that never needs an API key', code: `# pyproject.toml -- tell pytest where tests live and declare a "live" marker
[tool.pytest.ini_options]
testpaths = ["tests"]
pythonpath = ["src"]              # so tests can "import triage" from src/ (pytest 7+)
addopts = "-q --strict-markers"
markers = [
    "live: calls the real provider API (needs a key, costs money)",
]

# tests/test_live.py -- the few tests that DO call the real API are marked:
#   @pytest.mark.live
#   def test_real_api_still_returns_json(): ...

# Everyday commands
#   pytest                        run everything under tests/
#   pytest -x                     stop at the first failure
#   pytest -k retry               only tests with "retry" in the name
#   pytest --lf                   re-run only the tests that failed last time
#   pytest -m "not live"          skip tests marked live

# .github/workflows/tests.yml -- GitHub Actions shown; other CI tools look similar.
# Check each action's README for its current version tag.
name: tests
on: [push, pull_request]
jobs:
  unit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.11"
      - run: pip install -r requirements-dev.txt
      - run: mypy src
      - run: pytest -m "not live"      # fast and free: no API key exists in this job` }
  ],
  pitfalls: [
    `Calling the real model in unit tests. The tests become slow, costly and flaky, and the build needs a secret key. Pass the client in and use a fake.`,
    `Asserting on the exact wording of a model's answer. Wording changes from run to run. Unit test your own code, and score answer quality with evals.`,
    `Testing only the happy path. Timeouts, rate limits, malformed replies and empty input need tests most, because you rarely see them until production.`,
    `Using a plain <code>Mock()</code> with no <code>spec</code>. A misspelled method name is accepted and the test passes for the wrong reason. Use <code>create_autospec</code> or a hand-written fake.`,
    `Letting retry tests really sleep. A test suite that waits out real backoff delays stops being run. Patch <code>time.sleep</code> or pass the sleep function in.`,
    `Never checking fakes against the real API. Providers change reply formats. Keep a few scheduled live tests with made-up data.`
  ],
  quiz: [
    { q: 'Why does <code>classify(ticket_text, client)</code> take the client as a parameter and not create it inside?', options: ['So that the function runs faster in production', 'So that a test can pass in a fake client instead', 'So that the API key is hidden from the function', 'So that pytest can find the function by its name'], answer: 1, why: 'Passing the dependency in (dependency injection) lets production use the real client and tests use a stand-in, with no change to the function.' },
    { q: 'A test sets <code>client.complete.side_effect = [TransientError("x"), "ok"]</code> on a Mock. What do the first two calls do?', options: ['Both calls return the whole list as their result', 'The first returns ok and the second raises the error', 'The first raises the error and the second returns ok', 'Both calls raise, since an error in the list wins'], answer: 2, why: 'With a list, each call takes the next item in order. An item that is an exception is raised, and any other item is returned.' },
    { q: 'Which of these belongs in an eval, not in a unit test?', options: ['Whether a broken JSON reply falls back to the label other', 'Whether the prompt that is built includes the ticket text', 'Whether a timeout is retried no more than three times', 'Whether the model labels real tickets accurately enough'], answer: 3, why: 'The other three are decided by your code and give the same result every run. Label accuracy is decided by the model and must be measured over many examples.' },
    { q: 'A test calls <code>monkeypatch.setenv("TRIAGE_MODEL", "small")</code>. What happens to that variable when the test ends?', options: ['The change is undone, so other tests are not affected', 'It stays set for all the tests that run after this one', 'It is saved into the settings of the machine itself', 'It is kept, but only in the case that the test passed'], answer: 0, why: 'monkeypatch restores everything it changed when the test finishes. That keeps tests independent of each other.' },
    { q: 'What is the main risk of using a plain <code>Mock()</code> with no spec as the model client?', options: ['It calls the real API for any method left unconfigured', 'It makes each test wait for a real network timeout', 'A misspelled method name is accepted without complaint', 'It can be used in one test and must then be rebuilt'], answer: 2, why: 'A plain Mock accepts any attribute or method name, so a typo in your code goes unnoticed. A spec makes the mock match the real class.' },
    { q: 'What does the <code>tmp_path</code> fixture give a test?', options: ['The path of the folder that holds the test file', 'A new, empty temporary folder just for this test', 'A fake file object that never touches the disk', 'The project root, wiped clean before each test'], answer: 1, why: 'tmp_path is a real temporary directory, unique to each test, so file tests cannot clash or touch project files.' }
  ],
  takeaways: [
    `pytest runs functions named <code>test_...</code> in files named <code>test_*.py</code>, and a plain <code>assert</code> is the check.`,
    `Unit tests never call the real model. Pass the client in and give tests a fake or a mock.`,
    `If your code decides it, unit test it. If the model decides it, measure it with an eval.`,
    `Use <code>parametrize</code> to list every odd reply your parser must survive.`,
    `Script failures with <code>side_effect</code> and test retries, the final error and the fallback.`,
    `Give mocks a spec, keep a few scheduled live tests, and run unit tests in a build that has no API key.`
  ],
  interview: [
    { q: 'How do you test code that calls an LLM?', a: `<p>I split it in two. The parts my code controls, such as prompt building, reply parsing, tool routing, retries and fallbacks, get fast unit tests with the model client replaced by a fake that returns scripted replies and errors. The model's answer quality is not a unit test question because it varies from run to run, so I measure it with evals: a labelled data set, a scoring method and an agreed pass rate, run separately from the unit tests.</p>` },
    { q: 'What is the difference between a fake and a mock, and when do you use each?', a: `<p>A fake is a small working class I write that has the same interface and simple scripted behaviour. A mock is a generic object from <code>unittest.mock</code> that records calls and returns configured values. I prefer a fake for a client used across many tests because it reads clearly. I use a mock for quick one-off checks such as "this was never called", and I give it a spec so typos fail.</p>` },
    { q: 'How do you test retry logic without slow tests?', a: `<p>I script the client to fail a set number of times and then succeed, using a fake or <code>side_effect</code>. I replace the sleep function with <code>monkeypatch</code> or <code>patch</code> so no real waiting happens, and I record the waits. Then I assert the result, the number of calls and the waits. I also test the case where all attempts fail and check that the right error is raised.</p>` },
    { q: 'What are the dangers of mocking?', a: `<p>Mocks can pass while reality fails. A plain mock accepts misspelled methods, mocked replies can drift from the real API's format, and heavy mocking ends up testing the set-up, not the behaviour. I reduce this with <code>create_autospec</code>, by faking only at the outer boundary, and with a small number of live contract tests run on a schedule.</p>` }
  ],
  checklist: [
    `Pass every API client into your functions as a parameter.`,
    `Write a fake client that returns scripted replies and records prompts.`,
    `Add a parametrized test with every malformed reply you have seen.`,
    `Assert that the built prompt contains the input and the rules you expect.`,
    `Test the retry path: fail, then succeed, with sleep replaced.`,
    `Test the give-up path and check your own error type is raised.`,
    `Give every Mock a spec so wrong method names fail.`,
    `Mark tests that call the real API as live and keep them out of the default run.`,
    `Run unit tests on every change in a build job that has no API key.`,
    `Report unit test results and eval pass rates to the client as two separate numbers.`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-python-logging — Structured Logging                             */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-python-logging'] = {
  hook: `When a client says "the assistant gave a wrong answer on Tuesday around three", your logs are the only witness. A print statement is a witness with no memory.`,
  intro: `<p>A <span class="term">log</span> is a record your program writes about what it did: a request arrived, a model was called, something failed. When a system runs on a client's servers, you cannot stand next to it and watch. Logs are how you find out what happened, hours or weeks later.</p>
<p>Python has a built-in <code>logging</code> module that does this job properly. It stamps each message with a time and a <span class="term">level</span> (how serious it is), lets you turn detail up or down without changing code, and sends messages wherever they need to go. <span class="term">Structured logging</span> goes one step further. Each log line is not a sentence but a small record with named fields, usually written as JSON, so a search tool can filter and add up those fields.</p>
<p>AI systems need a few fields that ordinary web apps do not: which model was called, how many <span class="term">tokens</span> (the chunks of text a model reads and writes, which you pay for) went in and out, how long it took, what it cost, and how it ended. They also carry a special risk. Prompts often contain the client's private data, and a careless log line copies that data into a place with weaker protection. This lesson covers both: what to log, and what you must never log.</p>`,
  realLife: {
    title: 'A till receipt, and a complaint at a bank',
    body: `<p><strong>The analogy.</strong> Compare a diary with a shop's till receipts. The diary says "busy day, sold lots, one customer was upset". A till receipt has the same fields every time: time, till number, item, price, how it was paid. With a year of diary pages you can answer almost nothing. With a year of receipts you can answer "how many refunds did till 4 give on Tuesdays?" in seconds. Printed messages are the diary. Structured logs are the receipts.</p>
<p><strong>At a client site.</strong> A bank runs an internal assistant you built that answers staff questions about lending policy. A manager complains: on Tuesday afternoon it gave a wrong answer about a loan limit. The error screen and every reply carry a short <em>request id</em>. Support gives you that id. You filter the logs by it and see the whole story in order: the request arrived, the search step returned zero documents because a filter was set wrongly, and the model answered anyway from its general knowledge. You have the cause in ten minutes, and it was not the model.</p>
<p>The same week the bank's security team reviews the system and asks: "Are staff questions or customer details stored in your logs?" You show the list of fields: ids, counts, timings, a fingerprint of the prompt, never the text. The full prompts are kept, with the bank's written approval, in a separate store with its own access rules and a fixed deletion date. The review passes because that decision was made on day one, not after the question was asked.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Why print is not enough</h4>
<ul>
<li><strong>No time.</strong> You cannot tell when it happened or how long a step took.</li>
<li><strong>No level.</strong> A fatal error and a routine note look the same.</li>
<li><strong>No switch.</strong> To silence debug prints you must edit the code.</li>
<li><strong>No structure.</strong> Finding "all failed calls slower than five seconds" means guessing at text patterns.</li>
<li><strong>No context.</strong> With fifty users at once, the lines from different requests are mixed together.</li>
</ul>
<h4>The four parts of the logging module</h4>
<table><thead><tr><th>Part</th><th>Job</th><th>Picture</th></tr></thead><tbody>
<tr><td><span class="term">Logger</span></td><td>What your code calls: <code>log.info(...)</code></td><td>The pen each module writes with</td></tr>
<tr><td><span class="term">Level</span></td><td>How serious the message is</td><td>The colour of the ink</td></tr>
<tr><td><span class="term">Handler</span></td><td>Where the message goes: screen, file, network</td><td>The tray the page is dropped in</td></tr>
<tr><td><span class="term">Formatter</span></td><td>How the line is laid out</td><td>The form the page is printed on</td></tr>
</tbody></table>
<h4>Levels</h4>
<table><thead><tr><th>Level</th><th>Use it for</th></tr></thead><tbody>
<tr><td><code>DEBUG</code></td><td>Fine detail for the developer. Off in production.</td></tr>
<tr><td><code>INFO</code></td><td>Normal events worth a record: request finished, model called.</td></tr>
<tr><td><code>WARNING</code></td><td>Something odd that the system handled: a retry, a fallback.</td></tr>
<tr><td><code>ERROR</code></td><td>An operation failed. Someone should look.</td></tr>
<tr><td><code>CRITICAL</code></td><td>The whole service is in trouble.</td></tr>
</tbody></table>
<p>You set a minimum level. Anything below it is dropped. Production usually runs at <code>INFO</code>.</p>
<h4>Plain line versus structured line</h4>
<pre>Called model for req 7f3a, took 812 ms, 420 in / 12 out tokens

{"event": "llm_call", "request_id": "req-7f3a", "latency_ms": 812,
 "input_tokens": 420, "output_tokens": 12, "outcome": "ok"}</pre>
<p>A person can read both. Only the second can be searched reliably by a machine: "show every <code>llm_call</code> where <code>outcome</code> is error and <code>latency_ms</code> is over 5000". The event name stays the same every time, and the values that change go into fields.</p>
<div class="callout tip">Write the log line for the person who will be woken at night to read it. They need what happened, to which request, and with what result, without opening the code.</div>
<h4>Coming from C#?</h4>
<table><thead><tr><th>.NET</th><th>Python</th></tr></thead><tbody>
<tr><td><code>ILogger&lt;T&gt;</code> injected</td><td><code>logging.getLogger(__name__)</code> at the top of the module</td></tr>
<tr><td><code>LogInformation</code>, <code>LogWarning</code></td><td><code>log.info</code>, <code>log.warning</code></td></tr>
<tr><td>Logging providers, Serilog sinks</td><td>Handlers</td></tr>
<tr><td>Message templates with named values</td><td>A fixed event name plus <code>extra={...}</code> fields</td></tr>
<tr><td><code>BeginScope</code></td><td>A context variable plus a logging filter</td></tr>
</tbody></table>` },
    { name: 'Intermediate', body: `<h4>Configure once, at the front door</h4>
<p>Each module asks for a logger by name: <code>log = logging.getLogger(__name__)</code>. Loggers form a tree by their dotted names, and every record travels up to the <span class="term">root logger</span> at the top. So you attach one handler with one formatter to the root, once, in the program's entry point. Library code and your own modules only call <code>log.info(...)</code>. They never set up handlers.</p>
<h4>Adding fields with extra</h4>
<p>Pass a dict as <code>extra</code>: <code>log.info("claim_received", extra={"claim_id": "C-1042"})</code>. Python copies each key onto the log record as an attribute. The JSON formatter in the code tab then writes every attribute that is not one of the standard ones. Do not use a key that the record already has, such as <code>name</code> or <code>message</code>. Python raises an error for those.</p>
<h4>Errors with tracebacks</h4>
<p>Inside an <code>except</code> block, call <code>log.exception("claim_failed")</code>. It logs at <code>ERROR</code> level and attaches the traceback. Log an error once, at the place that handles it. If every layer logs the same error and raises it again, one failure becomes five alarming lines.</p>
<h4>Correlation ids</h4>
<p>A <span class="term">correlation id</span> (also called a request id) is a short unique value given to one request and stamped on every log line that request causes. Filter by it and you see one request's full story, in order, even with hundreds running at once.</p>
<ol>
<li>At the front door, take the id from the incoming request if the caller sent one. Otherwise create one.</li>
<li>Store it in a <span class="term">context variable</span> (<code>contextvars.ContextVar</code>): a variable that holds a separate value for each request being handled.</li>
<li>A logging <span class="term">filter</span> reads the variable and stamps the id on every record. No function needs an extra parameter.</li>
<li>Send the id onwards in calls to other services, and back to the user in the response, so a complaint can quote it.</li>
</ol>
<h4>What to log for every model call</h4>
<table><thead><tr><th>Field</th><th>Why you want it</th></tr></thead><tbody>
<tr><td><code>request_id</code></td><td>Ties the call to one user request</td></tr>
<tr><td><code>model</code>, <code>prompt_version</code></td><td>Explains a change in behaviour after a release</td></tr>
<tr><td><code>input_tokens</code>, <code>output_tokens</code></td><td>Usage, taken from the provider's reply</td></tr>
<tr><td><code>latency_ms</code></td><td>Speed, per call</td></tr>
<tr><td><code>cost_usd</code></td><td>An estimate: tokens times a dated price table in config. The provider's invoice is the truth</td></tr>
<tr><td><code>outcome</code></td><td>ok, error, refused, fallback, and the error type</td></tr>
<tr><td>retries, tool names, document ids</td><td>What the system did to get the answer</td></tr>
</tbody></table>
<h4>What never goes in a log</h4>
<ul>
<li><strong>Secrets:</strong> API keys, passwords, access tokens, authorization headers.</li>
<li><strong>Raw personal data:</strong> names, account or card numbers, health details, addresses. Log an internal id instead.</li>
<li><strong>Full prompts and replies that contain client data,</strong> unless the client has approved it in writing, including where they are kept, for how long, and who may read them.</li>
</ul>
<div class="callout warn">Logs usually have weaker protection than the database. They are copied to search tools, read by more people and kept for longer. Treat every field you log as something a wider audience will see.</div>` },
    { name: 'Expert', body: `<h4>Logging prompts the right way</h4>
<p>You often need the full prompt and reply to debug a wrong answer or to build evals. Keep them out of the general log stream. Put only a fingerprint (a hash), a length and a prompt version in the logs. Store the full text in a separate place with tighter access and a fixed retention period, linked by request id. Where the client requires it, remove personal data before writing. Pattern-based removal catches fixed shapes such as email addresses and card numbers, and misses names and free text. Present it as risk reduction, not as a guarantee.</p>
<div class="callout idea">This is general information, not legal advice. Privacy and record-keeping rules differ by country and industry. Confirm what may be logged, where and for how long with the client's counsel or compliance team, and get it in writing.</div>
<h4>Logs, metrics and traces</h4>
<p>Logs are single events with detail. <span class="term">Metrics</span> are numbers added up over time, such as calls per minute. <span class="term">Traces</span> show one request's path through several services as timed steps. A metric tells you something is wrong, a trace shows where, a log says why. OpenTelemetry is the widely used open standard for all three, and its trace id can serve as your correlation id.</p>
<h4>Failure modes</h4>
<table><thead><tr><th>What goes wrong</th><th>Defence</th></tr></thead><tbody>
<tr><td>A slow log destination blocks every request</td><td>Hand records to a queue and write from a background thread (<code>QueueHandler</code> with <code>QueueListener</code>)</td></tr>
<tr><td>Secrets leak through error messages, dumped request objects or URLs</td><td>Log chosen fields only, never a whole object; test log output for key patterns</td></tr>
<tr><td>The request id vanishes inside a thread pool</td><td>By default a plain pool thread does not get your context. Run the work with <code>contextvars.copy_context()</code>, or use <code>asyncio.to_thread</code>, which copies it</td></tr>
<tr><td>Every line appears twice</td><td>Handlers were added twice. Configure in one place and clear old handlers first</td></tr>
<tr><td>User text forges fake log lines with line breaks</td><td>JSON output escapes line breaks, so one event stays one line</td></tr>
<tr><td>Log bills grow faster than usage</td><td>Keep DEBUG off, log once per model call (not per streamed token), sample routine successes, keep every error</td></tr>
</tbody></table>
<h4>Levels in production</h4>
<p>Read the level from an environment variable so operations staff can raise detail for an hour without a new release. Agree with whoever is on call that <code>ERROR</code> means a person needs to act. If routine events are logged as errors, people stop reading them and miss the real one.</p>
<h4>In front of the client</h4>
<p>The security or compliance lead will ask three things: <em>"What exactly do you record about our users? Who can read it? How long is it kept?"</em> Bring a one-page log schema that lists every field with an example, a real sample line with made-up values, the retention period and the access list, and a test showing that keys and personal data patterns do not appear in log output.</p>
<p>The service owner will ask something different: <em>"Can you show me what happened in this one complaint?"</em> Do it live. Take a request id, filter, and walk through the steps in under a minute. Then show the numbers the same logs give for free: typical and slow-case latency, error rate, and cost per request.</p>` }
  ],
  flow: {
    title: 'One request, followed by its id',
    steps: [
      { title: 'Arrive', desc: 'A request comes in. The app takes the request id the caller sent, or creates a new one.' },
      { title: 'Set context', desc: 'The id is stored in a context variable, so every log line in this request can pick it up.' },
      { title: 'Log the start', desc: 'One INFO line: request_started, with the route and the internal user id. No message text.' },
      { title: 'Retrieve', desc: 'The search step logs how many documents it found and their ids, not their contents.' },
      { title: 'Call the model', desc: 'The wrapper logs one line: model, prompt version, tokens, latency, estimated cost, outcome.' },
      { title: 'Handle failure', desc: 'If something breaks, one ERROR line with the traceback is written where the error is handled.' },
      { title: 'Reply', desc: 'The response carries the request id back, so a user or support agent can quote it.' },
      { title: 'Investigate', desc: 'Later, someone filters the logs by that id and reads the whole story in order.' }
    ]
  },
  code: [
    { lang: 'python', title: 'jsonlog.py: a JSON formatter with only the standard library', code: `# jsonlog.py -- one JSON object per log line, standard library only
import json
import logging
import sys
from datetime import datetime, timezone

# Every attribute a plain LogRecord already has. Anything else came from extra={...}.
_STANDARD = set(logging.LogRecord("", 0, "", 0, "", (), None).__dict__) | {"message", "asctime"}


class JsonFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        entry = {
            "ts": datetime.fromtimestamp(record.created, tz=timezone.utc).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "event": record.getMessage(),
        }
        for key, value in record.__dict__.items():
            if key not in _STANDARD:              # the key-value fields you passed in
                entry[key] = value
        if record.exc_info:                       # log.exception(...) adds a traceback
            entry["error"] = self.formatException(record.exc_info)
        return json.dumps(entry, default=str)     # default=str: never crash on odd types


def setup_logging(level: str = "INFO") -> None:
    handler = logging.StreamHandler(sys.stdout)   # containers collect stdout
    handler.setFormatter(JsonFormatter())
    root = logging.getLogger()                    # the root logger: parent of all
    root.handlers.clear()                         # no duplicate lines on re-setup
    root.addHandler(handler)
    root.setLevel(level)


if __name__ == "__main__":
    setup_logging()
    log = logging.getLogger("claims.api")         # name loggers after the module
    log.debug("not shown: DEBUG is below the INFO level")
    log.info("claim_received", extra={"claim_id": "C-1042", "pages": 3})
    try:
        1 / 0
    except ZeroDivisionError:
        log.exception("claim_failed", extra={"claim_id": "C-1042"})
# Prints two lines like these (the timestamp and traceback will differ):
# {"ts": "2026-12-15T09:30:00.123456+00:00", "level": "INFO", "logger": "claims.api",
#  "event": "claim_received", "claim_id": "C-1042", "pages": 3}
# {"ts": "...", "level": "ERROR", "logger": "claims.api", "event": "claim_failed",
#  "claim_id": "C-1042", "error": "Traceback (most recent call last): ..."}` },
    { lang: 'python', title: 'A request id on every line, carried by contextvars and a logging filter', code: `# context.py -- carry a request id onto every log line without passing it around
import contextvars
import logging
import uuid

# A ContextVar holds one value per request, even when many requests run at once.
request_id_var: contextvars.ContextVar[str] = contextvars.ContextVar("request_id", default="-")


class RequestIdFilter(logging.Filter):
    """Runs for every record and stamps the current request id on it."""

    def filter(self, record: logging.LogRecord) -> bool:
        record.request_id = request_id_var.get()
        return True                           # True = keep the record


def retrieve(question: str) -> None:
    # Deep inside the call chain. No request_id parameter, yet the id is on the line.
    log.info("retrieval_done chunks=%d", 4)


def handle_request(question: str, incoming_id: str | None = None) -> None:
    # Reuse the caller's id if one was sent (for example in an X-Request-ID header).
    token = request_id_var.set(incoming_id or uuid.uuid4().hex[:12])
    try:
        log.info("request_started")
        retrieve(question)
        log.info("request_finished")
    finally:
        request_id_var.reset(token)           # do not leak the id into the next request


handler = logging.StreamHandler()
handler.addFilter(RequestIdFilter())          # on the handler: covers every logger
handler.setFormatter(logging.Formatter("%(levelname)s %(request_id)s %(name)s %(message)s"))
logging.basicConfig(level=logging.INFO, handlers=[handler])
log = logging.getLogger("rag.api")

handle_request("What is my deductible?", incoming_id="req-7f3a")
handle_request("Is flood damage covered?")
log.info("outside any request")
# INFO req-7f3a rag.api request_started
# INFO req-7f3a rag.api retrieval_done chunks=4
# INFO req-7f3a rag.api request_finished
# INFO 3b1c9e0a52d4 rag.api request_started      (a new random id each time)
# INFO 3b1c9e0a52d4 rag.api retrieval_done chunks=4
# INFO 3b1c9e0a52d4 rag.api request_finished
# INFO - rag.api outside any request
# With the JsonFormatter from block 1, request_id shows up as a JSON field by itself.` },
    { lang: 'python', title: 'A logged LLM call wrapper: one safe line per call, success or failure', code: `# llm_logging.py -- every model call leaves exactly one safe, searchable log line
import hashlib
import logging
import time

from jsonlog import setup_logging             # block 1, saved as jsonlog.py

MODEL = "your-model-name"                     # take a current name from the provider's docs
# Prices change often. Load them from config. These are placeholders, NOT real prices.
PRICE_PER_1K = {"input": 0.001, "output": 0.002}
log = logging.getLogger("llm")


class FakeClient:
    """Stands in for a provider SDK. Real SDKs also report token usage."""

    def complete(self, model: str, prompt: str) -> dict:
        return {"text": "Flood damage is not covered.", "input_tokens": 420, "output_tokens": 12}


def logged_completion(client, prompt: str, *, request_id: str, prompt_version: str) -> str:
    start = time.perf_counter()
    fields = {
        "request_id": request_id,
        "model": MODEL,
        "prompt_version": prompt_version,
        # A fingerprint groups identical prompts without storing the client's text.
        "prompt_sha256": hashlib.sha256(prompt.encode("utf-8")).hexdigest()[:16],
        "prompt_chars": len(prompt),
    }
    try:
        reply = client.complete(MODEL, prompt)
    except Exception as err:
        fields["latency_ms"] = round((time.perf_counter() - start) * 1000)
        log.error("llm_call", extra={**fields, "outcome": "error", "error_type": type(err).__name__})
        raise                                 # log once here, let the caller decide
    cost = (reply["input_tokens"] * PRICE_PER_1K["input"]
            + reply["output_tokens"] * PRICE_PER_1K["output"]) / 1000
    log.info("llm_call", extra={
        **fields,
        "outcome": "ok",
        "latency_ms": round((time.perf_counter() - start) * 1000),
        "input_tokens": reply["input_tokens"],
        "output_tokens": reply["output_tokens"],
        "cost_usd": round(cost, 6),
    })
    return reply["text"]


if __name__ == "__main__":
    setup_logging()
    answer = logged_completion(FakeClient(), "Is flood covered? <policy>...</policy>",
                               request_id="req-7f3a", prompt_version="v3")
    print(answer)
# {"ts": "...", "level": "INFO", "logger": "llm", "event": "llm_call", "request_id": "req-7f3a",
#  "model": "your-model-name", "prompt_version": "v3", "prompt_sha256": "...", "prompt_chars": 38,
#  "outcome": "ok", "latency_ms": 0, "input_tokens": 420, "output_tokens": 12, "cost_usd": 0.000444}
# Flood damage is not covered.` }
  ],
  pitfalls: [
    `Logging full prompts and replies by default. They carry client data into a place with weaker protection. Log a hash, a length and a version, and keep full text only in an approved, separate store.`,
    `Dumping whole request or config objects into a log line. Keys and tokens ride along inside them. Log named fields you chose on purpose.`,
    `Having no request id. With many users at once you cannot tell which lines belong together, and a single complaint cannot be traced.`,
    `Building the message with changing values inside it, such as an f-string with the user id. Keep the event name fixed and put values in fields so lines can be grouped and counted.`,
    `Logging the same error at every layer and raising it again. One failure looks like five. Log once, where the error is handled.`,
    `Leaving DEBUG on in production, or logging inside a per-token loop. Volume and cost explode, and the useful lines are buried.`
  ],
  quiz: [
    { q: 'What is the main benefit of JSON log lines over free-text messages?', options: ['JSON lines take far less disk space than text lines', 'Tools can filter and add up the fields reliably', 'JSON logs are encrypted, so secrets in them stay safe', 'Python writes JSON faster than it writes plain strings'], answer: 1, why: 'Named fields let a search tool filter and aggregate without guessing at text patterns. JSON is not smaller, faster or encrypted.' },
    { q: 'Which of these should NOT be in the log line for a model call by default?', options: ['The number of input and output tokens that were used', 'The model name and the version of the prompt template', 'The latency in milliseconds and how the call ended', 'The full prompt text with the customer message in it'], answer: 3, why: 'Prompts often hold private client data. By default log only a fingerprint and length; keep full text in an approved separate store, if at all.' },
    { q: 'The root logger is set to <code>INFO</code>. A module calls <code>log.debug("cache miss")</code>. What happens?', options: ['Nothing is written, as DEBUG is below the INFO level', 'It is written, but it is marked as a low priority', 'An error is raised about a level that is not allowed', 'It is written to a file and kept off the console'], answer: 0, why: 'The level is a minimum. Messages below it are dropped, which is how you turn detail off without editing code.' },
    { q: 'What is a correlation id for?', options: ['It encrypts the log lines that belong to one customer', 'It counts how many requests each user has sent today', 'It ties together every log line caused by one request', 'It tells the model which earlier chat it should resume'], answer: 2, why: 'One id stamped on every line of a request lets you filter the logs and read that request from start to finish.' },
    { q: 'Why keep the request id in a <code>ContextVar</code> and not in an ordinary global variable?', options: ['A global variable cannot hold text in async Python code', 'Each request in flight sees its own value, not another\'s', 'A ContextVar is saved to disk and so survives a restart', 'The logging module refuses to read any global variable'], answer: 1, why: 'A global has one value for the whole process, so concurrent requests would overwrite each other. A context variable keeps a separate value per request.' },
    { q: 'Inside an <code>except</code> block you call <code>log.exception("claim_failed")</code>. What does it do?', options: ['It raises the same exception again after it logs it', 'It stops the program as soon as the line is written', 'It logs at DEBUG level so that the line stays hidden', 'It logs at ERROR level and attaches the traceback'], answer: 3, why: 'log.exception is log.error plus the current traceback. It does not raise or exit; use a bare raise if the error should continue upwards.' }
  ],
  takeaways: [
    `Use the <code>logging</code> module, not print: you get time, level, a switch and a destination.`,
    `Structured logs have a fixed event name and named fields, one JSON object per line, so machines can search them.`,
    `Every request gets a correlation id, carried by a context variable and stamped on every line.`,
    `For each model call log the model, prompt version, tokens, latency, estimated cost and outcome.`,
    `Never log secrets or raw personal data. Log full prompts only with the client's written approval, in a separate protected store.`,
    `Configure logging once at the entry point, log each error once, and keep ERROR meaning "a person must act".`
  ],
  interview: [
    { q: 'What would you log for each LLM call in production, and what would you leave out?', a: `<p>I log one structured line per call: request id, model, prompt version, input and output tokens, latency, estimated cost, outcome and error type, plus retries and any tool or document ids. I leave out secrets, raw personal data and the full prompt and reply text. If full text is needed for debugging or evals, it goes to a separate store with tighter access and a retention period, with the client's approval, linked by request id.</p>` },
    { q: 'How do you trace one user request through a system with many concurrent requests?', a: `<p>With a correlation id. I take it from the incoming request or create it at the entry point, store it in a <code>ContextVar</code>, and use a logging filter to stamp it on every record. I pass it to downstream services in a header and return it to the user. Then filtering logs by that id shows the whole request in order. With tracing in place, the trace id does this job.</p>` },
    { q: 'Why structured logging?', a: `<p>Free-text lines need fragile pattern matching to search. Structured lines have named fields, so I can filter and aggregate: all errors for one model, slow-case latency per route, cost per client. A JSON line also keeps a multi-line traceback as one event and escapes line breaks in user text, which prevents forged log lines.</p>` },
    { q: 'How can logging hurt a production service?', a: `<p>Several ways. A slow handler can block request threads, which I avoid with a queue-based handler. Logs can leak secrets or personal data. Volume can drive up cost, especially with DEBUG on or logging per streamed token. And noisy ERROR lines train the on-call team to ignore them. I set levels by environment variable, log chosen fields only, and review volume like any other cost.</p>` }
  ],
  checklist: [
    `Replace print calls with a named logger in every module.`,
    `Configure one JSON handler on the root logger at the program's entry point.`,
    `Create or accept a request id at the front door and store it in a context variable.`,
    `Stamp the request id on every record with a logging filter.`,
    `Wrap every model call so it logs model, tokens, latency, cost and outcome in one line.`,
    `Return the request id to the user in responses and error messages.`,
    `Agree in writing with the client whether prompts may be stored, where and for how long.`,
    `Write a test that scans log output for keys and personal data patterns.`,
    `Read the log level from an environment variable.`,
    `Hand the client a one-page log schema with every field and an example.`
  ]
};

