// NexLearn content — Forward Deployed Engineering, Section: Retrieval Systems & Vector Intelligence (part 3a)
// Topics: fde-embeddings, fde-vector-dbs, fde-chunking, fde-langchain-lcel, fde-rag-pipeline
window.CONTENT = window.CONTENT || {};

/* ------------------------------------------------------------------ */
/* fde-embeddings — Embeddings & Cosine Similarity                     */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-embeddings'] = {
  hook: `A computer cannot read. But it can measure the angle between two arrows, and that turns out to be enough to search by meaning.`,
  intro: `<p>An <span class="term">embedding</span> is a list of numbers that stands for the meaning of a piece of text. A program called an <span class="term">embedding model</span> reads the text and gives back the list. Two texts that mean almost the same thing get lists that are almost the same. Two texts about different things get very different lists.</p>
<p>Why does this matter? Because once meaning is a list of numbers, a computer can compare meanings with simple maths. "My car hit a deer" and "collision with an animal" share no important word, so a keyword search finds nothing. Their embeddings are close, so an embedding search finds the match. This is called <span class="term">semantic search</span>: search by meaning, not by exact words.</p>
<p>Every retrieval system you will build at a client site starts here. In this lesson you learn what an embedding really is, how to compare two of them by hand with <span class="term">cosine similarity</span>, and how to choose between a hosted model (you call an API) and an open model (you run it yourself). You also learn the small details that quietly break real projects: vector size, normalisation, query prefixes, languages, batching and caching.</p>`,
  realLife: {
    title: 'Every sentence gets a map pin',
    body: `<p><strong>The analogy.</strong> Think of a huge map of a city. Every shop has a pin with two numbers: how far east and how far north. Bakeries tend to sit near other bakeries, and car garages near other garages. If you stand on the pin of one bakery and ask "what is closest to me?", you find more bakeries, even if their names have nothing in common. An embedding is a map pin for a sentence. The map just has hundreds of directions instead of two, and things that mean the same sit close together.</p>
<p><strong>At a client site.</strong> You are placed with an insurer. Claims handlers search the policy handbook all day. A handler types "customer hit a deer on the motorway". The old keyword search returns nothing, because the handbook says "collision with an animal on a public road". The handler gives up and phones a senior colleague, forty times a day across the team. You embed every paragraph of the handbook once, embed each search as it is typed, and return the closest paragraphs. The same search now lands on the right clause. Before you build it, the client's security lead asks one question: "Does the handbook text leave our network?" Your choice of embedding model decides the answer, so you need to know the options.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>From text to a list of numbers</h4>
<p>You give an embedding model a piece of text. It gives back a fixed-size list of decimal numbers, for example 384 or 1,536 of them. That list is called a <span class="term">vector</span>. The count of numbers is called the <span class="term">dimension</span>. The same model always returns the same dimension, whether the text is one word or one page.</p>
<p>No single number in the list has a name like "is about animals". The meaning is spread across all of them. You never read the numbers yourself. You only compare one list with another.</p>
<h4>Meaning as direction</h4>
<p>Picture each vector as an arrow that starts at the centre of a room and points somewhere. Texts with similar meaning point in almost the same direction. Texts about unrelated things point in very different directions. So the question "do these two texts mean the same?" becomes "how small is the angle between the two arrows?".</p>
<h4>Cosine similarity by hand</h4>
<p><span class="term">Cosine similarity</span> is one number that measures that angle. Let us work it out for two tiny vectors, A = [3, 4] and B = [4, 3].</p>
<ol>
<li><strong>Dot product:</strong> multiply matching numbers and add them up. 3 x 4 + 4 x 3 = 24.</li>
<li><strong>Length of each arrow:</strong> square each number, add, take the square root. For A: 9 + 16 = 25, and the root of 25 is 5. B is also 5.</li>
<li><strong>Divide:</strong> dot product divided by (length of A x length of B). 24 / (5 x 5) = 0.96.</li>
</ol>
<p>A score of 0.96 means the arrows point in nearly the same direction.</p>
<table><thead><tr><th>Cosine score</th><th>Picture</th><th>Meaning</th></tr></thead><tbody>
<tr><td>1.0</td><td>Arrows on top of each other</td><td>Same meaning</td></tr>
<tr><td>Around 0</td><td>Arrows at a right angle</td><td>Unrelated</td></tr>
<tr><td>-1.0</td><td>Arrows pointing opposite ways</td><td>Rare with text models</td></tr>
</tbody></table>
<div class="callout tip">Cosine looks only at direction, never at length. [3, 4] and [30, 40] score exactly 1.0. That is what you want: a long document and a short one about the same topic should still match.</div>
<h4>Search is "find the closest arrows"</h4>
<p>To search, you embed every document once and keep the vectors. When a question arrives you embed it too, score it against every stored vector, and return the few with the highest scores. Those few are called the <span class="term">top-k</span>, where k is how many you keep (often 3 to 10).</p>
<h4>Two ways to get embeddings</h4>
<ul>
<li><strong>Hosted model:</strong> you send text to a company's API over the internet and get vectors back. Example: the OpenAI <code>text-embedding-3</code> family.</li>
<li><strong>Open model run locally:</strong> you download the model and run it on your own machine. Examples: models used through the <code>sentence-transformers</code> library, such as the <code>bge</code> family.</li>
</ul>
<div class="callout idea"><strong>Coming from C#?</strong> A vector is just a <code>float[]</code>. A Python list such as <code>[0.1, 0.2]</code> plays the role of <code>List&lt;float&gt;</code>, and <code>sum(x * y for x, y in zip(a, b))</code> is what you would write with LINQ as <code>a.Zip(b, (x, y) =&gt; x * y).Sum()</code>.</div>` },
    { name: 'Intermediate', body: `<h4>Hosted versus local</h4>
<table><thead><tr><th></th><th>Hosted (API)</th><th>Open model, run locally</th></tr></thead><tbody>
<tr><td>Examples</td><td>OpenAI <code>text-embedding-3-small</code> and <code>-large</code></td><td><code>sentence-transformers</code> models, the <code>bge</code> family</td></tr>
<tr><td>Setup</td><td>An API key and one call</td><td>Download the model, run it on CPU or GPU</td></tr>
<tr><td>Cost</td><td>Pay per token sent</td><td>Pay for your own hardware and upkeep</td></tr>
<tr><td>Privacy</td><td>Text leaves your network</td><td>Text stays on your machines</td></tr>
<tr><td>Speed</td><td>Adds a network round trip</td><td>No network hop; speed depends on your hardware</td></tr>
</tbody></table>
<h4>Dimensions and shortening them</h4>
<p>By default <code>text-embedding-3-small</code> returns 1,536 numbers and <code>text-embedding-3-large</code> returns 3,072. Small local models often return 384. More numbers can hold finer shades of meaning, but every vector costs more memory and every comparison takes longer.</p>
<p>The text-embedding-3 models accept a <code>dimensions</code> setting, so you can ask for shorter vectors (for example 512) and trade a little quality for a lot less storage. Not every model allows this. Check the model's documentation before you cut anything.</p>
<h4>Normalisation</h4>
<p>To <span class="term">normalise</span> a vector is to scale it so its length is exactly 1. The direction stays the same. For normalised vectors the dot product alone equals the cosine, so search is one multiply-and-add per number with no division. OpenAI embeddings come back already normalised. With <code>sentence-transformers</code> you ask for it with <code>normalize_embeddings=True</code>.</p>
<h4>Query and document prefixes</h4>
<p>Some open models were trained with a short label in front of the text, and they expect the same label when you use them. For example, the English <code>bge</code> v1.5 models recommend an instruction sentence in front of short search queries (not in front of documents), and the E5 family expects <code>query: </code> or <code>passage: </code> in front of every text. The exact wording is on the <span class="term">model card</span>, which is the model's own documentation page.</p>
<div class="callout warn">A missing prefix does not raise an error. Search still returns results, just worse ones. Read the model card first, and write the prefix rule next to the model name in your code.</div>
<h4>Multilingual text</h4>
<p>Some models were trained mostly on English. Others, such as <code>bge-m3</code> and the multilingual E5 models, place many languages on the same map, so a German question can find an English document. If the client's documents or users are not all English, choose a multilingual model and test in each language.</p>
<h4>Batching and caching</h4>
<ul>
<li><strong>Batch:</strong> send many texts in one call instead of one call per text. It is far faster and avoids rate limits. Hosted APIs cap how much fits in one request, so send groups of, say, 100.</li>
<li><strong>Cache:</strong> store each vector under a key built from the model name plus a hash of the text. When you run the job again, only new or changed text is embedded. You save money and hours.</li>
</ul>
<h4>How to choose</h4>
<p>Judge every candidate on four things: <strong>quality</strong> on the client's own questions, <strong>cost</strong> for the whole document set and for daily queries, <strong>privacy</strong> (may this text leave the network?), and <strong>latency</strong> (how long a user waits for the query to be embedded). Privacy often decides first. Quality on public leaderboards such as MTEB is only a starting hint.</p>` },
    { name: 'Expert', body: `<h4>Why shortening works on some models</h4>
<p>Models that support shortening were trained with a method often called <span class="term">Matryoshka representation learning</span>, named after the Russian nesting dolls. Training rewards the model for packing the most important meaning into the first numbers, so the first 256 numbers form a usable small embedding on their own. If you cut such a vector yourself, you must normalise the shorter vector again, because its length is no longer 1. Cutting a vector from a model that was not trained this way throws away meaning at random.</p>
<h4>The storage sum</h4>
<p>Each number is normally a 4-byte float. One million chunks at 1,536 dimensions need about 1,000,000 x 1,536 x 4 bytes, roughly 6 GB, before any index overhead. At 256 dimensions it is about 1 GB. This sum decides how much memory the search server needs, so do it before you pick a dimension.</p>
<h4>Cosine, dot product and distance</h4>
<p>For normalised vectors, cosine similarity, dot product and Euclidean (straight-line) distance all rank results in the same order. They differ only for vectors that are not normalised, where dot product also rewards length. Pick the measure the model card names, and set the same measure in your vector store.</p>
<h4>Scores are not probabilities</h4>
<p>A cosine of 0.8 does not mean "80% relevant". Each model uses its own range: with some models nearly every pair of texts scores above 0.6. A cut-off such as "ignore anything below 0.75" must be tuned on real data for one model and tuned again if the model changes.</p>
<h4>Failure modes to plan for</h4>
<ul>
<li><strong>Mixed models.</strong> Vectors from two different models live on two different maps. Comparing them gives nonsense, with no error. Store the model name and dimension next to the index and check them at start-up.</li>
<li><strong>Model upgrade.</strong> Changing the model means embedding every document again. Budget the time and money for it, and build the new index beside the old one before you switch.</li>
<li><strong>Silent truncation.</strong> Every model has a maximum input length. Longer text may be cut off without warning, so the end of a long document is never embedded. Split long text into chunks first.</li>
<li><strong>Exact codes.</strong> Embeddings are weak on part numbers, account ids and rare product names. Pair them with keyword search for those.</li>
<li><strong>Domain language.</strong> A general model may place "discharge" (hospital) near "discharge" (battery). Test with the client's real vocabulary.</li>
</ul>
<div class="callout warn">Sending text to a hosted embedding API is sending client data to a third party. It needs the client's approval through their normal process, the same as any other data transfer.</div>
<h4>In front of the client</h4>
<p>Expect three questions. "Why not keep our keyword search?" "Does our data leave our network?" "Why this model?" Do not answer with a leaderboard. Bring a test set of 30 to 50 real questions from their own users, each with the paragraph that should be found, and show the <span class="term">hit rate</span> (how often the right paragraph is in the top results) for keyword search and for two or three models side by side. Add three numbers: the one-off cost to embed their documents, the storage size at the chosen dimension, and the extra milliseconds per query. Bring a one-page data-flow sketch that shows exactly where text travels. A measured table on their data ends the debate faster than any opinion.</p>` }
  ],
  flow: {
    title: 'From a sentence to its nearest neighbours',
    steps: [
      { title: 'Prepare the text', desc: 'Clean the text and split long documents into chunks that fit inside the model input limit.' },
      { title: 'Embed the documents', desc: 'Send chunks to the embedding model in batches. Each chunk comes back as one vector of fixed size.' },
      { title: 'Normalise', desc: 'Scale every vector to length 1 (or confirm the model already did), so dot product equals cosine.' },
      { title: 'Store', desc: 'Save each vector with its id, the original text and the model name. Cache by a hash of model plus text.' },
      { title: 'Embed the query', desc: 'Embed the user question with the same model and the query prefix if the model card asks for one.' },
      { title: 'Score', desc: 'Compute cosine similarity between the query vector and the stored vectors.' },
      { title: 'Return top-k', desc: 'Sort by score and hand back the k best chunks, with their scores and sources.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Cosine similarity and top-k in pure Python (runs as is)', code: `import math

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def length(a):
    return math.sqrt(dot(a, a))

def cosine(a, b):
    """1.0 = same direction, 0.0 = unrelated, -1.0 = opposite."""
    la, lb = length(a), length(b)
    if la == 0 or lb == 0:
        return 0.0                      # a zero vector has no direction
    return dot(a, b) / (la * lb)

def normalise(a):
    """Scale a vector to length 1. After this, dot product == cosine."""
    n = length(a)
    return [x / n for x in a] if n else list(a)

def top_k(query, docs, k=2):
    """Score every document against the query and keep the k best."""
    scored = [(cosine(query, vec), text) for text, vec in docs.items()]
    scored.sort(reverse=True)
    return scored[:k]

# Toy embeddings with 3 numbers: [pets, money, weather].
# Real embeddings have hundreds of numbers, and no single number has a name.
docs = {
    "My dog loves the park":  [0.9, 0.1, 0.3],
    "Cat food is on sale":    [0.7, 0.6, 0.0],
    "Interest rates went up": [0.0, 1.0, 0.1],
    "It will rain tomorrow":  [0.1, 0.0, 0.9],
}
query = [0.8, 0.2, 0.1]                 # pretend this is "toys for my puppy"

print(round(cosine([3, 4], [4, 3]), 2))     # the by-hand example -> 0.96
print(round(cosine([3, 4], [30, 40]), 2))   # same direction, 10x longer -> 1.0
print(round(cosine([1, 0], [0, 1]), 2))     # right angle, unrelated -> 0.0

for score, text in top_k(query, docs, k=2):
    print(round(score, 3), text)
# 0.972 My dog loves the park
# 0.888 Cat food is on sale

a, b = normalise([3, 4]), normalise([4, 3])
print(round(dot(a, b), 2))                  # 0.96 again: no division needed` },
    { lang: 'python', title: 'Hosted embeddings: OpenAI call with batching and a cache', code: `# pip install openai
import hashlib
import json
import os
from openai import OpenAI

EMBED_MODEL = "text-embedding-3-small"   # check the provider's docs for current model names
DIMS = 512                               # optional shorter vectors (text-embedding-3 models)
client = OpenAI()                        # reads OPENAI_API_KEY from the environment

# A JSON file is fine for a demo. In a real project use SQLite or Redis.
CACHE_FILE = "embed_cache.json"
cache = {}
if os.path.exists(CACHE_FILE):
    with open(CACHE_FILE, encoding="utf-8") as f:
        cache = json.load(f)

def cache_key(text):
    # Model and size are part of the key: change either and old vectors are not reused.
    raw = EMBED_MODEL + "|" + str(DIMS) + "|" + text
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()

def embed_texts(texts, batch_size=100):
    """Embed a list of texts. Only texts we have not seen before are sent to the API."""
    missing = [t for t in dict.fromkeys(texts) if cache_key(t) not in cache]
    for start in range(0, len(missing), batch_size):
        batch = missing[start:start + batch_size]
        resp = client.embeddings.create(model=EMBED_MODEL, input=batch, dimensions=DIMS)
        for text, item in zip(batch, resp.data):     # results come back in input order
            cache[cache_key(text)] = item.embedding
        print("tokens billed:", resp.usage.total_tokens)
    with open(CACHE_FILE, "w", encoding="utf-8") as f:
        json.dump(cache, f)
    return [cache[cache_key(t)] for t in texts]

vectors = embed_texts([
    "Collision with an animal on a public road is covered.",
    "Windscreen repair has no excess payment.",
])
print(len(vectors), len(vectors[0]))     # 2 512
# Run the script a second time: nothing is sent, nothing is billed.` },
    { lang: 'python', title: 'Local embeddings: sentence-transformers with a bge model', code: `# pip install sentence-transformers
# The model is downloaded once, then it runs on your own machine. No text leaves it.
from sentence_transformers import SentenceTransformer

MODEL_NAME = "BAAI/bge-small-en-v1.5"    # small English model; read its model card
model = SentenceTransformer(MODEL_NAME)

docs = [
    "Collision with an animal on a public road is covered.",
    "Windscreen repair has no excess payment.",
    "Theft must be reported to the police within 24 hours.",
]

# This model family recommends an instruction in front of short search QUERIES only.
# Documents get no prefix. Other models have other rules: always check the model card.
QUERY_PREFIX = "Represent this sentence for searching relevant passages: "

# encode() takes a list, works in batches, and returns a numpy array.
# normalize_embeddings=True scales every vector to length 1.
doc_vecs = model.encode(docs, batch_size=32, normalize_embeddings=True)
query_vecs = model.encode([QUERY_PREFIX + "my car hit a deer"], normalize_embeddings=True)

print(doc_vecs.shape)                    # (3, 384): 3 documents, 384 numbers each

# Vectors are normalised, so a dot product is the cosine similarity.
# The @ operator multiplies the 3x384 matrix by the 384-number query vector.
scores = doc_vecs @ query_vecs[0]
best = int(scores.argmax())
print(docs[best], round(float(scores[best]), 3))

# Coming from C#? doc_vecs is like a float[3, 384] array, and
# doc_vecs @ q is the loop "for each row: sum(row[i] * q[i])" done in fast native code.` }
  ],
  pitfalls: [
    `Embedding documents with one model and queries with another. The vectors live on different maps and the results are nonsense with no error. Store the model name with the index and check it at start-up.`,
    `Skipping the query or document prefix a model expects. Nothing fails; quality just drops. Read the model card and keep the prefix rule in code next to the model name.`,
    `Treating a cosine score as a percentage. Score ranges differ from model to model, so tune any cut-off on real data and tune it again after a model change.`,
    `Embedding text longer than the model's input limit. The extra text can be cut off silently. Split long documents into chunks before embedding.`,
    `Calling the API once per text inside a loop. It is slow and hits rate limits. Send batches, and cache results so a second run costs nothing.`,
    `Sending client text to a hosted API before anyone approved it. Agree the data path with the client's security team first, or use a local model.`
  ],
  quiz: [
    { q: 'Two vectors point in exactly the same direction, but one is ten times longer. What is their cosine similarity?', options: ['1.0, because cosine only looks at direction', '0.1, because one is a tenth of the other one', '10, because the lengths are multiplied in', '0.0, because the lengths do not match up'], answer: 0, why: 'Cosine divides by both lengths, so length cancels out. Same direction always gives 1.0.' },
    { q: 'You embedded two million chunks with model A. The team now wants to embed user queries with a newer model B. What has to happen?', options: ['Nothing, as long as both models return vectors of the same size', 'Every chunk must be embedded again with model B first', 'The old vectors only need to be normalised one more time', 'Model B vectors must be shortened to match model A'], answer: 1, why: 'Each model has its own map of meaning. Query and document vectors must come from the same model, so all chunks are embedded again.' },
    { q: 'A model card says search queries need a fixed prefix. Your code forgets it. What is the most likely result?', options: ['The model raises an error on the very first query', 'The vectors come back with the wrong dimension', 'Search runs, but the ranking is quietly worse', 'Only very long queries are affected by the gap'], answer: 2, why: 'The model still returns a valid vector, so nothing fails. It was trained with the prefix, so without it the matches are weaker.' },
    { q: 'A hospital forbids sending patient notes to any outside service. Which embedding setup fits that rule?', options: ['A hosted API, with vectors shortened to 256 numbers', 'A hosted API, called only in small overnight batches', 'A hosted API, with a cache so text is sent only once', 'An open model run on the hospital\'s own servers'], answer: 3, why: 'Every hosted option still sends the text outside. Only a model running on the hospital\'s own machines keeps the notes inside.' },
    { q: 'You cut a 1,536-number vector down to its first 256 numbers yourself and want to keep using dot product as the score. What must you do?', options: ['Pad it with zeros back up to 1,536 numbers', 'Normalise the short vector to length 1 again', 'Multiply every number by 1,536 divided by 256', 'Nothing, a cut vector still has a length of 1'], answer: 1, why: 'Removing numbers makes the vector shorter than length 1. Dot product equals cosine only for normalised vectors, so normalise again.' },
    { q: 'Why store embeddings in a cache keyed by the model name plus a hash of the text?', options: ['Cached vectors are more accurate than freshly made ones', 'The hash makes each stored vector smaller on the disk', 'Unchanged text is never embedded or paid for twice', 'The API refuses any text that it has already seen before'], answer: 2, why: 'The same model and text always give the same vector, so you can reuse it. Including the model name stops you reusing vectors from an old model.' }
  ],
  takeaways: [
    `An embedding is a fixed-size list of numbers that stands for meaning. Similar meaning gives similar vectors.`,
    `Cosine similarity measures the angle between two vectors: dot product divided by both lengths. Direction counts, length does not.`,
    `Normalise vectors to length 1 and the dot product alone is the cosine.`,
    `Queries and documents must use the same model, the same dimension and the prefixes the model card asks for.`,
    `Choose a model on quality with the client's own questions, cost, privacy and latency. Privacy often decides first.`,
    `Batch your calls and cache by model plus text hash. Changing the model means embedding everything again.`
  ],
  interview: [
    { q: 'Explain embeddings and cosine similarity to a non-technical client.', a: `<p>An embedding model turns each piece of text into a list of numbers that works like a map pin for its meaning. Texts that mean similar things get pins close together. Cosine similarity is the score for how closely two pins line up, from about 0 (unrelated) to 1 (same meaning). Search becomes "find the pins nearest to the question", which works even when the words are different.</p>` },
    { q: 'When do cosine similarity, dot product and Euclidean distance give different rankings?', a: `<p>Only when vectors are not normalised. With length-1 vectors all three rank results in the same order, and dot product is the cheapest to compute. Without normalisation, dot product also rewards longer vectors. Use the measure the model was trained for and set the same one in the vector store.</p>` },
    { q: 'How would you choose an embedding model for a new client?', a: `<p>Start with the constraints: may text leave the network, which languages, how much data, what latency is acceptable. That gives a short list of hosted and local candidates. Then build a test set of 30 to 50 real questions with the expected passage, measure hit rate for each candidate, and compare cost and storage. Pick the cheapest option that meets the quality bar and the privacy rule.</p>` },
    { q: 'What happens when you need to change the embedding model in production?', a: `<p>All documents must be embedded again, because vectors from two models cannot be compared. Build a second index with the new model beside the old one, run the test set against both, then switch queries over and keep the old index until you are sure. Tuned score cut-offs must be reviewed, and the cache must be keyed by model so old vectors are not reused.</p>` }
  ],
  checklist: [
    `Confirm with the client's security team whether text may be sent to a hosted API.`,
    `List two or three candidate models that fit the privacy, language and budget limits.`,
    `Collect 30 to 50 real user questions, each with the passage that should be found.`,
    `Measure hit rate for each candidate model on that test set.`,
    `Read the model card and apply any query or document prefix it asks for.`,
    `Normalise vectors, or confirm the model already returns length-1 vectors.`,
    `Record the model name and dimension next to the index and check them at start-up.`,
    `Embed in batches and cache every vector by model name plus text hash.`,
    `Estimate storage (chunks x dimension x 4 bytes) and the one-off embedding cost.`,
    `Write down the plan for embedding everything again when the model changes.`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-vector-dbs — Vector Databases: Pinecone, ChromaDB & FAISS       */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-vector-dbs'] = {
  hook: `Checking a question against ten million vectors one by one is like finding a friend in a stadium by walking past every seat. A vector index lets you walk straight to the right block.`,
  intro: `<p>In the last lesson you turned text into vectors and compared them with cosine similarity. That works well for a few thousand vectors. A real client has millions. A <span class="term">vector database</span> is a store built for this job: it keeps vectors together with their ids and labels, and it finds the vectors closest to a query very quickly.</p>
<p>The speed comes from a <span class="term">vector index</span>, a structure that lets the search skip most of the data. The trade is small: the index gives you <em>nearly</em> the best matches instead of a guaranteed perfect list. This is called <span class="term">approximate nearest neighbour</span> search, or ANN.</p>
<p>This lesson explains the two most common index ideas, HNSW and IVF, in plain words. Then it compares three tools you will meet in the field: <strong>FAISS</strong> (a library you run inside your own program), <strong>ChromaDB</strong> (a simple database you can embed in your app or run as a server) and <strong>Pinecone</strong> (a managed cloud service). You will learn what each one does for you, what it leaves to you, and how to choose for a prototype versus production.</p>`,
  realLife: {
    title: 'The library that does not make you check every shelf',
    body: `<p><strong>The analogy.</strong> A library with a million books does not ask you to walk past every shelf. It groups books into sections, so you go to "Cooking" and search only there. That is the idea behind an IVF index. A second trick: ask a librarian, who points you to a colleague who knows the topic better, who points you to another, and in a few hops you stand at the right shelf. That is the idea behind an HNSW index. Both are fast because they skip almost everything. Both can sometimes miss a book that was put on an odd shelf.</p>
<p><strong>At a client site.</strong> You build a product search demo for a retailer. On your laptop you load 20,000 product descriptions into ChromaDB in an afternoon, and the demo goes well. Then the real numbers arrive: eight million products, shops in six countries, prices and stock that change daily, and products that are withdrawn every week. Now the questions are different. Can a shopper in one country ever see another country's catalogue? When a product is withdrawn, how fast does it vanish from search? Who backs the index up? The demo tool was the right choice for the demo. Production needs a decision made on scale, filtering, deletes and who runs the servers.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>What a vector database stores</h4>
<p>Each entry, often called a <span class="term">record</span>, has three or four parts:</p>
<ul>
<li><strong>An id:</strong> a unique name, such as <code>handbook-12#3</code> (document 12, chunk 3).</li>
<li><strong>A vector:</strong> the embedding of the text.</li>
<li><strong>Metadata:</strong> small labels about the text, such as source file, page, department or date.</li>
<li><strong>The text itself</strong> (in many tools), so you can show it or pass it to a model.</li>
</ul>
<h4>Why exact search stops working</h4>
<p><span class="term">Exact search</span> (also called brute force or flat search) compares the query with every stored vector and keeps the best. The answer is perfect, but the work grows in step with the data. Ten times more vectors means ten times more work for every single query.</p>
<table><thead><tr><th>Stored vectors</th><th>Exact search</th></tr></thead><tbody>
<tr><td>A few tens of thousands</td><td>Usually fast enough. Keep it simple.</td></tr>
<tr><td>Millions</td><td>Each query does millions of comparisons. Users wait.</td></tr>
<tr><td>Hundreds of millions</td><td>Not practical without an index.</td></tr>
</tbody></table>
<h4>Approximate search: trade a little accuracy for a lot of speed</h4>
<p>An ANN index looks at a small part of the data and still finds almost all of the true nearest vectors. How many of the true best results it finds is called <span class="term">recall</span>. A recall of 0.95 at 10 means: of the true 10 nearest, the index returned 9 or 10 on average.</p>
<h4>Two index ideas in plain words</h4>
<div class="compare"><div><h5>IVF (inverted file)</h5><p>Before any search, the vectors are sorted into groups of similar vectors, called clusters. At query time the index finds the few clusters nearest to the query and searches only inside those. Like going straight to the right section of the library.</p></div><div><h5>HNSW (a graph)</h5><p>Every vector is linked to some of its nearest neighbours, like a map of friends. The search starts somewhere, keeps hopping to whichever neighbour is closer to the query, and stops when no neighbour is closer. Extra "motorway" layers with long links make the first hops big.</p></div></div>
<h4>Three tools at a glance</h4>
<ul>
<li><strong>FAISS:</strong> a free library. It runs inside your Python program and is very fast. It stores vectors only; saving to disk and everything else is your job.</li>
<li><strong>ChromaDB:</strong> a free, simple database. It stores vectors, text and metadata, and saves them to a folder. Good for getting started.</li>
<li><strong>Pinecone:</strong> a paid cloud service. You send vectors over the internet; the company runs the servers.</li>
</ul>
<div class="callout tip">Start with the simplest thing that works. Many client prototypes have fewer than 50,000 chunks, and for those any of the three is fast. The choice starts to matter with scale, deletes, filters and security rules.</div>` },
    { name: 'Intermediate', body: `<h4>FAISS: a library, not a database</h4>
<p>FAISS runs <span class="term">in-process</span>, which means inside your own program, with no server. You hand it numpy arrays of 32-bit floats and it returns row numbers and scores. You choose the index type: <code>IndexFlatIP</code> (exact), <code>IndexHNSWFlat</code> (graph) or <code>IndexIVFFlat</code> (clusters, which must be trained on sample vectors first). FAISS does not know your text or your labels. You keep your own lookup from row number to chunk, you call <code>write_index</code> to save, and you write any metadata filtering yourself.</p>
<h4>ChromaDB: a small database with batteries included</h4>
<p>Chroma groups records into <span class="term">collections</span>, which are like tables. With <code>PersistentClient</code> it runs embedded in your app and saves to a local folder. With <code>HttpClient</code> your app talks to a Chroma server. It stores text and metadata beside each vector, can embed text for you with a default model, and filters with a <code>where</code> clause.</p>
<h4>Pinecone: a managed service</h4>
<p>With Pinecone there is nothing to install except a client library. You create an index in their cloud and call it over HTTPS. Scaling, copies and upgrades are their job. You pay by usage, and your vectors and metadata live in their cloud, so the client must approve that.</p>
<h4>Features you will use every week</h4>
<ul>
<li><strong>Metadata filtering.</strong> "Search only where department is claims and year is 2025 or later." The filter narrows the candidates; the vector search ranks what is left.</li>
<li><strong>Namespaces and collections.</strong> Separate rooms inside one store. Use one per customer, per environment or per document set, so a search in one room can never return records from another.</li>
<li><strong>Upsert.</strong> "Update or insert": if the id exists, overwrite it; if not, add it. With stable ids you can run your load job again without creating duplicates.</li>
<li><strong>Delete.</strong> When a source document is removed or replaced, its old chunks must be deleted too, or the assistant keeps quoting them.</li>
<li><strong>Persistence.</strong> Where the data lives when the program stops: a file you write (FAISS), a folder (Chroma) or the provider's cloud (Pinecone).</li>
</ul>
<table><thead><tr><th></th><th>FAISS</th><th>ChromaDB</th><th>Pinecone</th></tr></thead><tbody>
<tr><td>What it is</td><td>Library</td><td>Embedded or server database</td><td>Managed cloud service</td></tr>
<tr><td>Runs where</td><td>Inside your process</td><td>Your process or your server</td><td>Provider's cloud</td></tr>
<tr><td>Metadata filters</td><td>You build them</td><td>Built in</td><td>Built in</td></tr>
<tr><td>Persistence</td><td>You save and load files</td><td>Automatic to a folder</td><td>Managed for you</td></tr>
<tr><td>Who operates it</td><td>You</td><td>You</td><td>The provider</td></tr>
<tr><td>Typical use</td><td>Research, custom engines, offline jobs</td><td>Prototypes, small to mid apps</td><td>Production without an ops team</td></tr>
</tbody></table>
<div class="callout idea"><strong>Coming from C#?</strong> FAISS is like a NuGet package that gives you a very fast in-memory collection. Embedded Chroma is like SQLite: a real database that lives in a file beside your app. Pinecone is like a cloud database service: you get a connection and never see the server.</div>
<div class="callout warn">The index must use the same distance measure and the same dimension as your embedding model. Chroma's default measure is squared L2, not cosine, so set it when you create the collection.</div>` },
    { name: 'Expert', body: `<h4>The knobs behind HNSW and IVF</h4>
<table><thead><tr><th>Index</th><th>Build-time knobs</th><th>Query-time knob</th><th>Cost</th></tr></thead><tbody>
<tr><td>HNSW</td><td>Links per vector (M), build effort (efConstruction)</td><td>efSearch: how many candidates to keep while hopping</td><td>High memory: all vectors plus all links stay in RAM</td></tr>
<tr><td>IVF</td><td>Number of clusters (nlist), trained on sample data</td><td>nprobe: how many clusters to search</td><td>Needs training; quality drops if new data looks unlike the training sample</td></tr>
</tbody></table>
<p>Turning up efSearch or nprobe raises recall and slows each query. There is no free setting. You pick a point on a triangle of <strong>recall, latency and memory</strong>, and you pick it by measuring. To shrink memory, IVF is often combined with <span class="term">product quantization</span>, which stores a compressed form of each vector. It saves a lot of RAM and loses some recall.</p>
<h4>Measure recall, do not assume it</h4>
<p>Take a few hundred real queries. Run each through an exact (flat) index to get the true top 10, then through your ANN index, and count the overlap. That number is recall at 10. If it is low, raise the query-time knob before blaming the embedding model.</p>
<h4>Filters and ANN do not mix for free</h4>
<p>If a store runs the vector search first and filters afterwards, a strict filter can leave you with two results when you asked for ten. If it filters first, a graph index may struggle to hop through the few records that remain. Each product handles this differently. Test with your most selective real filter, not with a toy one.</p>
<h4>Deletes, updates and freshness</h4>
<ul>
<li>Graph indexes are hard to delete from. Many engines only mark a record as deleted and clean up later, so heavy churn can need a rebuild.</li>
<li>Managed services may index writes in the background. A record you just upserted may not be searchable for a short while. Do not write a test that upserts and searches in the same instant.</li>
<li>A change of embedding model means a full rebuild. Build the new index beside the old one, compare, then switch.</li>
</ul>
<h4>Keeping tenants apart</h4>
<p>A <span class="term">tenant</span> is one customer or business unit sharing the system. Put each tenant in its own namespace or collection, or add a tenant label that the server always filters on. Set that filter in server code from the signed-in user's identity. Never trust a tenant id typed by the user, and never rely on the prompt to keep data apart.</p>
<h4>Prototype versus production</h4>
<ul>
<li><strong>Prototype:</strong> embedded Chroma or a FAISS flat index. No servers, no accounts, done in an hour.</li>
<li><strong>Production:</strong> decide on data location rules, expected size in two years, write and delete rate, filter needs, and who will be on call. A managed service removes operations work but moves data outside. Self-hosting keeps data inside but needs people. Also ask what the client already runs: a database they already operate may have a vector feature that is good enough.</li>
</ul>
<h4>In front of the client</h4>
<p>They will ask: "Where exactly does our data sit, and who can reach it?", "If we delete a document, is it really gone?" and "Will it still be fast next year?" Bring evidence, not a brand name: recall at 10 against exact search on a sample of their data, 95th-percentile query time at the expected load with real filters, a memory and monthly cost estimate from the storage sum (vectors x dimension x 4 bytes, plus index overhead), and a live test where you delete a document and show it no longer comes back. For shared systems, show a test that one tenant's query returns nothing from another's.</p>` }
  ],
  flow: {
    title: 'Life of a record: from upsert to search result',
    steps: [
      { title: 'Create the index', desc: 'Create a collection or index with the same dimension and distance measure as your embedding model.' },
      { title: 'Upsert records', desc: 'Send each chunk as id, vector and metadata. A stable id means a second run overwrites instead of duplicating.' },
      { title: 'Build the index', desc: 'The store links the vector into its graph (HNSW) or files it into a cluster (IVF).' },
      { title: 'Persist', desc: 'Data is saved: a file you write for FAISS, a folder for Chroma, the provider cloud for Pinecone.' },
      { title: 'Query arrives', desc: 'The user question is embedded with the same model that embedded the documents.' },
      { title: 'Apply filters', desc: 'Namespace and metadata filters cut the candidates down, for example one tenant and one department.' },
      { title: 'Approximate search', desc: 'The index visits a small part of the data and collects the nearest vectors it finds.' },
      { title: 'Return top-k', desc: 'Ids, scores, metadata and text come back, ready to show or to pass to a language model.' }
    ]
  },
  code: [
    { lang: 'python', title: 'ChromaDB: upsert, query with a metadata filter, delete', code: `# pip install chromadb
# Collection settings have changed between Chroma versions: check the current docs.
import chromadb

client = chromadb.PersistentClient(path="./chroma_data")   # saved in this folder

# Ask for cosine distance. Chroma's default is squared L2.
collection = client.get_or_create_collection(
    name="policies",
    configuration={"hnsw": {"space": "cosine"}},
)

# We pass no vectors, so Chroma embeds the documents with its default local model
# (downloaded on first use). To bring your own vectors, add embeddings=[...].
collection.upsert(
    ids=["motor-001#0", "motor-001#1", "home-007#0"],
    documents=[
        "Collision with an animal on a public road is covered.",
        "Windscreen repair has no excess payment.",
        "Storm damage to a roof is covered after an inspection.",
    ],
    metadatas=[
        {"line": "motor", "year": 2026},
        {"line": "motor", "year": 2024},
        {"line": "home", "year": 2026},
    ],
)

# Search only inside motor policies from 2025 onwards.
results = collection.query(
    query_texts=["my car hit a deer"],
    n_results=2,
    where={"$and": [{"line": "motor"}, {"year": {"$gte": 2025}}]},
)

# Each value is a list of lists: one inner list per query text.
for doc_id, text, distance in zip(
    results["ids"][0], results["documents"][0], results["distances"][0]
):
    print(doc_id, round(distance, 3), text)      # distance: smaller means closer

# The source document home-007 was withdrawn, so remove its chunks.
collection.delete(ids=["home-007#0"])
print(collection.count())                        # 2` },
    { lang: 'python', title: 'FAISS: exact, HNSW and IVF indexes, recall check, save and load', code: `# pip install faiss-cpu numpy
import faiss
import numpy as np

d = 384                                           # dimension of your embedding model
rng = np.random.default_rng(0)
vectors = rng.random((10_000, d), dtype=np.float32)   # stand-in for real embeddings
faiss.normalize_L2(vectors)                       # in place: length 1, so inner product = cosine

# 1) Exact search: compares with every vector. The ground truth.
flat = faiss.IndexFlatIP(d)
flat.add(vectors)

# 2) HNSW graph: 32 links per vector. Set build effort BEFORE adding.
hnsw = faiss.IndexHNSWFlat(d, 32, faiss.METRIC_INNER_PRODUCT)
hnsw.hnsw.efConstruction = 200
hnsw.add(vectors)
hnsw.hnsw.efSearch = 64                           # query-time knob: higher = better recall, slower

# 3) IVF clusters: must be trained on sample vectors before adding.
quantizer = faiss.IndexFlatIP(d)
ivf = faiss.IndexIVFFlat(quantizer, d, 100, faiss.METRIC_INNER_PRODUCT)   # 100 clusters
ivf.train(vectors)
ivf.add(vectors)
ivf.nprobe = 10                                   # search the 10 nearest clusters

queries = vectors[:50].copy()                     # pretend these are 50 user questions
k = 10
_, true_ids = flat.search(queries, k)             # returns (scores, row numbers)

def recall_at_k(found_ids):
    overlap = [len(set(t) & set(f)) / k for t, f in zip(true_ids, found_ids)]
    return float(np.mean(overlap))

print("HNSW recall@10:", recall_at_k(hnsw.search(queries, k)[1]))
print("IVF  recall@10:", recall_at_k(ivf.search(queries, k)[1]))

# Persistence is your job. So is the lookup from row number to chunk id and text.
faiss.write_index(hnsw, "policies.faiss")
loaded = faiss.read_index("policies.faiss")
print(loaded.ntotal)                              # 10000` },
    { lang: 'python', title: 'Pinecone: upsert and search sketch (check current client syntax)', code: `# pip install pinecone
# SKETCH ONLY. Pinecone has changed its client and API more than once.
# Confirm every call against the current docs before you use it: https://docs.pinecone.io
# At the time of writing, new projects use the Documents API shown here. Older projects
# use the legacy Vectors API (index.upsert(vectors=[...]) and index.query(...)).
import os
from pinecone import Pinecone

pc = Pinecone(api_key=os.environ["PINECONE_API_KEY"])     # never hard-code the key

# The index was created earlier (console or code) with a dense vector field named
# "embedding". Its dimension and metric must match your embedding model.
index = pc.index(host=os.environ["PINECONE_INDEX_HOST"])

def embed(text):
    """Plug in your embedding model here. It must return a list of floats."""
    raise NotImplementedError

TENANT = "tenant-acme"     # one namespace per customer keeps their data apart

# Upsert: same _id again means overwrite. Extra fields are stored as metadata.
index.documents.upsert(
    namespace=TENANT,
    documents=[
        {
            "_id": "motor-001#0",
            "embedding": embed("Collision with an animal on a public road is covered."),
            "chunk_text": "Collision with an animal on a public road is covered.",
            "line": "motor",
            "year": 2026,
        },
    ],
)
# Writes are indexed in the background: a new record may take a moment to be searchable.

results = index.documents.search(
    namespace=TENANT,
    top_k=3,
    score_by=[{"type": "dense_vector", "fields": ["embedding"], "values": embed("my car hit a deer")}],
    filter={"line": {"$eq": "motor"}},
    include_fields=["chunk_text", "line"],
)
for match in results.matches:
    print(match._id, match.chunk_text)` }
  ],
  pitfalls: [
    `Creating the index with the wrong distance measure or dimension. Results look plausible but are ranked badly. Match both to the embedding model, and remember Chroma defaults to squared L2.`,
    `Using random ids for chunks. Every re-run of the load job then adds duplicates. Build ids from the document id plus the chunk number so an upsert overwrites.`,
    `Forgetting deletes. When a source document is withdrawn, its chunks stay searchable until you remove them. Sync deletes as carefully as inserts.`,
    `Assuming the approximate index returns the true best results. Measure recall against exact search on a sample and tune efSearch or nprobe.`,
    `Keeping tenants apart with a filter the caller can change. Set the namespace or tenant filter in server code from the signed-in user, never from user input or the prompt.`,
    `Treating FAISS as a database. It has no metadata, no text and no automatic saving. If you need those, either build them or use a database.`
  ],
  quiz: [
    { q: 'Why do large systems use an approximate index instead of exact search?', options: ['Exact search gives wrong results once there are many vectors', 'Exact search checks every stored vector, which gets too slow', 'Exact search cannot work with vectors that are normalised', 'Exact search needs a paid cloud service to run at any size'], answer: 1, why: 'Exact search is always correct, but its work grows with the number of vectors. An approximate index skips most of the data.' },
    { q: 'You choose FAISS for a project. Which part do you have to build yourself?', options: ['The HNSW and IVF index types that speed up the search', 'The maths that scores one vector against another vector', 'Saving the index, and mapping row numbers back to text', 'The training step that sorts vectors into IVF clusters'], answer: 2, why: 'FAISS provides the indexes, the maths and the training. It stores only vectors, so persistence and the link back to your text and metadata are yours.' },
    { q: 'What happens when you raise efSearch on an HNSW index (or nprobe on an IVF index)?', options: ['Recall goes up and each query gets slower', 'Recall goes up and each query gets faster', 'Recall goes down and memory use drops too', 'Recall stays the same and the index shrinks'], answer: 0, why: 'Both knobs make the search look at more candidates. That finds more of the true neighbours but costs time on every query.' },
    { q: 'A store runs the vector search first and applies the metadata filter afterwards. You ask for 10 results with a strict filter and get 2. Why?', options: ['The index was built with the wrong distance measure for the model', 'The filter threw away most of the 10 nearest vectors', 'The embedding model returned vectors with too few dimensions', 'The store can only ever return two results when a filter is set'], answer: 1, why: 'Only the 10 nearest were fetched, and the filter then threw most of them away. Filtering first, or fetching more candidates, avoids the gap.' },
    { q: 'Several customers share one vector store. Where should the rule "only search this customer\'s data" be enforced?', options: ['In the system prompt, by telling the model which customer it is serving', 'In the browser, by sending the customer id along with each question', 'In server code, with a namespace or filter set from the signed-in user', 'In the embedding step, by adding the customer name to every chunk'], answer: 2, why: 'Only server code tied to the verified login can be trusted. Prompts and browser fields can be changed by the user.' },
    { q: 'You have one week to demo search over 5,000 chunks on a laptop. Which is the most sensible first choice?', options: ['An embedded store such as Chroma that saves to a local folder', 'A self-hosted cluster sized for a hundred million vectors', 'A hand-tuned IVF index with compressed vectors to save memory', 'A managed cloud service, after a full security review of the vendor'], answer: 0, why: 'At 5,000 chunks everything is fast. An embedded store needs no servers or accounts, so you spend the week on the demo, not on setup.' }
  ],
  takeaways: [
    `A vector database stores id, vector, metadata and often text, and finds the nearest vectors fast.`,
    `Exact search is perfect but slow at scale. Approximate indexes skip most data and trade a little recall for speed.`,
    `IVF searches only the nearest clusters. HNSW hops through a graph of neighbours. Both have a knob that buys recall with time.`,
    `FAISS is a library (you own persistence and metadata), ChromaDB is a simple database, Pinecone is a managed service.`,
    `Stable ids, upserts and deletes keep the index in step with the source documents.`,
    `Choose on data location, scale, filters, delete rate and who operates it. Prove the choice with recall and latency measured on client data.`
  ],
  interview: [
    { q: 'Explain HNSW and IVF to someone who has never seen them.', a: `<p>IVF sorts all vectors into clusters ahead of time, then searches only the few clusters closest to the query, like going to the right section of a library. HNSW links each vector to its near neighbours and walks that graph towards the query, with sparse upper layers for long jumps. IVF needs training and uses less memory; HNSW needs no training, gives strong recall at low latency, and uses more memory.</p>` },
    { q: 'How do you decide between FAISS, ChromaDB and Pinecone?', a: `<p>I ask where data is allowed to live, how many vectors now and in two years, how often records change or are deleted, what filters are needed, and who will operate it. For a prototype I use embedded Chroma or a FAISS flat index. For production, a managed service fits teams without operations staff if the data may leave the network; otherwise a self-hosted database, or a vector feature in a database the client already runs.</p>` },
    { q: 'How would you check that an approximate index is good enough?', a: `<p>I take a few hundred real queries, get the true top-k from an exact index, run the same queries on the approximate index and compute recall at k. I record 95th-percentile latency at the same time, with the real metadata filters switched on. Then I tune efSearch or nprobe until recall and latency both meet the target.</p>` },
    { q: 'How do you keep one customer from seeing another customer\'s data in a shared vector store?', a: `<p>Each customer gets a namespace or collection, or every record carries a tenant label. The server sets the namespace or filter from the authenticated user's identity on every query, and no request can override it. I add an automated test that queries as tenant A for content that exists only for tenant B and expects zero results.</p>` }
  ],
  checklist: [
    `Estimate the number of vectors now and in two years, and the memory they need.`,
    `Confirm with the client where vectors and text are allowed to be stored.`,
    `Create the index with the dimension and distance measure of the embedding model.`,
    `Design stable chunk ids from the document id plus the chunk number.`,
    `Define the metadata fields you will filter on, such as tenant, source and date.`,
    `Build the load job with upserts, and remove chunks when a source document is deleted.`,
    `Measure recall at k against exact search on a sample of real queries.`,
    `Measure 95th-percentile query time with real filters at the expected load.`,
    `Test that a query for one tenant never returns another tenant's records.`,
    `Document how to back up, restore and fully rebuild the index.`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-chunking — Chunking Strategies & Their Impact on Quality        */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-chunking'] = {
  hook: `The model can only answer from the pieces you hand it. Cut a document in the wrong place and you cut the answer in half too.`,
  intro: `<p>A <span class="term">chunk</span> is a piece of a document, small enough to be embedded as one vector and to fit comfortably inside a prompt. <span class="term">Chunking</span> is how you decide where to cut. It sounds like a boring detail. In practice it is one of the biggest levers on the quality of a retrieval system, and it is the one teams look at last.</p>
<p>Why cut at all? There are four reasons. Embedding models have an input limit, and anything past it may be dropped. One vector for an eighty-page manual is a blur of every topic in it, so it matches no question well. Sending whole documents to a language model on every question is slow and costly. And a small chunk lets you show the user exactly which paragraph the answer came from.</p>
<p>In this lesson you learn the main ways to chunk: fixed size with overlap, recursive splitting, sentence and paragraph splitting, structure-aware splitting that respects headings, tables and code, and semantic chunking. You learn what goes wrong when chunks are too small or too large. Most important, you learn to stop guessing: build a small test set and measure which strategy finds the right text.</p>`,
  realLife: {
    title: 'Cutting a cookbook into recipe cards',
    body: `<p><strong>The analogy.</strong> You want to turn a cookbook into cards for a card box. If you cut every ten lines, one card ends with the list of ingredients and the next card starts with "bake for 40 minutes" and no hint of what is being baked. If you make one card per chapter, the "Desserts" card is forty pages long, and finding the lemon tart inside it is no easier than before. One card per recipe, with the chapter name and page number written on top, is the cut that works. Good chunking finds the "one recipe" size for each kind of document.</p>
<p><strong>At a client site.</strong> A manufacturer wants an assistant that answers questions from maintenance manuals. In the first test a technician asks for the torque of a wheel bolt. The assistant answers with a number that belongs to a different bolt. Nobody changed the model. The cause is the chunker: it cut a long table every 800 characters, so the lower half of the table lost its header row and the name of the section it belonged to. You switch to a splitter that keeps each table whole, repeats the header row when a table must be divided, and writes the section title on every chunk. Then you rerun the team's forty test questions. The wrong-bolt answer is gone, and you have a before-and-after table to show the plant manager.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>The simplest cut: fixed size</h4>
<p><span class="term">Fixed-size chunking</span> cuts the text every N characters (or words, or tokens), like slicing a loaf of bread. It is easy and fast. Its weakness is that it is blind: it will happily cut in the middle of a sentence, a table or a word.</p>
<h4>Overlap: repeat a little at each cut</h4>
<p><span class="term">Overlap</span> means each chunk starts by repeating the last part of the chunk before it. If chunks are 500 characters with an overlap of 100, chunk 2 begins with the final 100 characters of chunk 1. Why? A sentence that was cut at the border now appears whole in at least one of the two chunks.</p>
<h4>Cutting at natural breaks</h4>
<ul>
<li><strong>Sentence splitting:</strong> cut only at the end of a sentence, and pack sentences together until the chunk is full.</li>
<li><strong>Paragraph splitting:</strong> cut at blank lines. A paragraph is usually one complete thought, which makes it a good chunk.</li>
</ul>
<h4>Too small, too large</h4>
<table><thead><tr><th>Chunk size</th><th>What goes wrong</th><th>Example</th></tr></thead><tbody>
<tr><td>Too small</td><td>The chunk loses its context. It holds a fact but not what the fact is about.</td><td>"It must be done within 14 days." What must? For which product?</td></tr>
<tr><td>Too large</td><td>The meaning is diluted. One vector has to stand for many topics, so it is not close to any single question. The answer is also buried in text the model must read and you must pay for.</td><td>A five-page chunk about returns, refunds, delivery and gift cards.</td></tr>
<tr><td>About right</td><td>One complete idea, readable on its own.</td><td>The full paragraph on laptop returns.</td></tr>
</tbody></table>
<div class="callout tip">A quick test for any chunk: read it alone, with nothing before or after. Can you tell what it is about? If you cannot, neither can the embedding model.</div>
<h4>Keep a label on every chunk</h4>
<p>Each chunk should carry <span class="term">metadata</span>: small labels that say where it came from. At least keep the source file, the page number and the heading it sat under. You need these to show citations ("Returns policy, page 3"), to filter searches, and to delete the right chunks when the source document changes.</p>
<div class="callout idea"><strong>Coming from C#?</strong> Python cuts strings with slices: <code>text[0:500]</code> is like <code>text.Substring(0, 500)</code>, except it does not throw when the text is shorter. <code>text.split(" ")</code> is <code>text.Split(' ')</code>.</div>` },
    { name: 'Intermediate', body: `<h4>Five strategies, from blunt to careful</h4>
<table><thead><tr><th>Strategy</th><th>How it cuts</th><th>Good for</th></tr></thead><tbody>
<tr><td>Fixed size + overlap</td><td>Every N characters or tokens</td><td>A first baseline; messy text with no structure</td></tr>
<tr><td>Recursive character</td><td>Tries the biggest natural break first, then smaller ones</td><td>General prose; a sound default</td></tr>
<tr><td>Sentence / paragraph</td><td>Packs whole sentences or paragraphs up to a limit</td><td>Articles, emails, policies</td></tr>
<tr><td>Structure-aware</td><td>Follows headings, tables, lists and code blocks</td><td>Manuals, handbooks, markdown, HTML, source code</td></tr>
<tr><td>Semantic</td><td>Cuts where the topic changes</td><td>Long text with no headings, such as transcripts</td></tr>
</tbody></table>
<h4>Recursive character splitting</h4>
<p>This is the workhorse. You give it a list of separators in order: a blank line, then a single line break, then the end of a sentence, then a space. It splits on the first one. Any piece that is still too long is split again with the next separator. Then small pieces are glued back together up to the size limit, with overlap. The result keeps paragraphs whole when it can, and falls back to sentences and then words only when it must. The first code example builds one from scratch.</p>
<h4>Structure-aware splitting</h4>
<ul>
<li><strong>Headings.</strong> Cut at headings and store the full path, such as "Claims handbook &gt; Motor claims &gt; Theft", with each chunk. Putting that path in front of the text before embedding gives a short chunk its missing context.</li>
<li><strong>Tables.</strong> Keep a table in one chunk. If it is too long, split it by rows and repeat the header row in every piece.</li>
<li><strong>Code.</strong> Cut between functions or classes, never through the middle of one.</li>
<li><strong>PDFs.</strong> A PDF stores where ink goes on a page, not paragraphs. Extraction can scramble columns, repeat page headers and footers inside your text, and flatten tables. Scanned pages need <span class="term">OCR</span> (software that reads text from an image). Look at the extracted text with your own eyes before you chunk it.</li>
</ul>
<h4>Semantic chunking</h4>
<p>Embed every sentence. Walk through them in order and compare each sentence with the next. Where the similarity drops sharply, the topic has changed, so cut there. It follows meaning instead of layout, but it costs an embedding call per sentence, and it does not always beat a good recursive splitter. Measure before you pay for it.</p>
<h4>Size, overlap and where to start</h4>
<p>Sizes are counted in characters or in <span class="term">tokens</span> (the word pieces a model reads; in English one token is about four characters). A common starting point is a few hundred tokens per chunk, for example 300 to 500, with an overlap of 10 to 20 percent. Treat these as a first guess, never as a rule. Short question-and-answer pages want smaller chunks; dense legal text often wants larger ones.</p>
<div class="callout warn">Changing the chunking means embedding everything again. Chunk ids change too, so plan to rebuild the index, not to patch it.</div>` },
    { name: 'Expert', body: `<h4>Measure it: a small retrieval test set</h4>
<p>Collect 30 to 100 real questions. For each, record the passage (or a phrase from it) that a correct answer needs. Then, for each chunking setup, run retrieval and compute two numbers:</p>
<ul>
<li><span class="term">Hit rate at k</span>: the share of questions where a correct chunk is among the top k results.</li>
<li><span class="term">MRR</span> (mean reciprocal rank): for each question score 1 if the correct chunk is first, 1/2 if second, 1/3 if third, and 0 if it is missing. Then take the average. MRR rewards putting the right chunk near the top.</li>
</ul>
<p>Change one thing at a time: size, then overlap, then strategy. Keep the embedding model and k fixed while you do.</p>
<div class="callout warn">Hit rate alone always favours bigger chunks. One chunk holding the whole document scores a perfect hit rate and is useless. Always read the numbers together with how much text you send to the model, and confirm the winner on end-to-end answer quality.</div>
<h4>Patterns that break the size trade-off</h4>
<ul>
<li><strong>Small-to-big</strong> (also called parent-document retrieval). Embed small chunks, because they match questions sharply. When one is found, hand the model the larger section it came from, because that has the context.</li>
<li><strong>Sentence window.</strong> Embed single sentences, then return each hit with a few sentences on either side.</li>
<li><strong>Context header.</strong> Put the document title and heading path in front of each chunk before embedding it.</li>
</ul>
<h4>Failure modes to look for</h4>
<ul>
<li><strong>Orphan pronouns.</strong> A chunk starting with "It" or "This limit" has lost what it refers to.</li>
<li><strong>Boilerplate.</strong> The same footer or disclaimer in every chunk makes all chunks look alike and pollutes the results.</li>
<li><strong>Duplicates.</strong> Overlap and repeated versions of a document put the same sentences in several results. Remove near-duplicates before building the prompt.</li>
<li><strong>Split tables and lists.</strong> A row without its header, or step 4 without steps 1 to 3.</li>
<li><strong>One size for all.</strong> A contract, a slide deck and a chat log need different settings. Route by document type.</li>
</ul>
<h4>A tuning routine</h4>
<ol>
<li>Start with recursive splitting at a moderate size and some overlap.</li>
<li>Read 30 random chunks by eye. Fix extraction problems first.</li>
<li>Run the test set. Open every miss and see where the answer was cut.</li>
<li>Try structure-aware splitting for the document types that fail.</li>
<li>Keep the results table, so the choice can be explained later.</li>
</ol>
<h4>In front of the client</h4>
<p>The question you will hear is "the answer is right there in the document, why did it miss it?" Do not defend the model. Open the document, show where the chunk borders fell, and show the chunk the system actually retrieved. People understand "the table was cut from its header" at once. Then bring the evidence: a table with one row per chunking setup and columns for hit rate, MRR and average text sent per question, measured on their own questions. Offer to add their missed question to the test set. That turns a complaint into a permanent check.</p>` }
  ],
  flow: {
    title: 'From a raw file to searchable chunks',
    steps: [
      { title: 'Extract text', desc: 'Pull text out of the PDF, Word file or web page. Run OCR on scanned pages.' },
      { title: 'Clean', desc: 'Remove repeated headers, footers and page numbers. Fix broken lines and odd spacing.' },
      { title: 'Find structure', desc: 'Detect headings, tables, lists and code blocks so they can be kept whole.' },
      { title: 'Split by structure', desc: 'Cut at headings first. Each section remembers its heading path.' },
      { title: 'Split long sections', desc: 'Sections over the size limit are split recursively at paragraphs, then sentences, with overlap.' },
      { title: 'Attach metadata', desc: 'Every chunk gets its source, page, heading path and a stable id.' },
      { title: 'Embed and store', desc: 'Embed each chunk (with its heading in front) and upsert it into the vector store.' },
      { title: 'Measure and tune', desc: 'Run the test questions, compute hit rate and MRR, inspect the misses, adjust and repeat.' }
    ]
  },
  code: [
    { lang: 'python', title: 'A recursive splitter with overlap in pure Python (runs as is)', code: `SEPARATORS = ["\\n\\n", "\\n", ". ", " "]   # biggest natural break first

def split_recursive(text, max_chars, seps=SEPARATORS):
    """Cut text into pieces of at most max_chars, at the biggest break that works."""
    if len(text) <= max_chars:
        return [text] if text.strip() else []
    if not seps:                          # no natural break left: hard cut
        return [text[i:i + max_chars] for i in range(0, len(text), max_chars)]
    sep, finer = seps[0], seps[1:]
    parts = text.split(sep)
    pieces = []
    for i, part in enumerate(parts):
        if i < len(parts) - 1:
            part += sep                   # keep the separator so no text is lost
        pieces.extend(split_recursive(part, max_chars, finer))
    return pieces

def merge_with_overlap(pieces, max_chars, overlap):
    """Glue small pieces into chunks. Each new chunk starts with the tail of the last one."""
    chunks, current = [], ""
    for piece in pieces:
        if current and len(current) + len(piece) > max_chars:
            chunks.append(current.strip())
            tail = current[-overlap:] if overlap else ""
            space = tail.find(" ")        # start the tail at a word boundary
            current = tail[space + 1:] if space != -1 else ""
        current += piece
    if current.strip():
        chunks.append(current.strip())
    return chunks

def chunk_text(text, max_chars=200, overlap=40):
    if overlap >= max_chars:
        raise ValueError("overlap must be smaller than max_chars")
    # Split to (max_chars - overlap) so that tail + piece always fits in max_chars.
    pieces = split_recursive(text, max_chars - overlap)
    return merge_with_overlap(pieces, max_chars, overlap)

POLICY = """Returns policy

Items can be returned within 30 days of delivery. The item must be unused and in its original box.

Refunds are paid to the original payment method. Refunds take 5 to 7 working days to arrive. Gift cards cannot be refunded.

Laptops and phones have a shorter window of 14 days because they lose value quickly."""

chunks = chunk_text(POLICY, max_chars=160, overlap=40)
for n, c in enumerate(chunks, 1):
    print(n, len(c), repr(c))
assert all(len(c) <= 160 for c in chunks)
# Prints 3 chunks of 114, 159 and 123 characters.
# Chunk 2 starts with "be unused and in its original box.": the tail of chunk 1.` },
    { lang: 'python', title: 'A heading-aware splitter for markdown (runs as is)', code: `import re

HEADING = re.compile(r"^(#{1,6})\\s+(.*)$")
FENCE = chr(96) * 3      # three backtick characters: the markdown code fence

def split_markdown(md_text, source):
    """One chunk per heading section. Each chunk remembers where it came from."""
    chunks, path, lines = [], [], []
    in_code = False

    def flush():
        body = "\\n".join(lines).strip()
        if body:
            chunks.append({"source": source, "heading": " > ".join(path), "text": body})
        lines.clear()

    for line in md_text.splitlines():
        if line.strip().startswith(FENCE):
            in_code = not in_code         # a "# comment" inside code is not a heading
        match = None if in_code else HEADING.match(line)
        if match:
            flush()                       # close the section above this heading
            level, title = len(match.group(1)), match.group(2).strip()
            del path[level - 1:]          # drop headings at this level or deeper
            path.append(title)
        else:
            lines.append(line)
    flush()
    return chunks

DOC = "\\n".join([
    "# Claims handbook",
    "Read this before handling any claim.",
    "## Motor claims",
    "### Windscreen",
    "Windscreen repairs need no excess payment.",
    "### Theft",
    "Report theft to the police within 24 hours.",
    "## Home claims",
    "Send photos of the damage.",
    FENCE,
    "# this line is code, not a heading",
    FENCE,
])

for c in split_markdown(DOC, source="claims.md"):
    # Put the heading path in front of the text before you embed it.
    # "Report theft..." alone does not say it is about motor claims.
    to_embed = c["heading"] + "\\n" + c["text"]
    print(c["heading"], "|", len(to_embed), "chars to embed")
# Claims handbook | 52 chars to embed
# Claims handbook > Motor claims > Windscreen | 86 chars to embed
# Claims handbook > Motor claims > Theft | 82 chars to embed
# Claims handbook > Home claims | 99 chars to embed` },
    { lang: 'python', title: 'Tiny evaluation: hit rate and MRR for three chunk sizes (runs as is)', code: `import re

DOC = (
    "Standard items can be returned within 30 days of delivery. The item must be unused. "
    "Laptops and phones are different. They must be sent back within 14 days. "
    "Refunds go to the original payment method. The money arrives in 5 to 7 working days. "
    "Gift cards are never refunded. Store credit is offered instead. "
    "Delivery is free for orders above 50 pounds. Smaller orders pay a fee of 4 pounds. "
    "Damaged goods must be reported to support. Send a photo within 48 hours of delivery. "
    "Members of the loyalty club get free returns. Everyone else pays the return postage."
)

# Each test: a question a real user asks, and a phrase the right chunk must contain.
TESTS = [
    ("How many days do I have to send back a laptop?", "within 14 days"),
    ("When does the refund money arrive?", "5 to 7 working days"),
    ("Can a gift card be refunded?", "Store credit"),
    ("What is the delivery fee for smaller orders?", "4 pounds"),
    ("How fast must I report damaged goods?", "48 hours"),
    ("Who pays the return postage?", "Everyone else"),
]
STOP = {"a", "the", "is", "do", "i", "to", "of", "for", "be", "can", "how", "what", "who", "when", "does", "must"}

def words(text):
    return set(re.findall(r"[a-z0-9]+", text.lower())) - STOP

def chunk_by_words(text, size, overlap):
    tokens = text.split()
    step = size - overlap
    return [" ".join(tokens[i:i + size]) for i in range(0, len(tokens), step)]

def retrieve(question, chunks, k):
    # Stand-in for vector search: rank chunks by how many question words they share.
    q = words(question)
    return sorted(chunks, key=lambda c: len(q & words(c)), reverse=True)[:k]

def evaluate(chunks, k=2):
    hits, rr_total, words_sent = 0, 0.0, 0
    for question, must_contain in TESTS:
        top = retrieve(question, chunks, k)
        words_sent += sum(len(c.split()) for c in top)   # what the model would have to read
        for rank, chunk in enumerate(top, start=1):
            if must_contain.lower() in chunk.lower():
                hits += 1
                rr_total += 1 / rank       # 1 if found first, 0.5 if second
                break
    n = len(TESTS)
    return hits / n, rr_total / n, words_sent / n

for size, overlap in [(8, 2), (30, 8), (120, 0)]:
    chunks = chunk_by_words(DOC, size, overlap)
    hit_rate, mrr, sent = evaluate(chunks, k=2)
    print(f"size={size:>3}  chunks={len(chunks):>2}  hit_rate@2={hit_rate:.2f}  MRR={mrr:.2f}  words_sent={sent:.0f}")
# size=  8  chunks=17  hit_rate@2=0.67  MRR=0.50  words_sent=15
# size= 30  chunks= 5  hit_rate@2=1.00  MRR=0.92  words_sent=57
# size=120  chunks= 1  hit_rate@2=1.00  MRR=1.00  words_sent=99` }
  ],
  pitfalls: [
    `Picking a chunk size from a blog post and never testing it. Build a small test set of real questions and measure hit rate and MRR for a few sizes.`,
    `Cutting tables, lists and code in the middle. Keep them whole, or repeat the table header in every piece.`,
    `Dropping metadata. Without source, page and heading you cannot cite, filter or delete chunks later.`,
    `Chunking PDF text without reading it first. Extraction often leaves page headers, mixed columns and broken tables inside the text.`,
    `Trusting hit rate alone. Huge chunks always score well on it. Check how much text is sent and whether final answers improve.`,
    `Setting overlap very high to be safe. It multiplies storage and fills the results with near-copies of the same text.`
  ],
  quiz: [
    { q: 'What is the main risk when chunks are too small?', options: ['The embedding model rejects them for being short', 'A chunk holds a fact but not what the fact is about', 'The vector store runs out of ids for the chunks', 'Every chunk is given the very same vector as the rest'], answer: 1, why: 'A tiny chunk such as "within 14 days" has lost its subject, so it cannot be matched or understood on its own.' },
    { q: 'What is the main risk when chunks are too large?', options: ['The chunk can no longer be stored together with metadata', 'Overlap stops working once a chunk is over one page long', 'One vector covers many topics and matches no question well', 'The chunk ids become too long for the vector store to accept'], answer: 2, why: 'A single vector for many topics sits far from any one question, and the answer is buried in extra text the model has to read.' },
    { q: 'Why add overlap between neighbouring chunks?', options: ['So a sentence cut at a border stays whole in one', 'So the total number of chunks to store becomes smaller', 'So each chunk gets a different vector from its neighbour', 'So the embedding model can accept much longer chunks'], answer: 0, why: 'Overlap repeats the end of one chunk at the start of the next, so text at the border is not lost in the cut.' },
    { q: 'On three test questions the correct chunk is ranked 1st, 2nd, and not found at all. What is the MRR?', options: ['0.33', '0.50', '0.67', '1.50'], answer: 1, why: 'The scores are 1, 1/2 and 0. Their average is 1.5 divided by 3, which is 0.50.' },
    { q: 'A long table was cut into three chunks, and answers now quote values from the wrong column. What is the best fix?', options: ['Raise the overlap until the whole table fits in the repeated part', 'Use much smaller chunks so that each table cell stands alone', 'Switch to a larger embedding model with more dimensions', 'Keep the table whole, or repeat its header row in each piece'], answer: 3, why: 'The rows lost their header, so the numbers lost their meaning. Keeping the header with every piece restores it.' },
    { q: 'Treating a whole document as one chunk gives a hit rate of 100% on your test set. Why is it still a poor choice?', options: ['A hit rate of 100% proves that the test questions are wrong', 'Every question now sends the entire document to the model', 'A single chunk cannot be saved in a vector database at all', 'Hit rate is only valid when the MRR is lower than one half'], answer: 1, why: 'The right text is always "found" because everything is returned. Cost and latency rise, and the answer is buried in unrelated text.' }
  ],
  takeaways: [
    `A chunk should be one complete idea that makes sense when read alone.`,
    `Too small loses context. Too large dilutes meaning and wastes prompt space.`,
    `Recursive splitting with some overlap is a sound default. Use structure-aware splitting for headings, tables and code.`,
    `Keep source, page and heading path on every chunk, and put the heading in front of the text you embed.`,
    `Measure with a small test set: hit rate, MRR and how much text is sent. Change one thing at a time.`,
    `New chunking means new embeddings and a rebuilt index, so tune before the big load.`
  ],
  interview: [
    { q: 'How do you choose a chunk size for a new document set?', a: `<p>I do not choose it from a rule. I start with recursive splitting at a few hundred tokens with 10 to 20 percent overlap, read a sample of chunks by eye, and build a test set of real questions with the passages they need. Then I measure hit rate and MRR for a few sizes and strategies, look at the misses, and pick the smallest setup that finds the right text without sending too much to the model.</p>` },
    { q: 'What is the difference between recursive and semantic chunking?', a: `<p>Recursive chunking follows layout: it splits at the largest natural separator that keeps pieces under the limit, from paragraphs down to words. Semantic chunking follows meaning: it embeds sentences and cuts where neighbouring sentences stop being similar. Semantic chunking can help on text without structure, but it costs more and needs to be proven on a test set.</p>` },
    { q: 'How do you handle tables and PDFs?', a: `<p>First I check the extracted text, because PDF extraction can mix columns and repeat headers and footers. Scanned pages go through OCR. Tables are kept as one chunk where possible; long tables are split by row with the header row repeated, and the section title is attached. I add table questions to the test set, because they fail silently.</p>` },
    { q: 'What is small-to-big retrieval and why use it?', a: `<p>You embed small chunks, which match a question precisely, but return the larger parent section they came from, which carries the context the model needs. It gets sharp matching and full context at once, at the price of storing the link from each small chunk to its parent.</p>` }
  ],
  checklist: [
    `Inspect the extracted text of several documents by eye before chunking.`,
    `Remove repeated headers, footers and page numbers.`,
    `Choose a splitter per document type: recursive for prose, structure-aware for manuals, tables and code.`,
    `Set a starting chunk size and overlap, and write them down.`,
    `Attach source, page, heading path and a stable id to every chunk.`,
    `Read 30 random chunks alone and check each one makes sense.`,
    `Build a test set of 30 to 100 real questions with the passages they need.`,
    `Measure hit rate, MRR and text sent for at least two chunking setups.`,
    `Open every missed question and find where the answer was cut.`,
    `Record the results table so the final choice can be explained to the client.`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-langchain-lcel — LangChain: LCEL, Chains, Retrievers & Prompts  */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-langchain-lcel'] = {
  hook: `Almost every LLM app is the same few steps glued together: fill in a prompt, call a model, tidy up the answer. LangChain gives each step a standard plug and joins them with a pipe symbol.`,
  intro: `<p><span class="term">LangChain</span> is an open-source framework for building applications on top of language models. It does not contain a model. It gives you building blocks with standard shapes: one way to call any chat model, one way to write prompts with holes in them, one way to parse answers, one way to fetch documents. Because the shapes are standard, you can swap one block for another without rewriting the rest.</p>
<p>The blocks are joined with <span class="term">LCEL</span>, the LangChain Expression Language. In LCEL you connect steps with the pipe symbol, written <code>|</code>, so that the output of one step flows into the next. The joined steps are called a <span class="term">chain</span>.</p>
<p>In this lesson you learn the core pieces (chat models, prompt templates, output parsers and runnables), the pipe syntax and what it gives you for free, how retrievers plug in, and how to build and debug a retrieval chain. You also learn the honest part: when a framework helps, and when twenty lines of plain Python are clearer. LangChain changes quickly, so treat the package names here as correct at the time of writing and check the current docs.</p>`,
  realLife: {
    title: 'Kitchen stations with a standard tray',
    body: `<p><strong>The analogy.</strong> In a busy kitchen each station does one job: one washes, one chops, one cooks, one plates. Food moves between them on trays of one standard size. Because the tray is standard, you can replace the cook with a different cook, or add a station that adds sauce, and nobody else has to change how they work. LangChain's blocks are the stations, the standard interface is the tray, and the pipe is the counter the tray slides along.</p>
<p><strong>At a client site.</strong> Your team at a bank builds a question-answering prototype with one model provider. Two weeks before the pilot, the bank's risk team rules that only models hosted inside the bank's approved cloud may see internal documents. Because the chain was written against LangChain's chat model interface, the change is one line: a different chat model class, with the prompt, retriever and parser untouched. In the same pilot a user reports a wrong answer about mortgage fees. You open the <span class="term">trace</span> (a step-by-step record of one request) and see that the model did its job: the retriever had fetched the fee table for a different product. You fix the metadata filter, not the prompt. The framework paid for itself in those two moments, and almost nowhere else.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>What LangChain gives you</h4>
<ul>
<li><strong>Standard interfaces.</strong> Every chat model is called the same way, whichever company made it. The same holds for embedding models, vector stores and retrievers.</li>
<li><strong>Integrations.</strong> Ready-made connectors for many model providers, vector databases and file loaders.</li>
<li><strong>Composition.</strong> LCEL, the pipe syntax that joins steps into a chain.</li>
<li><strong>Tooling.</strong> Tracing and debugging tools that show what happened at each step.</li>
</ul>
<h4>The four core pieces</h4>
<table><thead><tr><th>Piece</th><th>What it does</th><th>In</th><th>Out</th></tr></thead><tbody>
<tr><td>Prompt template</td><td>Text with named holes, filled in at run time</td><td>A dictionary of values</td><td>Chat messages</td></tr>
<tr><td>Chat model</td><td>Sends messages to a language model</td><td>Chat messages</td><td>An AI message</td></tr>
<tr><td>Output parser</td><td>Turns the model's reply into what your code needs</td><td>An AI message</td><td>A string, or structured data</td></tr>
<tr><td>Runnable</td><td>The common shape that all of the above share</td><td>One input</td><td>One output</td></tr>
</tbody></table>
<p>A <span class="term">runnable</span> is simply a box with one input and one output that you start by calling <code>invoke</code>. Prompt templates, chat models, parsers and retrievers are all runnables. That one shared shape is the whole trick.</p>
<h4>The pipe</h4>
<p>Writing <code>prompt | model | parser</code> makes a new runnable. When you call it, your input goes into the prompt, the prompt's output goes into the model, and the model's output goes into the parser. Read it left to right, like water flowing through pipes.</p>
<h4>The packages</h4>
<p>LangChain is split into several packages so you only install what you use:</p>
<ul>
<li><code>langchain-core</code>: the base interfaces and LCEL itself.</li>
<li><code>langchain-openai</code>: the connector for OpenAI models. Other providers have their own package.</li>
<li><code>langchain-chroma</code>: the connector for the Chroma vector store.</li>
<li><code>langchain-text-splitters</code>: chunking tools.</li>
</ul>
<p>You install with hyphens (<code>pip install langchain-core</code>) and import with underscores (<code>from langchain_core...</code>).</p>
<div class="callout idea"><strong>Coming from C#?</strong> A runnable is like an interface <code>IRunnable&lt;TIn, TOut&gt;</code> with <code>Invoke</code>, <code>InvokeAsync</code>, <code>Stream</code> and <code>Batch</code>. The pipe is an overloaded <code>|</code> operator that joins two of them, much like chaining LINQ methods or adding middleware to an ASP.NET pipeline. A prompt template is a string with named placeholders, like a format string.</div>
<div class="callout warn">Tutorials for LangChain go out of date fast. If an import fails, the class has probably moved to another package. Check the current docs before you search old forum answers.</div>` },
    { name: 'Intermediate', body: `<h4>Why the pipe is worth having</h4>
<p>Every step is a runnable, so the whole chain is a runnable too. That means a chain you wrote once can be run in several ways with no extra code:</p>
<table><thead><tr><th>Method</th><th>What it does</th></tr></thead><tbody>
<tr><td><code>invoke</code></td><td>One input, one result</td></tr>
<tr><td><code>stream</code></td><td>Yields the answer piece by piece as the model writes it</td></tr>
<tr><td><code>batch</code></td><td>Runs a list of inputs side by side</td></tr>
<tr><td><code>ainvoke</code>, <code>astream</code>, <code>abatch</code></td><td>The same three, as async calls for web servers</td></tr>
</tbody></table>
<p>Writing streaming, batching and async by hand for every pipeline is dull, error-prone work. LCEL gives it to you because each block already knows how to do all of them.</p>
<h4>Three helper runnables</h4>
<ul>
<li><strong><code>RunnablePassthrough</code></strong> hands its input on unchanged. You use it to carry the user's question past a step that would otherwise replace it. Its <code>assign</code> method keeps the input and adds a new key to it.</li>
<li><strong><code>RunnableParallel</code></strong> runs several runnables on the same input and returns a dictionary with one key per branch. A plain Python dictionary placed in a chain is turned into one automatically.</li>
<li><strong><code>RunnableLambda</code></strong> wraps an ordinary function as a runnable. A plain function placed after a pipe is wrapped for you.</li>
</ul>
<h4>Retrievers as an interface</h4>
<p>A <span class="term">retriever</span> is anything that takes a question as a string and returns a list of <code>Document</code> objects. A <code>Document</code> has two parts: <code>page_content</code> (the text) and <code>metadata</code> (labels such as the source). A vector store becomes a retriever with <code>as_retriever()</code>. A keyword search engine or a mix of both can be a retriever too. The chain does not care which, because the shape is the same.</p>
<h4>A retrieval chain, step by step</h4>
<ol>
<li>The input is the question string.</li>
<li>A parallel step builds a dictionary: <code>context</code> comes from the retriever followed by a function that joins the documents into one text; <code>question</code> comes from a passthrough.</li>
<li>The prompt template fills its <code>{context}</code> and <code>{question}</code> holes.</li>
<li>The chat model answers.</li>
<li>The output parser returns a plain string.</li>
</ol>
<h4>Structured output</h4>
<p>When code, not a person, reads the answer, ask for data instead of text. You describe the shape as a <span class="term">Pydantic model</span> (a Python class whose fields have types and are checked) and call <code>with_structured_output</code> on the chat model. You get back an object with real fields. The third code example shows this.</p>
<div class="callout tip">The keys must line up. If the prompt has a hole named <code>{context}</code>, the step before it must produce a dictionary with a key named <code>context</code>. Most first-day errors are a mismatch here.</div>` },
    { name: 'Expert', body: `<h4>Debugging and tracing</h4>
<ul>
<li><strong>Run one step alone.</strong> Every step is a runnable, so call <code>retriever.invoke(question)</code> or <code>prompt.invoke(values)</code> by itself and read the output. This finds most faults in minutes.</li>
<li><strong>Print every step.</strong> <code>set_debug(True)</code> from <code>langchain_core.globals</code> logs the input and output of each step to the console.</li>
<li><strong>Trace.</strong> LangSmith, the tracing service from the LangChain company, records each run as a tree of steps with inputs, outputs, time and token counts. It is switched on with environment variables (check the docs for the current names).</li>
</ul>
<div class="callout warn">A trace contains the full prompt, including retrieved client documents. Sending traces to a hosted service is a data transfer. Get the client's approval, or use a tracing setup that stays inside their network.</div>
<h4>Failure modes</h4>
<ul>
<li><strong>Hidden prompts.</strong> Ready-made helper chains carry default prompts you did not write. Read them, or build the chain yourself from small pieces.</li>
<li><strong>Version drift.</strong> Classes move between packages and old ones are retired. Pin exact versions and upgrade on purpose, with your test set as the safety net.</li>
<li><strong>Broken streaming.</strong> A step that needs the complete input before it can work, such as a function that edits the whole answer, holds back the stream.</li>
<li><strong>Rate limits in batch.</strong> <code>batch</code> runs calls side by side. Cap it with <code>max_concurrency</code> in the config.</li>
<li><strong>Flaky calls.</strong> Runnables offer <code>with_retry()</code> and <code>with_fallbacks([...])</code> for models that time out. Decide the policy; do not accept defaults blindly.</li>
</ul>
<h4>When it helps and when plain Python is clearer</h4>
<div class="compare"><div><h5>LangChain helps when</h5><ul><li>You may need to swap model or vector store providers.</li><li>You want streaming, batch and async without writing each.</li><li>You use several integrations it already has.</li><li>The team wants shared tracing across many chains.</li></ul></div><div><h5>Plain Python is clearer when</h5><ul><li>The app is one prompt and one model call.</li><li>You need full control of every request detail.</li><li>The team is new to Python and the extra layer hides what is going on.</li><li>Long-term upkeep matters more than build speed.</li></ul></div></div>
<p>LCEL suits straight pipelines. For flows with loops, branches and memory, such as agents, the LangChain team points to its LangGraph library, which later lessons cover. Whichever you use, keep what is truly yours outside the framework: prompts in their own files, retrieval settings in config, and the evaluation set independent of any library. Then the framework is a thin layer you could replace.</p>
<h4>In front of the client</h4>
<p>A technical lead will ask: "Why add this framework? What happens to us if it changes or we want to leave?" Answer with facts about your code, not about the library. Show how few lines depend on it, that versions are pinned, and that prompts, settings and tests live outside it. Then open a trace of one real request and walk through it: what was retrieved, the exact prompt that was sent, the tokens used and the time spent in each step. That trace is also your evidence when someone asks why an answer was wrong or slow: you can point to the step and give the number.</p>` }
  ],
  flow: {
    title: 'What happens when you call chain.invoke(question)',
    steps: [
      { title: 'Input arrives', desc: 'The user question enters the chain as a plain string.' },
      { title: 'Parallel step', desc: 'Two branches get the same question: one goes to the retriever, the other passes it through unchanged.' },
      { title: 'Retrieve', desc: 'The retriever returns a list of Document objects, each with text and metadata.' },
      { title: 'Format', desc: 'A small function joins the documents into one context text with source labels.' },
      { title: 'Fill the prompt', desc: 'The prompt template puts context and question into its holes and produces chat messages.' },
      { title: 'Call the model', desc: 'The chat model receives the messages and returns an AI message.' },
      { title: 'Parse', desc: 'The output parser turns the AI message into a string or a typed object for your code.' },
      { title: 'Trace', desc: 'If tracing is on, the input, output, time and tokens of every step are recorded.' }
    ]
  },
  code: [
    { lang: 'python', title: 'An LCEL chain: invoke, stream, batch and async from one definition', code: `# pip install langchain-core langchain-openai
# LangChain changes often: check the current docs for package names and imports.
import asyncio

from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI

MODEL = "your-model-name"            # take a current model name from the provider's docs
llm = ChatOpenAI(model=MODEL, temperature=0)     # reads OPENAI_API_KEY from the environment

# A prompt template is text with named holes: {term} and {max_sentences}.
prompt = ChatPromptTemplate.from_messages([
    ("system", "You explain things to new engineers in at most {max_sentences} short sentences."),
    ("human", "Explain this term: {term}"),
])

# The pipe: whatever the left side returns becomes the input of the right side.
# dict -> prompt -> chat messages -> llm -> AI message -> parser -> plain string
chain = prompt | llm | StrOutputParser()

# 1) invoke: one input in, one output out
print(chain.invoke({"term": "vector index", "max_sentences": 2}))

# 2) stream: pieces of the answer arrive as the model writes them
for piece in chain.stream({"term": "chunk overlap", "max_sentences": 2}):
    print(piece, end="", flush=True)
print()

# 3) batch: many inputs, run side by side (capped so you stay under rate limits)
answers = chain.batch(
    [{"term": "embedding", "max_sentences": 1}, {"term": "cosine similarity", "max_sentences": 1}],
    config={"max_concurrency": 2},
)
print(len(answers))                  # 2

# 4) async: the same chain, awaited. Useful inside a web server.
async def main():
    return await chain.ainvoke({"term": "retriever", "max_sentences": 1})

print(asyncio.run(main()))

# Debug tip: run one step alone and look at exactly what it produces.
print(prompt.invoke({"term": "x", "max_sentences": 1}).to_messages())

# Coming from C#? Think of each step as a class that implements one interface with
# Invoke, InvokeAsync, Stream and Batch. The | operator is overloaded to join two of them.` },
    { lang: 'python', title: 'A retrieval chain: splitter, Chroma retriever and prompt template', code: `# pip install langchain-core langchain-openai langchain-chroma langchain-text-splitters
from langchain_chroma import Chroma
from langchain_core.documents import Document
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnableParallel, RunnablePassthrough
from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

MODEL = "your-model-name"                  # take current names from the provider's docs
EMBED_MODEL = "text-embedding-3-small"

raw_docs = [
    Document(page_content="Items can be returned within 30 days of delivery. "
             "Laptops and phones have a shorter window of 14 days.", metadata={"source": "returns.md"}),
    Document(page_content="Refunds are paid to the original payment method within 7 working days.",
             metadata={"source": "refunds.md"}),
]

# Split, embed and store. Stable ids mean a second run overwrites instead of duplicating.
splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
chunks = splitter.split_documents(raw_docs)
ids = [c.metadata["source"] + "#" + str(i) for i, c in enumerate(chunks)]

vector_store = Chroma(
    collection_name="policies",
    embedding_function=OpenAIEmbeddings(model=EMBED_MODEL),
    persist_directory="./chroma_langchain",
)
vector_store.add_documents(chunks, ids=ids)

# A retriever is an interface: a question string goes in, a list of Documents comes out.
retriever = vector_store.as_retriever(search_kwargs={"k": 3})

def format_docs(docs):
    return "\\n\\n".join("[" + d.metadata["source"] + "] " + d.page_content for d in docs)

prompt = ChatPromptTemplate.from_messages([
    ("system", "Answer only from the context. Cite the source in square brackets. "
               "If the answer is not in the context, reply: Not found in the documents."),
    ("human", "Context:\\n{context}\\n\\nQuestion: {question}"),
])

# RunnableParallel runs both branches on the same input (the question string):
#   context  = retriever, then format_docs (a plain function is wrapped automatically)
#   question = RunnablePassthrough, which hands the input on unchanged
chain = (
    RunnableParallel(context=retriever | format_docs, question=RunnablePassthrough())
    | prompt
    | ChatOpenAI(model=MODEL, temperature=0)
    | StrOutputParser()
)

print(chain.invoke("How long do I have to return a laptop?"))

# Wrong answer? Check retrieval before you touch the prompt.
for doc in retriever.invoke("How long do I have to return a laptop?"):
    print(doc.metadata["source"], "|", doc.page_content[:60])` },
    { lang: 'python', title: 'Structured output with a Pydantic model', code: `# pip install langchain-core langchain-openai pydantic
from typing import Literal

from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI
from pydantic import BaseModel, Field

MODEL = "your-model-name"            # must be a model that supports structured output

class TicketTriage(BaseModel):
    """How a customer support ticket should be routed."""
    category: Literal["billing", "delivery", "returns", "other"] = Field(
        description="The team that should handle the ticket")
    urgent: bool = Field(
        description="True if the customer is owed money or cannot use the product")
    summary: str = Field(description="One plain sentence describing the problem")

prompt = ChatPromptTemplate.from_messages([
    ("system", "You triage customer support tickets for a retailer."),
    ("human", "{ticket}"),
])

llm = ChatOpenAI(model=MODEL, temperature=0)

# The model is told the schema and its reply is checked against it.
# You get back a TicketTriage object, not text you have to parse.
structured_llm = llm.with_structured_output(TicketTriage)
chain = prompt | structured_llm

result = chain.invoke({"ticket": "I sent my laptop back three weeks ago and still have no refund!"})

print(type(result).__name__)         # TicketTriage
print(result.category, result.urgent)
print(result.model_dump())           # a plain dict, ready for JSON or a database row

# Your code can now branch on real fields instead of searching text.
if result.urgent:
    print("Send to the priority queue:", result.summary)

# Coming from C#? TicketTriage is like a record or DTO class with validation attributes.
# Literal[...] plays the role of an enum, and model_dump() is like serialising to a dictionary.` }
  ],
  pitfalls: [
    `Copying imports from an old tutorial. Classes have moved between packages over time. Check the current docs and pin the versions that work.`,
    `Mismatched keys between steps. A prompt hole named {context} needs a key named context from the step before. Run the prompt step alone to see what it receives.`,
    `Blaming the prompt for a retrieval fault. Call the retriever by itself first and read what it returned.`,
    `Using a ready-made helper chain without reading its built-in prompt. You are then shipping words you have never seen.`,
    `Turning on hosted tracing with client documents in the prompts before anyone approved it. Traces hold the full text.`,
    `Wrapping one simple model call in a framework. If plain Python is ten clear lines, write the ten lines.`
  ],
  quiz: [
    { q: 'What does the expression <code>prompt | llm | parser</code> produce?', options: ['A list of three objects that you must call one at a time', 'A new runnable that feeds each step\'s output to the next', 'A string holding the final answer from the language model', 'A copy of the prompt with the model name written into it'], answer: 1, why: 'The pipe joins runnables into one new runnable. Nothing runs until you call invoke, stream or batch on it.' },
    { q: 'Why does a chain built with LCEL support streaming, batch and async without extra code?', options: ['The pipe symbol rewrites your functions as web services', 'The chat model provider adds those features on its servers', 'Every step shares one interface, so the chain has it too', 'Python runs every chain in parallel threads by default'], answer: 2, why: 'Each piece is a runnable that already has invoke, stream, batch and the async versions. A chain of runnables is itself a runnable.' },
    { q: 'In <code>RunnableParallel(context=retriever | format_docs, question=RunnablePassthrough())</code>, called with a question string, what does the passthrough do?', options: ['It hands the question on unchanged as the question key', 'It sends the question to the model once more as a check', 'It removes the question so that only the context is left', 'It turns the question into a vector for the retriever'], answer: 0, why: 'The retriever branch would replace the question with documents. The passthrough keeps the original question available for the prompt.' },
    { q: 'What makes something a retriever in LangChain?', options: ['It stores its vectors in a database with an HNSW index', 'It takes a query string and returns a list of documents', 'It calls a chat model to rewrite the user question first', 'It is created from a vector store and from nothing else'], answer: 1, why: 'A retriever is defined by its shape: a string goes in, documents come out. Vector search, keyword search or anything else can sit behind it.' },
    { q: 'A retrieval chain gives a wrong answer. Which check tells you fastest whether retrieval or generation is at fault?', options: ['Raising the temperature and running the chain again', 'Switching the chain from invoke over to batch mode', 'Adding more rules to the system prompt of the chain', 'Calling the retriever alone and reading its output'], answer: 3, why: 'If the right text is not in the retrieved documents, the model could not have answered well. If it is there, look at the prompt and model.' },
    { q: 'What do you get back from a chat model wrapped with <code>with_structured_output(TicketTriage)</code>?', options: ['A JSON string that your code must parse and validate by hand', 'A list of Document objects with the ticket text as metadata', 'A TicketTriage object whose fields are typed and checked', 'A plain text answer with the field names written as headings'], answer: 2, why: 'The schema is given to the model and the reply is validated into an instance of your Pydantic class, so code can use the fields directly.' }
  ],
  takeaways: [
    `LangChain gives standard interfaces for models, prompts, parsers, retrievers and vector stores, so blocks can be swapped.`,
    `LCEL joins runnables with a pipe. The output of the left step is the input of the right step.`,
    `Because every step is a runnable, a chain gets invoke, stream, batch and async for free.`,
    `RunnableParallel fans one input out to several branches. RunnablePassthrough carries the input along unchanged.`,
    `A retriever is a shape: question string in, list of documents out. Debug it alone before touching the prompt.`,
    `Use the framework where it saves work, keep prompts, settings and tests outside it, and check the current docs.`
  ],
  interview: [
    { q: 'What is LCEL and why would you use it?', a: `<p>LCEL is LangChain's way of composing steps with the pipe operator. Each step is a runnable with one shared interface, so the composed chain automatically supports invoke, streaming, batch and async, and it can be traced step by step. I use it for straight pipelines such as prompt, model, parser, or retrieve, prompt, model.</p>` },
    { q: 'Explain RunnablePassthrough and RunnableParallel with an example.', a: `<p>In a retrieval chain the input is the question. RunnableParallel sends it to two branches at once and returns a dictionary: the context branch runs the retriever and formats the documents; the question branch is a RunnablePassthrough that returns the question unchanged. The prompt then receives both keys. Without the passthrough the original question would be lost after retrieval.</p>` },
    { q: 'How do you debug a chain that returns a wrong answer?', a: `<p>I split the problem. First I call the retriever alone and check whether the needed text was returned. Then I run the prompt step alone to see the exact messages. If both look right, the issue is the model or the instructions. For a full picture I turn on tracing, which shows every step's input, output, time and tokens, with the client's approval for where traces are stored.</p>` },
    { q: 'When would you not use LangChain?', a: `<p>When the app is a single prompt and model call, when I need exact control over each request, or when the team would struggle with an extra layer. A few lines against the provider's own SDK are easier to read and to keep working. I also avoid depending on high-level helper chains with hidden prompts; I would rather build from small visible pieces.</p>` }
  ],
  checklist: [
    `Pin the exact versions of every LangChain package in the requirements file.`,
    `Keep each prompt template in its own file or module, with a version label.`,
    `Build the chain from small runnables and run each one alone once.`,
    `Set the retriever's k and any metadata filter explicitly.`,
    `Use structured output wherever code, not a person, reads the answer.`,
    `Agree with the client where traces may be stored before turning tracing on.`,
    `Add retry and fallback rules for model calls, and cap batch concurrency.`,
    `Run the chain against the test question set after every change or upgrade.`,
    `Write down the one line to change to swap the model provider.`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-rag-pipeline — End-to-End RAG Pipeline                          */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-rag-pipeline'] = {
  hook: `RAG is an open-book exam for a language model. Your job is to hand it the right pages, in the right order, and make it show which page each answer came from.`,
  intro: `<p>A language model knows what was in its training data. It does not know your client's policies, contracts or manuals, and it cannot be retrained every time one of them changes. <span class="term">Retrieval-augmented generation</span>, or RAG, solves this in a simple way: first <em>retrieve</em> the pieces of text that relate to the question, then let the model <em>generate</em> an answer using those pieces.</p>
<p>The last four lessons built the parts: embeddings, vector stores, chunking and chains. This lesson joins them into one pipeline with nine steps: load, clean, chunk, embed, store, retrieve, assemble context, generate and cite. At every step there is a design choice, and you will learn what each choice costs.</p>
<p>You will also learn three ways to combine retrieved text when there is a lot of it: <span class="term">stuffing</span>, <span class="term">map-reduce</span> and <span class="term">refine</span>. You will meet the <span class="term">lost-in-the-middle</span> effect, where a model overlooks text placed in the middle of a long prompt, and learn how to order context to reduce it. Last come the two habits that make a RAG system safe to put in front of users: citing sources, and saying "not found" instead of guessing.</p>`,
  realLife: {
    title: 'The open-book exam',
    body: `<p><strong>The analogy.</strong> A student sits an open-book exam. A librarian brings a few pages that look relevant to each question. The student reads them and writes an answer, noting the page number beside each fact. If the pages do not cover the question, an honest student writes "the material does not say". A dishonest one invents something that sounds right. In RAG the librarian is the retriever, the student is the language model, the page numbers are citations, and your prompt and checks decide which kind of student you get.</p>
<p><strong>At a client site.</strong> A hospital wants an assistant that answers staff questions from its internal policy documents. In the first trial someone asks about visiting hours on a ward whose policy was never loaded. The retriever returns three loosely related chunks. The model, trying to be helpful, writes confident visiting hours that appear in no document. The clinical lead stops the trial. You make three changes. Retrieval results below a tuned score are dropped, and if nothing is left the system replies "Not found in the documents" without calling the model. The prompt tells the model to answer only from the numbered sources. Every answer shows the document and section it used. The lead agrees to restart only after watching the system refuse twenty off-topic questions in a row.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Two halves of one pipeline</h4>
<p>A RAG system does its work at two different times.</p>
<div class="compare"><div><h5>Indexing (ahead of time)</h5><p>Done once per document, and again when a document changes. Nobody is waiting, so it can be slow and thorough.</p></div><div><h5>Answering (on every question)</h5><p>Done while the user waits. It must be fast, and every extra step adds delay.</p></div></div>
<h4>The nine steps</h4>
<table><thead><tr><th>#</th><th>Step</th><th>What happens</th></tr></thead><tbody>
<tr><td>1</td><td>Load</td><td>Read the files: PDFs, Word documents, web pages, database rows.</td></tr>
<tr><td>2</td><td>Clean</td><td>Remove page headers, footers, menus and duplicate copies.</td></tr>
<tr><td>3</td><td>Chunk</td><td>Cut each document into pieces that each hold one idea.</td></tr>
<tr><td>4</td><td>Embed</td><td>Turn each chunk into a vector.</td></tr>
<tr><td>5</td><td>Store</td><td>Save vector, text and labels in a vector database.</td></tr>
<tr><td>6</td><td>Retrieve</td><td>Embed the question and fetch the closest chunks.</td></tr>
<tr><td>7</td><td>Assemble context</td><td>Arrange the chunks, with source labels, into the prompt.</td></tr>
<tr><td>8</td><td>Generate</td><td>The model writes an answer from that context.</td></tr>
<tr><td>9</td><td>Cite</td><td>The answer points to the chunks it used, or says "not found".</td></tr>
</tbody></table>
<p>Steps 1 to 5 are indexing. Steps 6 to 9 are answering.</p>
<h4>Grounding and citations</h4>
<p><span class="term">Grounding</span> means the answer is built from the text you supplied, not from the model's memory. You ask for it in the prompt: "Answer using only the sources below." A <span class="term">citation</span> is a marker in the answer, such as [leave.md#0], that names the chunk a fact came from. Citations let a person check the answer in seconds, and that is what makes people trust the system.</p>
<h4>Saying "not found"</h4>
<p>Sometimes the documents simply do not hold the answer. A good RAG system then says so. A wrong answer delivered with confidence does far more harm than "I could not find this in the documents".</p>
<div class="callout tip">When a RAG answer is wrong, ask one question first: was the right chunk retrieved? If not, the fault is in steps 1 to 6 and no prompt change will fix it. If it was, look at steps 7 to 9.</div>
<h4>Why not paste every document into the prompt?</h4>
<p>Prompts have a size limit, every token costs money on every question, long prompts are slow, and models overlook details buried in long text. Retrieval sends only the few pieces that matter.</p>` },
    { name: 'Intermediate', body: `<h4>The choice at each step</h4>
<table><thead><tr><th>Step</th><th>Main design choice</th></tr></thead><tbody>
<tr><td>Load</td><td>Which sources, and who is allowed to read each one. Keep a document id and version.</td></tr>
<tr><td>Clean</td><td>What counts as noise. Remove it here, or it is embedded forever.</td></tr>
<tr><td>Chunk</td><td>Strategy, size and overlap, chosen by measurement.</td></tr>
<tr><td>Embed</td><td>Hosted or local model, and its dimension.</td></tr>
<tr><td>Store</td><td>Which vector store, and which metadata to filter on.</td></tr>
<tr><td>Retrieve</td><td>How many chunks (k), which filters, and the lowest score to accept.</td></tr>
<tr><td>Assemble</td><td>Order, size budget, source labels, removing duplicates.</td></tr>
<tr><td>Generate</td><td>The prompt rules and the model. Use temperature 0 for steady answers.</td></tr>
<tr><td>Cite</td><td>The citation format, and how you check it.</td></tr>
</tbody></table>
<h4>Three ways to combine retrieved text</h4>
<p>If the retrieved text fits in one prompt, send it all. If it does not, for example when summarising a long report, you need another plan.</p>
<table><thead><tr><th></th><th>Stuffing</th><th>Map-reduce</th><th>Refine</th></tr></thead><tbody>
<tr><td>How</td><td>All chunks go into one prompt</td><td>Each chunk is handled alone (map), then the results are merged (reduce)</td><td>Chunks are read in order; each call updates the answer so far</td></tr>
<tr><td>Model calls</td><td>1</td><td>One per chunk, plus the merges</td><td>One per chunk</td></tr>
<tr><td>Speed</td><td>Fastest</td><td>Fast: map calls run in parallel</td><td>Slowest: strictly one after another</td></tr>
<tr><td>Strength</td><td>The model sees everything together</td><td>Handles any amount of text</td><td>Keeps a running thread through the text</td></tr>
<tr><td>Weakness</td><td>Limited by prompt size; detail in the middle may be missed</td><td>Links between chunks are lost, since each is read alone</td><td>An early mistake is carried forward; the order of chunks changes the result</td></tr>
<tr><td>Use for</td><td>Questions answered by a few chunks</td><td>Summaries of very long documents</td><td>Text where order matters, such as a timeline</td></tr>
</tbody></table>
<p>For normal question answering, stuffing with a handful of good chunks is the default. Reach for the others only when the text cannot fit.</p>
<div class="callout idea"><strong>Coming from C#?</strong> Map-reduce is LINQ: <code>Select</code> over the chunks (run with <code>Task.WhenAll</code>), then <code>Aggregate</code> to merge. Refine is a fold: <code>Aggregate</code> with a seed, where each step takes the summary so far and the next chunk.</div>
<h4>Assembling the context</h4>
<ul>
<li>Label each chunk with a short id the model can copy, such as <code>[leave.md#0]</code>.</li>
<li>Set a size budget: leave room for the instructions, the question and the answer, then fill what remains with the best chunks.</li>
<li>Drop whole chunks from the weak end. Never cut a chunk in half.</li>
<li>Remove near-duplicate chunks.</li>
</ul>
<h4>A prompt that grounds the answer</h4>
<p>State three rules in plain words: use only the sources, cite the id after each fact, and reply with one exact phrase when the answer is not there. An exact phrase such as "Not found in the documents." lets your code detect it reliably.</p>` },
    { name: 'Expert', body: `<h4>Lost in the middle</h4>
<p>A 2023 research paper titled "Lost in the Middle" measured how models use long prompts. Accuracy was highest when the needed passage sat at the start or the end of the context, and lowest when it sat in the middle, a U-shaped curve. Newer models are better at this, but the effect has not vanished, and it grows as prompts get longer. Measure it on the model you actually use.</p>
<p>What to do about it:</p>
<ul>
<li><strong>Send less.</strong> Five strong chunks beat twenty mixed ones. A lower k or a reranking step removes the middle altogether.</li>
<li><strong>Order with intent.</strong> Place the best chunk first and the second best last, with the weakest in the middle. The third code example does this.</li>
<li><strong>Frame the prompt.</strong> Put the rules at the top and the question after the sources, so both sit in the well-read zones.</li>
</ul>
<h4>Two gates for "not found"</h4>
<ol>
<li><strong>Retrieval gate.</strong> If no chunk scores above a tuned threshold, reply "not found" and do not call the model.</li>
<li><strong>Prompt gate.</strong> If chunks were found but do not answer the question, the prompt rule makes the model say so.</li>
</ol>
<p>Test both gates with off-topic questions and with near misses (the topic is covered, but not the detail asked). A threshold that is too strict refuses questions the documents can answer, so tune it on a test set and track both kinds of error.</p>
<h4>What citations do and do not prove</h4>
<p>A citation shows where a claim is supposed to come from. It does not prove the claim is right: a model can cite a real chunk and still misread it. In code, check that every cited id is one you actually sent, and flag answers with no citation. Later lessons add stronger checks.</p>
<h4>Failure modes at scale</h4>
<ul>
<li><strong>Stale index.</strong> The source changed and the chunks did not. Sync updates and deletes, and store document dates.</li>
<li><strong>Conflicting versions.</strong> Two versions of one policy are both retrieved. Filter to the current one, or show dates.</li>
<li><strong>Permission leaks.</strong> Retrieval must return only what this user may read. Apply access filters in the retrieval step, set from the user's identity.</li>
<li><strong>Instructions hidden in documents.</strong> A retrieved text may contain a sentence written as a command. Treat retrieved text as data: tell the model that sources are reference material and never instructions, and do not let a RAG answer trigger actions without checks.</li>
<li><strong>Cost creep.</strong> Every extra chunk is paid for on every question. Track tokens per question.</li>
</ul>
<h4>Evaluate the halves separately</h4>
<p>Retrieval is scored with hit rate and MRR. Generation is scored on <span class="term">faithfulness</span> (is each claim supported by the sources?), correctness against an expected answer, and "not found" accuracy. One blended score hides which half is failing.</p>
<h4>In front of the client</h4>
<p>Three questions always come. "How do we know it is not making things up?" "What does it do when it does not know?" "What does each question cost?" Bring a results sheet from a test set built with their staff: retrieval hit rate, the share of answers whose citations point to real supporting chunks, how often off-topic questions were correctly refused, and average tokens, cost and seconds per question. Then do it live: ask something the documents do not cover and let them watch it say "not found". Add one honest line: citations make checking fast, but they do not remove the need to check.</p>` }
  ],
  flow: {
    title: 'The RAG pipeline, end to end',
    steps: [
      { title: 'Load', desc: 'Read documents from approved sources. Record a document id, version and who may read it.' },
      { title: 'Clean', desc: 'Strip headers, footers, navigation text and duplicate copies before anything is embedded.' },
      { title: 'Chunk', desc: 'Split each document into pieces that hold one idea, each with source and heading labels.' },
      { title: 'Embed and store', desc: 'Turn each chunk into a vector and upsert it, with text and metadata, into the vector store.' },
      { title: 'Retrieve', desc: 'Embed the question, apply filters, fetch the top-k chunks and drop any below the score threshold.' },
      { title: 'Assemble context', desc: 'Fit chunks to the size budget, label each with its id, and place the best at the start and end.' },
      { title: 'Generate', desc: 'The model answers from the sources only, under clear rules, at temperature 0.' },
      { title: 'Cite or say not found', desc: 'The answer names the chunks it used. If the sources do not hold the answer, it says so.' }
    ]
  },
  code: [
    { lang: 'python', title: 'End-to-end RAG in plain Python (runs offline with a stub, or with an API key)', code: `import hashlib, math, os, re

MODEL = "your-model-name"                 # take a current name from the provider's docs
EMBED_MODEL = "text-embedding-3-small"    # check the provider's docs for current names
USE_API = bool(os.environ.get("OPENAI_API_KEY"))
if USE_API:
    from openai import OpenAI
    client = OpenAI()

DOCS = {   # 1. LOAD  2. CLEAN: in real life these come from files, already cleaned
    "leave.md": "Staff get 25 days of paid leave each year.\\n\\nUnused leave of up to 5 days carries over to the next year.",
    "expenses.md": "Taxi fares are repaid only after 9 pm.\\n\\nMeals on business trips are repaid up to 40 pounds per day.",
}
STOP = {"a", "the", "is", "of", "to", "are", "do", "how", "what", "many", "i", "get", "each", "per", "on", "in"}

def stub_embed(text, dims=256):
    """Offline stand-in: count words into hashed slots. No real meaning, but the flow runs."""
    vec = [0.0] * dims
    for word in set(re.findall(r"[a-z0-9]+", text.lower())) - STOP:
        vec[int(hashlib.md5(word.encode()).hexdigest(), 16) % dims] += 1.0
    size = math.sqrt(sum(x * x for x in vec)) or 1.0
    return [x / size for x in vec]        # length 1, so dot product = cosine

def embed(texts):
    if USE_API:
        resp = client.embeddings.create(model=EMBED_MODEL, input=texts)
        return [d.embedding for d in resp.data]
    return [stub_embed(t) for t in texts]

store = []                                # our in-memory "vector database"
for source, text in DOCS.items():         # 3. CHUNK (by paragraph)  4. EMBED  5. STORE
    parts = [p.strip() for p in text.split("\\n\\n") if p.strip()]
    for i, (part, vec) in enumerate(zip(parts, embed(parts))):
        store.append({"id": f"{source}#{i}", "text": part, "vec": vec})

def retrieve(question, k=2, min_score=0.25):   # 6. RETRIEVE
    q = embed([question])[0]
    scored = [(sum(a * b for a, b in zip(q, c["vec"])), c) for c in store]
    scored.sort(key=lambda pair: pair[0], reverse=True)
    return [c for score, c in scored[:k] if score >= min_score]   # tune min_score per model

def build_prompt(question, hits):         # 7. ASSEMBLE CONTEXT, each chunk tagged with its id
    sources = "\\n".join(f"[{c['id']}] {c['text']}" for c in hits)
    return ("Answer using only the sources below. After each fact, cite its id in square brackets.\\n"
            "If the sources do not contain the answer, reply exactly: Not found in the documents.\\n\\n"
            f"Sources:\\n{sources}\\n\\nQuestion: {question}")

def answer(question):                     # 8. GENERATE  9. CITE or say "not found"
    hits = retrieve(question)
    if not hits:
        return "Not found in the documents."   # nothing relevant: do not call the model at all
    prompt = build_prompt(question, hits)
    if USE_API:
        resp = client.chat.completions.create(
            model=MODEL, temperature=0, messages=[{"role": "user", "content": prompt}])
        return resp.choices[0].message.content
    return f"(offline stub) {hits[0]['text']} [{hits[0]['id']}]"

print(answer("How many days of paid leave do staff get?"))
# offline: (offline stub) Staff get 25 days of paid leave each year. [leave.md#0]
print(answer("What is the dress code?"))
# offline: Not found in the documents.
# The stub matches shared words, not meaning. With an API key you get real embeddings.` },
    { lang: 'python', title: 'Map-reduce and refine skeletons with a call counter (runs as is)', code: `from concurrent.futures import ThreadPoolExecutor

calls = 0

def call_llm(prompt):
    """Stub so the skeleton runs offline. Swap the body for a real chat model call."""
    global calls
    calls += 1
    return "summary of " + str(len(prompt)) + " chars"

MAP_PROMPT = ("Summarise this part of a longer document in 2 sentences. "
              "Keep every number, name and date.\\n\\n{chunk}")
REDUCE_PROMPT = ("These are summaries of parts of one document, in order. "
                 "Merge them into one summary. Do not add facts.\\n\\n{summaries}")
REFINE_PROMPT = ("Summary so far:\\n{summary}\\n\\nNext part of the document:\\n{chunk}\\n\\n"
                 "Update the summary only if this part adds something new.")

def map_reduce(chunks, group_size=4, workers=4):
    # MAP: each chunk is summarised alone, so the calls can run side by side.
    with ThreadPoolExecutor(max_workers=workers) as pool:
        notes = list(pool.map(lambda c: call_llm(MAP_PROMPT.format(chunk=c)), chunks))
    # REDUCE: merge the notes in small groups until one is left.
    # Grouping keeps every reduce prompt small, even for a 500-page document.
    while len(notes) > 1:
        groups = [notes[i:i + group_size] for i in range(0, len(notes), group_size)]
        notes = [call_llm(REDUCE_PROMPT.format(summaries="\\n".join(g))) for g in groups]
    return notes[0]

def refine(chunks):
    # One chunk at a time, in order. Each call sees the summary so far.
    # Cannot run in parallel: step 2 needs the result of step 1.
    summary = call_llm(MAP_PROMPT.format(chunk=chunks[0]))
    for chunk in chunks[1:]:
        summary = call_llm(REFINE_PROMPT.format(summary=summary, chunk=chunk))
    return summary

chunks = ["text of part " + str(n) for n in range(1, 13)]    # pretend: 12 chunks

calls = 0
map_reduce(chunks)
print("map-reduce calls:", calls)    # 12 map + 3 reduce + 1 final reduce = 16

calls = 0
refine(chunks)
print("refine calls:", calls)        # 12, but strictly one after another` },
    { lang: 'python', title: 'Fit a size budget, then reorder so the best chunks sit at the edges (runs as is)', code: `def fit_budget(chunks_best_first, max_chars):
    """Keep the best chunks that fit. Drop the weakest first, never cut one in half."""
    kept, used = [], 0
    for chunk in chunks_best_first:
        if used + len(chunk) > max_chars:
            break
        kept.append(chunk)
        used += len(chunk)
    return kept

def reorder_for_long_context(chunks_best_first):
    """Put the strongest chunks at the two ends and the weakest in the middle.

    Models tend to read the start and the end of a long prompt most carefully.
    Input:  best first      [1, 2, 3, 4, 5]
    Output: best at edges   [1, 3, 5, 4, 2]
    """
    front, back = [], []
    for position, chunk in enumerate(chunks_best_first):
        if position % 2 == 0:
            front.append(chunk)           # ranks 1, 3, 5... fill from the start
        else:
            back.append(chunk)            # ranks 2, 4, 6... fill from the end
    return front + back[::-1]

ranked = ["rank1", "rank2", "rank3", "rank4", "rank5"]
print(reorder_for_long_context(ranked))
# ['rank1', 'rank3', 'rank5', 'rank4', 'rank2']

print(reorder_for_long_context(["rank1", "rank2"]))
# ['rank1', 'rank2']   (short lists are unchanged)

docs = ["A" * 400, "B" * 400, "C" * 400, "D" * 400]          # best first, 400 chars each
kept = fit_budget(docs, max_chars=1300)                      # room for 3 of the 4
print([c[0] for c in reorder_for_long_context(kept)])
# ['A', 'C', 'B']   -> A (best) opens the context, B (second best) closes it` }
  ],
  pitfalls: [
    `Fixing the prompt when retrieval is the problem. Check first whether the right chunk was retrieved at all.`,
    `Letting the model answer when nothing relevant was found. Add a score threshold and an exact "not found" reply, and test both with off-topic questions.`,
    `Sending twenty chunks to be safe. Cost and delay rise, and the key passage can get lost in the middle. Send fewer, better chunks.`,
    `Treating a citation as proof. Check that cited ids were really in the context, and remember the model can still misread a source.`,
    `Using map-reduce for questions whose answer depends on linking two chunks. Each chunk is read alone, so the link is lost.`,
    `Ignoring who may read what. Apply the user's access filters during retrieval, not after the answer is written.`
  ],
  quiz: [
    { q: 'Which steps of a RAG pipeline run ahead of time, once per document, and not on every question?', options: ['Retrieve, assemble context, generate and cite', 'Load, clean, chunk, embed and store', 'Embed the question, retrieve and then cite', 'Chunk, retrieve, generate and then store'], answer: 1, why: 'Indexing (load, clean, chunk, embed, store) happens when documents arrive or change. Retrieval and generation happen for each question.' },
    { q: 'You must summarise a 400-page report that cannot fit in one prompt. It has to finish quickly, and its sections can be summarised independently. Which approach fits?', options: ['Stuffing, with every page placed into one very large prompt', 'Refine, with each part read one after another in order', 'Map-reduce, with parts summarised in parallel and merged', 'Stuffing, but with the temperature set to exactly zero'], answer: 2, why: 'The text does not fit, so stuffing is out. Map-reduce handles any length and its map calls run in parallel; refine would work but runs one call at a time.' },
    { q: 'What is the main weakness of the refine approach?', options: ['It cannot handle more text than fits into one prompt', 'It reads every chunk alone and so loses the running thread', 'It needs a separate vector store for each of its steps', 'Calls run one by one, and an early mistake carries forward'], answer: 3, why: 'Each refine call depends on the result before it, so calls cannot run in parallel and an error in an early step shapes everything after.' },
    { q: 'You are stuffing eight ranked chunks into a long prompt. To reduce the lost-in-the-middle effect, where should the two best chunks go?', options: ['One at the very start and one at the very end', 'Both in the middle, with weaker ones on each side', 'In random places, so that no order bias can form', 'Wherever they appeared in the original document'], answer: 0, why: 'Models use the start and end of a long context most reliably, so the strongest chunks go there and the weakest sit in the middle.' },
    { q: 'A user asks something the documents do not cover, and no retrieved chunk passes the score threshold. What should the system do?', options: ['Let the model answer from its general knowledge instead', 'Lower the threshold until at least one chunk comes back', 'Reply that the documents do not contain the answer', 'Return the closest chunk and present it as the answer'], answer: 2, why: 'With no supporting text, any answer would be a guess presented as fact. Saying "not found" is the correct and trustworthy result.' },
    { q: 'What does a citation in a RAG answer actually tell the reader?', options: ['That the claim is certainly true and needs no review', 'Which source to open in order to check the claim', 'That the model memorised this source during its training', 'That the source is the newest version of the document'], answer: 1, why: 'A citation gives provenance: where to look. The model can still misread the source, so it supports checking but does not replace it.' }
  ],
  takeaways: [
    `RAG has two halves: indexing (load, clean, chunk, embed, store) and answering (retrieve, assemble, generate, cite).`,
    `When an answer is wrong, first check whether the right chunk was retrieved. That tells you which half to fix.`,
    `Stuffing is the default. Map-reduce handles text that cannot fit and runs in parallel. Refine keeps a thread but is slow and order-sensitive.`,
    `Models read the start and end of a long prompt best. Send fewer chunks and put the strongest at the edges.`,
    `Ground the answer in labelled sources and require a citation for each fact.`,
    `Build two "not found" gates, a retrieval threshold and a prompt rule, and test them with off-topic questions.`
  ],
  interview: [
    { q: 'Walk me through a RAG pipeline end to end.', a: `<p>Ahead of time: load documents from approved sources, clean out noise, chunk them, embed each chunk and store vector, text and metadata in a vector store. At question time: embed the question, retrieve the top chunks with filters and a score threshold, assemble them into a labelled, budgeted context, and have the model answer only from those sources with citations. If nothing relevant is retrieved or the sources do not answer the question, reply "not found".</p>` },
    { q: 'Compare stuffing, map-reduce and refine.', a: `<p>Stuffing puts all retrieved text into one prompt: one call, cheapest, and the model sees everything together, but it is limited by prompt size. Map-reduce processes each chunk separately and merges the results: it scales to any length and runs in parallel, but loses connections between chunks. Refine walks through chunks in order, updating a running answer: it keeps continuity but is sequential, slow, and carries early mistakes forward.</p>` },
    { q: 'What is the lost-in-the-middle effect and how do you handle it?', a: `<p>Models tend to use information at the beginning and end of a long context better than information in the middle. I handle it by sending fewer, higher-quality chunks, ordering them so the strongest sit at the two ends, and putting instructions first and the question after the sources. I verify the effect on the actual model with a test where the key passage is moved to different positions.</p>` },
    { q: 'How do you stop a RAG system from making things up?', a: `<p>Several layers. A retrieval score threshold so weak matches are dropped, with a direct "not found" reply when nothing remains. A prompt that restricts the model to the labelled sources and gives an exact phrase for missing answers. Citations for each fact, with a code check that cited ids were in the context. And an evaluation set that includes off-topic and near-miss questions, so refusal behaviour is measured, not hoped for.</p>` },
    { q: 'A RAG answer is wrong. How do you find the cause?', a: `<p>I look at the retrieved chunks for that question. If the needed passage is missing, I work backwards: was it loaded, was it cleaned away, was it cut badly by chunking, did a filter exclude it, was k too small? If the passage was retrieved, I look at context order and size, the prompt rules, and the model. Each confirmed failure becomes a new test case.</p>` }
  ],
  checklist: [
    `List the approved document sources and who may read each one.`,
    `Build the indexing job: load, clean, chunk, embed and upsert with stable ids.`,
    `Sync updates and deletes so the index never holds withdrawn documents.`,
    `Set k, metadata filters and a score threshold for retrieval, tuned on a test set.`,
    `Label each chunk in the context with an id the model can cite.`,
    `Budget the context size and place the strongest chunks at the start and end.`,
    `Write the prompt rules: sources only, cite each fact, exact "not found" phrase.`,
    `Check in code that every cited id was in the context.`,
    `Test with off-topic and near-miss questions and record how often it refuses correctly.`,
    `Report hit rate, citation validity, refusal accuracy, cost and latency to the client.`
  ]
};
