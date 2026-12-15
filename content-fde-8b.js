// NexLearn content - Forward Deployed Engineering, part 8b
// Section: Electives (Self-Paced): AI System Design & Focused DSA
// Lessons: fde-el-dsa-linear, fde-el-dsa-structures, fde-el-dsa-algorithms, fde-el-complexity
window.CONTENT = window.CONTENT || {};

/* ------------------------------------------------------------------ */
/* fde-el-dsa-linear                                                   */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-el-dsa-linear'] = {
  hook: `Most interview questions about lists and strings are one of six patterns in a different costume. Spot the costume and the code is ten lines.`,
  intro: `<p>This is a fast refresher, not a first course. It covers the patterns that solve most interview questions on <span class="term">linear structures</span>: data laid out in a row, such as a list, a string, a stack or a queue. The patterns are two pointers, sliding window, hashing, prefix sums, stacks and queues, and their "monotonic" cousins.</p>
<p>The DSA module of NexLearn has the full treatment of every one of these topics, with C# code and step-by-step proofs. Go there when you want depth. This lesson does two different jobs. It teaches you to <strong>spot</strong> which pattern a question is asking for, and it shows each pattern as short, clean <strong>Python</strong>, because Python is the usual language of forward deployed engineering (FDE) coding rounds and of client data scripts.</p>
<p>Every pattern here does the same trick: it replaces "check every pair" or "check every stretch" with one pass over the data. In <span class="term">Big-O</span> terms (a way to say how work grows as the input grows) that takes you from O(n squared) to O(n). For a list of one million items, that is the difference between a trillion steps and a million steps.</p>
<p>All code in this lesson was run, and every printed result in a comment is what the code really prints.</p>`,
  realLife: {
    title: 'Two fingers on a price list',
    body: `<p><strong>Everyday picture.</strong> You have a price list sorted from cheapest to most expensive, and a gift card for exactly 100. You want two items that add up to 100. You could try every pair, which takes forever. Or you put one finger on the cheapest item and one on the most expensive. Too much? Move the right finger left. Too little? Move the left finger right. You never go back, so you finish in one pass. That is the two pointers pattern, and every pattern in this lesson has the same spirit: use what you already know so you never look at the same thing twice.</p>
<p><strong>At a client site.</strong> You join a project at a retailer. A nightly script matches refund records to orders. For each refund it scans the whole order list to find the order id. With a few thousand rows nobody noticed. With several million rows it no longer finishes before the shops open. You load the orders into a dict keyed by order id, and each refund becomes one lookup. The job drops from hours to well under a minute. Nobody at the client calls this "the hashing pattern", but that is what you used, and being able to say "the old version did n times m steps, the new one does n plus m" is what makes the operations manager trust the fix.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>The slow way and why it hurts</h4>
<p>A list or a string is a row of items. Each item has a position number called an <span class="term">index</span>, starting at 0. Most questions about rows ask for a pair, a stretch of neighbours (a <span class="term">subarray</span> in a list, a <span class="term">substring</span> in a string), or a count. The slow way is a loop inside a loop: try every pair or every stretch. For n items that is about n times n steps. The patterns below get the same answer in about n steps.</p>
<h4>Six patterns, one picture each</h4>
<ul>
<li><strong>Two pointers.</strong> Two fingers on the row. They move toward each other, or both move right at different speeds.</li>
<li><strong>Sliding window.</strong> A picture frame over a stretch of neighbours. The frame slides right and never goes back.</li>
<li><strong>Hashing.</strong> A notebook that answers "have I seen this before?" in one step. In Python: <code>dict</code>, <code>set</code> and <code>Counter</code>.</li>
<li><strong>Prefix sums.</strong> A running total written under each item. The sum of any stretch is then one subtraction.</li>
<li><strong>Stack and queue.</strong> A stack is a pile of plates: last on, first off. A queue is a line at a counter: first in, first out.</li>
<li><strong>Monotonic stack or deque.</strong> A stack or queue kept in sorted order by throwing out items that can no longer matter. <span class="term">Monotonic</span> just means "always going one way", up or down.</li>
</ul>
<h4>Spot the clue</h4>
<table><thead><tr><th>Words in the question</th><th>Pattern to try first</th></tr></thead><tbody>
<tr><td>sorted input, find a pair, do it in place</td><td>Two pointers</td></tr>
<tr><td>longest or shortest stretch of neighbours that keeps a rule</td><td>Sliding window</td></tr>
<tr><td>seen before, duplicates, count each, anagram</td><td>Hashing</td></tr>
<tr><td>sum of a range, number of subarrays with sum k</td><td>Prefix sums</td></tr>
<tr><td>matching brackets, undo, most recent first</td><td>Stack</td></tr>
<tr><td>handle in arrival order, level by level</td><td>Queue</td></tr>
<tr><td>next greater or smaller item, maximum of every window</td><td>Monotonic stack or deque</td></tr>
</tbody></table>
<h4>Coming from C#?</h4>
<table><thead><tr><th>Python</th><th>C#</th></tr></thead><tbody>
<tr><td><code>list</code></td><td><code>List&lt;T&gt;</code> (also used as a stack: <code>append</code> and <code>pop</code>)</td></tr>
<tr><td><code>dict</code></td><td><code>Dictionary&lt;K, V&gt;</code></td></tr>
<tr><td><code>set</code></td><td><code>HashSet&lt;T&gt;</code></td></tr>
<tr><td><code>collections.Counter</code></td><td>a <code>Dictionary&lt;T, int&gt;</code> of counts</td></tr>
<tr><td><code>collections.deque</code></td><td><code>Queue&lt;T&gt;</code>, but fast at both ends</td></tr>
</tbody></table>
<div class="callout tip">In an interview, always say the slow way first, with its cost: "Brute force is every pair, O(n squared)." Then name the pattern that beats it. It shows you know why the pattern exists.</div>` },
    { name: 'Intermediate', body: `<h4>Two pointers</h4>
<p>On sorted data, start one pointer at each end. Compare, then move the pointer that can improve the result. Each step throws away one item for good, so the loop runs at most n times. The same idea checks a palindrome (compare both ends, move inward). Cost: O(n) time, O(1) extra space.</p>
<h4>Sliding window: fixed and variable</h4>
<p>A <strong>fixed window</strong> has a set size k. Slide it by adding the item that enters and subtracting the item that leaves. You never re-add the middle. A <strong>variable window</strong> grows on the right and shrinks on the left when a rule breaks. The template is always the same:</p>
<pre>start = 0
for end in range(len(items)):
    add items[end] to the window
    while the window breaks the rule:
        remove items[start] and move start right
    update the best answer</pre>
<p>The inner loop looks like it makes this O(n squared), but <code>start</code> only moves right, so across the whole run it moves at most n times. Total: O(n).</p>
<h4>Hashing and frequency maps</h4>
<p>A <code>dict</code> or <code>set</code> finds a key in O(1) time on average. Use a <code>set</code> for "seen or not", a <code>dict</code> for "seen, and where", and <code>Counter</code> for "how many of each". For pair sum on unsorted data, walk once and ask the dict "have I already seen the number I need?".</p>
<h4>Prefix sums</h4>
<p>Build <code>prefix</code> so that <code>prefix[i]</code> is the sum of the first i items. Then the sum of items i to j-1 is <code>prefix[j] - prefix[i]</code>. For "count subarrays that sum to k", combine this with a dict: at each position ask "how many earlier prefixes equal my running total minus k?". Each one marks a subarray that sums to k.</p>
<h4>Stacks and queues in Python</h4>
<p>A plain <code>list</code> is a good stack: <code>append</code> pushes and <code>pop</code> removes the last item, both O(1). For a queue use <code>collections.deque</code>: <code>append</code> at the back and <code>popleft</code> at the front are both O(1).</p>
<div class="callout warn"><code>list.pop(0)</code> and <code>list.insert(0, x)</code> are O(n), because every other item has to shift one place. A loop that uses a list as a queue is secretly O(n squared). Use <code>deque</code>.</div>
<h4>Cost at a glance</h4>
<table><thead><tr><th>Problem in the code tab</th><th>Pattern</th><th>Time</th><th>Extra space</th></tr></thead><tbody>
<tr><td>Pair sum, sorted</td><td>Two pointers</td><td>O(n)</td><td>O(1)</td></tr>
<tr><td>Pair sum, unsorted</td><td>dict</td><td>O(n)</td><td>O(n)</td></tr>
<tr><td>Longest substring without repeats</td><td>Variable window</td><td>O(n)</td><td>O(distinct characters)</td></tr>
<tr><td>Subarray sum equals k</td><td>Prefix sum + dict</td><td>O(n)</td><td>O(n)</td></tr>
<tr><td>Valid brackets</td><td>Stack</td><td>O(n)</td><td>O(n)</td></tr>
<tr><td>Next greater element</td><td>Monotonic stack</td><td>O(n)</td><td>O(n)</td></tr>
<tr><td>Sliding window maximum</td><td>Monotonic deque</td><td>O(n)</td><td>O(k)</td></tr>
</tbody></table>` },
    { name: 'Expert', body: `<h4>Why monotonic structures are O(n)</h4>
<p>In next greater element, the stack holds indexes that are still waiting for a bigger value. When a bigger value arrives, it answers every smaller item on top of the stack and removes them. The inner <code>while</code> loop scares people, but count the work per item, not per loop: each index is pushed once and popped at most once. That is at most 2n stack operations in total. This style of counting is called <span class="term">amortised analysis</span>: add up the whole run, then divide.</p>
<p>The sliding window maximum uses the same idea with a <span class="term">deque</span> (a queue open at both ends). Smaller items leave from the back because a newer, bigger item will outlive them. The oldest item leaves from the front when it slides out of the window. The front is always the maximum.</p>
<h4>When the window breaks</h4>
<p>A variable window needs one property: growing the window pushes the measure one way, and shrinking pushes it the other way. With only positive numbers, a longer stretch always has a bigger sum, so the window works. Add negative numbers and that is no longer true, so the window gives wrong answers. That is exactly when you switch to prefix sums with a dict, which does not care about sign.</p>
<h4>Trade-offs to say out loud</h4>
<div class="compare"><div><h5>Sort, then two pointers</h5><p>O(n log n) time for the sort, O(1) extra space. You lose the original positions unless you keep them.</p></div><div><h5>One pass with a dict</h5><p>O(n) time on average, O(n) extra space. Keeps the original positions. The worst case of a hash table is slower, see the complexity lesson.</p></div></div>
<h4>Failure modes</h4>
<ul>
<li><strong>Off by one.</strong> Window length is <code>end - start + 1</code>. A range sum is <code>prefix[j] - prefix[i]</code> with a prefix list one longer than the data.</li>
<li><strong>Stale positions.</strong> In the longest-substring code, a character last seen left of <code>start</code> must not pull <code>start</code> backwards. Test with "abba".</li>
<li><strong>Empty and tiny inputs.</strong> An empty list, one item, k larger than the list.</li>
<li><strong>Hidden O(n) calls.</strong> A slice such as <code>s[i:j]</code> copies. Slicing inside a loop can turn O(n) into O(n squared).</li>
</ul>
<div class="callout idea">Each pattern keeps an <span class="term">invariant</span>: a sentence that stays true on every step, such as "the window never holds a repeated character". Say the invariant out loud. It is the proof that your code is right.</div>
<h4>In front of the client</h4>
<p>Here the client is the interviewer, and what you are defending is your solution. Follow one order every time: restate the problem with a small example, give the brute force and its cost, name the pattern and the clue that led you to it, state the invariant, code it, trace one normal case and one edge case, then give time and space with the letters defined ("n is the length of the string").</p>
<p>Expect these follow-ups: "Can you do it in one pass?", "What if the numbers can be negative?", "What if the input is a stream that does not fit in memory?". Bring two numbers for every answer, time and extra space, and one sentence of evidence, such as "each index enters and leaves the deque at most once, so it is O(n)". The same habit pays off on site: a client engineer reviewing your script will ask "what happens at ten times the rows?", and a counted answer beats "it should be fine".</p>` }
  ],
  flow: {
    title: 'From problem statement to a defended solution',
    steps: [
      { title: 'Restate with an example', desc: 'Say the problem back in your own words and write one small input with its expected output.' },
      { title: 'Give the brute force', desc: 'Describe the loop-inside-a-loop answer and its cost, usually O(n squared). Do not code it.' },
      { title: 'Find the clue', desc: 'Sorted? Neighbours? Seen before? Range sum? Most recent? Next greater? Each clue points at one pattern.' },
      { title: 'Name the pattern', desc: 'Say it: "This is a variable sliding window with a dict of last positions."' },
      { title: 'State the invariant', desc: 'One sentence that stays true each step, such as "the stack holds indexes whose values go down".' },
      { title: 'Write the code', desc: 'One pass, clear names. Use <code>dict</code>, <code>set</code>, <code>Counter</code> and <code>deque</code> instead of hand-made versions.' },
      { title: 'Trace edge cases', desc: 'Walk through an empty input, one item, all items equal, and one case with negatives or repeats.' },
      { title: 'Give time and space', desc: 'Define n, give both costs, and explain any inner loop with "each item enters and leaves once".' }
    ]
  },
  code: [
    { lang: 'python', title: 'Two pointers and sliding window (fixed and variable)', code: `# Two pointers and sliding window. Standard library only.

def pair_sum_sorted(nums, target):
    """Two pointers on a SORTED list. O(n) time, O(1) extra space."""
    left, right = 0, len(nums) - 1
    while left < right:
        total = nums[left] + nums[right]
        if total == target:
            return (left, right)
        if total < target:
            left += 1          # sum too small: move the small end up
        else:
            right -= 1         # sum too big: move the big end down
    return None

def is_palindrome(text):
    """Two pointers from both ends, skipping non-letters. O(n) time."""
    left, right = 0, len(text) - 1
    while left < right:
        if not text[left].isalnum():
            left += 1
        elif not text[right].isalnum():
            right -= 1
        elif text[left].lower() != text[right].lower():
            return False
        else:
            left += 1
            right -= 1
    return True

def max_sum_fixed_window(nums, k):
    """Fixed window of size k. O(n) time, O(1) extra space."""
    window = sum(nums[:k])
    best = window
    for i in range(k, len(nums)):
        window += nums[i] - nums[i - k]   # one item enters, one leaves
        best = max(best, window)
    return best

def longest_unique_substring(s):
    """Variable window. O(n) time, O(distinct characters) space."""
    last_seen = {}             # character -> last index where we saw it
    start = 0                  # left edge of the current window
    best = 0
    for end, ch in enumerate(s):
        if ch in last_seen and last_seen[ch] >= start:
            start = last_seen[ch] + 1     # jump the left edge past the repeat
        last_seen[ch] = end
        best = max(best, end - start + 1)
    return best

print(pair_sum_sorted([1, 3, 4, 6, 8, 11], 10))        # (2, 3)  because 4 + 6 = 10
print(pair_sum_sorted([1, 3, 4, 6, 8, 11], 100))       # None
print(is_palindrome("A man, a plan, a canal: Panama")) # True
print(max_sum_fixed_window([2, 1, 5, 1, 3, 2], 3))     # 9  from the window 5, 1, 3
print(longest_unique_substring("abcabcbb"))            # 3  ("abc")
print(longest_unique_substring("pwwkew"))              # 3  ("wke")
print(longest_unique_substring("abba"))                # 2  ("ab" or "ba")` },
    { lang: 'python', title: 'Hashing, frequency maps and prefix sums', code: `# Hashing, frequency maps and prefix sums. Standard library only.
from collections import Counter

def pair_sum(nums, target):
    """Unsorted input: remember what we have seen. O(n) time, O(n) space."""
    seen = {}                          # value -> index
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:               # average O(1) lookup
            return (seen[need], i)
        seen[x] = i
    return None

def is_anagram(a, b):
    """Same letters, same counts. O(n) time."""
    return Counter(a) == Counter(b)

def first_duplicate(items):
    """A set answers 'have I seen this?' in average O(1)."""
    seen = set()
    for item in items:
        if item in seen:
            return item
        seen.add(item)
    return None

def prefix_sums(nums):
    """prefix[i] = sum of the first i numbers. Build once in O(n)."""
    prefix = [0]
    for x in nums:
        prefix.append(prefix[-1] + x)
    return prefix

def subarray_sum_k(nums, k):
    """Count subarrays that add up to k. Works with negatives. O(n) time and space."""
    count = 0
    running = 0
    seen = {0: 1}                      # prefix sum -> how many times we met it
    for x in nums:
        running += x
        # If an earlier prefix equals running - k, the part in between sums to k.
        count += seen.get(running - k, 0)
        seen[running] = seen.get(running, 0) + 1
    return count

print(pair_sum([8, 2, 11, 7, 15], 9))            # (1, 3)  because 2 + 7 = 9
print(is_anagram("listen", "silent"))            # True
print(Counter("banana").most_common(2))          # [('a', 3), ('n', 2)]
print(first_duplicate(["a7", "b2", "c9", "b2"])) # b2

p = prefix_sums([3, 1, 4, 1, 5])
print(p)                                         # [0, 3, 4, 8, 9, 14]
print(p[4] - p[1])                               # 6  = sum of nums[1:4] = 1 + 4 + 1

print(subarray_sum_k([1, 1, 1], 2))              # 2
print(subarray_sum_k([3, 4, 7, 2, -3, 1, 4, 2], 7))  # 4` },
    { lang: 'python', title: 'Stacks, queues, monotonic stack and monotonic deque', code: `# Stacks, queues, monotonic stack and monotonic deque. Standard library only.
from collections import deque

def valid_brackets(text):
    """Stack: the last opened bracket must close first. O(n) time, O(n) space."""
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []                              # a plain list is a fine stack
    for ch in text:
        if ch in "([{":
            stack.append(ch)                # push
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack                        # leftovers mean something never closed

def next_greater(nums):
    """Monotonic stack of indexes still waiting for a bigger value. O(n) time."""
    answer = [-1] * len(nums)
    stack = []                              # values at these indexes go down
    for i, x in enumerate(nums):
        while stack and nums[stack[-1]] < x:
            answer[stack.pop()] = x         # x is the next greater for that index
        stack.append(i)
    return answer

def sliding_window_max(nums, k):
    """Monotonic deque of indexes; the front is always the window maximum. O(n) time."""
    window = deque()                        # values at these indexes go down
    result = []
    for i, x in enumerate(nums):
        while window and nums[window[-1]] <= x:
            window.pop()                    # smaller items can never be the max again
        window.append(i)
        if window[0] <= i - k:
            window.popleft()                # the front slid out of the window
        if i >= k - 1:
            result.append(nums[window[0]])
    return result

# A queue: first in, first out. deque gives O(1) at both ends.
queue = deque(["ticket-1", "ticket-2"])
queue.append("ticket-3")                    # join at the back
print(queue.popleft())                      # ticket-1  (leave from the front)

print(valid_brackets("{[()]}"))             # True
print(valid_brackets("([)]"))               # False
print(valid_brackets("(("))                 # False
print(next_greater([2, 1, 2, 4, 3]))        # [4, 2, 4, -1, -1]
print(sliding_window_max([1, 3, -1, -3, 5, 3, 6, 7], 3))   # [3, 3, 5, 5, 6, 7]` }
  ],
  pitfalls: [
    `Using a list as a queue. <code>pop(0)</code> shifts every item, so each call is O(n). Use <code>collections.deque</code> and <code>popleft()</code>.`,
    `Using a sliding window for "subarray sum equals k" when numbers can be negative. The window logic breaks. Use prefix sums with a dict.`,
    `Forgetting <code>seen = {0: 1}</code> in the prefix-sum count. Without it you miss every subarray that starts at index 0.`,
    `Letting the window start move backwards. In longest substring without repeats, only jump <code>start</code> if the last sighting is inside the current window.`,
    `Running two pointers on unsorted data. The "move the smaller end" rule is only correct when the list is sorted. Sort first, or use a dict.`,
    `Slicing inside a loop, for example <code>sum(nums[i:i + k])</code> for every i. Each slice copies k items, so the fixed window becomes O(n times k).`
  ],
  quiz: [
    { q: 'A list is sorted. You must find two values that add up to a target using O(1) extra space. Which pattern fits?', options: ['Two pointers moving in from both ends', 'A dict of every value seen so far', 'A prefix sum list built up front', 'A monotonic stack of waiting indexes'], answer: 0, why: 'Sorted input lets two pointers throw away one item per step with no extra memory. A dict also finds the pair but needs O(n) extra space.' },
    { q: 'Why does a variable sliding window fail for "subarray sum equals k" when the list has negative numbers?', options: ['A window can never hold more than k items at a time', 'Growing the window no longer always raises the sum', 'Negative numbers are not allowed as keys in a dict', 'The window pattern needs the input to be sorted first'], answer: 1, why: 'The window relies on "longer means bigger sum". Negatives break that, so you cannot know whether to grow or shrink.' },
    { q: 'The next greater element code has a <code>while</code> loop inside a <code>for</code> loop. Why is it still O(n)?', options: ['The inner loop can run at most twice for each item', 'The stack never holds more than two indexes at once', 'Each index is pushed once and popped at most once', 'Python runs list.pop in C, so its cost is not counted'], answer: 2, why: 'Count pushes and pops over the whole run: at most n of each. So total work is about 2n, which is O(n).' },
    { q: 'A loop takes items from the front of a Python list with <code>pop(0)</code> until it is empty. What is the total cost for n items?', options: ['O(n), because each pop removes exactly one item', 'O(log n), because the list is halved on each pop', 'O(1), because lists keep a pointer to the front', 'O(n squared), because each pop shifts the rest'], answer: 3, why: 'pop(0) moves every remaining item one place left. Doing that n times is about n squared over 2 steps. deque.popleft() is O(1).' },
    { q: 'In the subarray-sum-equals-k code, why does the dict start as <code>{0: 1}</code>?', options: ['So that a subarray starting at index 0 is counted', 'So that the dict is never empty when it is read', 'So that the first number in the list is skipped', 'So that negative running totals are left out'], answer: 0, why: 'A subarray from index 0 has "nothing" before it, and the sum of nothing is 0. The entry 0: 1 stands for that empty prefix.' },
    { q: 'You need the maximum of every window of size k in a list of n numbers. What does the monotonic deque approach cost?', options: ['O(n log k) time, because the deque stays sorted', 'O(n) time, as each index enters and leaves once', 'O(n times k) time, as each window is rescanned', 'O(k) time, because only one window is ever kept'], answer: 1, why: 'Every index is appended once and removed at most once, from the back or the front. That is O(n) in total with O(k) space.' }
  ],
  takeaways: [
    `Every pattern here swaps "check every pair or stretch" for one pass. That is O(n squared) down to O(n).`,
    `Clues pick the pattern: sorted means two pointers, neighbours means window, "seen before" means hashing, range sums mean prefix sums.`,
    `In Python: <code>list</code> is your stack, <code>deque</code> is your queue, <code>dict</code>, <code>set</code> and <code>Counter</code> are your hash tools.`,
    `Prefix sum plus a dict solves subarray-sum questions even with negative numbers. A sliding window does not.`,
    `A monotonic stack or deque is O(n) because each item is added once and removed at most once.`,
    `Say the brute force, the pattern, the invariant, then time and space. That order works for interviewers and for client code reviews.`
  ],
  interview: [
    { q: 'Find two numbers that add up to a target. When do you use two pointers and when a hash map?', a: `<p>If the list is already sorted, or I may sort it and do not need the original positions, I use two pointers: O(n) after an O(n log n) sort, with O(1) extra space. If the list is unsorted and I need the original indexes, I walk once with a dict of value to index: O(n) time on average and O(n) extra space. I state that trade of memory for time out loud.</p>` },
    { q: 'Explain the variable sliding window and why it is O(n).', a: `<p>The right edge moves one step per loop turn and adds an item. While the window breaks the rule, the left edge moves right and removes items. Both edges only ever move right, so each makes at most n moves. That is at most 2n steps, O(n), even though the code has a loop inside a loop. It only works when growing and shrinking the window change the measure in one clear direction.</p>` },
    { q: 'How do you count the subarrays that sum to k?', a: `<p>I keep a running total and a dict that counts how many times each total has appeared, starting with 0 seen once. At each position, any earlier total equal to "running minus k" marks the start of a subarray that sums to k, so I add that count. Then I record the current total. One pass: O(n) time and O(n) space, and it works with negative numbers.</p>` },
    { q: 'What is a monotonic stack and when do you reach for it?', a: `<p>It is a stack whose values only go one way, for example always down from bottom to top. When a new value breaks that order, I pop until the order holds again, and each pop is an answer: the new value is the "next greater" for the popped one. I reach for it when a question says next greater, next smaller, previous greater, or asks about spans such as "days until a warmer day". Each item is pushed and popped once, so it is O(n).</p>` }
  ],
  checklist: [
    `Write each of the six solved problems from memory in Python and run it.`,
    `Say the brute force and its cost before every solution you practise.`,
    `Name the pattern and the clue that pointed to it, out loud.`,
    `State the invariant for each loop in one sentence.`,
    `Test every solution with an empty input, one item, and repeated items.`,
    `Give time and extra space for each solution, with n defined.`,
    `Replace any <code>pop(0)</code> in your own scripts with a <code>deque</code>.`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-el-dsa-structures                                               */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-el-dsa-structures'] = {
  hook: `A list is good at one thing: position. Ask it for "the smallest so far", "every word starting with car" or "are these two connected?" and you need a structure built for that question.`,
  intro: `<p>A <span class="term">data structure</span> is data plus a few rules about how it is arranged. The rules exist to make one or two operations cheap. A heap makes "give me the smallest" cheap. A trie makes "which words start with this?" cheap. Union-find makes "are these two in the same group?" cheap. Pick the structure that matches the question you ask most often.</p>
<p>This lesson is a refresher on six structures that interviewers love: linked lists, binary trees, binary search trees (BSTs), heaps, tries and union-find. For each one you get the picture, the Python way to write it, one clean solved problem, and its cost. The DSA module of NexLearn covers each of them in full, in C#. Use this lesson to get interview-ready in Python.</p>
<p>Python gives you less out of the box than .NET here. There is no built-in linked list node, tree node, or sorted tree. In an interview you write a tiny class yourself. What Python does give you is <code>heapq</code> for heaps and <code>dict</code>, which makes a trie only a few lines long.</p>
<p>All code in this lesson was run, and every printed result in a comment is what the code really prints.</p>`,
  realLife: {
    title: 'The right box for the job',
    body: `<p><strong>Everyday picture.</strong> A hospital emergency room does not treat people in arrival order. It always takes the most urgent patient next. That is a heap. Your phone suggests words after you type "car": that is a trie. A treasure hunt where each clue only tells you where the next clue is: a linked list. A family tree is a tree. And when two friend groups merge because one person from each starts dating, that is union-find. Each is a different box, built to answer one question fast.</p>
<p><strong>At a client site.</strong> An insurer has the same customers stored many times with small differences. Record A and record B share an email. Record B and record C share a phone number. So A, B and C are one person, even though A and C share nothing directly. Comparing groups by hand in nested loops is slow and easy to get wrong. With union-find you call <code>union</code> for every matching pair and read off the groups at the end, in close to linear time. In the same project the client wants "the 20 slowest claims this month" on a dashboard. You keep a heap of size 20 while reading the stream once, in place of sorting millions of rows. Two small structures, and you can explain the cost of each to the client's data team in one sentence.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Six structures, six pictures</h4>
<table><thead><tr><th>Structure</th><th>Picture</th><th>What it makes cheap</th></tr></thead><tbody>
<tr><td>Linked list</td><td>A chain of paper clips. Each <span class="term">node</span> holds a value and a link to the next node.</td><td>Adding or removing in the middle, once you are standing there</td></tr>
<tr><td>Binary tree</td><td>A family tree where each node has at most two children, left and right.</td><td>Showing data that has levels and branches</td></tr>
<tr><td>Binary search tree</td><td>A binary tree with a rule: smaller values go left, bigger go right.</td><td>Search, insert and "next bigger" when the tree is balanced</td></tr>
<tr><td>Heap</td><td>A pile where the smallest item is always on top.</td><td>"Give me the smallest" again and again</td></tr>
<tr><td>Trie</td><td>A tree of letters. Words that start the same share a path.</td><td>Prefix questions such as autocomplete</td></tr>
<tr><td>Union-find</td><td>Clubs with one leader each. Two clubs can merge.</td><td>"Are these two in the same group?"</td></tr>
</tbody></table>
<h4>Words you need</h4>
<ul>
<li><span class="term">Head</span>: the first node of a linked list. Lose it and you lose the list.</li>
<li><span class="term">Root</span>: the top node of a tree. A <span class="term">leaf</span> is a node with no children.</li>
<li><span class="term">Height</span>: the number of steps from the root down to the deepest leaf.</li>
<li><span class="term">Traversal</span>: visiting every node once, in some chosen order.</li>
<li><span class="term">Balanced</span>: no branch is much deeper than the others, so the height is about log n.</li>
</ul>
<h4>Why not just use a list?</h4>
<p>You can. A sorted list answers "smallest" at once. But every insert has to shift items to keep the order, which costs O(n). A heap gives you the smallest with only O(log n) per insert. That gap is the whole reason these structures exist: they trade a little arranging on each write for a very fast read.</p>
<h4>Coming from C#?</h4>
<table><thead><tr><th>Python</th><th>C#</th></tr></thead><tbody>
<tr><td><code>None</code>, tested with <code>is None</code></td><td><code>null</code></td></tr>
<tr><td>a small class with <code>val</code> and <code>next</code></td><td><code>LinkedListNode&lt;T&gt;</code></td></tr>
<tr><td><code>heapq</code> functions on a plain list (min-heap)</td><td><code>PriorityQueue&lt;TElement, TPriority&gt;</code></td></tr>
<tr><td>no built-in sorted tree; use a sorted list with <code>bisect</code></td><td><code>SortedSet&lt;T&gt;</code>, <code>SortedDictionary&lt;K, V&gt;</code></td></tr>
</tbody></table>
<div class="callout tip">Draw before you code. Boxes and arrows for a linked list, circles and lines for a tree. Interviewers want to see the picture, and most pointer bugs show up on paper first.</div>` },
    { name: 'Intermediate', body: `<h4>Linked lists: three moves cover most questions</h4>
<ul>
<li><strong>Reverse.</strong> Walk the list with <code>prev</code> and <code>head</code>. Save the next node, point the current node backwards, step forward.</li>
<li><strong>Slow and fast pointers.</strong> Slow moves one step, fast moves two. If there is a loop, fast laps slow and they meet. If fast reaches the end, there is no loop. The same pair finds the middle of a list.</li>
<li><strong>Dummy node.</strong> Start the result with a fake first node so you never write special code for "the list is still empty". Return <code>dummy.next</code>.</li>
</ul>
<h4>Tree traversals</h4>
<table><thead><tr><th>Order</th><th>Visit rule</th><th>Typical use</th></tr></thead><tbody>
<tr><td>Preorder</td><td>node, left, right</td><td>Copy or save a tree</td></tr>
<tr><td>Inorder</td><td>left, node, right</td><td>Sorted output from a BST</td></tr>
<tr><td>Postorder</td><td>left, right, node</td><td>Delete a tree, compute sizes</td></tr>
<tr><td>Level order</td><td>top row first, then the next row</td><td>Shortest depth, "by level" output</td></tr>
</tbody></table>
<p>The first three are <span class="term">depth-first</span> (DFS): go deep before going wide. Write them with recursion, or with your own stack. Level order is <span class="term">breadth-first</span> (BFS) and uses a queue.</p>
<h4>BST: search, insert, validate</h4>
<p>At each node compare and go left or right. Cost is O(height). To validate a BST, do not only compare a node with its children. Pass a (low, high) range down the tree. Every node must sit inside the range set by all its ancestors.</p>
<h4>Heaps with heapq</h4>
<p><code>heapq</code> works on a plain list. <code>heappush</code> and <code>heappop</code> cost O(log n). <code>heapify</code> turns a list into a heap in O(n). The smallest item is always at index 0.</p>
<div class="callout warn"><code>heapq</code> is a min-heap only. For "largest first", push the negated number and negate it again when you pop. For "top k largest", keep a min-heap of size k: the top is the weakest of your best k, and it is the one to throw out.</div>
<h4>Trie</h4>
<p>Each node is a dict from a character to the next node. Insert walks down and creates missing nodes, then marks the end of the word. Search walks down and checks the end mark. A prefix check walks down and only checks that the path exists.</p>
<h4>Union-find</h4>
<p><code>find(x)</code> follows parent links up to the leader of the group. <code>union(a, b)</code> makes one leader point at the other. Two tricks keep it fast: <span class="term">path compression</span> (during <code>find</code>, point every visited node straight at the leader) and <span class="term">union by rank</span> (hang the shorter tree under the taller one).</p>` },
    { name: 'Expert', body: `<h4>Costs to know by heart</h4>
<table><thead><tr><th>Operation</th><th>Time</th><th>Extra space</th></tr></thead><tbody>
<tr><td>Reverse, find cycle, merge two lists</td><td>O(n)</td><td>O(1)</td></tr>
<tr><td>Any tree traversal</td><td>O(n)</td><td>O(height) for DFS, O(widest level) for BFS</td></tr>
<tr><td>BST search or insert</td><td>O(height): O(log n) balanced, O(n) worst</td><td>O(1) with a loop</td></tr>
<tr><td>Heap push or pop; heapify</td><td>O(log n); O(n)</td><td>O(1)</td></tr>
<tr><td>Top k of n; merge k lists with N items</td><td>O(n log k); O(N log k)</td><td>O(k)</td></tr>
<tr><td>Trie insert or search, word of length L</td><td>O(L)</td><td>up to one node per character</td></tr>
<tr><td>Union-find, per call</td><td>almost O(1) amortised</td><td>O(n) in total</td></tr>
</tbody></table>
<h4>Internals worth one sentence each</h4>
<ul>
<li><strong>A heap is a list.</strong> The children of index i live at 2i + 1 and 2i + 2. No pointers. Only the top is in a known place; the rest is not sorted.</li>
<li><strong>heapify is O(n)</strong>, cheaper than n pushes at O(n log n), because most nodes sit near the bottom and move very little.</li>
<li><strong>Union-find with both tricks</strong> costs O(alpha(n)) amortised per call. Alpha is the inverse Ackermann function, which stays below 5 for any input you will ever see. Say "effectively constant".</li>
<li><strong>An unbalanced BST is a linked list.</strong> Insert sorted data into the simple BST in the code tab and the height becomes n. Production libraries use self-balancing trees. Python has none built in, so say you would keep a sorted list with <code>bisect</code>, or use a heap if you only need the smallest.</li>
</ul>
<h4>Failure modes</h4>
<ul>
<li><strong>Recursion depth.</strong> Python stops at about 1,000 nested calls by default. A deep, thin tree or the recursive <code>find</code> on a long chain can hit that. Know the iterative version.</li>
<li><strong>Heap ties.</strong> Tuples compare item by item. If two priorities are equal, Python compares the next items, and if those cannot be ordered it raises <code>TypeError</code>. Add an index as a tie-breaker, as in the merge code.</li>
<li><strong>Trie memory.</strong> One dict per character is heavy. If you only need exact lookups, a <code>set</code> is smaller and just as fast.</li>
<li><strong>Union-find cannot split.</strong> It handles merges only. If groups also break apart, you need a different approach.</li>
</ul>
<div class="callout idea">For connected components on a fixed graph, plain BFS or DFS is just as good: O(V + E). Union-find wins when edges arrive one at a time and you must answer "connected yet?" in between.</div>
<h4>In front of the client</h4>
<p>Here the interviewer is your client. Before any code, say which operation the problem repeats most and which structure makes it cheap: "We need the smallest of k heads again and again, so a heap of size k." Then give the cost with letters defined: "N items in total, k lists, so O(N log k) time and O(k) space."</p>
<p>Expect: "Why not just sort everything?", "What if the tree is very deep?", "What if the data arrives as a stream?". Bring a comparison as evidence: sorting all n items costs O(n log n) and needs all the data in memory, while a size-k heap costs O(n log k) and holds only k items. On a real engagement the same sentence answers a client architect who asks why your top-20 dashboard does not sort the whole table.</p>` }
  ],
  flow: {
    title: 'Picking a structure by the question it must answer fast',
    steps: [
      { title: 'List the operations', desc: 'Write down what the problem does to the data: insert, find smallest, look up by prefix, merge groups, visit in order.' },
      { title: 'Find the repeated one', desc: 'The operation done most often decides the structure. Everything else is allowed to cost a bit more.' },
      { title: 'Match it to a structure', desc: 'Smallest again and again: heap. Prefix: trie. Same group: union-find. Sorted order: BST or sorted list. Levels: tree with BFS.' },
      { title: 'Pick the Python tool', desc: 'Use <code>heapq</code>, <code>deque</code> and <code>dict</code> where they exist. Write a tiny node class only for lists and trees.' },
      { title: 'Draw it', desc: 'Sketch three or four nodes and move the pointers by hand once before writing code.' },
      { title: 'Code with edge cases in mind', desc: 'Empty structure, a single node, duplicates, and a very deep or very lopsided shape.' },
      { title: 'State the cost', desc: 'Give the cost per operation and the total, with every letter defined: n items, k lists, word length L.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Linked lists: reverse, cycle detection, merge two sorted lists', code: `# Linked lists: reverse, cycle detection, merge. Standard library only.

class ListNode:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next       # the next node, or None at the end

def build(values):
    """Make a linked list from a Python list and return its head."""
    dummy = ListNode(0)        # a fake first node saves special cases
    tail = dummy
    for v in values:
        tail.next = ListNode(v)
        tail = tail.next
    return dummy.next

def to_list(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out

def reverse(head):
    """Flip every arrow. O(n) time, O(1) extra space."""
    prev = None
    while head:
        nxt = head.next        # 1. remember the rest
        head.next = prev       # 2. point this node backwards
        prev = head            # 3. step both pointers forward
        head = nxt
    return prev                # the old tail is the new head

def has_cycle(head):
    """Floyd's slow and fast pointers. O(n) time, O(1) extra space."""
    slow = fast = head
    while fast and fast.next:
        slow = slow.next       # one step
        fast = fast.next.next  # two steps
        if slow is fast:       # 'is' compares identity, like ReferenceEquals
            return True
    return False               # fast fell off the end: no loop

def merge_sorted(a, b):
    """Merge two sorted lists. O(n + m) time, O(1) extra space."""
    dummy = ListNode(0)
    tail = dummy
    while a and b:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b         # attach whatever is left
    return dummy.next

print(to_list(reverse(build([1, 2, 3, 4]))))                  # [4, 3, 2, 1]
print(to_list(merge_sorted(build([1, 4, 9]), build([2, 3, 10, 12]))))
# [1, 2, 3, 4, 9, 10, 12]

straight = build([1, 2, 3, 4])
print(has_cycle(straight))                                    # False
looped = build([1, 2, 3, 4])
looped.next.next.next.next = looped.next                      # 4 points back to 2
print(has_cycle(looped))                                      # True` },
    { lang: 'python', title: 'Binary trees and BSTs: traversals, insert, search, validate', code: `from collections import deque

class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def inorder_recursive(node, out):
    """Left, node, right. O(n) time, O(height) stack space."""
    if node:
        inorder_recursive(node.left, out)
        out.append(node.val)
        inorder_recursive(node.right, out)
    return out

def inorder_iterative(root):
    """Same order with our own stack, so deep trees cannot overflow."""
    out, stack, node = [], [], root
    while stack or node:
        while node:                 # go left as far as possible
            stack.append(node)
            node = node.left
        node = stack.pop()          # visit
        out.append(node.val)
        node = node.right           # then the right side
    return out

def level_order(root):
    """BFS with a queue, one level at a time. O(n) time, O(widest level) space."""
    levels, queue = [], deque([root] if root else [])
    while queue:
        level = []
        for _ in range(len(queue)): # exactly the nodes of this level
            node = queue.popleft()
            level.append(node.val)
            queue.extend(child for child in (node.left, node.right) if child)
        levels.append(level)
    return levels

def bst_insert(root, val):
    """O(height): O(log n) if balanced, O(n) if the tree is a stick."""
    if root is None:
        return TreeNode(val)
    if val < root.val:
        root.left = bst_insert(root.left, val)
    else:
        root.right = bst_insert(root.right, val)
    return root

def bst_search(root, val):
    while root and root.val != val:
        root = root.left if val < root.val else root.right
    return root is not None

def is_valid_bst(node, low=float("-inf"), high=float("inf")):
    """Every node must sit inside the (low, high) range its ancestors allow."""
    if node is None:
        return True
    if not (low < node.val < high):
        return False
    return is_valid_bst(node.left, low, node.val) and is_valid_bst(node.right, node.val, high)

root = None
for v in [8, 3, 10, 1, 6, 14, 4]:
    root = bst_insert(root, v)
print(inorder_recursive(root, []))   # [1, 3, 4, 6, 8, 10, 14]  (sorted!)
print(inorder_iterative(root))       # [1, 3, 4, 6, 8, 10, 14]
print(level_order(root))             # [[8], [3, 10], [1, 6, 14], [4]]
print(bst_search(root, 6), bst_search(root, 7))    # True False
print(is_valid_bst(root))            # True
# 4 sits in the right subtree of 5. The pair (7, 4) looks fine alone; the tree is not.
print(is_valid_bst(TreeNode(5, TreeNode(1), TreeNode(7, TreeNode(4), TreeNode(8)))))  # False` },
    { lang: 'python', title: 'Heaps with heapq, a trie, and union-find', code: `import heapq

def top_k_largest(nums, k):
    """Keep a min-heap of size k. O(n log k) time, O(k) space."""
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)          # throw away the smallest of the k + 1
    return sorted(heap, reverse=True)

def merge_k_sorted(lists):
    """Heap holds one candidate per list. O(N log k) for N items in k lists."""
    heap = [(lst[0], i, 0) for i, lst in enumerate(lists) if lst]
    heapq.heapify(heap)                  # O(k)
    out = []
    while heap:
        val, i, j = heapq.heappop(heap)  # smallest head among all lists
        out.append(val)
        if j + 1 < len(lists[i]):
            heapq.heappush(heap, (lists[i][j + 1], i, j + 1))
    return out

class Trie:                              # insert and lookup cost O(length of the word)
    def __init__(self):
        self.root = {}
    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})   # get the child, create it if missing
        node["#end"] = True              # marks 'a word stops here'
    def _walk(self, text):
        node = self.root
        for ch in text:
            if ch not in node:
                return None
            node = node[ch]
        return node
    def search(self, word):
        node = self._walk(word)
        return node is not None and "#end" in node
    def starts_with(self, prefix):
        return self._walk(prefix) is not None

class UnionFind:                         # near O(1) per call with both tricks
    def __init__(self, n):
        self.parent = list(range(n))     # everyone starts as their own leader
        self.rank = [0] * n              # rough tree height
    def find(self, x):
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])   # path compression
        return self.parent[x]
    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return                       # already in the same group
        if self.rank[ra] < self.rank[rb]:
            ra, rb = rb, ra              # union by rank: hang short under tall
        self.parent[rb] = ra
        if self.rank[ra] == self.rank[rb]:
            self.rank[ra] += 1

print(top_k_largest([5, 1, 9, 3, 7, 8], 3))                  # [9, 8, 7]
print(merge_k_sorted([[1, 4, 7], [2, 5], [0, 3, 6, 8]]))     # [0, 1, 2, 3, 4, 5, 6, 7, 8]
max_heap = [-x for x in [3, 9, 4]]       # heapq is min-only: store negatives
heapq.heapify(max_heap)
print(-heapq.heappop(max_heap))                              # 9
trie = Trie()
for w in ["card", "care", "cat"]:
    trie.insert(w)
print(trie.search("car"), trie.starts_with("car"), trie.search("care"))  # False True True
uf = UnionFind(6)                        # six records: 0..5
for a, b in [(0, 1), (1, 2), (3, 4)]:    # matching pairs
    uf.union(a, b)
groups = len({uf.find(i) for i in range(6)})   # one leader per group
print(groups, uf.find(0) == uf.find(2), uf.find(0) == uf.find(3))        # 3 True False` }
  ],
  pitfalls: [
    `Losing the rest of a linked list. When you rewrite <code>node.next</code>, save the old value first or the tail is gone.`,
    `Validating a BST by comparing each node only with its two children. A node deep in the right subtree can still be smaller than the root. Pass a (low, high) range down.`,
    `Forgetting that <code>heapq</code> is a min-heap. For a max-heap push the negated value, and remember to negate again when you pop.`,
    `Pushing tuples like (priority, object) onto a heap. On a tie Python compares the objects and may raise <code>TypeError</code>. Put a counter or index in the middle.`,
    `Deep recursion on a lopsided tree or a long union-find chain. Python's default limit is about 1,000 nested calls. Use a loop with your own stack when depth can be large.`,
    `Assuming a BST is always O(log n). That is only true when it is balanced. Sorted inserts into a simple BST give a height of n.`
  ],
  quiz: [
    { q: 'When reversing a linked list, why does the loop save <code>nxt = head.next</code> before anything else?', options: ['Changing head.next would lose the rest of the list', 'Python frees a node as soon as it has been read', 'The loop uses it to count how long the list is', 'It lets the reversal finish in O(log n) time'], answer: 0, why: 'The only way to reach the rest of the list is through head.next. Once you point it backwards, you need the saved copy to keep walking.' },
    { q: 'A BST check compares each node only with its left and right child. Why is that wrong?', options: ['Children should be compared by identity, not value', 'A valid BST may hold bigger values on the left side', 'A deeper node can break a limit set by an ancestor', 'The check would need O(n squared) time on any tree'], answer: 2, why: 'Every node in the right subtree of an ancestor must be bigger than that ancestor, not only in the right place next to its own parent. A range passed down catches this.' },
    { q: 'You want the 10 largest values from a stream of one million numbers. Which heap plan is right?', options: ['Push everything on a min-heap, then pop ten times', 'Keep a max-heap of ten and pop its top when full', 'Sort the heap list again after each single push', 'Keep a min-heap of ten and pop its top when full'], answer: 3, why: 'A size-10 min-heap keeps the weakest of the best ten on top, ready to be thrown out. Cost is O(n log 10) with only ten items in memory.' },
    { q: 'A heap holds tuples <code>(priority, task)</code> where <code>task</code> is a plain object. Two entries have the same priority. What can happen?', options: ['The heap quietly drops one of the two tied entries', 'Python compares the tasks and may raise TypeError', 'The entry pushed first is always popped first', 'heapq compares their memory addresses instead'], answer: 1, why: 'Tuples compare item by item. On a tie in the first item Python compares the second, and plain objects have no order. A tie-breaker number in between avoids it.' },
    { q: 'What does path compression do in union-find?', options: ['Hangs the shorter tree under the taller one in union', 'Removes nodes that have no children after a union', 'Points visited nodes straight at the leader in find', 'Sorts the parent list so find can use binary search'], answer: 2, why: 'During find, every node on the path is re-pointed at the leader, so later finds are one step. Hanging short under tall is union by rank.' },
    { q: 'Which question can a trie answer cheaply that a plain <code>set</code> of the same words cannot?', options: ['Does any stored word start with these letters?', 'Was this exact word stored at some point before?', 'How many words have been stored in total so far?', 'Does this word contain the same letter twice?'], answer: 0, why: 'A set can only test whole keys. A trie walks the prefix letter by letter in O(length of the prefix), no matter how many words are stored.' }
  ],
  takeaways: [
    `Pick the structure by the operation you repeat most: smallest means heap, prefix means trie, same group means union-find.`,
    `Linked list questions are pointer moves: save next, re-point, step. Slow and fast pointers find loops and middles. A dummy node removes special cases.`,
    `Inorder traversal of a BST gives sorted output. Validate a BST with a (low, high) range, not by looking at children only.`,
    `<code>heapq</code> is a min-heap on a list. Negate for max. For top k largest keep a min-heap of size k: O(n log k).`,
    `A trie costs O(word length) per insert or lookup. Union-find with path compression and union by rank is effectively O(1) per call.`,
    `Always define your letters when you state a cost: n items, k lists, L characters, h height.`
  ],
  interview: [
    { q: 'How do you detect a cycle in a linked list with O(1) extra space, and why does it work?', a: `<p>I move a slow pointer one step and a fast pointer two steps. If the list ends, fast reaches <code>None</code> and there is no cycle. If there is a cycle, both pointers end up inside it, and on every step the fast one gets one node closer to the slow one from behind, so they must meet. It is O(n) time and O(1) space. The other option is a set of visited nodes, which is simpler but uses O(n) space.</p>` },
    { q: 'Recursive or iterative tree traversal: when does the choice matter in Python?', a: `<p>Both cost O(n) time and O(height) space. Recursion is shorter and clearer, so I start with it. It matters when the tree can be very deep, for example a tree built from sorted inserts, because Python stops at roughly 1,000 nested calls by default. Then I use a loop with my own stack for DFS, or a <code>deque</code> for level order.</p>` },
    { q: 'Merge k sorted lists. What is your approach and its cost?', a: `<p>I push the first item of each list onto a min-heap as a tuple of value, list index and position. I pop the smallest, add it to the output, and push the next item from the same list. The heap never holds more than k entries. With N items in total, each is pushed and popped once at O(log k), so O(N log k) time and O(k) extra space. The list index in the tuple also breaks ties safely. In real code I would mention that the standard library has <code>heapq.merge</code>.</p>` },
    { q: 'When would you choose union-find over BFS or DFS for connected components?', a: `<p>If the whole graph is known up front, BFS or DFS finds the components in O(V + E) and is simplest. I choose union-find when connections arrive one by one and I must answer "are these two connected now?" between arrivals, or when I only have a list of matching pairs and no adjacency list. With path compression and union by rank each call is effectively constant time. Its limit is that it cannot undo a merge.</p>` }
  ],
  checklist: [
    `Write the linked list reverse, cycle check and merge from memory and run them.`,
    `Code inorder traversal both ways: with recursion and with your own stack.`,
    `Validate a BST with a (low, high) range and test it on a tree that fools the child-only check.`,
    `Solve top k largest with a size-k min-heap and say why it is a min-heap.`,
    `Build a trie with insert, search and prefix check using nested dicts.`,
    `Write union-find with path compression and union by rank, then count the groups by counting leaders.`,
    `State time and space for each solution with every letter defined.`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-el-dsa-algorithms                                               */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-el-dsa-algorithms'] = {
  hook: `Hard interview problems rarely need a new idea. They need one of five old ones: try every choice, halve the search, sort first, walk a graph, or reuse smaller answers.`,
  intro: `<p>An <span class="term">algorithm</span> is a recipe: a fixed list of steps that turns an input into an answer. This lesson is a refresher on the five recipe families behind most hard interview questions: <strong>backtracking</strong>, <strong>binary search</strong> (including binary search on the answer), <strong>sorting patterns</strong>, <strong>graph walks</strong>, and <strong>dynamic programming</strong> (DP).</p>
<p>The DSA module of NexLearn teaches each family in full, in C#. Here you get the short version in Python: how to spot the family, one clean solved problem for each idea, and the cost of each. This is the third and last of the focused DSA lessons, and it builds on the first two: backtracking uses a list as a stack, graphs use <code>deque</code> and <code>heapq</code>, and DP often starts from a recursive idea.</p>
<p>Two skills matter more than memorising code. The first is recognising the family from the wording of the problem. The second is explaining the design: for DP that means the <span class="term">state</span> (what a smaller problem looks like), the <span class="term">transition</span> (how a bigger answer is built from smaller ones) and the <span class="term">base case</span> (the smallest problem, whose answer you just know).</p>
<p>All code in this lesson was run, and every printed result in a comment is what the code really prints.</p>`,
  realLife: {
    title: 'Higher, lower, and socks before shoes',
    body: `<p><strong>Everyday picture.</strong> A friend thinks of a number from 1 to 100 and only says "higher" or "lower". You do not guess 1, 2, 3. You guess 50, then 25 or 75, and you are done in at most seven guesses. That is binary search. Getting dressed is a graph problem: socks before shoes, shirt before jacket. Any order that respects those rules is a <span class="term">topological order</span>. And a maze is backtracking: walk a corridor, hit a dead end, step back to the last junction, try the next corridor.</p>
<p><strong>At a client site.</strong> A manufacturer runs about sixty nightly data jobs. Some need the output of others, and nobody is sure of a safe order any more. You load the "A needs B" pairs into a graph and run a topological sort. It prints a valid order, and it also finds two jobs that each wait for the other, which explains a failure the team had chased for weeks. The next question from the plant manager is "what is the smallest number of packing lines that still clears the backlog by Friday?". You already have a function that says yes or no for a given number of lines. More lines never hurts, so you binary search on that number and get the answer in a handful of checks. Both solutions are short, and you can explain the cost of each in one breath.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Five families, five pictures</h4>
<ul>
<li><strong>Backtracking.</strong> Build an answer one choice at a time. When a choice cannot lead anywhere, undo it and try the next. It uses <span class="term">recursion</span>: a function that calls itself on a smaller problem. <span class="term">Pruning</span> means not walking into a corridor you already know is a dead end.</li>
<li><strong>Binary search.</strong> Look at the middle of a sorted range and throw away the half that cannot hold the answer. Each step halves the work.</li>
<li><strong>Sorting first.</strong> Many problems become easy once the data is in order: overlapping time slots end up next to each other, duplicates touch, the biggest is at the end.</li>
<li><strong>Graph walks.</strong> A <span class="term">graph</span> is dots (nodes) joined by lines (edges). Breadth-first search (BFS) spreads out like ripples in a pond. Depth-first search (DFS) follows one path to its end before trying another.</li>
<li><strong>Dynamic programming.</strong> Solve small versions of the problem, write the answers down, and build bigger answers from them. Nothing is worked out twice.</li>
</ul>
<h4>Spot the clue</h4>
<table><thead><tr><th>Words in the question</th><th>Family to try first</th></tr></thead><tbody>
<tr><td>all subsets, all orderings, every combination that...</td><td>Backtracking</td></tr>
<tr><td>sorted input, or "the minimum value such that..."</td><td>Binary search (on the answer)</td></tr>
<tr><td>overlapping intervals, meetings, "arrange so that..."</td><td>Sort, then one pass</td></tr>
<tr><td>network, dependencies, routes, islands, fewest steps</td><td>Graph: BFS, DFS, topological sort</td></tr>
<tr><td>cheapest route with different costs on each road</td><td>Dijkstra</td></tr>
<tr><td>count the ways, the best total, the longest common...</td><td>Dynamic programming</td></tr>
</tbody></table>
<h4>The stairs example</h4>
<p>You climb stairs one or two steps at a time. How many ways are there to reach step 5? To land on step 5 your last move came from step 4 or from step 3. So the ways to reach 5 are the ways to reach 4 plus the ways to reach 3. Work up from the bottom: 1, 1, 2, 3, 5, 8. The answer is 8, and you never listed a single path. That is the whole idea of DP.</p>
<div class="callout tip">"All of them" usually means backtracking, and the cost is large by nature. "How many" or "the best one" usually means DP, which is much cheaper because it counts without listing.</div>
<h4>Coming from C#?</h4>
<p><code>sorted(items, key=...)</code> is like LINQ <code>OrderBy</code>: it returns a new list and keeps equal items in their old order. <code>items.sort()</code> sorts in place like <code>List&lt;T&gt;.Sort</code>, but it also keeps equal items in order, which <code>List&lt;T&gt;.Sort</code> does not promise. Python has no <code>IComparer</code> argument; you pass a <span class="term">key function</span> that turns each item into the value to sort by.</p>` },
    { name: 'Intermediate', body: `<h4>Backtracking: choose, explore, un-choose</h4>
<p>Keep one shared list called <code>path</code>. Add a choice, recurse, then remove the choice. When you save an answer, save a copy (<code>path[:]</code>), because <code>path</code> keeps changing. To prune, sort the choices and stop the loop as soon as a choice is already too big.</p>
<h4>Binary search, and binary search on the answer</h4>
<p>For "is x in this sorted list", use the standard library: <code>bisect_left(nums, x)</code> returns the first position whose value is not smaller than x. Written by hand it looks like this:</p>
<pre>def binary_search(nums, target):
    low, high = 0, len(nums) - 1
    while low &lt;= high:
        mid = (low + high) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] &lt; target:
            low = mid + 1
        else:
            high = mid - 1
    return -1</pre>
<p><span class="term">Binary search on the answer</span> searches a range of possible answers, not a list. You need a yes/no check that flips only once: if capacity 15 works, every bigger capacity works too. Then you search for the smallest "yes".</p>
<h4>Sorting patterns</h4>
<ul>
<li><strong>Key functions.</strong> A tuple key sorts by several fields: <code>key=lambda p: (-p[1], p[0])</code> means "number from high to low, then name A to Z".</li>
<li><strong>Intervals.</strong> Sort by start. Then each interval either overlaps the last merged one or starts a new one.</li>
<li><strong>Custom order.</strong> Map each value to a rank with a dict, or wrap a two-item compare function with <code>functools.cmp_to_key</code>.</li>
</ul>
<h4>Graphs</h4>
<p>Store a graph as a dict from each node to its list of neighbours (an <span class="term">adjacency list</span>). BFS uses a queue and finds the fewest edges. DFS uses a stack or recursion. A <span class="term">topological sort</span> orders nodes so that every edge points forward; Kahn's algorithm keeps taking nodes that have no unmet needs. <span class="term">Dijkstra</span> finds the cheapest paths when edges have non-negative costs, always expanding the cheapest node found so far from a heap.</p>
<div class="callout warn">Always track visited nodes. Without a visited set, any loop in the graph makes BFS or DFS run forever.</div>
<h4>DP in three questions</h4>
<table><thead><tr><th>Problem</th><th>State</th><th>Transition</th><th>Base case</th></tr></thead><tbody>
<tr><td>Climbing stairs</td><td>ways(i): ways to reach step i</td><td>ways(i-1) + ways(i-2)</td><td>ways(0) = ways(1) = 1</td></tr>
<tr><td>House robber</td><td>best(i): most money from the first i houses</td><td>max(best(i-1), best(i-2) + money of house i)</td><td>best(0) = 0, best(1) = money of house 1</td></tr>
<tr><td>Grid paths</td><td>paths(r, c): ways to reach that cell</td><td>paths(r-1, c) + paths(r, c-1)</td><td>first row and first column = 1</td></tr>
<tr><td>Longest common subsequence</td><td>best(i, j): answer for the first i and first j letters</td><td>letters match: best(i-1, j-1) + 1; else max of dropping one letter</td><td>best(0, j) = best(i, 0) = 0</td></tr>
</tbody></table>` },
    { name: 'Expert', body: `<h4>Costs</h4>
<table><thead><tr><th>Algorithm</th><th>Time</th><th>Extra space</th></tr></thead><tbody>
<tr><td>Subsets of n items</td><td>O(n * 2^n)</td><td>O(n) besides the output</td></tr>
<tr><td>Permutations of n items</td><td>O(n * n!)</td><td>O(n) besides the output</td></tr>
<tr><td>Combination sum</td><td>exponential; depth at most target / smallest number</td><td>O(depth)</td></tr>
<tr><td>Binary search</td><td>O(log n)</td><td>O(1)</td></tr>
<tr><td>Binary search on the answer</td><td>O(n log R), R = size of the answer range</td><td>O(1)</td></tr>
<tr><td>Sort; merge intervals</td><td>O(n log n)</td><td>O(n)</td></tr>
<tr><td>BFS, DFS, topological sort</td><td>O(V + E)</td><td>O(V)</td></tr>
<tr><td>Dijkstra with a heap</td><td>O((V + E) log V)</td><td>O(V + E)</td></tr>
<tr><td>Stairs, house robber</td><td>O(n)</td><td>O(1) with two variables</td></tr>
<tr><td>Grid paths; LCS</td><td>O(rows * cols); O(m * n)</td><td>same, or one row if you keep only the last row</td></tr>
</tbody></table>
<p>V is the number of nodes, E the number of edges, m and n the two string lengths.</p>
<h4>Trade-offs and internals</h4>
<ul>
<li><strong>Pruning does not change the worst case, it changes real run time.</strong> Backtracking is still exponential. Say so, then say what your pruning cuts.</li>
<li><strong>Binary search bounds.</strong> Pick a low that can never be too high and a high that always works. In the shipping problem: the heaviest parcel, and the sum of all parcels. With <code>while low &lt; high</code>, use <code>high = mid</code> and <code>low = mid + 1</code>; writing <code>low = mid</code> can loop forever.</li>
<li><strong>Dijkstra and stale entries.</strong> <code>heapq</code> cannot lower a priority in place. So you push a new entry and skip old ones when they are popped. Negative edge costs break Dijkstra, because a node you thought was final could still get cheaper. Bellman-Ford handles those, at a higher cost.</li>
<li><strong>Top-down or bottom-up DP.</strong> Top-down is the recursive formula plus a cache (<code>functools.lru_cache</code>). It is quick to write but uses the call stack. Bottom-up fills a table in a loop, has no depth limit, and lets you keep only the last row.</li>
<li><strong>DP cost rule:</strong> number of states times the work per state.</li>
</ul>
<div class="callout warn">Never build a 2D table with <code>[[0] * cols] * rows</code>. That makes every row the same list object, so writing one cell changes all rows. Use a list comprehension: <code>[[0] * cols for _ in range(rows)]</code>.</div>
<h4>Failure modes</h4>
<ul>
<li>Using BFS for cheapest cost when edges have different weights. BFS only counts edges.</li>
<li>Forgetting that a topological order exists only if the graph has no cycle. Check that every node made it into the output.</li>
<li>A DP state that leaves something out. If two situations with the same state can have different futures, the state is too small.</li>
</ul>
<h4>In front of the client</h4>
<p>The interviewer plays the client. Explain the design before the code. For DP, say the three parts as sentences: "My state is the best total from the first i houses. For each house I either skip it or rob it and add the best from two houses back. With zero houses the best is zero." For binary search on the answer, say why the check flips only once.</p>
<p>They will ask: "Why is this not exponential?", "What if an edge cost is negative?", "Can you cut the memory?". Bring a count as evidence: "There are m times n states and each takes constant work, so O(m * n). I only read the previous row, so space can drop to O(n)." With a real client the question is "will the nightly run still fit when the data doubles?", and the same counted answer is what they need.</p>` }
  ],
  flow: {
    title: 'Designing a dynamic programming solution',
    steps: [
      { title: 'Write the choices', desc: 'At each step, what can you do? Take one step or two. Rob this house or skip it. Match these letters or drop one.' },
      { title: 'Spot repeated work', desc: 'Draw the recursion tree for a small input. If the same smaller problem shows up more than once, DP will help.' },
      { title: 'Define the state', desc: 'Name the smaller problem in one sentence: "best(i) is the most money from the first i houses".' },
      { title: 'Write the transition', desc: 'Build the answer for a state from smaller states: best(i) = max(best(i-1), best(i-2) + money of house i).' },
      { title: 'Set the base cases', desc: 'The smallest states have answers you know without any work: zero houses gives zero money.' },
      { title: 'Choose the order', desc: 'Top-down with a cache, or bottom-up with a loop that fills small states before big ones.' },
      { title: 'Shrink the memory', desc: 'If a state only reads the last one or two states, or the previous row, keep only those.' },
      { title: 'State the cost', desc: 'Time is the number of states times the work per state. Say both numbers out loud.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Backtracking with pruning, binary search, and binary search on the answer', code: `from bisect import bisect_left

def subsets(nums):
    """Every node of the choice tree is an answer. O(n * 2^n) time."""
    out, path = [], []
    def walk(start):
        out.append(path[:])              # copy: path keeps changing
        for i in range(start, len(nums)):
            path.append(nums[i])         # choose
            walk(i + 1)                  # explore
            path.pop()                   # un-choose (the "back" in backtracking)
    walk(0)
    return out

def permutations(nums):
    """Only full-length paths are answers. O(n * n!) time."""
    out, path, used = [], [], [False] * len(nums)
    def walk():
        if len(path) == len(nums):
            out.append(path[:])
            return
        for i, x in enumerate(nums):
            if not used[i]:
                used[i] = True
                path.append(x)
                walk()
                path.pop()
                used[i] = False
    walk()
    return out

def combination_sum(candidates, target):
    """Numbers may repeat. Sorting lets us prune: stop when a number is too big."""
    candidates = sorted(candidates)
    out, path = [], []
    def walk(start, remaining):
        if remaining == 0:
            out.append(path[:])
            return
        for i in range(start, len(candidates)):
            if candidates[i] > remaining:
                break                    # prune: every later number is bigger still
            path.append(candidates[i])
            walk(i, remaining - candidates[i])   # i, not i + 1: reuse is allowed
            path.pop()
    walk(0, target)
    return out

def min_ship_capacity(weights, days):
    """Smallest capacity that ships all parcels, in order, in time. O(n log(sum))."""
    def can_ship(capacity):              # the yes/no check
        used, load = 1, 0
        for w in weights:
            if load + w > capacity:      # this parcel starts a new day
                used, load = used + 1, 0
            load += w
        return used <= days
    low, high = max(weights), sum(weights)   # the answer must lie in this range
    while low < high:
        mid = (low + high) // 2
        if can_ship(mid):
            high = mid                   # works: try something smaller
        else:
            low = mid + 1                # fails: must be bigger
    return low

print(subsets([1, 2, 3]))   # [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]
print(len(permutations([1, 2, 3])), permutations([1, 2, 3])[:2])  # 6 [[1, 2, 3], [1, 3, 2]]
print(combination_sum([2, 3, 6, 7], 7))                # [[2, 2, 3], [7]]
nums = [1, 3, 5, 7, 9, 11]
i = bisect_left(nums, 7)                               # first index with nums[i] >= 7
print(i, i < len(nums) and nums[i] == 7)               # 3 True
print(min_ship_capacity([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5))   # 15` },
    { lang: 'python', title: 'Graphs: BFS, DFS, topological sort and Dijkstra with heapq', code: `# Graphs: BFS, DFS, topological sort and Dijkstra. Standard library only.
import heapq
from collections import deque

# Adjacency list: each node maps to the nodes it points to.
graph = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": ["E"], "E": []}

def bfs_hops(graph, start):
    """Fewest edges from start to every node. O(V + E) time."""
    dist = {start: 0}                    # doubles as the 'visited' set
    queue = deque([start])
    while queue:
        node = queue.popleft()
        for nxt in graph[node]:
            if nxt not in dist:          # first visit is the shortest in hops
                dist[nxt] = dist[node] + 1
                queue.append(nxt)
    return dist

def dfs_order(graph, start):
    """Go deep first, with our own stack. O(V + E) time."""
    seen, order, stack = set(), [], [start]
    while stack:
        node = stack.pop()
        if node in seen:
            continue
        seen.add(node)
        order.append(node)
        stack.extend(reversed(graph[node]))   # reversed: visit neighbours left to right
    return order

def topo_sort(graph):
    """Kahn's algorithm: repeatedly take a node with nothing left before it."""
    indegree = {node: 0 for node in graph}
    for node in graph:
        for nxt in graph[node]:
            indegree[nxt] += 1           # count incoming edges
    queue = deque(node for node in graph if indegree[node] == 0)
    order = []
    while queue:
        node = queue.popleft()
        order.append(node)
        for nxt in graph[node]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)
    return order if len(order) == len(graph) else None   # None: there is a cycle

def dijkstra(weighted, start):
    """Cheapest cost from start. Needs weights >= 0. O((V + E) log V) time."""
    dist = {start: 0}
    heap = [(0, start)]                  # (cost so far, node)
    while heap:
        d, node = heapq.heappop(heap)
        if d > dist[node]:
            continue                     # stale entry: we already found better
        for nxt, w in weighted[node]:
            if d + w < dist.get(nxt, float("inf")):
                dist[nxt] = d + w
                heapq.heappush(heap, (d + w, nxt))
    return dist

print(bfs_hops(graph, "A"))    # {'A': 0, 'B': 1, 'C': 1, 'D': 2, 'E': 3}
print(dfs_order(graph, "A"))   # ['A', 'B', 'D', 'E', 'C']
print(topo_sort(graph))        # ['A', 'B', 'C', 'D', 'E']
print(topo_sort({"X": ["Y"], "Y": ["X"]}))   # None
roads = {"A": [("B", 4), ("C", 1)], "B": [("D", 1)],
         "C": [("B", 2), ("D", 5)], "D": []}
print(dijkstra(roads, "A"))    # {'A': 0, 'B': 3, 'C': 1, 'D': 4}` },
    { lang: 'python', title: 'Sorting patterns, then dynamic programming in 1D and 2D', code: `# Sorting patterns, then dynamic programming. Standard library only.
from functools import cmp_to_key

staff = [("Asha", 31), ("Ben", 25), ("Chen", 31)]
# Sort with a key: oldest first, then name A to Z. Tuples compare left to right.
print(sorted(staff, key=lambda p: (-p[1], p[0])))
# [('Asha', 31), ('Chen', 31), ('Ben', 25)]

def merge_intervals(intervals):
    """Sort by start, then sweep once. O(n log n) time."""
    merged = []
    for start, end in sorted(intervals):
        if merged and start <= merged[-1][1]:        # overlaps the last one
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged

rank = {"high": 0, "medium": 1, "low": 2}            # custom order through a lookup
print(sorted(["low", "high", "medium", "high"], key=lambda s: rank[s]))
# ['high', 'high', 'medium', 'low']
# A two-item comparer (like IComparer in C#): biggest number when glued together.
glue = cmp_to_key(lambda a, b: -1 if a + b > b + a else (1 if a + b < b + a else 0))
print("".join(sorted(["3", "30", "34", "5", "9"], key=glue)))   # 9534330
print(merge_intervals([[8, 10], [1, 3], [2, 6], [15, 18], [17, 20]]))
# [[1, 6], [8, 10], [15, 20]]

def climb_stairs(n):
    """State: ways(i) = ways to reach step i. ways(i) = ways(i-1) + ways(i-2)."""
    prev, cur = 1, 1                     # base cases: ways(0) = 1, ways(1) = 1
    for _ in range(2, n + 1):
        prev, cur = cur, prev + cur      # only the last two values are needed
    return cur                           # O(n) time, O(1) space

def house_robber(money):
    """State: best(i) = most money from the first i houses, no two neighbours."""
    skip, take = 0, 0                    # best(i-2), best(i-1)
    for m in money:
        skip, take = take, max(take, skip + m)   # skip this house, or rob it
    return take                          # O(n) time, O(1) space

def grid_paths(rows, cols):
    """State: paths(r, c) = paths(r-1, c) + paths(r, c-1). Moves: right or down."""
    paths = [[1] * cols for _ in range(rows)]        # first row and column: 1 way
    for r in range(1, rows):
        for c in range(1, cols):
            paths[r][c] = paths[r - 1][c] + paths[r][c - 1]
    return paths[-1][-1]                 # O(rows * cols) time and space

def lcs(a, b):
    """State: best[i][j] = LCS length of a[:i] and b[:j]. O(len(a) * len(b))."""
    best = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]   # row 0, col 0: empty
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                best[i][j] = best[i - 1][j - 1] + 1          # letters match: extend
            else:
                best[i][j] = max(best[i - 1][j], best[i][j - 1])   # drop one letter
    return best[-1][-1]

print(climb_stairs(5))                   # 8
print(house_robber([2, 7, 9, 3, 1]))     # 12  (2 + 9 + 1)
print(grid_paths(3, 7))                  # 28
print(lcs("abcde", "ace"))               # 3  ("ace")` }
  ],
  pitfalls: [
    `Saving <code>path</code> without copying it in backtracking. Every saved answer then points at the same list, which ends up empty. Save <code>path[:]</code>.`,
    `Writing <code>low = mid</code> in a binary search that rounds down. With two items left the range never shrinks and the loop runs forever.`,
    `Using binary search on the answer when the check does not flip just once. If a bigger value can fail after a smaller one worked, halving is not valid.`,
    `Building a 2D table with <code>[[0] * cols] * rows</code>. All rows are the same list. Use a list comprehension to make each row.`,
    `Running Dijkstra on a graph with negative edge costs, or BFS on a graph with different edge costs. Each gives wrong answers without any error.`,
    `Mixing up "first i items" and "index i" in DP. If the state counts items, item i lives at index i - 1. Write the meaning of the state as a comment.`
  ],
  quiz: [
    { q: 'In the backtracking code, why is an answer saved with <code>out.append(path[:])</code> and not <code>out.append(path)</code>?', options: ['A slice puts the path in sorted order before saving', 'The path keeps changing, so each answer needs a copy', 'Python does not allow a list inside another list', 'The slice tells the recursion to stop one level early'], answer: 1, why: 'There is one shared path list that is edited all the time. Without a copy, every saved answer would be that same list.' },
    { q: 'You want the smallest capacity that ships all parcels in 5 days. What must be true for binary search on the answer to work?', options: ['The list of parcel weights has to be sorted first', 'The answer has to be equal to one of the weights', 'The yes/no check has to run in constant time', 'If a capacity works, every larger one works too'], answer: 3, why: 'Halving is only valid when the check goes from "no" to "yes" once and stays there. Then the smallest "yes" can be found by halving the range.' },
    { q: 'Why can Dijkstra give wrong answers when some edge costs are negative?', options: ['A node treated as final could still get cheaper later', 'heapq is not able to store numbers below zero', 'A negative edge always creates a loop in the graph', 'The dist dict cannot hold a negative total cost'], answer: 0, why: 'Dijkstra assumes that once the cheapest node is taken from the heap, no later path can beat it. A negative edge can break that promise.' },
    { q: 'Kahn\'s topological sort finishes with fewer nodes in its output than the graph has. What does that tell you?', options: ['The graph has more than one valid order to pick from', 'Some of the nodes have no outgoing edges at all', 'The graph has a cycle, so no valid order exists', 'The search was started from the wrong first node'], answer: 2, why: 'Nodes on a cycle never reach zero unmet needs, so they are never taken. A short output is how the algorithm reports a cycle.' },
    { q: 'In house robber, which two choices does the transition compare at each house?', options: ['Rob this house, or rob the next one and skip the one after', 'Skip this house, or rob it and add the best from one house back', 'Skip this house, or rob it and add the best from two houses back', 'Rob this house and the one before it, or skip both of them'], answer: 2, why: 'Robbing house i rules out house i-1, so the money is added to the best result that ended two houses back. Skipping keeps the best from one house back.' },
    { q: 'All roads have the same length. You need the route with the fewest roads from A to B. Which fits best?', options: ['DFS, since going deep reaches B in the fewest steps', 'BFS, since it reaches nodes in order of distance', 'Topological sort, since it puts every node in order', 'Backtracking, since it tries every route there is'], answer: 1, why: 'BFS visits everything one edge away, then two edges away, and so on. The first time it reaches B is by a route with the fewest edges.' }
  ],
  takeaways: [
    `Backtracking is choose, explore, un-choose. It is exponential by nature; pruning cuts real run time, not the worst case.`,
    `Binary search on the answer needs a yes/no check that flips once. Search a range of answers for the smallest "yes".`,
    `Sorting first turns many problems into one pass. Use key functions and tuple keys; use <code>cmp_to_key</code> only when you need a two-item compare.`,
    `BFS for fewest edges, Dijkstra for cheapest non-negative costs, topological sort for dependency order, DFS for "explore everything".`,
    `Design DP with three sentences: the state, the transition, the base case. The cost is states times work per state.`,
    `Explain the design before the code, and give a count as evidence for every cost you claim.`
  ],
  interview: [
    { q: 'How do you recognise a "binary search on the answer" problem, and how do you solve one?', a: `<p>The wording asks for the smallest or largest value such that something is possible: minimum capacity, minimum speed, largest minimum distance. I check that the yes/no test flips only once: if a value works, all bigger values work. Then I set a low bound that can never be too high and a high bound that always works, and halve the range with the test. The cost is the cost of one test times log of the range size. For the shipping problem that is O(n log(sum of weights)).</p>` },
    { q: 'Walk me through the state, transition and base case for longest common subsequence.', a: `<p>State: best(i, j) is the length of the longest common subsequence of the first i letters of a and the first j letters of b. Transition: if letter i of a equals letter j of b, it is best(i-1, j-1) + 1. If not, it is the larger of best(i-1, j) and best(i, j-1), which means dropping one letter from either string. Base case: when i or j is 0 the answer is 0. There are m times n states with constant work each, so O(m * n) time. Each row reads only the row above, so space can be cut to O(n).</p>` },
    { q: 'BFS, DFS or Dijkstra: how do you choose?', a: `<p>BFS when every edge counts the same and I need the fewest steps, or a level-by-level view. DFS when I need to explore everything, find cycles, or build a topological order, and the order of discovery does not need to be shortest. Dijkstra when edges have different non-negative costs and I need the cheapest path. BFS and DFS are O(V + E). Dijkstra with a heap is O((V + E) log V). If costs can be negative, I say Dijkstra is not safe and name Bellman-Ford.</p>` },
    { q: 'What is the time complexity of generating all subsets, and can pruning improve it?', a: `<p>There are 2^n subsets and copying each one costs up to n, so O(n * 2^n). That cannot be beaten, because the output itself is that big. Pruning matters for problems like combination sum, where many branches cannot reach the target. Sorting the numbers and stopping when one is larger than what remains removes whole branches. The worst case is still exponential, but real inputs run much faster, and I say both things.</p>` }
  ],
  checklist: [
    `Write subsets, permutations and combination sum from memory with the choose, explore, un-choose shape.`,
    `Code a binary search by hand and test it on an empty list, one item, and a missing target.`,
    `Solve one "minimum value such that" problem with a yes/no check inside a binary search.`,
    `Merge a list of intervals after sorting them by start.`,
    `Implement BFS, DFS, Kahn's topological sort and Dijkstra on a small dict graph.`,
    `Write the state, transition and base case as three sentences before coding any DP.`,
    `Reduce one 2D DP table to a single row and explain why that is safe.`,
    `State time and space for every solution with V, E, m and n defined.`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-el-complexity                                                   */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-el-complexity'] = {
  hook: `"It is O(n)" is not an answer. "It is O(n), where n is the number of orders, because each order enters and leaves the queue once" is an answer.`,
  intro: `<p><span class="term">Complexity analysis</span> is counting how much work a piece of code does as its input gets bigger. We do not count seconds, because seconds depend on the machine. We count steps, and we write the result with <span class="term">Big-O notation</span>, such as O(n) or O(n squared), where n is the size of the input.</p>
<p>Most engineers can recite "a loop is O(n), two loops are O(n squared)". That falls apart as soon as someone asks a second question: "Why?", "Always?", "What about memory?", "Can it be better?". This lesson rebuilds Big-O from first principles so that you can answer the second, third and fourth question calmly.</p>
<p>You will learn to count work in loops and in recursion, to tell worst case from average case from amortised cost, to count memory including the call stack, and to spot the Python lines that hide a loop. The last part is about talking: how to state assumptions, name your variables, tighten a bound and discuss trade-offs when an interviewer, or a client architect, pushes back.</p>
<p>The code in this lesson does not ask you to trust the theory. It counts the steps and times the operations, so you can see the growth with your own eyes.</p>`,
  realLife: {
    title: 'Handshakes at a party',
    body: `<p><strong>Everyday picture.</strong> At a party, giving every guest a name tag is one job per guest. Twice the guests, twice the work. That is O(n). Now ask every guest to shake hands with every other guest. With 10 guests that is 45 handshakes. With 20 guests it is 190. Twice the guests, about four times the work. That is O(n squared). Finding a name in a sorted guest list by opening it in the middle and halving each time is O(log n): a list of a million names needs about 20 looks. Big-O is just a short way to say which kind of party you are running.</p>
<p><strong>At a client site.</strong> You demo a reconciliation prototype at a bank. It handles the 10,000 sample rows in two seconds, and everyone is pleased. Then the operations lead asks: "Production is five million rows a day. Will it hold?" That is 500 times more data. If your matching step is O(n squared), the time grows by 500 times 500, which is 250,000 times: two seconds becomes almost six days. If it is O(n log n), it grows by roughly 800 to 900 times: about half an hour. You cannot answer that question by feel. You answer it by knowing the growth of your code, and then by measuring at two sizes to prove it.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>What we count</h4>
<p>Pick a simple unit of work, such as "look at one item" or "compare two items". Call the size of the input n. Then ask: as a formula in n, about how many units does the code do? A loop over the list does n. A loop inside a loop does n times n.</p>
<h4>Big-O from first principles</h4>
<p>Say the exact count is 3n squared + 5n + 20. At n = 1,000 the first part is 3,000,000 and the rest is only 5,020. As n grows, the fastest-growing part decides everything. So Big-O keeps that part and drops the rest, and it also drops the constant in front, because a faster computer changes constants but never the shape of the growth. The result is O(n squared).</p>
<p>The exact meaning: a count f(n) is O(g(n)) if, beyond some input size, f(n) is never more than a fixed multiple of g(n). So Big-O is an <span class="term">upper bound</span>: a promise that growth is no worse than this.</p>
<h4>The usual growth classes</h4>
<table><thead><tr><th>Big-O</th><th>Name</th><th>Picture</th><th>Steps when n = 1,000</th></tr></thead><tbody>
<tr><td>O(1)</td><td>constant</td><td>open a book at a page number</td><td>1</td></tr>
<tr><td>O(log n)</td><td>logarithmic</td><td>halve a sorted list again and again</td><td>about 10</td></tr>
<tr><td>O(n)</td><td>linear</td><td>read every page once</td><td>1,000</td></tr>
<tr><td>O(n log n)</td><td>"n log n"</td><td>a good sort</td><td>about 10,000</td></tr>
<tr><td>O(n squared)</td><td>quadratic</td><td>every pair shakes hands</td><td>1,000,000</td></tr>
<tr><td>O(2^n)</td><td>exponential</td><td>every possible subset</td><td>a number with over 300 digits</td></tr>
</tbody></table>
<div class="callout idea">A <span class="term">logarithm</span> answers "how many times can I halve n before I reach 1?". For 1,000 it is about 10. For 1,000,000 it is about 20. That is why halving algorithms feel almost free.</div>
<h4>Three counting rules</h4>
<ul>
<li><strong>One after another: add.</strong> A loop of n, then another loop of n, is 2n, which is O(n).</li>
<li><strong>One inside another: multiply.</strong> A loop of n inside a loop of n is O(n squared).</li>
<li><strong>Halving: log.</strong> If each step cuts the remaining work in half, there are about log n steps.</li>
</ul>
<h4>Time and space</h4>
<p><span class="term">Time complexity</span> counts steps. <span class="term">Space complexity</span> counts extra memory the code needs beyond its input. Always give both.</p>
<h4>Coming from C#?</h4>
<p>Big-O is the same in every language. What changes is which built-in calls hide a loop. In Python, <code>x in some_list</code> scans the list, just like <code>List&lt;T&gt;.Contains</code>. <code>x in some_set</code> is a hash lookup, just like <code>HashSet&lt;T&gt;.Contains</code>.</p>` },
    { name: 'Intermediate', body: `<h4>Counting loops</h4>
<ul>
<li><strong>Inner loop depends on the outer one.</strong> <code>for i in range(n): for j in range(i)</code> runs 0 + 1 + ... + (n-1) = n(n-1)/2 times. Half of n squared is still O(n squared).</li>
<li><strong>Two different sizes.</strong> A loop over n orders with a loop over m customers inside is O(n * m). Do not call it O(n squared).</li>
<li><strong>Doubling or halving the counter.</strong> <code>while i &lt; n: i *= 2</code> runs about log n times.</li>
<li><strong>Inner loop that only moves forward.</strong> In a sliding window the left edge moves at most n times in total, so the whole thing is O(n), not O(n squared).</li>
</ul>
<h4>Recursion: draw the tree</h4>
<p>Draw each call as a node. Total work is the work at each level, added over all levels. A <span class="term">recurrence</span> is the same thing as a formula: T(n) is the work for size n.</p>
<table><thead><tr><th>Recurrence</th><th>Example</th><th>Result</th></tr></thead><tbody>
<tr><td>T(n) = T(n/2) + O(1)</td><td>binary search</td><td>O(log n)</td></tr>
<tr><td>T(n) = T(n-1) + O(1)</td><td>walk a list with recursion</td><td>O(n)</td></tr>
<tr><td>T(n) = 2T(n/2) + O(n)</td><td>merge sort: log n levels, n work on each</td><td>O(n log n)</td></tr>
<tr><td>T(n) = 2T(n/2) + O(1)</td><td>visit every node of a balanced tree</td><td>O(n)</td></tr>
<tr><td>T(n) = T(n-1) + O(n)</td><td>quicksort with the worst pivots</td><td>O(n squared)</td></tr>
<tr><td>T(n) = 2T(n-1) + O(1)</td><td>two calls, each only one smaller</td><td>O(2^n)</td></tr>
</tbody></table>
<h4>Amortised cost</h4>
<p>A Python list keeps spare room. Most <code>append</code> calls just fill a free slot. Now and then the room runs out and the whole list is copied to a bigger block, which costs O(n). Spread over all appends, the copying adds only a constant per append. That average over a run of operations is the <span class="term">amortised</span> cost: O(1) for <code>append</code>. A <code>dict</code> grows the same way.</p>
<h4>Space, including the stack</h4>
<p>Each call that has not returned yet holds a frame on the <span class="term">call stack</span>. A recursion that goes n deep uses O(n) memory even if it creates no data. Balanced divide-and-conquer goes log n deep.</p>
<h4>Python lines that hide a loop</h4>
<table><thead><tr><th>Code</th><th>Real cost</th><th>Fix when it sits in a loop</th></tr></thead><tbody>
<tr><td><code>x in some_list</code></td><td>O(n)</td><td>use a <code>set</code> or <code>dict</code>: O(1) on average</td></tr>
<tr><td><code>some_list[a:b]</code></td><td>O(b - a), it copies</td><td>pass indexes around</td></tr>
<tr><td><code>text += piece</code></td><td>may copy the whole string</td><td>collect pieces, then <code>"".join(pieces)</code></td></tr>
<tr><td><code>pop(0)</code>, <code>insert(0, x)</code></td><td>O(n)</td><td><code>collections.deque</code></td></tr>
<tr><td><code>min</code>, <code>max</code>, <code>sum</code>, <code>count</code>, <code>index</code></td><td>O(n)</td><td>keep a running value</td></tr>
<tr><td><code>sorted(x)</code>, <code>x.sort()</code></td><td>O(n log n)</td><td>sort once, outside the loop</td></tr>
<tr><td><code>heappush</code>, <code>heappop</code></td><td>O(log n); <code>heapify</code> is O(n)</td><td>peek with <code>heap[0]</code> in O(1)</td></tr>
</tbody></table>
<div class="callout warn">One of these lines on its own is fine. The trouble starts when it sits inside a loop: a list <code>in</code> check inside a loop over n items is O(n squared), and it does not look like a nested loop.</div>` },
    { name: 'Expert', body: `<h4>Three different promises</h4>
<table><thead><tr><th>Term</th><th>What it promises</th><th>Example</th></tr></thead><tbody>
<tr><td>Worst case</td><td>No input can be slower than this</td><td>merge sort is O(n log n) on any input</td></tr>
<tr><td>Average case</td><td>Typical inputs behave like this; a bad input can be slower</td><td>a dict lookup is O(1) on average</td></tr>
<tr><td>Amortised</td><td>Any run of n operations costs this much in total, with no luck involved</td><td>n appends cost O(n)</td></tr>
</tbody></table>
<h4>Hashing and quicksort</h4>
<p>A hash table turns a key into a slot number. When keys spread out, a lookup is O(1). When many keys land in the same slot (a <span class="term">collision</span>), a lookup can fall to O(n). Python mixes a random value into string hashes on each start-up so an attacker cannot easily craft colliding keys. Quicksort is O(n log n) on average, but O(n squared) when the pivot keeps splitting off one item, for example a first-item pivot on sorted input. Python's own sort is not quicksort. It is a merge-based sort called Timsort: O(n log n) in the worst case, close to O(n) on data that is already mostly sorted, and <span class="term">stable</span> (equal items keep their order).</p>
<h4>Amortised, a little deeper</h4>
<p>If a full array grows by a fixed fraction of its size, the total copying over n appends is a small multiple of n. Doubling is the textbook case. CPython grows lists by a smaller fraction, about one eighth, and the result is still amortised O(1). The trap: one single append can be slow, so amortised O(1) is not a promise about every call.</p>
<h4>Tight bounds and "best possible"</h4>
<p>Big-O is only an upper bound, so "this loop is O(n cubed)" is true of a single loop, and useless. Interviewers want the <span class="term">tight bound</span>, the smallest one that is still true. Then they ask if it is the best possible. Good reasons to say yes:</p>
<ul>
<li><strong>You must read the input.</strong> Finding the largest item in unsorted data needs at least n looks.</li>
<li><strong>You must write the output.</strong> Listing all subsets takes at least 2^n steps.</li>
<li><strong>Comparison sorting needs about n log n comparisons</strong> in the worst case, because n items have n! possible orders and each comparison at best halves what is left.</li>
</ul>
<h4>Under questioning</h4>
<ol>
<li><strong>Name the variables.</strong> "n orders, m customers, strings up to L characters."</li>
<li><strong>State assumptions.</strong> "Dict lookups are O(1) on average. Comparing two strings costs O(L)."</li>
<li><strong>Give time and space</strong>, and say which case: worst, average or amortised.</li>
<li><strong>Justify with a count</strong>, not a feeling.</li>
<li><strong>When pushed, tighten or trade.</strong> "I can drop to O(1) extra space with two pointers if I may sort first, at O(n log n) time."</li>
<li><strong>If you were wrong, fix it out loud.</strong> "You are right, that slice copies. That line is O(k), so the total is O(n * k)."</li>
</ol>
<div class="callout warn">Sorting n strings is not simply O(n log n). Each comparison can cost O(L), so it is O(L * n log n). Hidden variables like L are where follow-up questions come from.</div>
<h4>In front of the client</h4>
<p>An interviewer wants the reasoning. A client wants a forecast. Both ask the same thing: "what happens at ten times the size?". Bring three pieces of evidence. First, the growth class with the variables named. Second, a measurement at two or more sizes: if doubling the input doubles the time, it is linear; if it makes it four times slower, it is quadratic. Third, a projection to their real volume with the arithmetic shown. Also say what you assumed, for example "this fits in memory up to about this many rows", so nobody is surprised later.</p>` }
  ],
  flow: {
    title: 'Answering "what is the complexity?" under pressure',
    steps: [
      { title: 'Name the inputs', desc: 'Give each size a letter and a meaning: n items, m queries, k window size, L string length.' },
      { title: 'State assumptions', desc: 'Say what you take as given: hash lookups are O(1) on average, numbers fit in a machine word, the data fits in memory.' },
      { title: 'Count the main work', desc: 'Find the loop or recursion that does the most. Add steps in sequence, multiply nested ones, use log for halving.' },
      { title: 'Hunt hidden costs', desc: 'Check every built-in call inside a loop: <code>in</code> on a list, slices, <code>sum</code>, <code>sorted</code>, string building.' },
      { title: 'Give the time', desc: 'Say the tight bound and which case it is: worst, average or amortised.' },
      { title: 'Give the space', desc: 'Count extra data you create and the depth of the recursion stack.' },
      { title: 'Justify with a count', desc: 'One sentence of proof: "each index is pushed and popped once", "log n levels with n work each".' },
      { title: 'Offer the trade-off', desc: 'Say whether it is the best possible and why, or what you could trade (memory, sorting first) to improve it.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Count the steps: O(log n), O(n), O(n log n), O(n squared) and amortised append', code: `# Count the work instead of guessing it. Standard library only.

def linear_steps(n):
    """One loop over n items: n steps. O(n)."""
    steps = 0
    for _ in range(n):
        steps += 1
    return steps

def quadratic_steps(n):
    """A loop inside a loop: n * n steps. O(n squared)."""
    steps = 0
    for _ in range(n):
        for _ in range(n):
            steps += 1
    return steps

def halving_steps(n):
    """Cut the problem in half each time: about log2(n) steps. O(log n)."""
    steps = 0
    while n > 1:
        n //= 2
        steps += 1
    return steps

def merge_sort_steps(items):
    """Returns (sorted list, items written while merging). O(n log n)."""
    if len(items) <= 1:
        return items, 0
    mid = len(items) // 2
    left, a = merge_sort_steps(items[:mid])      # T(n/2)
    right, b = merge_sort_steps(items[mid:])     # T(n/2)
    merged, i, j = [], 0, 0
    while i < len(left) and j < len(right):      # the O(n) merge at this level
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged, a + b + len(merged)

def append_cost(n):
    """A pretend array that doubles when full. Returns (total cost, worst single append)."""
    capacity, size, total, worst = 1, 0, 0, 0
    for _ in range(n):
        cost = 1                     # write the new item
        if size == capacity:         # full: copy everything to a block twice as big
            cost += size
            capacity *= 2
        size += 1
        total += cost
        worst = max(worst, cost)
    return total, worst

print("n, halving, one loop, merge sort, nested loops")
for n in (16, 128, 1024):
    data = list(range(n, 0, -1))                 # reversed input
    _, nlogn = merge_sort_steps(data)
    print(n, halving_steps(n), linear_steps(n), nlogn, quadratic_steps(n))
# 16 4 16 64 256
# 128 7 128 896 16384
# 1024 10 1024 10240 1048576

total, worst = append_cost(1024)
print(total, worst, round(total / 1024, 2))      # 2047 513 2.0
# One append cost 513 steps, yet the average is 2 steps: amortised O(1).` },
    { lang: 'python', title: 'Time it: membership in a list versus a set', code: `# Membership: list scan vs set lookup. Times change per machine; the shape does not.
import timeit

results = []
for n in (10_000, 100_000, 1_000_000):
    as_list = list(range(n))
    as_set = set(as_list)
    missing = -1                     # not present: the list must check every item

    list_time = timeit.timeit(lambda: missing in as_list, number=20)
    set_time = timeit.timeit(lambda: missing in as_set, number=20)
    results.append((n, list_time, set_time))
    print(f"n={n:>9,}  list={list_time:.5f}s  set={set_time:.7f}s")

# Output from one run (your numbers will differ, the pattern will not):
# n=   10,000  list=0.00080s  set=0.0000017s
# n=  100,000  list=0.00729s  set=0.0000023s
# n=1,000,000  list=0.08297s  set=0.0000023s
# The list time grows about 10x each row. The set time stays flat.

small, large = results[0], results[-1]
print("list slowed down as n grew 100x:", large[1] > 10 * small[1])     # True
print("set is far faster at the largest n:", large[1] > 100 * large[2]) # True

# The classic accident: a list lookup hidden inside a loop is O(n * m).
orders = list(range(20_000))
blocked_list = list(range(0, 20_000, 2))
blocked_set = set(blocked_list)

slow = timeit.timeit(lambda: [o for o in orders if o in blocked_list], number=1)
fast = timeit.timeit(lambda: [o for o in orders if o in blocked_set], number=1)
print("same answer:", [o for o in orders if o in blocked_list] ==
      [o for o in orders if o in blocked_set])                           # True
print("set version is faster:", fast < slow)                             # True` },
    { lang: 'text', title: 'Script: an interviewer pushes back, with model answers', code: `PROBLEM: return the values of list a that also appear in list b.

FIRST CODE ON THE BOARD
    result = [x for x in a if x in b]

INTERVIEWER: What is the complexity?
  WEAK:   "O(n)."
  MODEL:  "Let n be len(a) and m be len(b). The loop runs n times. Each
          'x in b' scans a list, so it costs O(m). Time is O(n * m).
          Extra space is O(1) apart from the output."

INTERVIEWER: Can you do better?
  MODEL:  "Yes. Build a set from b once: O(m) time and O(m) space. Each
          lookup is then O(1) on average, so the total is O(n + m).
          I am trading O(m) memory for speed."

INTERVIEWER: You said O(1) for a set lookup. Always?
  MODEL:  "On average. If many keys collide, one lookup can fall to O(m).
          With ordinary data and Python's built-in hashing that is very
          unlikely, so I quote the average and name the worst case."

INTERVIEWER: Is O(n + m) the best possible for unsorted lists?
  MODEL:  "Yes. Any correct answer has to look at every item at least once,
          because an item it never read could be a match. That is a lower
          bound of n + m steps, and this solution meets it."

INTERVIEWER: Both lists arrive sorted and memory is tight. Now what?
  MODEL:  "Two pointers, walking both lists together. O(n + m) time,
          O(1) extra space, and no assumption about hashing."

INTERVIEWER: You append to the result inside the loop. Is each append O(n)?
  MODEL:  "A single append can cost O(n) when the list has to grow. That
          happens rarely, so n appends cost O(n) in total. It is O(1)
          amortised per append."

INTERVIEWER: Your helper is recursive. What about space?
  MODEL:  "It makes one call per item, so the call stack is O(n) deep on
          top of any data I create. In Python I would turn it into a loop,
          because the default recursion limit is about 1,000 calls."

THE SHAPE OF EVERY MODEL ANSWER
  1. Name the variables.       2. State the assumption.
  3. Give time AND space.      4. Justify with a count.
  5. Offer the trade-off, or say why it cannot be beaten.` }
  ],
  pitfalls: [
    `Saying "O(n)" without saying what n is. With two inputs, name both: O(n * m) and O(n squared) are different claims.`,
    `Counting a built-in call as one step. <code>in</code> on a list, a slice, <code>sum</code>, <code>min</code> and <code>sorted</code> all hide a loop.`,
    `Forgetting the call stack when you give space. A recursion n levels deep uses O(n) memory even if it creates no lists.`,
    `Mixing up average and amortised. Average depends on the input being typical. Amortised holds for any run of operations.`,
    `Saying a dict or set lookup is "always O(1)". It is O(1) on average, and O(n) in the worst case with many collisions.`,
    `Building a long string with <code>+=</code> in a loop. Each step may copy everything so far. Collect the pieces in a list and join once.`
  ],
  quiz: [
    { q: 'How many times does the inner body run in <code>for i in range(n): for j in range(i): ...</code>?', options: ['About n times log n, since j stops early', 'About 2n, since each loop runs n times', 'About n squared over 2, so O(n squared)', 'About n, since the inner loop is shorter'], answer: 2, why: 'The inner loop runs 0, 1, 2, ... n-1 times. That adds up to n(n-1)/2. Halving a quadratic count leaves it quadratic.' },
    { q: 'What does the recurrence T(n) = 2T(n/2) + O(n) work out to, and why?', options: ['O(n log n): log n levels with O(n) work on each', 'O(n squared): two calls that each do O(n) work', 'O(n): the two halves add up to the whole input', 'O(log n): the input is halved at every level'], answer: 0, why: 'The recursion tree has about log n levels, and the merge work across each level adds up to n. This is merge sort.' },
    { q: 'What does "append is amortised O(1)" promise for a Python list?', options: ['Every single append takes the same short time', 'For typical random inputs an append is O(1)', 'Appends are O(1) once the list is sized up front', 'Any run of n appends costs O(n) time in total'], answer: 3, why: 'Amortised cost is about the total over a run of operations. A single append can still be slow when the list has to grow.' },
    { q: 'A loop over n words runs <code>if w not in seen: seen.append(w)</code>, where <code>seen</code> is a list. What is the worst-case total cost?', options: ['O(n), since "in" is a single built-in operation', 'O(n squared), since each "in" scans the list', 'O(n log n), since Python keeps the list in order', 'O(1), since the list is only checked at the end'], answer: 1, why: 'Membership on a list is a scan. With up to n items in the list and n checks, the total is O(n squared). A set makes it O(n) on average.' },
    { q: 'A recursive function visits a linked list of n nodes, one call per node, and creates no new data. What is its extra space?', options: ['O(1), because it creates no new data at all', 'O(log n), because recursion halves the work', 'O(n), because n calls wait on the call stack', 'O(n squared), because each call copies the list'], answer: 2, why: 'Each call that has not returned keeps a frame on the stack. The recursion goes n deep, so it holds n frames at its deepest point.' },
    { q: 'An interviewer asks: "Is a dict lookup always O(1)?" Which reply is correct?', options: ['Yes, hashing makes each lookup exactly one step', 'O(1) on average; many collisions can make it O(n)', 'No, it is O(log n) because dicts are kept sorted', 'Yes, as long as the dict has under 1,000 keys'], answer: 1, why: 'Hash tables are O(1) on average. If many keys land in the same slot, a lookup has to check them one by one.' }
  ],
  takeaways: [
    `Big-O counts how steps grow with input size. Keep the fastest-growing term, drop constants, and always say what n is.`,
    `Sequence adds, nesting multiplies, halving gives log. For recursion, add up the work on each level of the call tree.`,
    `Worst case, average case and amortised cost are three different promises. Say which one you mean.`,
    `Space includes the recursion stack. Depth n means O(n) memory.`,
    `In Python, watch <code>in</code> on a list, slices, string <code>+=</code>, <code>pop(0)</code> and any <code>sorted</code> or <code>sum</code> inside a loop.`,
    `Under questioning: name variables, state assumptions, give time and space, justify with a count, then offer the trade-off or the lower bound.`
  ],
  interview: [
    { q: 'What is the difference between worst-case, average-case and amortised complexity?', a: `<p>Worst case is a promise for every input: it is never slower than this. Average case describes typical inputs, and a bad input can be slower, like a hash lookup that is O(1) on average and O(n) with many collisions. Amortised is about a run of operations: the total for n operations is bounded even though one of them may be expensive, like a list append that sometimes has to copy the whole list. Amortised needs no luck with the input. Average does.</p>` },
    { q: 'Why is appending to a Python list O(1) amortised when a resize costs O(n)?', a: `<p>The list keeps spare room and, when full, grows by a fraction of its current size. Take doubling as the simple case: before a copy of n items can happen, n/2 cheap appends had to fill the space. So the copy cost can be shared out over those appends at a constant each. Over n appends the total copying is less than 2n. So the total is O(n) and the cost per append is O(1) amortised. One single append can still take O(n).</p>` },
    { q: 'What are the time and space costs of the simple recursive Fibonacci, and how do you fix it?', a: `<p>Each call makes two more calls, on n-1 and n-2, so the call tree grows exponentially: O(2^n) is a safe upper bound, and the tight rate is about 1.6^n. The space is O(n), because the deepest chain of calls is n long and only one chain is on the stack at a time. The fix is to store each answer once: with a cache or a bottom-up loop it is O(n) time, and a loop with two variables needs O(1) space.</p>` },
    { q: 'Why can no comparison-based sort beat O(n log n) in the worst case?', a: `<p>n different items can be arranged in n! ways, and the sort must work out which arrangement it was given. Each comparison has two outcomes, so it can at best cut the remaining possibilities in half. You need about log2(n!) comparisons, and that grows like n log n. Sorts that are faster, such as counting sort, do not compare items; they use extra knowledge, such as keys being small integers.</p>` },
    { q: 'You sort n strings. Is that O(n log n)?', a: `<p>It is O(n log n) comparisons. But comparing two strings is not one step. If strings are up to L characters long, a comparison can cost O(L), so the time is O(L * n log n) in the worst case. I would say that out loud and name L, because the interviewer's next question is usually about exactly this kind of hidden variable.</p>` }
  ],
  checklist: [
    `Name every input size with a letter before you state any complexity.`,
    `Count the steps of three of your own functions and write down the formula.`,
    `Run the step-counting code and check that the numbers match n, n log n and n squared.`,
    `Time list and set membership at three sizes and note how each one grows.`,
    `Search one of your scripts for <code>in</code> on a list, slices and string <code>+=</code> inside loops.`,
    `State time and space, including the call stack, for one recursive function.`,
    `Practise the pushback script out loud with a friend playing the interviewer.`
  ]
};
