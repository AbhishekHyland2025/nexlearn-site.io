// NexLearn content: Forward Deployed Engineering, Retrieval Systems & Vector Intelligence (part b)
// Lessons: fde-rag-retrievers, fde-ragas, fde-hybrid-search, fde-reranking, fde-edge-retrieval
window.CONTENT = window.CONTENT || {};

/* ------------------------------------------------------------------ */
/* fde-rag-retrievers: Parent-Document Retriever & Contextual Compression */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-rag-retrievers'] = {
  hook: `The best chunk for finding an answer is small. The best chunk for writing an answer is big. You do not have to pick one.`,
  intro: `<p>In the chunking lesson you cut documents into pieces called <span class="term">chunks</span> and turned each chunk into an <span class="term">embedding</span> (a list of numbers that stands for its meaning). That leaves you with a hard choice about chunk size.</p>
<p>A small chunk holds one idea. Its embedding is sharp, so search finds it easily. But when you hand that small piece to the language model, the model sees a sentence with no surroundings. A big chunk gives the model the full story. But its embedding is a blend of many ideas, so search often misses it.</p>
<p>This lesson shows three ways out. <span class="term">Parent-document retrieval</span> searches small pieces and returns the bigger piece they came from. <span class="term">Sentence-window retrieval</span> searches single sentences and returns each hit with its neighbours. <span class="term">Contextual compression</span> works from the other side: after retrieval, it throws away the parts of each chunk that do not help with this question, so you send fewer tokens and less noise.</p>
<p>None of these is free. Each one adds storage, calls or risk. By the end you will know what each one costs and when it is worth it.</p>`,
  realLife: {
    title: 'The index at the back of the book',
    body: `<p>Think of the index at the back of a textbook. The index lists single words: "refund, page 212". The entry is tiny, so it is easy to find. But you do not read only the word "refund". You turn to page 212 and read the whole section. The small thing helps you <em>find</em>. The big thing helps you <em>understand</em>. That is parent-document retrieval.</p>
<p>Contextual compression is the highlighter pen. You open the page, and you mark only the two sentences that answer your question. You copy those into your notes and leave the rest.</p>
<p><strong>At a client site:</strong> an insurer builds a search tool for claims handlers. The first version uses small chunks. A handler asks "Is flood damage covered for basement storage?" The tool returns the sentence "This exclusion does not apply where the policyholder has bought the extended cover." Which exclusion? The sentence that named it was in the chunk before. The handler stops trusting the tool. The forward deployed engineer keeps the small chunks for search but returns the full policy clause each one belongs to. The same question now brings back the whole clause, heading included, and the answer makes sense.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>The tension in one table</h4>
<table><thead><tr><th></th><th>Small chunks</th><th>Big chunks</th></tr></thead><tbody>
<tr><td>Finding the right piece</td><td>Good. One idea, one clear vector.</td><td>Weaker. Many ideas blur into one vector.</td></tr>
<tr><td>Writing the answer</td><td>Weaker. The model lacks the surroundings.</td><td>Good. The model sees the full passage.</td></tr>
<tr><td>Tokens sent to the model</td><td>Few</td><td>Many</td></tr>
</tbody></table>
<p>The fix is to stop using the same piece of text for both jobs. Use one piece to search. Use another piece to answer.</p>
<h4>Parent-document retrieval</h4>
<p>Cut each document into large pieces called <span class="term">parents</span>, for example one section each. Then cut every parent into small pieces called <span class="term">children</span>, for example one or two sentences each. Only the children get embeddings. Every child remembers which parent it came from.</p>
<ul>
<li>The user asks a question.</li>
<li>You search the children and get the best few.</li>
<li>For each child, you look up its parent.</li>
<li>You send the parents to the model, not the children.</li>
</ul>
<p>People also call this <span class="term">small-to-big retrieval</span>.</p>
<h4>Sentence-window retrieval</h4>
<p>This is a close cousin. You embed every sentence on its own. When a sentence matches, you return it together with a few sentences before and after it. That group is the <span class="term">window</span>. There is no fixed parent. The window slides, so the hit always sits in the middle of its context.</p>
<h4>Contextual compression</h4>
<p>Sometimes the problem is the opposite: you retrieved a big chunk and only two of its sentences matter. <span class="term">Contextual compression</span> is a step after retrieval that keeps only the parts related to the question. "Contextual" means it depends on the question. The same chunk is cut differently for different questions.</p>
<div class="callout tip">A simple way to remember it: parent-document and sentence-window make the context <strong>bigger</strong> after search. Compression makes it <strong>smaller</strong> after search. You can use both in one pipeline: expand to the parent, then trim the parent.</div>
<h4>Why bother</h4>
<p>You pay for every token you send. Extra text also distracts the model, and it can pull the answer toward the wrong passage. Too little text and the model guesses. These techniques let you tune how much the model sees without hurting how well search works.</p>` },
    { name: 'Intermediate', body: `<h4>Building a parent-child index</h4>
<p>You need two stores and one link between them.</p>
<ol>
<li><strong>A vector store</strong> for the children. Each record holds the child text, its vector, and a <code>parent_id</code> in its metadata.</li>
<li><strong>A document store</strong> for the parents. This is a plain key-value store: parent id in, parent text out. It can be a dictionary in memory for a prototype, and a database table or object storage in production.</li>
<li><strong>The id map</strong>. The <code>parent_id</code> on each child is the whole trick. Lose it and you cannot get from the hit to the context.</li>
</ol>
<p>At query time: search children, map each hit to its parent id, remove repeats (several children often share one parent), keep the order of the best child, and stop when you reach your token budget. The first code block does exactly this in plain Python.</p>
<div class="callout warn">If you ask for 5 children and they come from 2 parents, the model gets 2 passages, not 5. Ask for more children than the number of parents you want.</div>
<h4>Sentence windows in practice</h4>
<p>Store the document id and the sentence number with each sentence. On a hit at sentence 14 with a window of 2, fetch sentences 12 to 16. If two hits have overlapping windows, merge them so the model does not read the same lines twice. Start with a window of 1 to 3 sentences on each side and tune it on your test questions.</p>
<h4>Three ways to compress</h4>
<table><thead><tr><th>Method</th><th>How it decides</th><th>Extra cost</th></tr></thead><tbody>
<tr><td>Extractive filter</td><td>Keeps sentences that share words with the question, or that a small scoring model marks as relevant. Text is copied, never rewritten.</td><td>Almost none</td></tr>
<tr><td>Embedding filter</td><td>Embeds each sentence or sub-chunk and drops those whose similarity to the question is under a threshold.</td><td>Embedding calls, no chat model</td></tr>
<tr><td>LLM extractor</td><td>Asks a language model to copy out only the passages that help answer the question.</td><td>One model call per chunk</td></tr>
</tbody></table>
<p>LangChain ships these ideas as ready parts: <code>ParentDocumentRetriever</code> for the parent-child pattern, and a compression retriever that wraps any retriever with a compressor (an LLM extractor, an embeddings filter, or a pipeline of several). Package names have moved between versions, so check the current docs before you import.</p>
<h4>Coming from C#?</h4>
<table><thead><tr><th>Python in the code tab</th><th>C# you know</th></tr></thead><tbody>
<tr><td><code>dict[str, str]</code></td><td><code>Dictionary&lt;string, string&gt;</code></td></tr>
<tr><td><code>set_a &amp; set_b</code></td><td><code>setA.Intersect(setB)</code></td></tr>
<tr><td><code>[s for s in items if s]</code></td><td><code>items.Where(s =&gt; s != "").ToList()</code></td></tr>
</tbody></table>` },
    { name: 'Expert', body: `<h4>What each technique really costs</h4>
<table><thead><tr><th>Technique</th><th>You pay with</th><th>Main risk</th></tr></thead><tbody>
<tr><td>Parent-document</td><td>More prompt tokens, a second store</td><td>Children and parents drift out of sync</td></tr>
<tr><td>Sentence-window</td><td>Many more vectors (one per sentence)</td><td>Very short sentences embed poorly</td></tr>
<tr><td>Extractive or embedding filter</td><td>A little compute</td><td>Drops a needed sentence that uses other words</td></tr>
<tr><td>LLM extractor</td><td>One extra call per chunk, added latency</td><td>Cuts or rewrites needed text</td></tr>
</tbody></table>
<h4>Failure modes to plan for</h4>
<ul>
<li><strong>Sync.</strong> When a document changes or is deleted, you must remove its old children from the vector store <em>and</em> its old parents from the document store. Give every parent a stable id built from the source and a version, and delete by source before you re-add.</li>
<li><strong>Permissions.</strong> A child that a user may see must never pull in a parent the user may not see. Store the same access labels on both, filter the child search by the user's access, and check again when you fetch the parent.</li>
<li><strong>Cutting what matters.</strong> Compression loves to drop the sentence that changes the meaning: "unless", "except", "not", a unit, a date, a table header. A keyword filter also misses sentences that answer with different words, such as "It costs 9 dollars" for a question about "price".</li>
<li><strong>Rewriting.</strong> An LLM extractor may paraphrase. Tell it to copy text exactly, then check in code that each extracted span is a real substring of the source. Drop anything that is not.</li>
<li><strong>Citations.</strong> Cite the parent's source and page, and keep the child hit so you can show which lines matched.</li>
</ul>
<h4>When to use which</h4>
<ul>
<li><strong>Parent-document:</strong> documents with clear sections (policies, contracts, manuals) where a line means little without its clause.</li>
<li><strong>Sentence-window:</strong> flowing text with weak structure (transcripts, emails, notes).</li>
<li><strong>Cheap filters:</strong> a first trim when chunks are long and prompts are near the budget.</li>
<li><strong>LLM extractor:</strong> when answer quality matters more than a second of latency, and volume is low.</li>
<li><strong>None of them:</strong> when plain chunks already pass your test set. Extra parts are extra things to break.</li>
</ul>
<div class="callout idea">Measure on the same test questions before and after: retrieval hit rate, answer correctness, tokens per query and 95th percentile latency. Keep a change only if the numbers say so.</div>
<h4>In front of the client</h4>
<p>Expect two questions. First: "Why are we storing our documents twice?" Answer in their words: "One copy is cut small so search can find the exact line. The other is the full clause so the answer is not taken out of context. Both carry the same access rules." Second: "Does the trimming step throw away something important?" Do not answer with an opinion. Bring a sample: 30 compressed chunks checked by one of their experts, with the count where needed text was cut. Bring a before and after table on their own questions showing answer correctness, tokens per query and latency. If compression saves tokens but costs correct answers, say so and recommend leaving it off.</p>` }
  ],
  flow: {
    title: 'Small-to-big retrieval with an optional trim',
    steps: [
      { title: 'Cut parents', desc: 'Split each document into large pieces, such as one section or clause. Give each a stable id.' },
      { title: 'Cut children', desc: 'Split each parent into small pieces of a sentence or two. Each child keeps its parent id.' },
      { title: 'Embed children', desc: 'Only the children get vectors. They go into the vector store with the parent id as metadata.' },
      { title: 'Store parents', desc: 'Parents go into a key-value store: parent id in, full text out.' },
      { title: 'Search children', desc: 'The question is embedded and matched against the small, sharp child vectors.' },
      { title: 'Map to parents', desc: 'Each hit is swapped for its parent. Repeats are removed and the best order is kept.' },
      { title: 'Compress (optional)', desc: 'A filter or extractor keeps only the parts of each parent that relate to the question.' },
      { title: 'Answer and cite', desc: 'The model writes from the trimmed parents and cites the source and page of each.' }
    ]
  },
  code: [
    { lang: 'python', title: 'A parent-child index with an id map (pure Python, runs as is)', code: `# Parent-child index: search small pieces, hand back the big piece they came from.
import re

PARENTS = {
    "P1": "Refund policy. Customers may return items within 30 days. "
          "Refunds go back to the original payment method. "
          "Sale items can only be exchanged, not refunded.",
    "P2": "Shipping policy. Standard delivery takes 3 to 5 working days. "
          "Express delivery takes 1 working day and costs extra. "
          "We do not ship to post office boxes.",
    "P3": "Warranty policy. Electronics carry a 2 year warranty. "
          "The warranty does not cover water damage. "
          "Keep your receipt as proof of purchase.",
}
STOP = {"a", "the", "to", "on", "i", "can", "do", "is", "my", "not", "and", "of"}

def terms(text: str) -> set[str]:
    return set(re.findall(r"[a-z0-9]+", text.lower())) - STOP

# 1. Build the child index: one child per sentence.
children: dict[str, str] = {}         # child id -> child text
child_to_parent: dict[str, str] = {}  # child id -> parent id  (the id map)

for parent_id, text in PARENTS.items():
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\\s+", text) if s.strip()]
    for n, sentence in enumerate(sentences):
        child_id = f"{parent_id}-c{n}"
        children[child_id] = sentence
        child_to_parent[child_id] = parent_id

def search_children(query: str, k: int = 3) -> list[tuple[str, int]]:
    # Stand-in for vector search: score = number of shared terms.
    q = terms(query)
    scored = [(cid, len(q & terms(text))) for cid, text in children.items()]
    scored = [pair for pair in scored if pair[1] > 0]
    return sorted(scored, key=lambda pair: pair[1], reverse=True)[:k]

def retrieve_parents(query: str, k: int = 3) -> list[str]:
    parent_ids: list[str] = []
    for child_id, _score in search_children(query, k):
        parent_id = child_to_parent[child_id]
        if parent_id not in parent_ids:   # two children may share one parent
            parent_ids.append(parent_id)
    return parent_ids

query = "Can sale items be refunded?"
print(search_children(query))   # the small sentences that matched
for pid in retrieve_parents(query):
    print(pid, "->", PARENTS[pid][:40] + "...")

# Prints:
# [('P1-c3', 4), ('P1-c1', 1)]
# P1 -> Refund policy. Customers may return item...
# Two children matched, both from P1, so the model gets ONE parent, once.` },
    { lang: 'python', title: 'LangChain ParentDocumentRetriever (sketch, check current docs for imports)', code: `# pip install langchain-classic langchain-core langchain-chroma langchain-openai langchain-text-splitters
# In LangChain 1.x this retriever lives in the langchain-classic package.
# Older versions import it from langchain.retrievers. Check the current docs.
from langchain_classic.retrievers import ParentDocumentRetriever
from langchain_core.documents import Document
from langchain_core.stores import InMemoryStore
from langchain_chroma import Chroma
from langchain_openai import OpenAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

EMBED_MODEL = "your-embedding-model"   # take a current name from your provider's docs

# Children are small and get embedded. Parents are big and only get stored.
child_splitter = RecursiveCharacterTextSplitter(chunk_size=300, chunk_overlap=0)
parent_splitter = RecursiveCharacterTextSplitter(chunk_size=2000, chunk_overlap=0)

vectorstore = Chroma(
    collection_name="policy_children",
    embedding_function=OpenAIEmbeddings(model=EMBED_MODEL),
)
docstore = InMemoryStore()   # prototype only: use a persistent store in production

retriever = ParentDocumentRetriever(
    vectorstore=vectorstore,        # holds child vectors plus the parent id in metadata
    docstore=docstore,              # holds parent text by id
    child_splitter=child_splitter,
    parent_splitter=parent_splitter,
)

docs = [
    Document(
        page_content=open("returns-policy.txt", encoding="utf-8").read(),
        metadata={"source": "returns-policy.txt"},
    )
]
retriever.add_documents(docs)   # splits twice, embeds children, stores parents

question = "Can sale items be refunded?"

small_hits = vectorstore.similarity_search(question, k=4)   # what search matched
parents = retriever.invoke(question)                        # what the model will read

print(len(small_hits[0].page_content), "characters in the best child")
print(len(parents[0].page_content), "characters in its parent")` },
    { lang: 'python', title: 'A simple extractive compressor (pure Python, runs as is)', code: `# Extractive compression: keep only the sentences that share terms with the question.
# No model call. Cheap and fast, and it never invents text: it can only delete.
import re

STOP = {"a", "an", "the", "to", "of", "on", "in", "is", "are", "do", "does",
        "i", "my", "we", "it", "and", "or", "for", "how", "what", "can"}

def terms(text: str) -> set[str]:
    return set(re.findall(r"[a-z0-9]+", text.lower())) - STOP

def split_sentences(text: str) -> list[str]:
    return [s.strip() for s in re.split(r"(?<=[.!?])\\s+", text) if s.strip()]

def compress(question: str, chunk: str, min_shared: int = 2, window: int = 0) -> str:
    q = terms(question)
    sentences = split_sentences(chunk)
    keep: set[int] = set()
    for i, sentence in enumerate(sentences):
        if len(q & terms(sentence)) >= min_shared:
            # window > 0 also keeps the neighbours, so "it" and "this" still make sense
            for j in range(i - window, i + window + 1):
                if 0 <= j < len(sentences):
                    keep.add(j)
    return " ".join(sentences[i] for i in sorted(keep))   # keep the original order

chunk = ("Our store opened in 1998. Standard delivery takes 3 to 5 working days. "
         "The founder still signs the holiday cards. Express delivery takes 1 working day. "
         "It costs 9 dollars extra. We sponsor a local football team.")

question = "What does express delivery cost?"
tight = compress(question, chunk)             # only sentences that match
wider = compress(question, chunk, window=1)   # plus one neighbour on each side

print(len(chunk.split()), "words before")
print(len(tight.split()), "words:", tight)
print(len(wider.split()), "words:", wider)

# Prints:
# 37 words before
# 6 words: Express delivery takes 1 working day.
# 18 words: The founder still signs the holiday cards. Express delivery takes 1 working day. It costs 9 dollars extra.
#
# Look at the tight result: the price sentence was CUT, because "It costs 9 dollars"
# shares no term with the question. That is the risk of compression in one example.
# The wider window saved the answer, at the cost of one useless sentence.` }
  ],
  pitfalls: [
    `Losing the link between child and parent. Store the parent id in every child's metadata and test that every child id resolves to a parent before you go live.`,
    `Sending the same parent several times because several of its children matched. Always remove repeats before building the prompt.`,
    `Updating documents in only one store. When a file changes, delete its old children and its old parents, then add the new ones, or search will return text that no longer exists.`,
    `Trusting compression without checking what it cut. Review a sample by hand and count how often a needed sentence (a condition, an exception, a number) was dropped.`,
    `Letting an LLM extractor rewrite the source. Ask for exact copies and verify each extracted span is a real substring of the original chunk.`,
    `Adding all three techniques at once. Add one, measure on your test questions, and keep it only if quality, cost or latency improved.`
  ],
  quiz: [
    { q: `Why does parent-document retrieval embed the small child chunks instead of the parents?`, options: [`A small chunk holds one idea, so its vector matches a question more exactly`, `A small chunk is cheaper to store, and saving disk space is the main goal of the method`, `A small chunk is easier for the language model to read when it writes the final answer`, `A small chunk can be embedded with no model at all, using only word counts`], answer: 0, why: `Small pieces give sharp vectors that search finds well. The parent is returned afterwards so the model still gets the full context.` },
    { q: `In a parent-child index, what does the id map hold?`, options: [`For each parent, the vector made from its full text`, `For each child chunk, the id of the parent it was cut from`, `For each question, the ids of the chunks returned last time`, `For each user, the ids of the documents they are allowed to open`], answer: 1, why: `The map goes from child to parent. It is how a small search hit is swapped for the larger passage it belongs to.` },
    { q: `Search returns 5 child chunks. Three share one parent and the other two each have their own parent. What should go to the model?`, options: [`Five parents, with one of them repeated three times in the prompt`, `Only the five child chunks, in the order of their search scores`, `Three different parents, with each one included only once`, `One parent only, the one that had the most matching children`], answer: 2, why: `Each parent is included once. Repeats waste tokens and the other two parents may hold needed context.` },
    { q: `What is the main risk of contextual compression?`, options: [`It makes every prompt longer, because the trimmed text is added on top of the original`, `It can cut a sentence the answer needed, such as a condition or an exception`, `It changes the vectors in the index, so later searches return different chunks`, `It only works on English, because it depends on fixed rules of grammar`], answer: 1, why: `Compression removes text after retrieval. If it removes an exception, a number or a sentence that uses different words, the answer becomes wrong or incomplete.` },
    { q: `Which compression method adds the most latency and cost per question?`, options: [`A keyword filter that keeps sentences sharing terms with the question`, `An embedding filter that drops sentences with low similarity to the question`, `An LLM extractor that reads every retrieved chunk one by one`, `A step that removes repeated parent ids before prompting`], answer: 2, why: `The LLM extractor makes a chat model call for each chunk. The filters use simple rules or embeddings, which are much cheaper.` },
    { q: `How does sentence-window retrieval differ from parent-document retrieval?`, options: [`The sentences are never embedded, so search falls back to keyword matching only`, `The whole document is always returned, however long it happens to be`, `The context is a sliding window around the hit, not a fixed parent block`, `The window is chosen by a language model that first reads every sentence`], answer: 2, why: `Both search small and return bigger. Sentence-window returns the neighbours around the matched sentence, so the hit sits in the middle of its context.` }
  ],
  takeaways: [
    `Small chunks search well. Big chunks answer well. Use different text for each job.`,
    `Parent-document retrieval: embed children, store parents, and keep a parent id on every child.`,
    `Sentence-window retrieval returns the matched sentence plus its neighbours.`,
    `Contextual compression trims retrieved text to what the question needs. It saves tokens and can also cut the answer.`,
    `Filters are cheap and blunt. An LLM extractor is sharper and adds a call per chunk.`,
    `Every added step must earn its place on your test set: quality, tokens and latency, before and after.`
  ],
  interview: [
    { q: `Explain small-to-big retrieval and why it helps.`, a: `<p>You index small pieces because a short, single-idea chunk gives a precise embedding and matches questions well. At query time you swap each hit for a larger unit, either a fixed parent chunk or a window of neighbouring sentences, so the model gets enough context to answer. It separates the unit you search from the unit you read. The cost is more prompt tokens and a second store that must stay in sync with the vector store.</p>` },
    { q: `A document is updated. How do you keep the child index and the parent store consistent?`, a: `<p>Treat the source document as the unit of change. Give parents stable ids built from the source id and a version or content hash. On update, delete all children with that source in their metadata and all parents for that source, then re-split and re-add. Run it as one job with a check at the end that every child's parent id resolves. Access labels are written on both children and parents in the same step.</p>` },
    { q: `When would you avoid an LLM-based extractor for compression?`, a: `<p>When latency is tight or volume is high, because it adds a model call per retrieved chunk. When the text is full of conditions, numbers or tables where a dropped line changes the meaning. And when the content is sensitive and an extra model call needs extra approval. In those cases I use no compression, or a cheap filter with a neighbour window, and I rely on reranking to reduce how many chunks I send.</p>` },
    { q: `How would you show that compression is not hurting answer quality?`, a: `<p>Run the same test questions with and without it. Compare answer correctness and faithfulness, tokens per query and latency. Then hand-review a sample of compressed chunks and count how often text needed for the answer was removed. I report the saving and the damage side by side, and keep compression only if the damage is inside the threshold agreed with the client.</p>` }
  ],
  checklist: [
    `Choose the parent unit (section, clause, page) by looking at real documents with a subject expert`,
    `Store a parent id, source and page in the metadata of every child chunk`,
    `Verify that every child id resolves to a parent before each release`,
    `Remove repeated parents and cap the total tokens before building the prompt`,
    `Copy the same access labels to children and parents, and filter on both`,
    `Write the update job so it deletes old children and old parents together`,
    `Review a sample of compressed chunks by hand and record how often needed text was cut`,
    `Compare quality, tokens and latency with and without each technique on the same test set`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-ragas: RAGAS Evaluation                                         */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-ragas'] = {
  hook: `A RAG demo that shines on five questions proves nothing. Fifty real questions and four numbers tell you exactly which half of the system to fix.`,
  intro: `<p><span class="term">RAG</span> (retrieval-augmented generation) has two halves. The <strong>retrieval</strong> half finds text. The <strong>generation</strong> half writes an answer from that text. When an answer is wrong, either half may be to blame. The right passage was never found. Or it was found, and the model ignored it or added something of its own.</p>
<p>A single score such as "82% of answers were good" cannot tell these apart. So you would not know whether to work on chunking and search, or on the prompt and the model. RAG needs an evaluation that looks at each half on its own.</p>
<p><span class="term">RAGAS</span> is an open-source Python library built for this. Its name is short for "retrieval augmented generation assessment". It gives you a small set of scores, each between 0 and 1, and each pointed at one part of the pipeline. This lesson covers the four you will use most: <span class="term">faithfulness</span>, <span class="term">answer relevancy</span>, <span class="term">context recall</span> and <span class="term">context precision</span>.</p>
<p>Most of these scores are produced by another language model acting as a <span class="term">judge</span>. That is powerful and also risky, so you will learn how to check the judge by hand, how to build a test set from real questions, and how to read the scores to decide what to fix next.</p>`,
  realLife: {
    title: 'Marking an open-book exam',
    body: `<p>A student sits an open-book exam. To mark it fairly, a teacher asks separate questions. Did the student open the right pages? That is retrieval. Is every statement in the answer backed by those pages, or did the student make some up? That is faithfulness. Did the student answer the question that was asked, or a different one? That is answer relevancy. A student can fail in any one of these ways, and each failure needs different help.</p>
<p><strong>At a client site:</strong> a hospital group pilots an assistant that answers staff questions from clinical policy documents. Nurses say "it is sometimes wrong", and the project stalls because nobody can say how often or why. The forward deployed engineer collects 60 real questions from the nurses, with the correct answer and source page for each, written by a senior nurse. The first run shows faithfulness is high but context recall is low. The model is honest. It is simply not being shown the right pages. The team stops rewriting the prompt and fixes the search instead. Two weeks later the same 60 questions show the gain in a number the steering group can read.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Two halves, four scores</h4>
<p>Every RAG answer is built from four things: the <strong>question</strong>, the <strong>contexts</strong> (the chunks that retrieval returned), the <strong>answer</strong> the model wrote, and, if you have one, the <strong>ground truth</strong> (the correct answer written in advance by a person who knows). RAGAS compares these with each other.</p>
<table><thead><tr><th>Score</th><th>Plain question it asks</th><th>Half</th></tr></thead><tbody>
<tr><td>Faithfulness</td><td>Is every claim in the answer supported by the contexts?</td><td>Generation</td></tr>
<tr><td>Answer relevancy</td><td>Does the answer address the question that was asked?</td><td>Generation</td></tr>
<tr><td>Context recall</td><td>Did retrieval bring back everything the correct answer needs?</td><td>Retrieval</td></tr>
<tr><td>Context precision</td><td>Are the useful chunks ranked above the useless ones?</td><td>Retrieval</td></tr>
</tbody></table>
<h4>A picture in words</h4>
<p>A <span class="term">claim</span> is one small statement that can be true or false, such as "refunds take 5 days". Imagine the answer cut into claims. Take a green pen and tick each claim you can find in the contexts. Faithfulness is ticks divided by claims. Three claims, two ticks: 0.67.</p>
<p>Now do the same with the ground truth answer. Cut it into claims and tick each one you can find in the contexts. That is context recall. If a claim from the correct answer is nowhere in the contexts, retrieval missed something, and no prompt can repair that.</p>
<h4>What the scores do not say</h4>
<ul>
<li>Faithfulness does not mean "correct". An answer can faithfully repeat a context that is out of date.</li>
<li>Answer relevancy does not mean "true". An answer can be perfectly on topic and wrong.</li>
<li>No single score means "good". You read them together.</li>
</ul>
<div class="callout tip">A helpful split: context recall and context precision grade the librarian who fetched the pages. Faithfulness and answer relevancy grade the writer who used them.</div>
<h4>Why a test set</h4>
<p>You cannot score "the system". You can only score its answers to particular questions. So the first real task is a <span class="term">test set</span>: a fixed list of questions with correct answers that you run again after every change. Thirty to one hundred real questions is a good working size. Fewer and one odd question swings the result. Many more and nobody will check the answers by hand.</p>` },
    { name: 'Intermediate', body: `<h4>What each score needs as input</h4>
<table><thead><tr><th>Score</th><th>Question</th><th>Answer</th><th>Contexts</th><th>Ground truth</th></tr></thead><tbody>
<tr><td>Faithfulness</td><td>yes</td><td>yes</td><td>yes</td><td>no</td></tr>
<tr><td>Answer relevancy</td><td>yes</td><td>yes</td><td>no</td><td>no</td></tr>
<tr><td>Context recall</td><td>yes</td><td>no</td><td>yes</td><td>yes</td></tr>
<tr><td>Context precision</td><td>yes</td><td>no</td><td>yes</td><td>yes</td></tr>
</tbody></table>
<p>In current RAGAS the fields are named <code>user_input</code>, <code>response</code>, <code>retrieved_contexts</code> and <code>reference</code>. Older versions used other names. RAGAS also has a variant of context precision that uses the answer when you have no ground truth. Check the current docs for exact names.</p>
<h4>Building the test set</h4>
<ol>
<li><strong>Collect real questions.</strong> Take them from search logs, support tickets, and people who do the job. Do not invent them at your desk.</li>
<li><strong>Write the ground truth.</strong> A subject expert writes the correct answer and names the source document and section.</li>
<li><strong>Mix the difficulty.</strong> Easy lookups, questions that need two documents, questions with exact codes or names, and a few that the documents cannot answer.</li>
<li><strong>Freeze and version it.</strong> Keep it in a file under source control. When you add questions, note the date and why.</li>
</ol>
<p>RAGAS can also generate synthetic questions from your documents. Use that to add volume, not to replace real questions. Generated questions tend to be cleaner than what people really type.</p>
<h4>Reading the scores</h4>
<table><thead><tr><th>What you see</th><th>Likely cause</th><th>Fix first</th></tr></thead><tbody>
<tr><td>Low context recall</td><td>Needed text is not retrieved</td><td>Chunking, hybrid search, more candidates, missing documents</td></tr>
<tr><td>Low context precision</td><td>Noise ranks above useful chunks</td><td>Reranker, metadata filters, fewer chunks</td></tr>
<tr><td>Good recall, low faithfulness</td><td>Model adds unsupported claims</td><td>Stricter prompt, shorter context, stronger model</td></tr>
<tr><td>Good faithfulness, low relevancy</td><td>Answer is grounded but off the point</td><td>Prompt, question rewriting</td></tr>
</tbody></table>
<div class="callout warn">Always open the worst ten rows and read them. An average of 0.85 can hide one type of question that fails every time.</div>
<h4>Tracking over time</h4>
<p>Each run, save the date, the code version, the settings you changed (chunk size, number of chunks, prompt version, model names) and the four averages. A CSV file is enough to start. Re-run on every meaningful change. A score that drops after a change is a <span class="term">regression</span>, and you want to see it before the client does.</p>
<h4>Coming from C#?</h4>
<p>The script in the code tab uses <code>async def</code> and <code>await</code>, which work like <code>async Task</code> and <code>await</code> in C#. <code>asyncio.run(main())</code> starts the event loop, much as an <code>async Task Main</code> does for you in .NET.</p>` },
    { name: 'Expert', body: `<h4>How the scores are computed</h4>
<ul>
<li><strong>Faithfulness.</strong> One judge call splits the answer into claims. A second decides, claim by claim, whether it can be inferred from the contexts. Score = supported claims / all claims.</li>
<li><strong>Answer relevancy.</strong> The judge reads only the answer and writes a few questions that this answer would fit. Those questions and the real question are embedded, and the score is the average cosine similarity. A vague or partial answer produces questions that drift from the original, so the score drops. Truth is never checked.</li>
<li><strong>Context recall.</strong> The ground truth is split into claims. Each is checked against the contexts. Score = claims found / all claims. The ground truth stands in for "the chunks that should have been retrieved", so a poor ground truth gives a poor measurement.</li>
<li><strong>Context precision.</strong> Each retrieved chunk is judged useful or not. The score rewards useful chunks near the top of the list, by averaging precision at each position that holds a useful chunk.</li>
</ul>
<h4>Limits of an LLM judge</h4>
<ul>
<li><strong>It can be wrong.</strong> It may split claims badly or accept a claim that is only loosely supported.</li>
<li><strong>It varies.</strong> The same row can score differently on two runs. Fix the judge model and settings, and record them.</li>
<li><strong>It costs.</strong> Each row needs several model calls per metric. A hundred rows and four metrics is many hundreds of calls.</li>
<li><strong>It shifts.</strong> Change the judge model and old scores are no longer comparable. Re-run the baseline.</li>
<li><strong>Language and domain.</strong> Judges are weaker on non-English text and on specialist wording. Test this before you trust it.</li>
</ul>
<h4>Spot-checking by hand</h4>
<p>Take 20 to 30 rows. Have a subject expert mark each answer: supported or not, on the point or not, right pages retrieved or not. Compare with the judge. Report the agreement rate. If the judge and the expert disagree often, fix the judge prompt or model before you report any score.</p>
<div class="callout idea">With 50 questions, one question is worth 2 points. A move from 0.86 to 0.88 is about one question's worth. Do not call that an improvement. Look for moves of several questions, and check which questions changed.</div>
<h4>Cheaper, exact alternatives</h4>
<p>If your test set lists the ids of the chunks or documents that should be retrieved, you can score retrieval with no judge at all: recall and precision on ids. It is exact, free and repeatable. RAGAS offers id-based versions, and the reranking lesson builds them in plain Python. Use the judge where only a judge can help: faithfulness and relevancy.</p>
<h4>In front of the client</h4>
<p>The client will ask "How accurate is it?" Do not give one number. Say: "On your 60 questions, it found the needed text for 88% of the facts, and 94% of what it said was backed by your documents. Here are the seven questions it got wrong and why." Bring the test set, the per-question sheet, the hand-check agreement rate, and the trend across runs. Expect "who decided what the right answer is?" and have the name of their own expert ready. Agree in advance which score and which threshold counts as ready, so the go-live decision is theirs and is based on evidence.</p>` }
  ],
  flow: {
    title: 'One evaluation run, from questions to a decision',
    steps: [
      { title: 'Collect questions', desc: 'Gather 30 to 100 real questions from logs, tickets and the people who do the work.' },
      { title: 'Write ground truth', desc: 'A subject expert writes the correct answer and names the source for each question.' },
      { title: 'Run the pipeline', desc: 'For every question, save the retrieved contexts and the answer the system wrote.' },
      { title: 'Score', desc: 'RAGAS and its judge model give each row a score for faithfulness, relevancy, recall and precision.' },
      { title: 'Spot-check', desc: 'A person marks a sample of rows by hand and you compare with the judge.' },
      { title: 'Read the pattern', desc: 'Low recall points to retrieval. Low faithfulness points to generation. Open the worst rows.' },
      { title: 'Fix one thing', desc: 'Change one part of the pipeline, such as chunking or the prompt, and nothing else.' },
      { title: 'Re-run and record', desc: 'Run the same questions again and save the scores with the settings and code version.' }
    ]
  },
  code: [
    { lang: 'python', title: 'A RAGAS evaluation script (sketch, check current RAGAS docs for API names)', code: `# pip install ragas openai
# RAGAS has changed its API between versions. This sketch follows the docs at the
# time of writing: metric classes in ragas.metrics.collections, scored row by row
# with ascore(). Older tutorials call evaluate() on a dataset. Check the current docs.
import asyncio
import json
from statistics import mean

from openai import AsyncOpenAI
from ragas.embeddings.base import embedding_factory
from ragas.llms import llm_factory
from ragas.metrics.collections import (
    AnswerRelevancy,
    ContextPrecision,
    ContextRecall,
    Faithfulness,
)

JUDGE_MODEL = "your-judge-model"        # take current names from your provider's docs
EMBED_MODEL = "your-embedding-model"

async def main() -> None:
    client = AsyncOpenAI()              # reads OPENAI_API_KEY from the environment
    llm = llm_factory(JUDGE_MODEL, client=client)
    embeddings = embedding_factory("openai", model=EMBED_MODEL, client=client)

    faithfulness = Faithfulness(llm=llm)
    relevancy = AnswerRelevancy(llm=llm, embeddings=embeddings)
    recall = ContextRecall(llm=llm)
    precision = ContextPrecision(llm=llm)

    # One JSON object per line: id, user_input, response, retrieved_contexts, reference
    with open("eval_set.jsonl", encoding="utf-8") as f:
        rows = [json.loads(line) for line in f if line.strip()]

    results = []
    for row in rows:
        q, a = row["user_input"], row["response"]
        ctx, ref = row["retrieved_contexts"], row["reference"]
        fa = await faithfulness.ascore(user_input=q, response=a, retrieved_contexts=ctx)
        ar = await relevancy.ascore(user_input=q, response=a)
        cr = await recall.ascore(user_input=q, retrieved_contexts=ctx, reference=ref)
        cp = await precision.ascore(user_input=q, reference=ref, retrieved_contexts=ctx)
        results.append({
            "id": row["id"],
            "faithfulness": fa.value,
            "answer_relevancy": ar.value,
            "context_recall": cr.value,
            "context_precision": cp.value,
        })

    for name in ("faithfulness", "answer_relevancy", "context_recall", "context_precision"):
        print(name, round(mean(r[name] for r in results), 3))

    # Keep the per-row scores. The average hides which questions failed.
    with open("eval_scores.jsonl", "w", encoding="utf-8") as f:
        for r in results:
            f.write(json.dumps(r) + "\\n")

asyncio.run(main())` },
    { lang: 'json', title: 'One row of the evaluation dataset', code: `{
  "id": "q-017",
  "user_input": "Can a customer get a refund on a sale item?",
  "reference": "No. Sale items can only be exchanged, not refunded. Other items can be refunded within 30 days.",
  "reference_source": "returns-policy.pdf, section 4.2",
  "written_by": "store operations lead",
  "tags": ["returns", "exception"],
  "response": "Sale items cannot be refunded, but they can be exchanged. Other items can be refunded within 30 days.",
  "retrieved_contexts": [
    "4.2 Sale items. Items bought at a reduced price can only be exchanged, not refunded.",
    "4.1 Standard returns. Customers may return items within 30 days for a full refund.",
    "6.3 Delivery. Express delivery takes 1 working day."
  ]
}` },
    { lang: 'python', title: 'Context recall and faithfulness by hand on a toy row (pure Python, runs as is)', code: `# Two RAGAS-style scores worked out by hand on one toy row.
# RAGAS uses an LLM to split text into claims and to judge support.
# Here the claims are already split and "support" is a simple word rule,
# so you can see the arithmetic: score = supported claims / all claims.
import re

STOP = {"a", "an", "the", "to", "of", "in", "is", "are", "be", "can", "and", "go"}

def terms(text: str) -> set[str]:
    return set(re.findall(r"[a-z0-9]+", text.lower())) - STOP

def supported(claim: str, contexts: list[str], threshold: float = 0.8) -> bool:
    # Supported = most of the claim's terms appear together in ONE context.
    c = terms(claim)
    return any(len(c & terms(ctx)) / len(c) >= threshold for ctx in contexts)

def share_supported(claims: list[str], contexts: list[str]) -> float:
    return sum(supported(c, contexts) for c in claims) / len(claims)

retrieved_contexts = [
    "Refunds are allowed within 30 days of purchase.",
    "Refunds go back to the original payment method.",
    "Express delivery takes 1 working day.",
]
# Claims in the REFERENCE (the correct answer written by a human expert).
reference_claims = [
    "Refunds are allowed within 30 days.",
    "Refunds go to the original payment method.",
    "Sale items can only be exchanged.",
]
# Claims in the ANSWER the system actually gave.
answer_claims = [
    "Refunds are allowed within 30 days.",
    "Refunds are paid as store credit.",
]

context_recall = share_supported(reference_claims, retrieved_contexts)
faithfulness = share_supported(answer_claims, retrieved_contexts)

print(f"context recall = {context_recall:.2f}")   # 2 of 3 reference claims were retrieved
print(f"faithfulness   = {faithfulness:.2f}")     # 1 of 2 answer claims is backed by context
for claim in reference_claims:
    if not supported(claim, retrieved_contexts):
        print("retrieval missed:", claim)
for claim in answer_claims:
    if not supported(claim, retrieved_contexts):
        print("not grounded:   ", claim)

# Prints:
# context recall = 0.67
# faithfulness   = 0.50
# retrieval missed: Sale items can only be exchanged.
# not grounded:    Refunds are paid as store credit.` }
  ],
  pitfalls: [
    `Reporting one blended "accuracy" number. Keep retrieval scores and answer scores apart, or you will not know which half to fix.`,
    `Testing with questions you wrote yourself. Use real questions from users and logs; invented ones are tidier and easier than real life.`,
    `Trusting the judge without checking it. Hand-mark a sample of rows and report how often the judge agrees with a human expert.`,
    `Celebrating a small rise on a small test set. With 50 questions each question is 2 points, and the judge itself varies between runs.`,
    `Changing the judge model, the test set or the metric version and then comparing with old scores. Re-run the baseline whenever any of them changes.`,
    `Reading only averages. Open the lowest-scoring rows every run; one failing type of question can hide behind a healthy mean.`
  ],
  quiz: [
    { q: `An answer is fluent and on topic, but it states a refund period that appears in none of the retrieved chunks. Which score should drop?`, options: [`Faithfulness`, `Answer relevancy`, `Context precision`, `Context recall`], answer: 0, why: `Faithfulness checks that each claim in the answer is supported by the retrieved contexts. An unsupported claim lowers it.` },
    { q: `Which of these scores cannot be computed without a correct answer written in advance?`, options: [`Faithfulness, because it compares the answer with the contexts`, `Answer relevancy, because it compares the answer with the question`, `Context recall, because it compares the contexts with the reference`, `All of them, because the judge model must be told what is correct`], answer: 2, why: `Context recall asks whether the facts in the reference answer can be found in the retrieved contexts, so it needs that reference.` },
    { q: `A run shows context recall 0.55 and faithfulness 0.95. Where should you work first?`, options: [`On the prompt, since the model is inventing facts that are not in the context`, `On retrieval, since the text the answer needs is often not being found`, `On the judge, since two scores this far apart mean the judge is broken`, `On the test set, by removing the questions that pull the average down`], answer: 1, why: `High faithfulness means the model sticks to what it is given. Low recall means it is often not given what it needs, which is a retrieval problem.` },
    { q: `Why should a person hand-check a sample of the rows that RAGAS scored?`, options: [`Because RAGAS scores only a random half of the rows it receives`, `Because the judge is itself a language model and can score rows wrongly`, `Because hand scores are a required input before RAGAS will start`, `Because the judge cannot read answers that are longer than one sentence`], answer: 1, why: `The scores come from an LLM judge, which can mis-split claims or accept weak support. Comparing with a human tells you how far to trust it.` },
    { q: `Your test set has 30 questions. After a prompt change, faithfulness moves from 0.90 to 0.92. What is the best reading?`, options: [`A proven gain, because any rise in a RAGAS score reflects better answers`, `Probably noise, because 30 questions and an LLM judge cannot prove this`, `A sign of a bug, because scores should never change when only the prompt changes`, `A reason to stop testing, because 0.92 is above the level every client accepts`], answer: 1, why: `On 30 questions one question is worth more than 3 points, and the judge varies between runs. A 2 point move is within that noise.` },
    { q: `An answer scores high on answer relevancy but is factually wrong. How can that happen?`, options: [`The score reads only the retrieved chunks and never looks at the answer text`, `The score is another name for faithfulness, so both always move together`, `The score checks that the answer addresses the question, not that it is true`, `The score needs a reference answer, and without one it returns a high default`], answer: 2, why: `Answer relevancy measures whether the answer is on the point of the question. Truth and grounding are measured by other scores.` }
  ],
  takeaways: [
    `RAG has two halves. Score retrieval and generation separately so you know which one to fix.`,
    `Faithfulness: are the answer's claims backed by the contexts? Answer relevancy: does it address the question?`,
    `Context recall: did retrieval bring what the correct answer needs? Context precision: are useful chunks ranked first?`,
    `Build a test set of 30 to 100 real questions with expert-written answers and sources, and version it.`,
    `The judge is an LLM. Spot-check it by hand and treat small score moves as noise.`,
    `Save every run with its settings so you can show the trend and catch regressions.`
  ],
  interview: [
    { q: `Why can a single accuracy number not guide RAG improvement?`, a: `<p>Because a wrong answer has two possible causes that need different fixes. If the needed passage was never retrieved, you work on chunking, search and ranking. If it was retrieved and the model ignored it or added unsupported claims, you work on the prompt, the context size or the model. Separate scores for retrieval (context recall, context precision) and generation (faithfulness, answer relevancy) show which case you are in.</p>` },
    { q: `Explain faithfulness and how it differs from correctness.`, a: `<p>Faithfulness splits the answer into claims and measures the share that can be inferred from the retrieved contexts. It measures grounding, not truth. An answer can be fully faithful to an outdated or wrong document, and an answer can be correct from the model's own knowledge while unfaithful to the contexts. To measure correctness you compare with a reference answer, which is a different metric.</p>` },
    { q: `How would you build an evaluation set for a client's RAG system?`, a: `<p>I collect 30 to 100 real questions from logs, tickets and the staff who will use it, covering easy lookups, multi-document questions, exact codes and names, and some that the documents cannot answer. A client subject expert writes the correct answer and source for each. I store it in version control, record who wrote each row, and keep it fixed between runs. I may add synthetic questions for volume, but the real ones decide.</p>` },
    { q: `What are the risks of LLM-as-judge and how do you manage them?`, a: `<p>The judge can be wrong, it varies between runs, it costs calls, and scores change if the judge model changes. I pin the judge model and settings, hand-label a sample of rows with a subject expert and report the agreement rate, read the worst rows every run, treat small differences as noise, and re-run the baseline whenever the judge or the test set changes. Where exact labels exist, such as expected document ids, I use non-LLM metrics instead.</p>` }
  ],
  checklist: [
    `Collect 30 to 100 real questions from logs, tickets and the people who do the job`,
    `Ask a client subject expert to write the correct answer and source for each question`,
    `Include questions the documents cannot answer, and decide how they are scored`,
    `Store the test set in version control with an id for every row`,
    `Save the contexts and the answer for every question on every run`,
    `Pin the judge model and its settings, and record them with the scores`,
    `Hand-check 20 to 30 judged rows and report how often the judge agrees with the expert`,
    `Read the ten lowest-scoring rows before reporting any average`,
    `Record each run with date, code version and settings so the trend can be shown`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-hybrid-search: Hybrid Search: BM25, HyDE, RRF & Alpha-Weighting  */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-hybrid-search'] = {
  hook: `Vector search understands that "car" and "automobile" mean the same thing, and then fails to find part number KX-4471-B. Keyword search is the exact opposite. Use both.`,
  intro: `<p><span class="term">Vector search</span> finds text by meaning. It turns the question and every chunk into embeddings and returns the chunks whose embeddings point the same way. <span class="term">Keyword search</span> finds text by words. It returns the chunks that contain the words you typed.</p>
<p>Each one fails where the other is strong. Vector search is weak on exact strings: error codes, part numbers, surnames, rare abbreviations. Keyword search is weak when the user and the document use different words for the same thing.</p>
<p><span class="term">Hybrid search</span> runs both and merges the two result lists into one. In this lesson you learn the classic keyword scoring method, <span class="term">BM25</span>, and two ways to merge: <span class="term">reciprocal rank fusion (RRF)</span>, which looks only at positions, and <span class="term">alpha-weighting</span>, which mixes the scores. You also meet <span class="term">HyDE</span>, a trick that improves the vector side by searching with a made-up answer instead of the question.</p>
<p>Real client questions are a mix. Some people type a code, some type a sentence. Hybrid search is usually the first upgrade that moves the numbers, and you will learn how to prove it on a test set.</p>`,
  realLife: {
    title: 'Two librarians',
    body: `<p>Imagine a library with two librarians. The first one has a perfect memory for exact words. Ask for "form TR-88" and she walks straight to it. Ask for "the paper I fill in when I move house" and she is lost, because those words are not on the form. The second librarian understands what you mean. He finds the moving-house form at once. But ask him for "TR-88" and he brings you TR-86 and TR-90, because they all feel alike to him. The smart visitor asks both and takes the books that either one is sure about.</p>
<p><strong>At a client site:</strong> a manufacturer wants its maintenance manuals searchable from the factory floor. The pilot uses vector search only. Engineers type things like "E4012" and get pages about other error codes that read much the same. They go back to paper. The forward deployed engineer adds a keyword index beside the vector index and merges the two lists. Code lookups start working, and plain questions such as "why is the pump so loud" still work. On the client's own 80 test questions, the share of questions with the right page in the top five rises, and the engineer shows the split: code questions were fixed by the keyword side, sentence questions were carried by the vector side.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Where each search fails</h4>
<table><thead><tr><th>The user types</th><th>Vector search</th><th>Keyword search</th></tr></thead><tbody>
<tr><td>"error E4012"</td><td>Weak. Brings pages about similar codes.</td><td>Strong. The exact code matches.</td></tr>
<tr><td>"Dr Okafor's discharge note"</td><td>Weak. A rare name carries little meaning.</td><td>Strong. The name matches.</td></tr>
<tr><td>"can I get my money back"</td><td>Strong. Matches "refund policy".</td><td>Weak. The word "refund" was not typed.</td></tr>
<tr><td>"laptop will not turn on"</td><td>Strong. Matches "device fails to boot".</td><td>Weak. Different words, same meaning.</td></tr>
</tbody></table>
<p>Why is vector search weak on codes? An embedding model learned from ordinary language. "E4012" and "E4021" look almost the same to it, because nothing in normal text tells it they mean different faults.</p>
<h4>BM25 in three ideas</h4>
<p><span class="term">BM25</span> is the standard way to score a keyword match. The name means "best match 25". For each word in the question, it asks three things about a document.</p>
<ul>
<li><strong>Term frequency.</strong> How often does the word appear here? More is better, but each extra mention adds less. Ten mentions is not ten times better than one.</li>
<li><strong>Inverse document frequency (IDF).</strong> How rare is the word across all documents? A word found in almost every document ("the", or "pump" in a pump manual) says little. A word found in one document ("E4012") says a lot, so it gets a big weight.</li>
<li><strong>Length normalisation.</strong> A long document contains more words by chance. BM25 gives a small penalty to long documents so a short, focused one can win.</li>
</ul>
<h4>Merging two lists</h4>
<p>Each search gives you its own ranked list. To merge them you need a rule.</p>
<ul>
<li><strong>Reciprocal rank fusion (RRF):</strong> give each document points for its <em>position</em> in each list. Near the top means more points. Add the points. A document that both lists like wins.</li>
<li><strong>Alpha-weighting:</strong> bring both sets of scores onto the same 0 to 1 scale, then mix them with a dial called <span class="term">alpha</span>. Turn it one way for more meaning, the other way for more exact words.</li>
</ul>
<h4>HyDE in one line</h4>
<p><span class="term">HyDE</span> stands for "hypothetical document embeddings". You ask a language model to write a short, made-up answer to the question, and you search with the embedding of that answer. A made-up answer looks more like a real document than a short question does, so it often lands nearer to the right chunks.</p>
<div class="callout tip">Hybrid search does not make either search smarter. It lets each one cover the other's blind spot.</div>` },
    { name: 'Intermediate', body: `<h4>The BM25 formula</h4>
<p>For a question Q and a document D, add up one value per question term t:</p>
<pre>score(D, Q) = sum over t of  IDF(t) * f * (k1 + 1) / (f + k1 * (1 - b + b * len(D) / avg_len))

IDF(t) = ln( (N - n + 0.5) / (n + 0.5) + 1 )</pre>
<ul>
<li><code>f</code> is how many times t appears in D. <code>len(D)</code> is the length of D in words, and <code>avg_len</code> is the average length.</li>
<li><code>N</code> is the number of documents. <code>n</code> is how many of them contain t.</li>
<li><code>k1</code> controls how fast repeats stop counting. Common values are 1.2 to 2.0.</li>
<li><code>b</code> controls the length penalty, from 0 (none) to 1 (full). A common value is 0.75.</li>
</ul>
<p>The IDF line above is one common variant. The first code block builds exactly this.</p>
<h4>Reciprocal rank fusion</h4>
<pre>RRF(d) = sum over lists of  1 / (k + rank of d in that list)</pre>
<p>Rank 1 is the top. <code>k</code> is a constant, and 60 is the usual default. A document missing from a list gets nothing from that list. With k = 60, a document ranked 1 and 3 scores 1/61 + 1/63. RRF never looks at the raw scores, so it does not care that BM25 scores run from 0 to 20 while cosine scores run from 0 to 1.</p>
<h4>Alpha-weighting</h4>
<pre>fused(d) = alpha * vector_norm(d) + (1 - alpha) * keyword_norm(d)</pre>
<p>First apply <span class="term">min-max normalisation</span> to each list: <code>(score - lowest) / (highest - lowest)</code>. The best item becomes 1 and the worst becomes 0. Then mix. Here alpha = 1 means vector only and alpha = 0 means keyword only. Some tools define alpha the other way round, so check the docs of the one you use.</p>
<h4>HyDE, step by step</h4>
<ol>
<li>Send the question to a language model: "write a short passage that answers this".</li>
<li>Embed the passage with the same embedding model you used for the documents.</li>
<li>Search the vector index with that embedding.</li>
<li>Throw the made-up passage away. Write the real answer only from the real chunks.</li>
</ol>
<div class="callout warn">The made-up passage may contain wrong facts. That is expected. It is a search key, not an answer. It must never be shown to the user or added to the context.</div>
<h4>Coming from C#?</h4>
<table><thead><tr><th>Python in the code tab</th><th>C# you know</th></tr></thead><tbody>
<tr><td><code>Counter(tokens)</code></td><td><code>tokens.GroupBy(t =&gt; t).ToDictionary(g =&gt; g.Key, g =&gt; g.Count())</code></td></tr>
<tr><td><code>enumerate(items, start=1)</code></td><td><code>items.Select((x, i) =&gt; (i + 1, x))</code></td></tr>
<tr><td><code>scores.get(key, 0.0)</code></td><td><code>scores.GetValueOrDefault(key, 0.0)</code></td></tr>
</tbody></table>` },
    { name: 'Expert', body: `<h4>What breaks BM25 in practice</h4>
<p>BM25 works on <span class="term">tokens</span>, the pieces the text is split into, and the splitting rules decide everything. If the splitter breaks "KX-4471-B" into "kx", "4471" and "b", a search for the full code may still work, but the loose pieces "kx" and "b" will also match unrelated chunks. Decide how codes, hyphens, case and accents are handled, and use the same rules for documents and questions. For languages other than English you need the right word-splitting and stemming rules. BM25 also needs corpus statistics (document counts and average length), so scores shift as documents are added.</p>
<h4>RRF or alpha?</h4>
<div class="compare"><div><h5>RRF</h5><ul><li>No score scaling needed</li><li>Almost nothing to tune</li><li>Stable when score ranges change</li><li>Ignores how big the gap between results is</li></ul></div><div><h5>Alpha-weighting</h5><ul><li>Uses the size of the scores</li><li>One dial you can tune per client</li><li>Min-max is thrown off by one extreme score</li><li>The lowest item in each list always becomes 0</li></ul></div></div>
<p>A sound default: start with RRF. Move to alpha-weighting only when you have a test set large enough to tune it and the gain shows there.</p>
<h4>Tuning alpha on a test set</h4>
<ol>
<li>Take labelled questions: each has the ids of the chunks that should be found.</li>
<li>For alpha from 0.0 to 1.0 in steps of 0.1, run every question and compute recall at k or MRR.</li>
<li>Plot the curve. Pick the best alpha. If the curve is flat near the top, pick the middle of the flat part.</li>
<li>Confirm on questions you did not tune on. If the gain vanishes, you fitted noise.</li>
<li>Tune again when the embedding model, the chunking or the mix of documents changes.</li>
</ol>
<p>Split the results by question type. Code lookups and plain sentences often want different settings. Some teams send questions that look like codes to a keyword-heavy setting.</p>
<h4>When HyDE helps and when it hurts</h4>
<ul>
<li><strong>Helps:</strong> short or vague questions, and collections where questions and documents are written in very different styles.</li>
<li><strong>Hurts:</strong> exact lookups, and private jargon the model has never seen. The made-up passage drifts toward general knowledge and pulls search away from the client's documents.</li>
<li><strong>Costs:</strong> one extra model call before every search, so more latency and spend.</li>
</ul>
<p>A safer form embeds both the question and the made-up passage, searches with each, and fuses the lists with RRF.</p>
<div class="callout idea">How deep each list goes matters. If you fuse only the top 5 from each side, a document ranked 8th by both is lost. Fuse the top 50 or so from each, then cut.</div>
<h4>In front of the client</h4>
<p>The usual question is "We already have keyword search. Why add vectors?" or the reverse. Do not argue in theory. Bring a table from their own test questions, split into two groups: questions with codes or names, and questions in plain sentences. Show recall at 5 for keyword only, vector only and hybrid in each group. The pattern is normally clear: each single method wins one group and loses the other, and hybrid is close to the best in both. State the cost too: a second index to keep up to date, and the latency you measured. If hybrid does not beat their existing search on their questions, say so.</p>` }
  ],
  flow: {
    title: 'One hybrid search, start to finish',
    steps: [
      { title: 'Receive the question', desc: 'The user types a code, a name, a sentence, or a mix of all three.' },
      { title: 'Keyword search', desc: 'BM25 scores every chunk by the words it shares with the question and returns its top 50.' },
      { title: 'Vector search', desc: 'The question (or a HyDE passage) is embedded and the nearest 50 chunks are returned.' },
      { title: 'Fuse', desc: 'RRF adds points for position in each list, or alpha-weighting mixes the normalised scores.' },
      { title: 'Cut', desc: 'The fused list is cut to the top few chunks, often after a reranker has reordered them.' },
      { title: 'Answer', desc: 'The model writes the answer from those chunks only and cites them.' },
      { title: 'Measure', desc: 'On a labelled test set, compare keyword, vector and hybrid, and tune the fusion setting.' }
    ]
  },
  code: [
    { lang: 'python', title: 'BM25 from scratch (pure Python, runs as is)', code: `# BM25: for each query term, IDF times a term-frequency part that flattens out (k1)
# and is adjusted for document length (b). Add the values up.
import math
import re
from collections import Counter

def tokenize(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", text.lower())

class BM25:
    def __init__(self, docs: list[str], k1: float = 1.5, b: float = 0.75):
        self.k1, self.b = k1, b
        self.tokens = [tokenize(d) for d in docs]
        self.tf = [Counter(t) for t in self.tokens]          # term counts per document
        self.n = len(docs)
        self.avg_len = sum(len(t) for t in self.tokens) / self.n
        df: Counter[str] = Counter()                         # how many documents hold each term
        for t in self.tokens:
            df.update(set(t))
        # Rare terms get a big weight. The "+ 1" inside the log keeps IDF above zero.
        self.idf = {term: math.log((self.n - n_t + 0.5) / (n_t + 0.5) + 1)
                    for term, n_t in df.items()}

    def score(self, query: str, i: int) -> float:
        tf, length = self.tf[i], len(self.tokens[i])
        # Longer than average -> bigger number in the denominator -> lower score.
        norm = self.k1 * (1 - self.b + self.b * length / self.avg_len)
        total = 0.0
        for term in tokenize(query):
            f = tf.get(term, 0)
            if f:
                total += self.idf[term] * f * (self.k1 + 1) / (f + norm)
        return total

    def search(self, query: str, k: int = 3) -> list[tuple[int, float]]:
        scored = [(i, self.score(query, i)) for i in range(self.n)]
        scored = [(i, s) for i, s in scored if s > 0]
        return sorted(scored, key=lambda pair: pair[1], reverse=True)[:k]

docs = [
    "Error E4012 means the pump pressure sensor has failed.",
    "The pump should be serviced every six months by a trained engineer.",
    "If the pump is noisy, check the pump mounting bolts and the pump belt.",
    "Error E4021 means the coolant level is low.",
]
bm25 = BM25(docs)
for i, s in bm25.search("pump error E4012", k=4):
    print(f"{s:.3f}  {docs[i]}")

# Prints:
# 2.432  Error E4012 means the pump pressure sensor has failed.
# 0.783  Error E4021 means the coolant level is low.
# 0.553  If the pump is noisy, check the pump mounting bolts and the pump belt.
# 0.339  The pump should be serviced every six months by a trained engineer.
#
# The rare code "e4012" lifts the first document far above the rest.
# "pump" is in 3 of 4 documents, so it is worth little. Saying it 3 times (0.553)
# is not worth 3 times saying it once (0.339): term frequency flattens out.` },
    { lang: 'python', title: 'RRF and alpha-weighted fusion with min-max (pure Python, runs as is)', code: `# Two ways to merge a keyword result list and a vector result list.

def rrf(rankings: list[list[str]], k: int = 60) -> list[tuple[str, float]]:
    # Reciprocal rank fusion: score(d) = sum over lists of 1 / (k + rank of d in that list).
    # Uses only positions, so the two lists can have totally different score scales.
    scores: dict[str, float] = {}
    for ranking in rankings:
        for rank, doc_id in enumerate(ranking, start=1):
            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)
    return sorted(scores.items(), key=lambda pair: (-pair[1], pair[0]))

def min_max(scores: dict[str, float]) -> dict[str, float]:
    # Squash scores into 0..1 so BM25 (say 0..20) and cosine (say 0..1) can be mixed.
    lo, hi = min(scores.values()), max(scores.values())
    if hi == lo:
        return {doc_id: 1.0 for doc_id in scores}
    return {doc_id: (s - lo) / (hi - lo) for doc_id, s in scores.items()}

def alpha_fusion(vector: dict[str, float], keyword: dict[str, float],
                 alpha: float = 0.5) -> list[tuple[str, float]]:
    # alpha = 1.0 means vector only, alpha = 0.0 means keyword only.
    v, kw = min_max(vector), min_max(keyword)
    fused = {doc_id: alpha * v.get(doc_id, 0.0) + (1 - alpha) * kw.get(doc_id, 0.0)
             for doc_id in set(v) | set(kw)}
    return sorted(fused.items(), key=lambda pair: (-pair[1], pair[0]))

keyword_scores = {"d1": 12.4, "d4": 7.9, "d2": 3.1}                 # BM25: d1 holds the exact code
vector_scores = {"d3": 0.82, "d2": 0.80, "d1": 0.74, "d5": 0.60}    # cosine: d3 is a paraphrase

keyword_rank = sorted(keyword_scores, key=keyword_scores.get, reverse=True)
vector_rank = sorted(vector_scores, key=vector_scores.get, reverse=True)

print("RRF:")
for doc_id, score in rrf([keyword_rank, vector_rank]):
    print(f"  {doc_id}  {score:.4f}")

for alpha in (0.2, 0.5, 0.8):
    top = alpha_fusion(vector_scores, keyword_scores, alpha)[:3]
    print(f"alpha={alpha}:", [(d, round(s, 2)) for d, s in top])

# Prints:
# RRF:
#   d1  0.0323
#   d2  0.0320
#   d3  0.0164
#   d4  0.0161
#   d5  0.0156
# alpha=0.2: [('d1', 0.93), ('d4', 0.41), ('d3', 0.2)]
# alpha=0.5: [('d1', 0.82), ('d3', 0.5), ('d2', 0.45)]
# alpha=0.8: [('d3', 0.8), ('d2', 0.73), ('d1', 0.71)]
#
# RRF puts d1 and d2 on top: they are the two documents that BOTH lists found.
# With alpha, the winner changes as you turn the dial. That is why you tune it on a test set.` },
    { lang: 'python', title: 'HyDE: search with a made-up answer (sketch)', code: `# HyDE = hypothetical document embeddings.
# pip install openai
from typing import Callable

from openai import OpenAI

CHAT_MODEL = "your-chat-model"          # take current names from your provider's docs
EMBED_MODEL = "your-embedding-model"    # must be the SAME model that embedded your documents

client = OpenAI()   # reads OPENAI_API_KEY from the environment

HYDE_PROMPT = (
    "Write a short passage of 3 to 5 sentences that could appear in an internal "
    "manual or policy and that answers the question below. "
    "Write plain statements. Do not mention that you are unsure.\\n\\n"
    "Question: {question}"
)

def hypothetical_answer(question: str) -> str:
    response = client.chat.completions.create(
        model=CHAT_MODEL,
        messages=[{"role": "user", "content": HYDE_PROMPT.format(question=question)}],
    )
    return response.choices[0].message.content or ""

def embed(text: str) -> list[float]:
    return client.embeddings.create(model=EMBED_MODEL, input=text).data[0].embedding

def hyde_search(question: str,
                vector_search: Callable[[list[float], int], list[str]],
                k: int = 5) -> list[str]:
    # vector_search is YOUR vector database call: (embedding, k) -> chunk ids.
    fake = hypothetical_answer(question)   # may contain wrong facts, and that is fine
    hits = vector_search(embed(fake), k)   # it is used only as a search key
    return hits                            # the real answer is written from these real chunks

# Safer variant: also search with embed(question), then merge both lists with rrf()
# from the block above. If the made-up passage drifts off topic, the plain
# question still pulls in the right chunks.` }
  ],
  pitfalls: [
    `Shipping vector search alone to users who type codes, ids and names. Check the real question logs; if exact strings are common, you need a keyword side.`,
    `Adding BM25 scores and cosine scores directly. They are on different scales. Use RRF, or normalise both before mixing.`,
    `Tokenising documents and questions with different rules. If the index lower-cases and splits on hyphens, the query must do the same.`,
    `Copying an alpha value from a blog post. The best value depends on the client's documents and questions; tune it on a labelled set and confirm on held-out questions.`,
    `Fusing only the top few from each list. A chunk ranked just outside both short lists is lost. Fuse deeper lists, then cut.`,
    `Showing or reusing the HyDE passage as if it were evidence. It is invented text used only to search; the answer must come from real chunks.`
  ],
  quiz: [
    { q: `A user searches for part number "KX-4471-B". Pure vector search returns similar parts but not this one. What is the most likely reason?`, options: [`Vector databases are unable to store text that contains digits or hyphens`, `Embeddings capture meaning, and a rare code has little meaning to match`, `The part number is too short to be turned into an embedding at all`, `Cosine similarity skips any token that appears only once in the index`], answer: 1, why: `Embedding models learn from ordinary language. Near-identical codes look alike to them, so exact strings are better served by keyword matching.` },
    { q: `In BM25, what is the job of inverse document frequency (IDF)?`, options: [`To give long documents more weight than short ones`, `To give words near the start of a document more weight`, `To give rare terms more weight than very common terms`, `To give a term more weight each time the user repeats it`], answer: 2, why: `A term found in few documents separates them well, so IDF weights it highly. A term found almost everywhere tells you little.` },
    { q: `With RRF and k = 60, a document is ranked 1st by keyword search and 3rd by vector search. What is its fused score?`, options: [`1/61 + 1/63`, `1/60 + 1/180`, `(1 + 3) / 60`, `60 / (1 + 3)`], answer: 0, why: `RRF adds 1 / (k + rank) for each list: 1 / (60 + 1) plus 1 / (60 + 3).` },
    { q: `Why can RRF merge BM25 results and cosine results without normalising the scores?`, options: [`It turns both kinds of score into probabilities before adding them together`, `It assumes BM25 and cosine scores already lie in the same 0 to 1 range`, `It keeps the vector scores as they are and discards the keyword scores`, `It uses only each document's position in each list, never the raw score`], answer: 3, why: `RRF is based on ranks. Positions are comparable across any two lists, whatever scale their scores use.` },
    { q: `Alpha is the weight on the vector score. Tuning on the client's test set shows alpha = 0.3 gives the best recall. What does that suggest?`, options: [`The embedding model is faulty and has to be replaced before any further work`, `These questions lean on exact terms, so the keyword side deserves more weight`, `The test set is too small, because the best alpha is always exactly 0.5`, `Vector search can be removed, because any alpha under 0.5 means it adds nothing`], answer: 1, why: `Alpha 0.3 puts 70% of the weight on keyword scores. The vector side still contributes; it just matters less for this mix of questions.` },
    { q: `What does HyDE embed in order to search?`, options: [`The user's question after its spelling mistakes have been corrected`, `A made-up answer to the question, written by a language model`, `The top keyword result, which is then reused as a second query`, `A summary of every document in the collection, prepared in advance`], answer: 1, why: `HyDE asks a model to write a hypothetical answer and searches with its embedding, because an answer-shaped text sits closer to real documents than a short question.` }
  ],
  takeaways: [
    `Vector search is strong on meaning and weak on exact codes and names. Keyword search is the reverse.`,
    `BM25 rewards term frequency with diminishing returns, rewards rare terms through IDF, and corrects for document length.`,
    `RRF: add 1 / (k + rank) across lists. It needs no score scaling and almost no tuning.`,
    `Alpha-weighting mixes min-max normalised scores with one dial. Tune the dial on a labelled test set.`,
    `HyDE searches with a made-up answer. It helps vague questions, costs a model call, and can drift on private jargon.`,
    `Prove hybrid on the client's own questions, split by question type.`
  ],
  interview: [
    { q: `When does pure vector search fail, and what do you add to fix it?`, a: `<p>It fails on exact strings that carry little meaning for an embedding model: product codes, error ids, surnames, rare abbreviations. Near-identical codes get near-identical vectors. I add a keyword index scored with BM25, run both searches, and fuse the lists, starting with reciprocal rank fusion. I confirm the gain on a labelled test set split into code-style and sentence-style questions.</p>` },
    { q: `Explain BM25 to someone who knows TF-IDF.`, a: `<p>It is TF-IDF with two corrections. Term frequency saturates: the parameter k1 makes each extra occurrence count less, so a document cannot win just by repeating a word. Length is normalised: the parameter b reduces the score of documents longer than average, since long documents match more words by chance. The IDF part still gives rare terms more weight.</p>` },
    { q: `RRF or weighted score fusion: how do you choose?`, a: `<p>RRF uses only ranks, so it needs no normalisation, has one constant that rarely needs tuning, and stays stable when score ranges change. Its weakness is that it ignores how large the gap between results is. Weighted fusion uses the scores and gives one dial to tune, but min-max normalisation is sensitive to outliers and the right weight depends on the data. I start with RRF and move to weighted fusion only when a large enough test set shows a real gain that holds on held-out questions.</p>` },
    { q: `What is HyDE and what are its risks?`, a: `<p>HyDE generates a hypothetical answer to the question with a language model and uses the embedding of that answer as the search vector, which narrows the style gap between short questions and long documents. Risks: an extra model call adds latency and cost; on private or specialist topics the made-up answer can drift toward general knowledge and pull in the wrong chunks; and it does not help exact lookups. I combine it with a plain question search and measure it on the test set before keeping it.</p>` }
  ],
  checklist: [
    `Read real question logs and count how many contain codes, ids or names`,
    `Build a keyword index next to the vector index, using the same chunk ids in both`,
    `Apply the same tokenising rules to documents and questions, and test them on real codes`,
    `Fetch a deep list from each search (about 50) before fusing`,
    `Start with RRF at k = 60 as the baseline fusion`,
    `Label a test set with the chunk ids that should be found for each question`,
    `Compare keyword only, vector only and hybrid, split by question type`,
    `Tune alpha in steps of 0.1 and confirm the best value on held-out questions`,
    `Measure the added latency and cost of HyDE before keeping it`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-reranking: Cross-Encoder Reranking & Evaluating Baselines        */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-reranking'] = {
  hook: `Your search already found the right paragraph. It is sitting at position 12, and you only send the top 5 to the model. A reranker exists to fix exactly that.`,
  intro: `<p>Search has two jobs. First, find a set of chunks that probably contains the answer. Second, put the best ones at the top. Vector search and hybrid search are good at the first job and only fair at the second.</p>
<p>A <span class="term">reranker</span> is a second model that takes the question and each candidate chunk, reads them <em>together</em>, and gives a relevance score. You sort by that score and keep the top few. The most common kind is a <span class="term">cross-encoder</span>. It is more accurate than the embedding model that did the first search, and much slower, which is why it only looks at a short list.</p>
<p>The second half of this lesson is about proof. Adding a reranker means more latency, more cost and one more part to run. You need numbers that show it earns its place. So you will build a labelled test set and compare three designs side by side, pure vector, hybrid, and hybrid plus rerank, using three standard ranking scores: <span class="term">recall at k</span>, <span class="term">MRR</span> and <span class="term">nDCG</span>.</p>
<p>This comparison table is one of the most useful things a forward deployed engineer can put in front of a client. It turns "we think this is better" into "here is what your own questions say".</p>`,
  realLife: {
    title: 'CV screening, then interviews',
    body: `<p>A company gets 500 applications for one job. Nobody can interview 500 people. So first a quick screen compares each CV with the job description and keeps the 20 that look closest. That screen is fast and rough. Then come interviews. In an interview you look at this person and this job together, in depth. It is slow and far more accurate. You would never interview all 500, and you would never hire from the CV screen alone. The quick screen is the first search. The interview is the reranker.</p>
<p><strong>At a client site:</strong> a bank's compliance team uses an assistant to find the right paragraph in thousands of pages of regulation. Staff complain that answers are "nearly right". The forward deployed engineer checks the logs against 70 labelled questions. In most failures the correct paragraph was retrieved, but it sat between rank 6 and rank 20, and only the top 5 were sent to the model. Adding a reranker over the top 50 moves the correct paragraph into the top 3 for most of those questions. The engineer reports the gain together with the added latency, and the client's risk officer signs off with the numbers in hand.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Two ways to compare a question with a passage</h4>
<div class="compare"><div><h5>Bi-encoder</h5><p>The question goes through the model alone and becomes a vector. Each passage went through the model alone, earlier, and became a vector. You compare the two vectors. This is ordinary embedding search.</p></div><div><h5>Cross-encoder</h5><p>The question and one passage go through the model <em>together</em>, as one input. The model can line up every word of the question against every word of the passage. Out comes one number: how relevant is this passage to this question.</p></div></div>
<h4>Why the cross-encoder is more accurate</h4>
<p>A bi-encoder must squeeze a whole passage into one vector before it has seen any question. Detail is lost. A cross-encoder reads the passage with the question in view. It can notice that the passage says "does <em>not</em> apply to savings accounts" when the question is about savings accounts.</p>
<h4>Why it is slower</h4>
<p>With a bi-encoder, passage vectors are worked out once and stored. At question time you embed one question and do fast vector maths. With a cross-encoder nothing can be prepared in advance, because the score depends on the pair. You must run the model once for every question and passage pair. A million passages would mean a million model runs for each question.</p>
<h4>The pattern: retrieve many, rerank few</h4>
<ol>
<li><strong>Retrieve many.</strong> Use fast search (vector or hybrid) to get a generous list, for example the top 50.</li>
<li><strong>Rerank.</strong> Score those 50 with the cross-encoder.</li>
<li><strong>Keep few.</strong> Send only the best 3 to 5 to the language model.</li>
</ol>
<div class="callout warn">A reranker can only reorder what the first stage found. If the right chunk is not among the candidates, no reranker will produce it. First-stage recall sets the ceiling.</div>
<h4>How you know it worked</h4>
<p>You need a <span class="term">labelled set</span>: questions where a person has marked which chunks are the right ones. Then three simple scores tell the story.</p>
<ul>
<li><strong>Recall at k:</strong> of the right chunks, what share appears in the top k?</li>
<li><strong>MRR:</strong> how near the top is the <em>first</em> right chunk, on average?</li>
<li><strong>nDCG:</strong> is the whole top of the list in a good order, with the most useful chunks first?</li>
</ul>` },
    { name: 'Intermediate', body: `<h4>Rerankers you can use</h4>
<ul>
<li><strong>Open models you host.</strong> The <code>sentence-transformers</code> library has a <code>CrossEncoder</code> class. Well-known open rerankers include the cross-encoders trained on the MS MARCO search dataset and the bge-reranker family. Newer ones appear often, so pick from the current model hub and read the model card for languages, licence and maximum input length.</li>
<li><strong>Hosted rerank APIs.</strong> Several providers offer reranking as a service. You send the question and a list of passages, and you get back an order with scores. Nothing to host, but the passages leave your network, so check the client's data rules first, and check current pricing.</li>
</ul>
<h4>The latency budget</h4>
<p>Rerank time grows with the number of candidates and with the length of each passage. Fifty short passages on a GPU can be quick. Two hundred long ones on a CPU can take seconds. Decide the budget first ("search must return within one second"), then measure on the hardware the client will really use, and choose the candidate count that fits.</p>
<p>To choose how many to rerank, look at first-stage recall at different depths. If the right chunk is in the top 30 for nearly every question, reranking 100 buys little and costs three times as much.</p>
<h4>The three scores, exactly</h4>
<table><thead><tr><th>Score</th><th>For one question</th><th>Good for</th></tr></thead><tbody>
<tr><td>Recall at k</td><td>right chunks in top k / all right chunks</td><td>Did the first stage find the candidates?</td></tr>
<tr><td>Reciprocal rank</td><td>1 / position of the first right chunk (0 if none)</td><td>How soon does the user see a good result?</td></tr>
<tr><td>nDCG at k</td><td>gains discounted by position, divided by the best possible</td><td>Is the order good when chunks have grades?</td></tr>
</tbody></table>
<p><span class="term">MRR</span> (mean reciprocal rank) is the reciprocal rank averaged over all questions. For nDCG, each chunk has a <span class="term">gain</span>, for example 2 for "exactly right", 1 for "partly useful", 0 for "not useful". A gain at position p is divided by log2(p + 1), so lower positions count less. The total is divided by the total of the ideal order, which gives a score from 0 to 1.</p>
<h4>The comparison</h4>
<p>Run the same labelled questions through each design and print one table: pure vector, hybrid, hybrid plus rerank. Add latency and cost columns. The third code block is a small version of this harness.</p>
<h4>Coming from C#?</h4>
<table><thead><tr><th>Python in the code tab</th><th>C# you know</th></tr></thead><tbody>
<tr><td><code>if __name__ == "__main__":</code></td><td>Code in <code>Main</code>: runs when the file is started, not when it is imported</td></tr>
<tr><td><code>from metrics import mrr</code></td><td>A <code>using</code> for a class in another file</td></tr>
<tr><td><code>zip(runs, relevants)</code></td><td><code>runs.Zip(relevants)</code></td></tr>
</tbody></table>` },
    { name: 'Expert', body: `<h4>Failure modes of rerankers</h4>
<ul>
<li><strong>Domain shift.</strong> Many rerankers were trained on web search questions. On legal, medical or engineering wording, or in other languages, they can do worse than the first stage. Never assume. Measure.</li>
<li><strong>Truncation.</strong> Every model has a maximum input length. A long chunk is cut, and the answer may be in the part that was cut. Check the model card and your chunk sizes.</li>
<li><strong>Uncalibrated scores.</strong> Some models return raw scores that are not between 0 and 1. The order is meaningful. A fixed cut-off such as "drop below 0.5" is not, until you have tuned it for that model on your data.</li>
<li><strong>Tail latency.</strong> The average may be fine while the slowest 5% of requests are too slow. Report the 95th percentile.</li>
</ul>
<h4>Is the difference real?</h4>
<p>Small test sets give jumpy numbers. With 50 questions, MRR can move by a point or two when a single question changes. Some informal checks:</p>
<ul>
<li><strong>Count wins and losses per question.</strong> Better on 18 and worse on 3 is convincing. Better on 7 and worse on 6 is a coin toss.</li>
<li><strong>Use enough questions.</strong> Fifty shows large effects. To trust a gap of a few points you want one or two hundred.</li>
<li><strong>Look inside the groups.</strong> Does the gain hold for code lookups and for plain sentences, or only for one?</li>
<li><strong>Read the losses.</strong> The questions that got worse teach you the most.</li>
</ul>
<h4>Cost per query</h4>
<p>Write the sum out, with the client's real volumes:</p>
<pre>cost per query = embed the question
               + first-stage search
               + rerank (candidates x passage length)
               + language model (prompt tokens + answer tokens)</pre>
<p>A reranker adds a line, but it can shrink another. If better ordering lets you send 4 chunks to the language model where you used to send 10, prompt tokens fall. Sometimes the total goes down. Take prices from current provider pages, never from memory.</p>
<h4>Reporting</h4>
<table><thead><tr><th>Design</th><th>Recall at 5</th><th>MRR</th><th>nDCG at 5</th><th>p95 latency</th><th>Cost per 1,000</th></tr></thead><tbody>
<tr><td>Pure vector</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
<tr><td>Hybrid</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
<tr><td>Hybrid + rerank</td><td>…</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>
</tbody></table>
<div class="callout idea">Always keep the plainest design in the table as the baseline. Without it, nobody can see what the extra parts bought.</div>
<h4>In front of the client</h4>
<p>The question you will get: "This adds delay and another thing to run. Is it worth it?" Answer with the table filled in from their own labelled questions, the win and loss count, and three example questions that went from wrong to right. Say what it costs in plain terms: "about a third of a second more at the 95th percentile, and this much more per thousand questions". If the reranker's model would be hosted outside their network, say so before they ask, and offer the self-hosted option. And if the gain is small on their data, recommend leaving it out. Advice that sometimes says "you do not need this" is the advice a client trusts.</p>` }
  ],
  flow: {
    title: 'Retrieve many, rerank few, and prove it',
    steps: [
      { title: 'First-stage search', desc: 'Vector or hybrid search returns a generous list, for example the top 50 chunks.' },
      { title: 'Pair up', desc: 'Each candidate is paired with the question: (question, chunk 1), (question, chunk 2), and so on.' },
      { title: 'Score pairs', desc: 'The cross-encoder reads each pair together and returns one relevance score per pair.' },
      { title: 'Sort and cut', desc: 'Candidates are sorted by score and only the best 3 to 5 are kept.' },
      { title: 'Generate', desc: 'The language model answers from the kept chunks and cites them.' },
      { title: 'Label', desc: 'For a set of test questions, a person marks which chunks are right and how useful each is.' },
      { title: 'Compare designs', desc: 'Pure vector, hybrid and hybrid plus rerank run on the same questions: recall, MRR, nDCG, latency, cost.' },
      { title: 'Decide', desc: 'Keep the reranker only if the gain is clear, repeatable and worth its latency and cost.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Rerank candidates with a sentence-transformers CrossEncoder (sketch)', code: `# pip install sentence-transformers
from sentence_transformers import CrossEncoder

# A small open reranker trained on the MS MARCO search dataset.
# Others exist, such as the bge-reranker family. Pick a current one from the
# model hub and read its model card: languages, licence, maximum input length.
RERANK_MODEL = "cross-encoder/ms-marco-MiniLM-L6-v2"
model = CrossEncoder(RERANK_MODEL)

query = "What does error E4012 mean?"

# Stage 1 (not shown) returned these candidates. In real work this is 50 or so.
candidates = [
    "Error E4021 means the coolant level is low.",
    "The pump should be serviced every six months by a trained engineer.",
    "Error E4012 means the pump pressure sensor has failed.",
    "If the pump is noisy, check the mounting bolts and the belt.",
]

# predict() takes (query, passage) pairs and returns one score per pair.
# Higher means more relevant. For this model the scores are raw values,
# not numbers between 0 and 1, so use them for ordering, not as percentages.
pairs = [(query, passage) for passage in candidates]
scores = model.predict(pairs)
print(scores)

# rank() builds the pairs and sorts for you.
# Each item is a dict with "corpus_id" (position in candidates) and "score".
TOP_N = 2
ranked = model.rank(query, candidates)
for item in ranked[:TOP_N]:
    print(round(float(item["score"]), 2), candidates[item["corpus_id"]])

# The TOP_N best chunks go to the language model. Time this call on the hardware
# you will really run on: cost grows with the number of candidates and their length.` },
    { lang: 'python', title: 'metrics.py: recall@k, MRR and nDCG (pure Python, runs as is)', code: `# Save as metrics.py. Three ranking metrics in pure Python.
# "ranked" is the list of document ids a system returned, best first.
import math

def recall_at_k(ranked: list[str], relevant: set[str], k: int) -> float:
    # Of all the documents that SHOULD be found, what share is in the top k?
    if not relevant:
        return 0.0
    return len(set(ranked[:k]) & relevant) / len(relevant)

def reciprocal_rank(ranked: list[str], relevant: set[str]) -> float:
    # 1 / position of the FIRST relevant document. 1.0 if it is on top, 0.0 if missing.
    for rank, doc_id in enumerate(ranked, start=1):
        if doc_id in relevant:
            return 1.0 / rank
    return 0.0

def mrr(runs: list[list[str]], relevants: list[set[str]]) -> float:
    # Mean reciprocal rank: the average over all questions.
    return sum(reciprocal_rank(r, rel) for r, rel in zip(runs, relevants)) / len(runs)

def ndcg_at_k(ranked: list[str], gains: dict[str, int], k: int) -> float:
    # gains: doc id -> how useful it is (0 = not, 1 = partly, 2 = exactly right).
    # DCG adds up the gains, but a hit lower down counts less: gain / log2(rank + 1).
    # (Some tools use 2**gain - 1 as the gain. With 0/1 labels both give the same result.)
    dcg = sum(gains.get(doc_id, 0) / math.log2(rank + 1)
              for rank, doc_id in enumerate(ranked[:k], start=1))
    # IDCG is the DCG of the best possible order. Dividing gives a score from 0 to 1.
    ideal = sorted(gains.values(), reverse=True)[:k]
    idcg = sum(g / math.log2(rank + 1) for rank, g in enumerate(ideal, start=1))
    return dcg / idcg if idcg else 0.0

if __name__ == "__main__":
    ranked = ["d7", "d2", "d9", "d4", "d1"]
    gains = {"d2": 2, "d4": 1, "d8": 2}          # d8 is relevant but was never retrieved
    relevant = set(gains)

    print(f"recall@3 = {recall_at_k(ranked, relevant, 3):.3f}")   # 1 of 3 found
    print(f"recall@5 = {recall_at_k(ranked, relevant, 5):.3f}")   # 2 of 3 found
    print(f"RR       = {reciprocal_rank(ranked, relevant):.3f}")  # first hit at rank 2
    print(f"nDCG@5   = {ndcg_at_k(ranked, gains, 5):.3f}")

# Prints:
# recall@3 = 0.333
# recall@5 = 0.667
# RR       = 0.500
# nDCG@5   = 0.450
#
# nDCG by hand: DCG = 2/log2(3) + 1/log2(5) = 1.262 + 0.431 = 1.693
#               IDCG (order 2, 2, 1) = 2/1 + 2/log2(3) + 1/2 = 3.762   ->  0.450` },
    { lang: 'python', title: 'Comparison harness: three designs, one table (runs on toy data)', code: `# Compare three retrieval designs on the same labelled questions.
# Needs the block above saved next to this file as metrics.py.
from metrics import ndcg_at_k, recall_at_k, reciprocal_rank

# Labels: for each question, which documents are right (2) or partly right (1).
LABELS = {
    "q1": {"d1": 2},
    "q2": {"d5": 2, "d6": 1},
    "q3": {"d9": 2},
    "q4": {"d3": 2, "d4": 1},
}
# What each design returned, best first. In real work these come from your pipeline.
RUNS = {
    "vector only": {
        "q1": ["d2", "d7", "d1"], "q2": ["d5", "d8", "d6"],
        "q3": ["d7", "d2", "d8"], "q4": ["d4", "d3", "d1"]},
    "hybrid (RRF)": {
        "q1": ["d2", "d1", "d7"], "q2": ["d5", "d6", "d8"],
        "q3": ["d7", "d9", "d2"], "q4": ["d4", "d3", "d1"]},
    "hybrid + rerank": {
        "q1": ["d1", "d2", "d7"], "q2": ["d5", "d6", "d8"],
        "q3": ["d9", "d7", "d2"], "q4": ["d3", "d4", "d1"]},
}
K = 3

def evaluate(run: dict[str, list[str]]) -> dict[str, float]:
    n = len(LABELS)
    recall = sum(recall_at_k(run[q], set(g), K) for q, g in LABELS.items()) / n
    mrr = sum(reciprocal_rank(run[q], set(g)) for q, g in LABELS.items()) / n
    ndcg = sum(ndcg_at_k(run[q], g, K) for q, g in LABELS.items()) / n
    return {"recall": recall, "mrr": mrr, "ndcg": ndcg}

print(f"{'design':<18}{'recall@3':>9}{'MRR':>7}{'nDCG@3':>8}")
for name, run in RUNS.items():
    m = evaluate(run)
    print(f"{name:<18}{m['recall']:>9.2f}{m['mrr']:>7.2f}{m['ndcg']:>8.2f}")

# Informal check: on how many questions is design B better than A, and worse than A?
def wins_losses(a: str, b: str) -> tuple[int, int]:
    wins = losses = 0
    for q, g in LABELS.items():
        ra = reciprocal_rank(RUNS[a][q], set(g))
        rb = reciprocal_rank(RUNS[b][q], set(g))
        if rb > ra:
            wins += 1
        elif rb < ra:
            losses += 1
    return wins, losses

won, lost = wins_losses("vector only", "hybrid + rerank")
print(f"hybrid + rerank vs vector only: better on {won}, worse on {lost}, of {len(LABELS)} questions")

# Prints:
# design             recall@3    MRR  nDCG@3
# vector only            0.75   0.58    0.58
# hybrid (RRF)           1.00   0.75    0.78
# hybrid + rerank        1.00   1.00    1.00
# hybrid + rerank vs vector only: better on 2, worse on 0, of 4 questions
#
# Four questions prove nothing. The shape of the harness is the point: use 50 or more.` }
  ],
  pitfalls: [
    `Expecting the reranker to find what the first stage missed. It only reorders. Check first-stage recall at your candidate depth before anything else.`,
    `Reranking too few candidates. If you rerank the top 5 and keep 5, you have only shuffled them. Give the reranker a list several times longer than what you keep.`,
    `Ignoring the model's maximum input length. Long chunks are cut without warning, and the answer may sit in the lost part.`,
    `Treating raw reranker scores as percentages or reusing a cut-off from another model. Tune any threshold on your own labelled data.`,
    `Calling a 2 point gain on 30 questions a win. Count per-question wins and losses, and add questions until the picture is steady.`,
    `Reporting quality without latency and cost. A client decides on all three, so put them in the same table.`
  ],
  quiz: [
    { q: `Why is a cross-encoder slower than a bi-encoder when a question arrives?`, options: [`It stores a larger vector for each passage, so the index takes longer to scan`, `It must run the model once for every question and passage pair it scores`, `It has to rebuild the whole vector index every time a question comes in`, `It calls a language model to rewrite each passage before scoring it`], answer: 1, why: `A cross-encoder scores the question and passage together, so nothing can be computed ahead of time. Each pair needs its own model run.` },
    { q: `The first stage returns 50 candidates and the correct chunk is not among them. What can the reranker do about it?`, options: [`Fetch the missing chunk from the index, because it reads every document`, `Raise recall at 50, because reranking brings in new relevant candidates`, `Nothing, because it can only reorder the candidates it was given`, `Rewrite one candidate so that it contains the missing information`], answer: 2, why: `Reranking changes order, not membership. The candidate list from the first stage is the ceiling.` },
    { q: `For one question there is a single relevant chunk, and the system returns it at position 4. What is the reciprocal rank?`, options: [`0.25`, `0.40`, `0.75`, `4.00`], answer: 0, why: `Reciprocal rank is 1 divided by the position of the first relevant result: 1 / 4 = 0.25.` },
    { q: `What does nDCG measure that recall at k does not?`, options: [`How many of the relevant results were found within the top k`, `How long the search took to answer each of the questions`, `Whether the final answer is supported by the retrieved context`, `Whether the most useful results sit nearest the top of the list`], answer: 3, why: `Recall at k ignores order inside the top k. nDCG discounts gains by position, so it rewards placing the best results first.` },
    { q: `On 20 questions, hybrid plus rerank scores MRR 0.71 and hybrid alone scores 0.69. What is the soundest conclusion?`, options: [`The reranker is proven better and should go to production at once`, `The reranker is proven worse, since a gain under 5 points counts as a loss`, `Too close to call: add questions and count wins and losses per question`, `The metric is at fault, since MRR cannot be used to compare two systems`], answer: 2, why: `With 20 questions a single question can move MRR by more than 2 points. More questions and a per-question comparison are needed.` },
    { q: `Which statement about the number of candidates you rerank is correct?`, options: [`It has no effect on latency, because every pair is scored from cached vectors`, `Fewer always gives better quality, because the model is shown less noise`, `It has to equal the number of chunks you send to the language model`, `More can lift quality, but rerank time grows roughly in step with the count`], answer: 3, why: `Each extra candidate is one more model run. A longer list gives the reranker more chances to find the best chunk, at a latency cost.` }
  ],
  takeaways: [
    `A bi-encoder embeds question and passage separately. A cross-encoder reads them together, which is more accurate and much slower.`,
    `Retrieve many with fast search, rerank that short list, keep few.`,
    `A reranker reorders; it cannot add. First-stage recall is the ceiling.`,
    `Recall at k asks "was it found", MRR asks "how soon", nDCG asks "is the order good".`,
    `Compare pure vector, hybrid and hybrid plus rerank on the same labelled questions, with latency and cost in the same table.`,
    `Small gaps on small sets are noise. Count wins and losses per question and add questions.`
  ],
  interview: [
    { q: `Explain the difference between a bi-encoder and a cross-encoder.`, a: `<p>A bi-encoder encodes the question and each passage separately into vectors and compares them with a similarity measure. Passage vectors are computed once at indexing time, so search over millions of passages is fast. A cross-encoder takes the question and one passage as a single input, so the model can relate every question word to every passage word, and it outputs one relevance score. It is more accurate, but it needs a model run per pair at query time, so it is used only to rerank a short candidate list.</p>` },
    { q: `How do you decide how many candidates to rerank?`, a: `<p>I start from the latency budget and from first-stage recall. I measure recall of the first stage at several depths, for example 10, 30, 50 and 100, on the labelled set. The depth where recall flattens is the most the reranker can use. Then I time the reranker at that depth on the target hardware and check the 95th percentile against the budget. If it does not fit, I reduce the depth, shorten passages, use a smaller reranker or add a GPU, and re-measure quality.</p>` },
    { q: `Define recall at k, MRR and nDCG, and say when you would use each.`, a: `<p>Recall at k is the share of relevant items that appear in the top k; I use it to judge candidate generation. MRR is the mean over questions of 1 divided by the rank of the first relevant item; it suits cases where one good result is enough. nDCG sums graded gains discounted by the log of the position and divides by the ideal ordering's value; I use it when there are several relevant items with different usefulness and the order matters.</p>` },
    { q: `Your reranker improves MRR by two points on 40 questions. Would you ship it?`, a: `<p>Not on that evidence. On 40 questions two points is less than one question's worth of change. I would compare per question and count wins and losses, grow the test set, check that the gain holds across question types, and read the questions that got worse. I would also put the added latency and cost next to the gain. If the gain stays small, I would leave the reranker out and say why.</p>` }
  ],
  checklist: [
    `Measure first-stage recall at several depths before adding a reranker`,
    `Choose a reranker model after reading its card for languages, licence and maximum input length`,
    `Confirm with the client whether passages may be sent to a hosted rerank service`,
    `Set a latency budget and time the reranker on the hardware that will run it`,
    `Label a test set with the right chunk ids, and grades where usefulness differs`,
    `Run pure vector, hybrid and hybrid plus rerank on exactly the same questions`,
    `Report recall at k, MRR, nDCG, p95 latency and cost per 1,000 queries in one table`,
    `Count per-question wins and losses before claiming one design is better`,
    `Keep the plainest design in the report as the baseline`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-edge-retrieval: FDE Edge: "Make Our Documents Searchable"        */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-edge-retrieval'] = {
  hook: `"Make our documents searchable" is not a requirement. It is the start of a conversation, and you win that conversation with fifty real questions and a one-page table.`,
  intro: `<p>This is the <strong>FDE Edge</strong> lesson for the retrieval section. The earlier lessons gave you the parts: embeddings, vector databases, chunking, hybrid search, reranking and evaluation. This lesson is about the job a forward deployed engineer is really paid for: turning a vague request into a system the client can trust, and proving it with numbers.</p>
<p>A client rarely says "we need hybrid retrieval with a reranker and recall at 5 above 0.85". They say "make our documents searchable". Behind that sentence are a dozen open questions. Which documents? Searched by whom? What counts as a good answer? Who is allowed to see what?</p>
<p>You will learn a repeatable path. Ask a short set of questions. Collect 50 real questions with the source that answers each one. Build a plain <span class="term">baseline</span> (the simplest working version, used as the yardstick) in a day. Compare two or three designs on the same questions. Recommend one in a one-page memo that shows quality, latency and cost. And agree an <span class="term">acceptance threshold</span>: the number, fixed in advance, that the system must reach before go-live.</p>
<p>You will also learn the hardest conversation in this work: what to say when the search is fine and the documents are the problem.</p>`,
  realLife: {
    title: 'The builder and "build me a house"',
    body: `<p>Tell a good builder "build me a house" and she does not start pouring concrete. She asks how many people will live there, what the budget is, where the land is, and when you need to move in. Then she comes back with two or three plans, each with a price and a build time, and says which one she would pick and why. You choose with your eyes open. A bad builder starts digging and shows you the bill at the end.</p>
<p><strong>At a client site:</strong> the operations director of a logistics firm says "make our procedures and customs documents searchable for the dispatch team". There are tens of thousands of files on shared drives. The forward deployed engineer spends the first two days asking questions and sitting with dispatchers. She collects 50 questions they really ask, each with the document that answers it, confirmed by a senior dispatcher. A one-day baseline finds the right document in the top five for 33 of the 50. It also shows that 9 questions have no document at all: the knowledge lives in people's heads. She tests three designs, writes one page, and recommends the middle one. The director signs off a threshold, assigns an owner to write the 9 missing procedures, and the project has a finish line everyone can see.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Why the vague ask is dangerous</h4>
<p>If you start building straight away, you choose the documents, the users and the meaning of "good" by yourself. Weeks later the client says "that is not what we meant", and nobody can point to anything written down. The fix is cheap: ask first, and write the answers where both sides can see them.</p>
<h4>Six questions that shape the design</h4>
<table><thead><tr><th>Ask</th><th>Why it matters</th></tr></thead><tbody>
<tr><td><strong>Which documents?</strong> What kinds, how many, where do they live, who owns them, are any scanned?</td><td>Decides loading, text extraction, chunking and index size.</td></tr>
<tr><td><strong>Who searches?</strong> Which roles, how many people, on what device, typing codes or sentences?</td><td>Decides keyword versus meaning, speed needs and volume.</td></tr>
<tr><td><strong>What does a good answer look like?</strong> A link, a quoted paragraph, a written answer with sources?</td><td>Decides whether you need a language model at all, and how you will score it.</td></tr>
<tr><td><strong>Who may see what?</strong> Do access rules differ by team or region?</td><td>Search must never show a user a document they could not open themselves.</td></tr>
<tr><td><strong>How fresh?</strong> How often do documents change, and how soon must search reflect it?</td><td>Decides the update job and how old versions are removed.</td></tr>
<tr><td><strong>Which languages?</strong> In the documents and in the questions.</td><td>Decides the embedding model, the keyword rules and who can check answers.</td></tr>
</tbody></table>
<h4>Why numbers</h4>
<p>Without numbers, the project is judged by whoever tried it last and whatever they happened to type. With numbers, the project is judged against a list of questions the client chose and a target the client agreed. That protects the client from a system that only looks good in a demo. It protects you from a goal that keeps moving.</p>
<div class="callout tip">The two most valuable things you can produce in week one are not code. They are a list of 50 real questions with their sources, and a first measured result on them.</div>
<h4>Access comes first</h4>
<p>You work with client documents only with the client's permission and through their approved process: their accounts, their environments, their rules on where data may go. If you need access you do not have, you ask the owner. You never look for a way round a control.</p>
<p>Rules about who may see which document, and where data may be stored or sent, can have legal weight. Treat what you read here as general information, not legal advice, and confirm the specifics with the client's compliance team or counsel.</p>` },
    { name: 'Intermediate', body: `<h4>Collecting 50 real questions</h4>
<p>Good sources: the logs of the search they already have, support tickets, team chat channels (with permission), and an hour sitting next to people while they work. For each question, record:</p>
<ul>
<li>the question <strong>exactly as typed</strong>, spelling mistakes and codes included</li>
<li>who asks it (role, team)</li>
<li>the <strong>expected source</strong>: the document and section that answers it</li>
<li>a short correct answer, written or confirmed by a client expert</li>
<li>whether the documents can answer it at all</li>
</ul>
<p>Aim for a mix: easy lookups, exact codes and names, questions that need two documents, and some from each team and language. Fifty is enough to see large differences between designs, and small enough to collect in a few days. The expected source is what makes it valuable. With it you can score retrieval exactly, with no judge model: was the right document in the top five or not?</p>
<h4>A baseline in a day</h4>
<p>Build the plainest thing that works. Load the documents behind the 50 questions plus plenty of others, so finding the right one is not trivially easy. Use fixed-size chunks, one embedding model, vector search for the top five, and one simple prompt. Run the 50 questions. Record how often the right source is in the top five, how many answers the expert marks correct, the slowest typical response, and the cost of the run.</p>
<p>The baseline will not be good. That is fine. It gives you a first honest number, it exposes data problems early, and it shows the client real progress in the first week.</p>
<h4>Comparing two or three designs</h4>
<p>Change one thing at a time and re-run the same questions. A common set is: A, vector only; B, hybrid; C, hybrid with a reranker. Measure each on the same three axes.</p>
<table><thead><tr><th>Axis</th><th>What to report</th></tr></thead><tbody>
<tr><td>Quality</td><td>Right source in top 5 (recall at 5), and share of answers grounded and correct</td></tr>
<tr><td>Latency</td><td>95th percentile response time, measured in the client's environment</td></tr>
<tr><td>Cost</td><td>Cost per 1,000 queries at expected volume, plus one-off indexing and monthly running cost</td></tr>
</tbody></table>
<h4>The one-page memo</h4>
<p>One page, readable in three minutes by someone who is not an engineer: what was asked, what you tested, the results table, your recommendation and why, what it costs, the risks, and what you need from the client. A template is in the code tab.</p>
<div class="callout warn">Recommend the cheapest design that meets the agreed threshold, and show the stronger one as an option with its price. "Highest score" is not the same as "right choice".</div>` },
    { name: 'Expert', body: `<h4>When the data is the problem</h4>
<p>Often the search is working and the documents are failing it. Signs to look for in your results:</p>
<ul>
<li>questions for which <strong>no document</strong> holds the answer</li>
<li>two versions of a policy that <strong>contradict</strong> each other, both live</li>
<li>scanned pages or tables stored as pictures, with <strong>no text</strong> to search</li>
<li>duplicates, drafts and outdated files mixed in with current ones</li>
<li>nobody who can say which version is right</li>
</ul>
<p>What to say: facts, counts and examples, with no blame. "For 9 of the 50 questions we found no document that contains the answer. Here they are. No search design can return a document that does not exist." Then offer choices with a cost on each: write the missing content, add a text-recognition step for scans, retire old versions, or declare a topic out of scope and have the system say "not found". Ask for a named owner on the client side. Data problems are the client's to decide and yours to make visible.</p>
<div class="callout idea">Never quietly drop hard questions from the test set to lift the score. Keep them, label them "no source", and report them as their own line.</div>
<h4>Setting the acceptance threshold</h4>
<p>Agree this in writing, before the comparison run:</p>
<ol>
<li><strong>Which measure:</strong> for example, right source in the top 5, and share of answers a reviewer marks grounded.</li>
<li><strong>On which questions:</strong> the agreed test set, plus a few the client holds back and you have never seen.</li>
<li><strong>What number:</strong> start from the baseline, from how well people do today with the current tools, and from what a wrong answer costs in this job.</li>
<li><strong>Who signs:</strong> one named person on the client side.</li>
<li><strong>What happens to misses:</strong> how "not found" counts, and how failures are reviewed after go-live.</li>
</ol>
<p>Never promise 100%. A claims handler checking a policy can accept an occasional "not found". A wrong dosage in a hospital cannot be accepted at all, so that use needs a human check whatever the score.</p>
<h4>Traps at this stage</h4>
<ul>
<li><strong>Tuning to the 50.</strong> After many rounds your design fits those questions. The held-back set tells you if it generalises.</li>
<li><strong>One team's questions.</strong> A set written by one team hides the needs of the others.</li>
<li><strong>Permissions untested.</strong> Run test questions as users with different roles, and confirm restricted documents do not appear.</li>
<li><strong>Demo volume.</strong> Cost and latency at ten users say little about a thousand. Estimate at real volume.</li>
</ul>
<h4>In front of the client</h4>
<p>Bring one page and the table. Open with their goal in their words, then the number: "On your 50 questions, the design we recommend finds the right document in the top five 80% of the time, against 66% for the simplest version." Expect three questions. "Why not the best-scoring one?" Show its extra cost and delay and let them choose. "Why not 100%?" Show the misses, split into search misses and missing documents. "How do we know it will stay this good?" Offer a scheduled re-run of the same test set and a report each month. Leave with three things agreed: the design, the threshold, and who owns the data gaps.</p>` }
  ],
  flow: {
    title: 'From a vague ask to a signed-off design',
    steps: [
      { title: 'Ask the six questions', desc: 'Documents, users, good answer, permissions, freshness, languages. Write the answers down and share them.' },
      { title: 'Collect 50 questions', desc: 'Real questions as typed, each with its expected source and a short correct answer from a client expert.' },
      { title: 'Baseline in a day', desc: 'Build the plainest pipeline, run the 50 questions, and record quality, latency and cost.' },
      { title: 'Agree the threshold', desc: 'Fix the measure, the number and the person who signs, before comparing designs.' },
      { title: 'Compare designs', desc: 'Run two or three designs on the same questions, changing one thing at a time.' },
      { title: 'Name the data gaps', desc: 'List questions with no source, conflicting versions and unreadable scans, with counts and examples.' },
      { title: 'Write the memo', desc: 'One page: the table, the recommendation, the cost, the risks and what you need from the client.' },
      { title: 'Decide and re-test', desc: 'The client picks a design and owners for the gaps. The same test set is re-run on a schedule.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Print the design comparison table from eval results (pure Python, runs as is)', code: `# Turn evaluation results into the table that goes in the recommendation memo.
# The numbers below are made-up examples. Yours come from your own eval run.

THRESHOLDS = {            # agreed with the client BEFORE the comparison run
    "recall_at_5": 0.85,      # at least this
    "faithfulness": 0.90,     # at least this
    "p95_latency_s": 3.0,     # at most this
}

DESIGNS = [
    {"name": "A: vector only", "recall_at_5": 0.72, "faithfulness": 0.88,
     "p95_latency_s": 1.4, "cost_per_1k_queries": 4.0},
    {"name": "B: hybrid (BM25 + vector)", "recall_at_5": 0.86, "faithfulness": 0.91,
     "p95_latency_s": 1.6, "cost_per_1k_queries": 4.2},
    {"name": "C: hybrid + reranker", "recall_at_5": 0.93, "faithfulness": 0.94,
     "p95_latency_s": 2.3, "cost_per_1k_queries": 6.5},
]

def passes(design: dict) -> bool:
    return (design["recall_at_5"] >= THRESHOLDS["recall_at_5"]
            and design["faithfulness"] >= THRESHOLDS["faithfulness"]
            and design["p95_latency_s"] <= THRESHOLDS["p95_latency_s"])

header = f"{'design':<28}{'recall@5':>9}{'faithful':>9}{'p95 (s)':>9}{'cost/1k':>9}{'pass':>6}"
print(header)
print("-" * len(header))
for d in DESIGNS:
    print(f"{d['name']:<28}{d['recall_at_5']:>9.2f}{d['faithfulness']:>9.2f}"
          f"{d['p95_latency_s']:>9.1f}{d['cost_per_1k_queries']:>9.2f}"
          f"{'yes' if passes(d) else 'NO':>6}")

# Recommend the CHEAPEST design that meets every threshold, not the highest score.
passing = [d for d in DESIGNS if passes(d)]
if passing:
    pick = min(passing, key=lambda d: d["cost_per_1k_queries"])
    print("\\nRecommend:", pick["name"])
    best = max(passing, key=lambda d: d["recall_at_5"])
    if best is not pick:
        extra = best["cost_per_1k_queries"] - pick["cost_per_1k_queries"]
        gain = best["recall_at_5"] - pick["recall_at_5"]
        print(f"Option: {best['name']} adds {gain:.2f} recall for {extra:.2f} more per 1k queries")
else:
    print("\\nNo design meets the thresholds. Report the gap; do not ship quietly.")

# Prints:
# design                       recall@5 faithful  p95 (s)  cost/1k  pass
# ----------------------------------------------------------------------
# A: vector only                   0.72     0.88      1.4     4.00    NO
# B: hybrid (BM25 + vector)        0.86     0.91      1.6     4.20   yes
# C: hybrid + reranker             0.93     0.94      2.3     6.50   yes
#
# Recommend: B: hybrid (BM25 + vector)
# Option: C: hybrid + reranker adds 0.07 recall for 2.30 more per 1k queries` },
    { lang: 'json', title: 'Two rows of the question set, with expected sources', code: `[
  {
    "id": "Q-014",
    "question": "whats the cut off for same day dispatch to zone 3",
    "asked_by": "dispatcher, night shift",
    "language": "en",
    "expected_sources": ["dispatch-procedures.pdf#section-4.2"],
    "good_answer": "Orders for zone 3 must be released by 14:00 for same-day dispatch.",
    "answerable": true,
    "confirmed_by": "senior dispatcher",
    "tags": ["lookup", "cut-off times"]
  },
  {
    "id": "Q-031",
    "question": "who approves a customs hold release over the weekend",
    "asked_by": "customs clerk",
    "language": "en",
    "expected_sources": [],
    "good_answer": "Not documented. Today staff phone the duty manager.",
    "answerable": false,
    "confirmed_by": "senior dispatcher",
    "tags": ["no source", "data gap"]
  }
]` },
    { lang: 'text', title: 'One-page recommendation memo (template)', code: `RECOMMENDATION: DOCUMENT SEARCH FOR [TEAM]
Date: [date]     Prepared by: [name]     For decision by: [client owner]

1. WHAT YOU ASKED FOR
   [One sentence in the client's own words.]
   Scope agreed: [which documents] for [which users], answers as [link / quote / written answer with sources].

2. HOW WE TESTED
   [N] real questions collected from [teams], each with the expected source,
   confirmed by [client expert]. Every design ran on the same questions.

3. RESULTS
   Design                  Right source in top 5   Grounded answers   p95 response   Cost per 1,000
   A: [plainest]           [..]                    [..]               [..]           [..]
   B: [..]                 [..]                    [..]               [..]           [..]
   C: [..]                 [..]                    [..]               [..]           [..]
   Agreed threshold        [..]                    [..]               [..]           n/a

4. RECOMMENDATION
   We recommend design [X] because [one or two plain reasons].
   Design [Y] scores higher by [..] and costs [..] more and is [..] slower. It is available as an option.

5. COST
   One-off: [indexing, setup].   Monthly at [expected volume]: [amount].   What changes it: [volume, model prices].

6. WHAT THE NUMBERS DO NOT COVER
   - [K] of [N] questions have no document that answers them (list attached).
   - [Conflicting versions / scanned files without text / other data issues, with counts.]
   - [Languages or teams not yet in the test set.]

7. WHAT WE NEED FROM YOU
   - Decision on the design: [X] or [Y].
   - Sign-off on the acceptance threshold: [measure and number], owner: [name].
   - An owner for the data gaps in section 6: [name].

8. NEXT STEP
   [What happens next and by when.] The same test set will be re-run [how often] and reported to [whom].` }
  ],
  pitfalls: [
    `Starting to build before asking which documents, which users and what a good answer is. Write the answers down and get the client to confirm them.`,
    `Writing the test questions yourself. Collect them from logs and from the people who do the job, exactly as typed, and have an expert confirm the sources.`,
    `Skipping the baseline. Without the plainest design in the table, nobody can see what the extra parts and extra cost bought.`,
    `Reporting quality alone. A client decides on quality, latency and cost together, so all three belong in one table.`,
    `Dropping questions that have no source document to make the score look better. Keep them, label them, and report them as a data gap with an owner.`,
    `Agreeing the pass mark after seeing the results. Fix the measure, the number and the signer before the comparison run.`
  ],
  quiz: [
    { q: `A client says "make our documents searchable". What is the best first move?`, options: [`Index every file you can reach, so that nothing is missed later on`, `Ask which documents, which users, and what a good answer looks like`, `Choose the vector database, since that choice shapes everything else`, `Build a polished demo on public data to win their confidence early`], answer: 1, why: `The request hides the choices that shape the whole design. Asking first prevents weeks of work on the wrong documents, users or definition of good.` },
    { q: `Why record the expected source document for every test question?`, options: [`So the model can be handed the source directly and skip the search step`, `So the questions can be reused as worked examples inside the prompt`, `So retrieval can be scored exactly: was the right document found or not`, `So documents that nobody asked about can be removed from the client's drives`], answer: 2, why: `With the expected source you can check retrieval by id, with no judge model. It also separates search failures from answer-writing failures.` },
    { q: `What is the main purpose of a one-day baseline?`, options: [`To prove the simplest design is good enough to go live that same week`, `To settle the final architecture before any questions have been collected`, `To show the client a finished product so that the scope can be closed`, `To get a first honest number that every later design then has to beat`], answer: 3, why: `The baseline is a yardstick. It also exposes data problems early and shows what each added part is worth.` },
    { q: `Your run shows that 12 of 50 questions have no document containing the answer. What should you do?`, options: [`Remove those 12 from the test set so the score reflects the system fairly`, `Let the model answer them from general knowledge so they still pass`, `Report them with the list, and offer options such as adding the content`, `Keep tuning retrieval until those questions begin to return an answer`], answer: 2, why: `No search can return a document that does not exist. Make the gap visible with counts and examples, and let the client decide how to close it.` },
    { q: `Designs B and C both meet the agreed thresholds. C scores higher, costs more and is slower. What is the soundest recommendation?`, options: [`Always recommend the top scorer, because quality is all that clients value`, `Recommend B, and present C as an option with its extra cost and delay`, `Recommend neither until one design wins on quality, speed and cost at once`, `Average the numbers of B and C and present that as the expected result`], answer: 1, why: `Both meet the bar the client set. The cheaper one is the default, and the client can choose to pay for more quality with the trade-off in view.` },
    { q: `When should the acceptance threshold be agreed?`, options: [`After the run, set just under whatever the best design managed to score`, `Before the comparison run, in writing, with a named client owner`, `At go-live, once real users have reported their first few problems`, `Never in writing, because a fixed number limits later negotiation`], answer: 1, why: `A target set after seeing results is not a target. Agreeing it first, with a named signer, gives the project a clear finish line.` }
  ],
  takeaways: [
    `"Make it searchable" hides six questions: documents, users, good answer, permissions, freshness, languages.`,
    `Fifty real questions with expected sources are worth more than any amount of early code.`,
    `Build the plainest baseline in a day. It is the yardstick and an early warning for data problems.`,
    `Compare two or three designs on the same questions, on quality, latency and cost together.`,
    `Recommend the cheapest design that meets the agreed threshold, and show the stronger option with its price.`,
    `When the data is the problem, say so with counts and examples, offer options, and ask for an owner.`
  ],
  interview: [
    { q: `A client asks you to "make our documents searchable". Walk me through your first week.`, a: `<p>Days one and two: scoping. I ask which documents, who searches, what a good answer looks like, who may see what, how fresh results must be and which languages are involved, and I write the answers down for the client to confirm. I arrange access through their approved process. In parallel I collect about 50 real questions from logs and from users, each with the expected source confirmed by a client expert. Day three or four: a plain baseline, vector search over fixed chunks, run on those questions, with quality, latency and cost recorded. End of week: the baseline numbers, a list of data gaps found, and a proposed threshold and two or three designs to compare next.</p>` },
    { q: `How do you choose between a design that scores higher and one that is cheaper and faster?`, a: `<p>I do not choose for the client. I agree an acceptance threshold with them before comparing. Then I recommend the cheapest design that meets it, and I show the stronger design as an option with its extra cost and latency stated plainly. If the cost of a wrong answer in their work is high, the stronger design may be worth it, and that is their decision to make with the numbers in front of them.</p>` },
    { q: `Evaluation shows many questions cannot be answered from the documents. How do you handle it with the client?`, a: `<p>I separate the failures into search misses and missing or broken content, with counts and the actual questions. I present it without blame: "for these 9 questions no document contains the answer". I offer options with a cost on each: write the content, add text recognition for scans, retire conflicting versions, or mark the topic out of scope and return "not found". I ask for a named owner for the data work, and I keep those questions in the test set as their own line so progress is visible.</p>` },
    { q: `How would you set an acceptance threshold for a retrieval system?`, a: `<p>Together with the client, in writing, before the comparison run. We pick the measure, such as right source in the top five and share of grounded answers, the test set including some held-back questions, the number, and the person who signs. The number comes from the baseline, from how well staff do today with existing tools, and from the cost of a wrong answer. I never promise 100%, I agree how "not found" is counted, and for high-risk uses I recommend a human check whatever the score.</p>` }
  ],
  checklist: [
    `Ask the six scoping questions and send the written answers to the client to confirm`,
    `Request document access through the client's approved process before touching any data`,
    `Collect 50 real questions as typed, each with its expected source and a short correct answer`,
    `Ask a client expert to confirm every expected source and answer`,
    `Build the plainest baseline and record its quality, latency and cost within the first week`,
    `Agree the acceptance threshold and its signer in writing before comparing designs`,
    `Run two or three designs on the same questions, changing one thing at a time`,
    `List the data gaps with counts and examples, and ask for a named owner`,
    `Write the one-page memo with the table, the recommendation, the cost and the risks`,
    `Schedule a regular re-run of the test set after go-live`
  ]
};
