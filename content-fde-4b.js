// NexLearn content: Forward Deployed Engineering, section "Advanced Retrieval & Model Specialization" (file 4b)
// Lessons: fde-distillation-rl, fde-local-models, fde-model-selection, fde-edge-finetune-rag-local
window.CONTENT = window.CONTENT || {};

/* ------------------------------------------------------------------ */
/* fde-distillation-rl: Knowledge Distillation, RLHF & DPO             */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-distillation-rl'] = {
  hook: `A small model can learn one job from a big model, and any model can learn taste from nothing more than "this answer, not that one".`,
  intro: `<p>This lesson covers two ways to shape a model after it has been trained. The first is <span class="term">knowledge distillation</span>: a large model, called the <span class="term">teacher</span>, labels a lot of data, and a small model, called the <span class="term">student</span>, learns from those labels. The student ends up much cheaper and faster, and for one narrow job it can get close to the teacher.</p>
<p>The second is <span class="term">preference tuning</span>: teaching a model which of two answers people like more. The classic method is <span class="term">RLHF</span> (Reinforcement Learning from Human Feedback). A newer and simpler method is <span class="term">DPO</span> (Direct Preference Optimisation). Both start from the same raw material: pairs of answers where someone picked the better one.</p>
<p>As a forward deployed engineer you will rarely run full RLHF. But clients ask "can we make a small model that does what the big one does?" and "can it learn from our staff's thumbs up and thumbs down?" every month. You need to know what is possible, what it costs, what can go wrong, and what the licence allows.</p>
<p>One note before we start. The parts about licences and terms of service are general information, not legal advice. Always confirm with the client's legal counsel or compliance team.</p>`,
  realLife: {
    title: 'The head chef, the apprentice and the optician',
    body: `<p><strong>The analogy.</strong> A head chef tastes a hundred sauces a day. An apprentice stands next to her and writes down what she says. She does not only say "good" or "bad". She says "mostly right, a bit too salty, close to the lemon one". Those shades teach the apprentice far more than a plain yes or no. After a few months the apprentice can make the house sauce alone, faster and for a lower wage. That is distillation, and the chef's shades of opinion are the "soft labels" you will meet below.</p>
<p>Now think of an eye test. The optician never asks you to give a lens a score out of ten. She asks, "Which is clearer, one or two?" again and again. From many small choices she finds the right lens. That is preference tuning: no scores, only "this one, not that one".</p>
<p><strong>At a client site.</strong> An insurer uses a large hosted model to sort two million claim emails a month into 14 queues. It works, but the bill is high and replies take two seconds. You first check the provider's terms and the client's contract with their counsel to see what the outputs may be used for. With a permitted teacher you label 40,000 old emails, train a small student, and test both on 500 emails that claim handlers labelled by hand. Later the handlers pick the better of two draft replies in their normal tool. Those picks become preference pairs for a DPO pass, so the drafts sound like the insurer and not like a robot.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Distillation in one picture</h4>
<p>Picture a big, slow expert and a small, quick trainee. You give the expert 50,000 real examples and write down its answer for each one. Then you train the trainee on those question and answer pairs. The expert is the <span class="term">teacher</span>. The trainee is the <span class="term">student</span>. Nobody had to label 50,000 examples by hand. The teacher did it.</p>
<p>The student does not become as smart as the teacher in general. It becomes good at <em>the one job you showed it</em>. That is the trade you are making.</p>
<h4>Soft labels and temperature, briefly</h4>
<p>A <span class="term">hard label</span> is one answer: "billing". A <span class="term">soft label</span> is the teacher's full opinion: "billing 80%, bug 15%, other 5%". The soft label carries more information. It tells the student that this email also looks a little like a bug report.</p>
<p><span class="term">Temperature</span> is a number that flattens those percentages so the small ones are easier to see and learn from. It is the same idea as the temperature setting you use when you generate text.</p>
<div class="callout tip">With hosted chat models you normally get only the text of the answer, not the full list of percentages. So in practice the student learns from the teacher's written answers. People still call this distillation.</div>
<h4>When it pays</h4>
<table><thead><tr><th>Reason</th><th>What changes</th></tr></thead><tbody>
<tr><td>Cost</td><td>A small model costs far less per request, which matters at high volume.</td></tr>
<tr><td>Latency (waiting time)</td><td>Small models answer faster, which matters in live chat or on a phone call.</td></tr>
<tr><td>On-device</td><td>A small model can run on a laptop, a phone or a factory box with no internet.</td></tr>
</tbody></table>
<p>It does not pay when volume is low, when the task keeps changing, or when the task needs broad reasoning that a small model cannot hold.</p>
<h4>Preference tuning in plain words</h4>
<p>Sometimes there is no single right answer, only a better and a worse one: tone, length, how careful a reply sounds. For that you collect pairs. A person sees two answers to the same question and picks one.</p>
<ul>
<li><strong>RLHF</strong> uses those picks to train a second model that gives scores, and then trains the main model to earn high scores.</li>
<li><strong>DPO</strong> skips the scoring model. It trains the main model straight from the pairs.</li>
</ul>
<div class="callout warn">Before you distil from a hosted model, read its terms of service. Many providers limit using their outputs to build another model. Check first, build second.</div>` },
    { name: 'Intermediate', body: `<h4>A distillation project, step by step</h4>
<ol>
<li><strong>Pick one narrow task.</strong> "Sort claim emails into 14 queues", not "be good at insurance".</li>
<li><strong>Collect real inputs.</strong> Use real, unlabelled examples from the client, taken through their approved data process.</li>
<li><strong>Let the teacher label them.</strong> Use your best prompt. Ask for a fixed format so you can check it by code.</li>
<li><strong>Filter.</strong> Drop duplicates, broken outputs and low-confidence answers. Have a person check a random sample of a few hundred.</li>
<li><strong>Train the student.</strong> This is normal fine-tuning (see the fine-tuning lesson), often with a LoRA adapter.</li>
<li><strong>Evaluate on human labels.</strong> Score teacher and student on a test set that people labelled, not the teacher.</li>
<li><strong>Ship with a safety net.</strong> Send low-confidence cases back to the teacher or to a person.</li>
</ol>
<h4>Licence and terms-of-service limits</h4>
<ul>
<li><strong>Hosted models.</strong> Terms often restrict using outputs to develop models that compete with the provider. Some providers offer an official distillation feature inside their own platform. Read the current terms.</li>
<li><strong>Open models.</strong> "Open" does not mean "anything goes". Each licence has its own rules on commercial use and on models built from it.</li>
<li><strong>The client's data.</strong> Their contracts and privacy rules decide what may be sent to a teacher at all.</li>
</ul>
<h4>RLHF in three stages</h4>
<ol>
<li><strong>Collect preferences.</strong> People compare two answers to the same prompt and pick the better one.</li>
<li><strong>Train a reward model.</strong> A <span class="term">reward model</span> is a second model that reads an answer and outputs a score. It learns to score the picked answers higher.</li>
<li><strong>Reinforcement learning.</strong> The main model writes answers, the reward model scores them, and the main model is nudged toward higher scores. A common algorithm for this step is PPO (Proximal Policy Optimisation).</li>
</ol>
<p>It is hard because you manage two models and a training loop that can become unstable. It needs many fresh samples and a lot of compute. And the main model can learn to trick the reward model.</p>
<h4>DPO: the shortcut</h4>
<p>DPO needs only a file of rows with three fields: <code>prompt</code>, <code>chosen</code> and <code>rejected</code>. Training raises the chance of the chosen answer and lowers the chance of the rejected one, while a frozen copy of the starting model keeps the new one from drifting too far. There is no reward model and no sampling loop. It runs like ordinary fine-tuning.</p>
<table><thead><tr><th></th><th>RLHF</th><th>DPO</th></tr></thead><tbody>
<tr><td>Reward model</td><td>Yes, trained first</td><td>None</td></tr>
<tr><td>Training loop</td><td>Generate, score, update</td><td>One pass over fixed pairs</td></tr>
<tr><td>Stability</td><td>Touchy, many settings</td><td>Close to normal fine-tuning</td></tr>
<tr><td>Who uses it</td><td>Mostly model labs</td><td>Teams with a few thousand pairs</td></tr>
</tbody></table>
<div class="callout tip"><strong>Coming from C#?</strong> A JSONL file is a text file with one JSON object per line, so you can stream it row by row like reading lines from a log. The <code>trl</code> library from Hugging Face gives you a <code>DPOTrainer</code> class: you pass it a config object and a dataset, then call <code>train()</code>, much like setting up a service with an options object.</div>` },
    { name: 'Expert', body: `<h4>Distillation internals</h4>
<p>In the classic recipe, the student is trained on two targets at once. One is the usual hard label. The other is the teacher's soft label, where both models divide their raw scores by a temperature T before turning them into percentages. A higher T flattens the percentages. The final loss is a weighted mix of the two parts, and the soft part is scaled by T squared so its size stays comparable.</p>
<p>For large language models you usually cannot see the teacher's full percentages, so you distil at the level of whole answers. Three facts follow:</p>
<ul>
<li><strong>The teacher is the ceiling.</strong> The student copies the teacher's mistakes and its bias along with its skill.</li>
<li><strong>Coverage decides quality.</strong> The student is only good on kinds of input it saw. Rare cases need to be added on purpose.</li>
<li><strong>Agreement is not accuracy.</strong> "97% agreement with the teacher" can hide the fact that both are wrong. Only human labels tell you.</li>
</ul>
<h4>DPO internals</h4>
<p>For each row, DPO measures how much more likely the new model makes the chosen answer than the frozen reference model does, and the same for the rejected answer. The loss pushes the first gap above the second. A setting called <code>beta</code> controls how tightly the model stays near the reference. In the <code>trl</code> library a higher beta means less drift. Because the reference model is also needed, memory use is higher than plain fine-tuning unless its numbers are computed ahead of time.</p>
<h4>Risks</h4>
<table><thead><tr><th>Risk</th><th>What it looks like</th><th>Defence</th></tr></thead><tbody>
<tr><td>Reward hacking</td><td>The model finds a shortcut that wins votes: longer answers, flattery, a confident tone.</td><td>Blind human review, length checks, a fact test set that must not get worse.</td></tr>
<tr><td>Bias in preferences</td><td>Five raters from one team decide the taste for everyone.</td><td>Varied raters, written guidelines, measure how often raters agree.</td></tr>
<tr><td>Noisy pairs</td><td>Tired raters click the first option.</td><td>Shuffle left and right, add known-answer checks, drop careless raters.</td></tr>
<tr><td>Narrow data</td><td>Pairs cover only easy prompts, so behaviour shifts oddly elsewhere.</td><td>Sample prompts from real traffic, hold out pairs for testing.</td></tr>
</tbody></table>
<div class="callout warn"><span class="term">Reward hacking</span> means the model optimises the signal you gave it, not the goal you had in mind. If raters reward agreeable answers, you train a model that tells people what they want to hear.</div>
<h4>In front of the client</h4>
<p>The question you will hear is: "Can we copy the big model into a small one and stop paying for it?" A fair answer: for one narrow, stable task, often yes, if the terms allow it, and you will prove it on their data before anyone commits.</p>
<p>Bring evidence, not opinion:</p>
<ul>
<li>One table: teacher versus student on a human-labelled test set, with accuracy, latency and cost per 1,000 requests.</li>
<li>A short written note on the licence and terms check, confirmed by their counsel.</li>
<li>For preference data: how many raters, how often they agreed, and the win rate of the tuned model in a blind review.</li>
<li>The fallback plan for cases the student is unsure about.</li>
</ul>` }
  ],
  flow: {
    title: 'From a big teacher to a small, well-mannered student',
    steps: [
      { title: 'Pick one narrow task', desc: 'Choose a single stable job with high volume, such as sorting emails into fixed queues.' },
      { title: 'Check the terms', desc: 'Confirm with counsel that the teacher model and the client data may be used this way.' },
      { title: 'Teacher labels the data', desc: 'The large model answers thousands of real inputs in a fixed format, saved as JSONL.' },
      { title: 'Filter and spot-check', desc: 'Drop duplicates, broken rows and unsure answers. A person reviews a random sample.' },
      { title: 'Train the student', desc: 'Fine-tune a small model on the clean rows, often with a LoRA adapter.' },
      { title: 'Collect preference pairs', desc: 'Staff pick the better of two answers. Each pick becomes prompt, chosen, rejected.' },
      { title: 'Run a DPO pass', desc: 'Train on the pairs so the student favours the chosen style, staying close to where it started.' },
      { title: 'Test and ship with a fallback', desc: 'Score on human labels, review blind, and route unsure cases to the teacher or a person.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Distillation data loop: teacher labels to JSONL (stub teacher, runs as is)', code: `"""Distillation, step 1: a big "teacher" model labels your raw text.
The result is a JSONL file (one JSON object per line) that a small
"student" model is later fine-tuned on. The teacher below is a stub
so this file runs anywhere; swap in a real, permitted model call."""
import json
from pathlib import Path

LABELS = {"billing", "bug", "how-to", "other"}
MIN_CONFIDENCE = 0.8          # below this, send the row to a human instead

def teacher_label(text: str) -> dict:
    """STUB. In real use: call the large model, ask for JSON back."""
    rules = {"charged": "billing", "refund": "billing",
             "crash": "bug", "error": "bug", "how do i": "how-to"}
    lowered = text.lower()
    for word, label in rules.items():
        if word in lowered:
            return {"label": label, "confidence": 0.95}
    return {"label": "other", "confidence": 0.55}   # the teacher is unsure

def build_dataset(texts: list[str], out_path: Path) -> dict:
    stats = {"kept": 0, "low_confidence": 0, "duplicate": 0}
    seen: set[str] = set()
    with out_path.open("w", encoding="utf-8") as f:
        for raw in texts:
            text = " ".join(raw.split())          # tidy the whitespace
            if text.lower() in seen:              # same text twice adds nothing
                stats["duplicate"] += 1
                continue
            seen.add(text.lower())
            result = teacher_label(text)
            if result["label"] not in LABELS or result["confidence"] < MIN_CONFIDENCE:
                stats["low_confidence"] += 1      # never train on a guess
                continue
            row = {"messages": [
                {"role": "user", "content": "Classify this ticket: " + text},
                {"role": "assistant", "content": result["label"]},
            ]}
            f.write(json.dumps(row) + "\\n")
            stats["kept"] += 1
    return stats

if __name__ == "__main__":
    tickets = [
        "I was charged twice this month",
        "App shows an error when I upload a photo",
        "How do I change my delivery address?",
        "I was  charged twice this month",        # duplicate after tidying
        "Your new logo looks odd",                # teacher is unsure
    ]
    out = Path("student_train.jsonl")
    print(build_dataset(tickets, out))
    print(out.read_text(encoding="utf-8").splitlines()[0])

# Prints:
# {'kept': 3, 'low_confidence': 1, 'duplicate': 1}
# {"messages": [{"role": "user", "content": "Classify this ticket: I was charged twice this month"}, {"role": "assistant", "content": "billing"}]}` },
    { lang: 'json', title: 'Preference dataset (preferences.jsonl): one JSON object per line', code: `{"prompt": "A customer asks why their claim is delayed. Write a short reply.", "chosen": "I am sorry for the wait. Your claim is with our assessor and we still need the repair invoice. Once we have it, we aim to decide within five working days.", "rejected": "Claims take time. Please be patient and do not contact us again about this."}
{"prompt": "Summarise this policy clause for a customer: Cover excludes damage caused by gradual wear.", "chosen": "This policy does not pay for damage that builds up slowly over time, such as normal wear.", "rejected": "The clause is about exclusions. There are many exclusions in insurance and they are all important to read carefully and fully."}
{"prompt": "The customer wrote in Spanish. Reply about their address change.", "chosen": "Hemos actualizado su dirección. No necesita hacer nada más.", "rejected": "We have updated your address. You do not need to do anything else."}` },
    { lang: 'python', title: 'DPO with trl: a setup sketch (needs a GPU; check the docs before you run it)', code: `"""DPO with the Hugging Face trl library. This is a SETUP SKETCH to show
the moving parts, not a tuned recipe. It needs a GPU and:
    pip install trl transformers datasets peft
trl changes between versions, so read the DPOTrainer page first:
    https://huggingface.co/docs/trl/dpo_trainer"""
from datasets import load_dataset
from peft import LoraConfig
from transformers import AutoModelForCausalLM, AutoTokenizer
from trl import DPOConfig, DPOTrainer

BASE_MODEL = "your-small-open-model"   # take a current name from the model hub

# 1. Data: every row has three text fields: prompt, chosen, rejected.
dataset = load_dataset("json", data_files="preferences.jsonl", split="train")
parts = dataset.train_test_split(test_size=0.1, seed=42)   # hold out 10%

# 2. The model to tune. trl keeps a frozen reference copy for the DPO loss.
model = AutoModelForCausalLM.from_pretrained(BASE_MODEL)
tokenizer = AutoTokenizer.from_pretrained(BASE_MODEL)

# 3. Settings. Start small and compare runs on your held-out pairs.
args = DPOConfig(
    output_dir="dpo-claims-tone",
    beta=0.1,                        # higher = stay closer to the start model
    learning_rate=1e-5,              # DPO uses small learning rates
    num_train_epochs=1,
    per_device_train_batch_size=4,
    logging_steps=10,
)

# 4. Train a small LoRA adapter instead of every weight.
trainer = DPOTrainer(
    model=model,
    args=args,
    train_dataset=parts["train"],
    eval_dataset=parts["test"],        # scored only if you set an eval schedule
    processing_class=tokenizer,      # older trl versions call this "tokenizer"
    peft_config=LoraConfig(r=16, lora_alpha=32, task_type="CAUSAL_LM"),
)
trainer.train()
trainer.save_model("dpo-claims-tone/final")

# 5. Not done yet: run your normal test set on the result. A model can win
#    more preference votes and still get worse at facts.` }
  ],
  pitfalls: [
    `Testing the student against the teacher's own labels. High agreement can mean both are wrong. Always keep a test set that people labelled.`,
    `Distilling from a hosted model without reading its terms. Check the provider's current terms and the client's contract with their counsel before you generate a single label.`,
    `Training on every teacher output. Drop duplicates, broken formats and low-confidence answers, and spot-check a sample by hand.`,
    `Collecting preferences from three people on one team. Their taste becomes the model's taste. Use varied raters and written guidelines.`,
    `Checking only the win rate after DPO. The model may have learned to write longer or more flattering answers. Re-run your fact and format tests too.`,
    `Expecting a small student to match the teacher on everything. Distillation buys one narrow skill, not general intelligence.`
  ],
  quiz: [
    { q: `In knowledge distillation, what does the student model learn from?`, options: [`The teacher model's answers on many example inputs`, `A compressed copy of the teacher model's weight files`, `The original text the teacher was first trained on`, `Human votes between pairs of the teacher's answers`], answer: 0, why: `The teacher labels a large set of inputs and the student is trained on those input and answer pairs. No weights are copied.` },
    { q: `Why can a soft label teach a student more than a hard label?`, options: [`It is always more accurate than a label written by a person`, `It shows how likely the teacher finds the other classes too`, `It takes less disk space than storing a single class name`, `It removes the need to keep a separate held-out test set`], answer: 1, why: `A soft label such as "billing 80%, bug 15%" tells the student which classes look alike. A hard label gives only the top answer.` },
    { q: `Your student agrees with the teacher on 97% of a test set that the teacher labelled. What is still missing?`, options: [`A higher temperature, because agreement should reach 100%`, `A reward model, because agreement needs a learned score`, `A test on human labels, because the teacher may be wrong`, `A larger student, because 97% shows it has too few weights`], answer: 2, why: `Agreement only shows the student copies the teacher. If the teacher is wrong, the student is wrong in the same way, and only human labels reveal it.` },
    { q: `What is the main practical difference between DPO and classic RLHF?`, options: [`DPO needs no preference data from people or models at all`, `DPO trains a reward model first and then skips the RL step`, `DPO only works for classifiers and not for text generators`, `DPO trains on preference pairs directly, with no reward model`], answer: 3, why: `RLHF trains a separate reward model and then runs reinforcement learning. DPO learns straight from chosen and rejected pairs in one fine-tuning style pass.` },
    { q: `Raters tended to pick the longer answer. After tuning, the model pads every reply. What is this called?`, options: [`Reward hacking: it learned the shortcut, not the goal`, `Catastrophic forgetting: it lost what it knew before`, `Quantisation loss: fewer bits per weight made it wordy`, `Underfitting: it did not train long enough on the pairs`], answer: 0, why: `The model optimised the signal in the data (length wins votes) instead of the real goal (helpful answers). That is reward hacking.` },
    { q: `A client wants to distil a hosted model into their own small model. What is the right first step?`, options: [`Pick the smallest student that fits in a laptop's memory`, `Check the provider's terms and the contract with counsel`, `Collect preference pairs so DPO can replace the teacher`, `Start labelling now, since outputs always belong to the user`], answer: 1, why: `Many providers restrict using outputs to build other models. The licence check comes before any data is generated, and counsel confirms it.` }
  ],
  takeaways: [
    `Distillation: a big teacher labels data, a small student learns from it. You trade breadth for cost, speed and the option to run on a device.`,
    `Soft labels carry the teacher's shades of opinion. With hosted models you usually only get text, so you distil from written answers.`,
    `RLHF = preferences, then a reward model, then reinforcement learning. It works but it is hard to run.`,
    `DPO learns directly from rows of prompt, chosen, rejected. No reward model, and it trains like normal fine-tuning.`,
    `The student inherits the teacher's mistakes, and a preference-tuned model inherits the raters' taste. Test on human labels and review blind.`,
    `Check licences and terms before you generate labels. Confirm with the client's counsel.`
  ],
  checklist: [
    `Write down the one narrow task and the pass bar for the student`,
    `Confirm with counsel that the teacher's terms and the data rules allow distillation`,
    `Build a human-labelled test set before you generate any teacher labels`,
    `Generate teacher labels in a fixed format and save them as JSONL`,
    `Filter duplicates, broken rows and low-confidence answers, then spot-check a sample`,
    `Fine-tune the student and compare it with the teacher on the human-labelled set`,
    `Collect preference pairs with written rater guidelines and shuffled answer order`,
    `Measure how often raters agree before you train on their picks`,
    `Re-run fact and format tests after DPO, not only the win rate`,
    `Ship with a fallback path for cases the student is unsure about`
  ],
  interview: [
    { q: `Explain knowledge distillation to a non-technical client.`, a: `<p>A large, expensive model answers a big pile of your real examples. We then train a small, cheap model on those answers. The small model becomes good at that one job, at a fraction of the cost and waiting time. It does not become as capable as the large one in general, and we prove its quality on examples your own staff labelled.</p>` },
    { q: `Why is RLHF considered hard, and what does DPO change?`, a: `<p>RLHF has three moving parts: collecting human comparisons, training a reward model to score answers, and a reinforcement learning loop that pushes the main model toward high scores. The loop is unstable, needs many samples, and the main model can learn to fool the reward model. DPO removes the reward model and the loop. It trains directly on pairs of a chosen and a rejected answer, with a frozen reference model to limit drift, so it behaves like ordinary fine-tuning.</p>` },
    { q: `What is reward hacking and how do you guard against it?`, a: `<p>It is when a model finds a shortcut that raises the training signal without meeting the real goal, for example writing longer or more flattering answers because raters tended to pick those. Guards: blind human review of outputs, checks on length and tone, a fact and format test set that must not get worse, and varied raters with clear guidelines.</p>` },
    { q: `Your student matches the teacher on 96% of cases. Is it ready to ship?`, a: `<p>Not on that number alone. I would ask what the 96% was measured against. If it is agreement with teacher labels, I need accuracy on a human-labelled set for both models, a look at the 4% where they differ, results per category so a weak class is not hidden in the average, and a fallback for low-confidence cases. I would also confirm the licence check is done.</p>` }
  ]
};

/* ------------------------------------------------------------------ */
/* fde-local-models: Local Deployment: Ollama, GGUF, Llama 3, Phi-3... */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-local-models'] = {
  hook: `A model that writes decent answers can run on the laptop in front of you, with the network cable pulled out.`,
  intro: `<p>So far you have mostly called models that live in someone else's data centre. A <span class="term">local model</span> is different: the model file sits on hardware you or your client control. That can be a laptop, a server in the client's own rack, or a small box on a factory floor. The prompt never leaves the building.</p>
<p>This became practical because of two things. First, good <span class="term">open-weight models</span>: models whose weight files you are allowed to download, such as the Llama 3, Phi-3 and Mistral families. Second, <span class="term">quantisation</span>: storing each number in the model with fewer bits, so a model that needed 16 GB now fits in about 5 GB with only a small drop in quality.</p>
<p>In this lesson you learn why a client would want this, what it costs them, and how to do it with <span class="term">Ollama</span>, the most common tool for running models on your own machine. You will pull a model, call it over HTTP, point existing OpenAI-style code at it, and work out how much memory a model needs before you download it.</p>
<p>Tools in this area change quickly. Commands and defaults below were checked against the Ollama docs, but always look at the current docs before a client demo.</p>`,
  realLife: {
    title: 'Cooking at home instead of eating out',
    body: `<p><strong>The analogy.</strong> A restaurant is easy. You order, a professional kitchen cooks, and you pay per meal. Cooking at home is the other deal. Nobody sees what you eat. There is no bill per plate. It still works when the restaurant is closed. But you buy the stove, your menu is smaller, and you do the washing-up. A hosted model is the restaurant. A local model is your own kitchen.</p>
<p><strong>At a client site.</strong> A hospital wants short summaries of discharge notes. Its rules say patient text must not leave the hospital network. A hosted model is ruled out before anyone tests it. With sign-off from the hospital's IT security team, you install Ollama on a server in their data centre, load an open model at 4-bit quantisation, and keep the service reachable only from inside the network. You test it on 200 de-identified notes that two doctors have scored. The local model passes the agreed bar. Then you hand over a one-page run book: who patches the server, who updates the model, and who watches the logs.</p>
<p>A manufacturer has the same need for a different reason. Its factory floor has no internet link at all, so the assistant that explains machine error codes has to run on a box next to the line.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>What "local" means</h4>
<p>A model is, in the end, a big file of numbers plus a program that does maths with them. "Local" means both sit on a machine you control. You send text to a program on that machine, not to a company on the internet.</p>
<h4>Why run a model locally</h4>
<ul>
<li><strong>Privacy.</strong> Prompts and answers stay inside the client's network. For hospitals, banks and public bodies this is often the deciding point.</li>
<li><strong>Cost.</strong> There is no bill per token. You pay for hardware and power, whether you send ten requests or ten million.</li>
<li><strong>Offline.</strong> It works on a ship, in a mine or on a factory floor with no internet.</li>
<li><strong>Latency.</strong> There is no trip across the internet. For short answers on good hardware this can feel instant.</li>
</ul>
<h4>The trade-offs</h4>
<table><thead><tr><th>You give up</th><th>What it means</th></tr></thead><tbody>
<tr><td>Quality</td><td>Models that fit on your hardware are usually smaller and weaker than the largest hosted ones.</td></tr>
<tr><td>Hardware</td><td>You need enough memory, and a GPU (graphics chip) if you want speed.</td></tr>
<tr><td>Upkeep</td><td>Updates, security patches, monitoring and capacity are now your job or the client's.</td></tr>
</tbody></table>
<h4>Ollama in one minute</h4>
<p><span class="term">Ollama</span> is a free tool that downloads and runs models with one command. If you know Docker, it will feel familiar: you <code>pull</code> a model, then <code>run</code> it. Ollama also runs a small web server on your own machine at port 11434, so your code can call the model over HTTP.</p>
<h4>The model families you will meet</h4>
<ul>
<li><strong>Llama 3</strong> from Meta: general-purpose models in several sizes.</li>
<li><strong>Phi-3</strong> from Microsoft: small models built to run on modest hardware.</li>
<li><strong>Mistral</strong> from Mistral AI: efficient models, including a well-known 7 billion parameter one.</li>
</ul>
<p>Newer versions and other families exist and keep arriving. Treat these three as examples of sizes and styles, not as a fixed shortlist.</p>
<div class="callout warn">"Open" does not mean "no rules". Each model has its own licence. Some allow any commercial use. Others add conditions. Read the licence for the exact model and version, and have the client's counsel confirm it.</div>` },
    { name: 'Intermediate', body: `<h4>Everyday Ollama commands</h4>
<table><thead><tr><th>Command</th><th>What it does</th></tr></thead><tbody>
<tr><td><code>ollama pull llama3</code></td><td>Downloads a model to disk.</td></tr>
<tr><td><code>ollama run llama3</code></td><td>Starts a chat in the terminal. Add a prompt in quotes for a one-off answer.</td></tr>
<tr><td><code>ollama list</code></td><td>Shows models on disk.</td></tr>
<tr><td><code>ollama ps</code></td><td>Shows models loaded in memory and whether they sit on the GPU or CPU.</td></tr>
<tr><td><code>ollama show llama3</code></td><td>Shows size, context length, quantisation and licence.</td></tr>
</tbody></table>
<h4>Two ways to call it from code</h4>
<ul>
<li><strong>The native API.</strong> Send a POST to <code>http://localhost:11434/api/chat</code> with a model name and a list of messages. Set <code>"stream": false</code> to get one JSON answer back.</li>
<li><strong>The OpenAI-compatible endpoint.</strong> Ollama also answers at <code>/v1</code> in the same shape as the OpenAI API. Code that already uses the OpenAI client only needs a new <code>base_url</code> and model name.</li>
</ul>
<h4>Modelfile basics</h4>
<p>A <span class="term">Modelfile</span> is a small text recipe, like a Dockerfile for a model. <code>FROM</code> names the base model. <code>PARAMETER</code> sets options such as temperature or context length. <code>SYSTEM</code> sets a standing system prompt. You build it with <code>ollama create my-name -f Modelfile</code> and then use <code>my-name</code> like any other model.</p>
<h4>GGUF and llama.cpp</h4>
<p><span class="term">llama.cpp</span> is an open-source engine, written in C and C++, that runs language models on ordinary CPUs and GPUs. <span class="term">GGUF</span> is its file format: one file that holds the weights, the tokenizer and the settings. Ollama grew out of this world and can load GGUF files. When you see a file ending in <code>.gguf</code>, it is a model packed for this kind of local use.</p>
<h4>Quantisation levels</h4>
<p>Normally each weight is a 16-bit number. Quantisation rounds weights so they need fewer bits. The file name tells you how far it went.</p>
<table><thead><tr><th>Level</th><th>Bits per weight (about)</th><th>What to expect</th></tr></thead><tbody>
<tr><td>F16</td><td>16</td><td>Not quantised. Full quality, largest file.</td></tr>
<tr><td>Q8_0</td><td>8.5</td><td>Near full quality, about half the size of F16.</td></tr>
<tr><td>Q5_K_M</td><td>5.7</td><td>A step up from Q4 if you have spare memory.</td></tr>
<tr><td>Q4_K_M</td><td>4.9</td><td>The common balance: small, fast, modest quality loss.</td></tr>
<tr><td>Q3 and below</td><td>about 4 or less</td><td>Quality drops quickly. Use only when nothing else fits.</td></tr>
</tbody></table>
<p>Reading <code>Q4_K_M</code>: "Q4" means about 4 bits, "K" names the rounding method, and "M" means the medium variant (S, M and L exist).</p>
<h4>Memory rule of thumb</h4>
<p>Weights in GB = parameters in billions × bits per weight ÷ 8. An 8 billion parameter model at Q4_K_M is about 8 × 4.9 ÷ 8 = 4.9 GB. Add around 20% for the context and the runtime. The estimator in the code tab does this for you.</p>
<div class="callout tip"><strong>Coming from C#?</strong> You can call the same local server from .NET. Any OpenAI-compatible .NET client can be pointed at <code>http://localhost:11434/v1</code>, and community libraries for Ollama exist too. The Python <code>requests.post(url, json=...)</code> call you see in the code tab is the twin of <code>HttpClient.PostAsJsonAsync</code>.</div>` },
    { name: 'Expert', body: `<h4>Context length is a memory setting</h4>
<p>Every model has a maximum context length, but a local runtime often starts with a much smaller one to save memory. Ollama's default has changed between versions and can be as low as a few thousand tokens. If your prompt is longer, the extra text is cut and the model answers as if it never saw it. Set the context yourself: <code>num_ctx</code> in the native API options or in a Modelfile. The OpenAI-compatible endpoint has no field for it, so use a Modelfile there. A longer context needs more memory, because the runtime keeps working data for every token in the window.</p>
<h4>Speed settings that matter</h4>
<ul>
<li><strong>GPU fit.</strong> If the whole model fits in GPU memory, it is fast. If part spills to the CPU, speed drops sharply. <code>ollama ps</code> shows the split.</li>
<li><strong>Keep-alive.</strong> Loading a model takes seconds. Ollama unloads an idle model after a few minutes by default. The <code>keep_alive</code> setting keeps it warm for steady response times.</li>
<li><strong>Parallel requests.</strong> Serving several requests at once multiplies the context memory. Check the server settings in the current docs.</li>
<li><strong>Threads and layers.</strong> On CPU, the thread count matters. In llama.cpp you choose how many layers go to the GPU.</li>
</ul>
<h4>Testing quality after quantising</h4>
<p>Never accept "Q4 is fine" on faith. Run the same test set on the higher-precision version and the quantised one, with the same prompts and temperature 0, and compare task scores. Look hardest at the places where low precision tends to hurt first: strict JSON output, long inputs, numbers and non-English text. Given a fixed memory budget, a larger model at Q4 often beats a smaller model at Q8, but that is a pattern to test, not a law.</p>
<h4>Failure modes in production</h4>
<table><thead><tr><th>Failure</th><th>Cause</th><th>Defence</th></tr></thead><tbody>
<tr><td>Answers ignore the document</td><td>Prompt longer than the context setting</td><td>Set <code>num_ctx</code>, count tokens, log prompt size</td></tr>
<tr><td>First request is slow</td><td>Model was unloaded</td><td>Warm it at start-up, tune keep-alive</td></tr>
<tr><td>Slow under load</td><td>One box, many users</td><td>Load test early; consider a server built for batching</td></tr>
<tr><td>Open port on the network</td><td>The API has no login by default</td><td>Keep it on localhost or behind the client's approved gateway</td></tr>
</tbody></table>
<div class="callout warn">Ollama listens only on the local machine by default. Opening it to a network is a security decision for the client's IT team, not a setting to flip during a demo. Ollama also offers cloud-hosted models. When data must stay on site, use local models only and check the docs for how to switch the cloud features off.</div>
<h4>In front of the client</h4>
<p>They will ask two things: "Is it as good as the hosted one?" and "What do we have to buy?" Do not answer from memory. Bring:</p>
<ul>
<li>A table from their own test set: hosted baseline, local at Q8, local at Q4, with accuracy for each.</li>
<li>Tokens per second and time to first token, measured on the hardware they would really use.</li>
<li>The memory estimate and the measured memory, side by side.</li>
<li>A one-line licence summary per model, marked "to be confirmed by your counsel".</li>
<li>A simple diagram showing that prompts stay inside their network, and the run book that says who owns patching and updates.</li>
</ul>` }
  ],
  flow: {
    title: 'From download to a tested local model',
    steps: [
      { title: 'Pick a model and read its licence', desc: 'Choose a family and size for the task. Check the licence for that exact version with counsel.' },
      { title: 'Estimate the memory', desc: 'Parameters in billions times bits per weight, divided by 8, plus about 20% head-room.' },
      { title: 'Pull the model', desc: 'Run <code>ollama pull</code> with the model name. The quantised file lands on local disk.' },
      { title: 'Run it and call the API', desc: 'Chat in the terminal, then call port 11434 from code using the native or the OpenAI-style endpoint.' },
      { title: 'Set context and options', desc: 'Write a Modelfile with the context length, temperature and system prompt the task needs.' },
      { title: 'Test against a baseline', desc: 'Run the same test set on the higher-precision and the quantised version and compare scores.' },
      { title: 'Lock down and hand over', desc: 'Keep the port private, warm the model at start-up, and write down who patches and updates it.' }
    ]
  },
  code: [
    { lang: 'bash', title: 'Ollama from the terminal: pull, run, inspect, call, customise', code: `# Install Ollama from its official site first. Then:
ollama pull llama3            # download a model (several GB)
ollama run llama3 "Explain an insurance deductible in one sentence."
ollama run phi3               # interactive chat; type /bye to leave
ollama list                   # models on disk
ollama ps                     # models in memory, and the CPU/GPU split
ollama show llama3            # size, context length, quantisation, licence

# Tags choose a size and a quantisation level, for example:
#   ollama pull llama3:8b-instruct-q4_K_M
# Tag names differ per model. Look them up on the model's library page.

# The local server listens on port 11434. Call it with curl:
curl http://localhost:11434/api/chat -d '{
  "model": "llama3",
  "messages": [{"role": "user", "content": "Say hello in five words."}],
  "stream": false
}'

# A Modelfile is a recipe: base model + settings + system prompt.
cat > Modelfile <<'EOF'
FROM llama3
PARAMETER temperature 0
PARAMETER num_ctx 8192
SYSTEM You are a claims assistant. Answer only from the text you are given.
EOF

ollama create claims-helper -f Modelfile   # build it
ollama run claims-helper                   # use it like any other model
ollama rm claims-helper                    # remove it when you are done` },
    { lang: 'python', title: 'Call the local model two ways: native API with requests, and the OpenAI client', code: `"""Two ways to call a model served by Ollama on this machine.
Needs: pip install requests openai   (and a running Ollama server)"""
import requests
from openai import OpenAI

OLLAMA = "http://localhost:11434"
MODEL = "llama3"     # any model you have pulled; see "ollama list"

def ask_native(question: str) -> str:
    """Ollama's own API. Lets you set options such as the context length."""
    resp = requests.post(
        OLLAMA + "/api/chat",
        json={
            "model": MODEL,
            "messages": [{"role": "user", "content": question}],
            "stream": False,                      # one JSON reply, not chunks
            "options": {"temperature": 0, "num_ctx": 8192},
        },
        timeout=120,                              # the first call loads the model
    )
    resp.raise_for_status()                       # fail loudly on HTTP errors
    data = resp.json()
    # Ollama reports durations in nanoseconds.
    speed = data["eval_count"] / data["eval_duration"] * 1e9
    print(f"{data['eval_count']} tokens at {speed:.1f} tokens/second")
    return data["message"]["content"]

def ask_openai_style(question: str) -> str:
    """Same server, OpenAI-shaped endpoint. Existing OpenAI code only
    needs a new base_url and model name."""
    client = OpenAI(
        base_url=OLLAMA + "/v1",
        api_key="ollama",        # the client wants a value; Ollama ignores it
    )
    reply = client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": question}],
        temperature=0,
    )
    return reply.choices[0].message.content

if __name__ == "__main__":
    q = "In one sentence, what is a deductible?"
    print(ask_native(q))
    print(ask_openai_style(q))` },
    { lang: 'python', title: 'Memory estimator: will this model fit? (pure Python, runs as is)', code: `"""Rule of thumb: how much memory does a quantised model need?
weights in GB  =  parameters (in billions)  x  bits per weight  /  8
then add head-room for the context (KV cache) and the runtime itself."""

# Average bits per weight. These are approximate: "Q4" files keep some
# layers at higher precision, so the average is a little above 4.
BITS_PER_WEIGHT = {
    "F16": 16.0,      # no quantisation, half-precision floats
    "Q8_0": 8.5,      # near full quality, large
    "Q5_K_M": 5.7,
    "Q4_K_M": 4.9,    # the common balance of size and quality
}

def weights_gb(params_billion: float, quant: str) -> float:
    """Size of the weights alone. 1 billion params at 8 bits = 1 GB."""
    return params_billion * BITS_PER_WEIGHT[quant] / 8

def total_gb(params_billion: float, quant: str, headroom: float = 0.20) -> float:
    """Weights plus about 20% for context and runtime. A longer context
    needs more head-room, so treat this as a floor, not a promise."""
    return weights_gb(params_billion, quant) * (1 + headroom)

def fits(params_billion: float, quant: str, memory_gb: float) -> bool:
    return total_gb(params_billion, quant) <= memory_gb

if __name__ == "__main__":
    models = {"3.8B (Phi-3 mini size)": 3.8,
              "7B (Mistral 7B size)": 7.0,
              "8B (Llama 3 8B size)": 8.0,
              "70B (Llama 3 70B size)": 70.0}
    print(f"{'model':<24}{'quant':<8}{'weights':>9}{'total':>8}  fits in 16 GB?")
    for name, size in models.items():
        for quant in ("Q4_K_M", "Q8_0"):
            w, t = weights_gb(size, quant), total_gb(size, quant)
            answer = "yes" if fits(size, quant, 16) else "no"
            print(f"{name:<24}{quant:<8}{w:>7.1f}GB{t:>6.1f}GB  {answer}")

# Prints:
# model                   quant     weights   total  fits in 16 GB?
# 3.8B (Phi-3 mini size)  Q4_K_M      2.3GB   2.8GB  yes
# 3.8B (Phi-3 mini size)  Q8_0        4.0GB   4.8GB  yes
# 7B (Mistral 7B size)    Q4_K_M      4.3GB   5.1GB  yes
# 7B (Mistral 7B size)    Q8_0        7.4GB   8.9GB  yes
# 8B (Llama 3 8B size)    Q4_K_M      4.9GB   5.9GB  yes
# 8B (Llama 3 8B size)    Q8_0        8.5GB  10.2GB  yes
# 70B (Llama 3 70B size)  Q4_K_M     42.9GB  51.4GB  no
# 70B (Llama 3 70B size)  Q8_0       74.4GB  89.2GB  no` }
  ],
  pitfalls: [
    `Leaving the context length at the default. Long prompts get cut without an error and the model "ignores" your document. Set num_ctx to what the task needs.`,
    `Assuming a quantised model is as good as the original. Run your own test set on both versions before you promise anything.`,
    `Buying hardware from the file size alone. Add head-room for context and for parallel users, and measure on the real machine.`,
    `Opening the Ollama port to the whole network for a demo. The API has no login by default. Keep it private or behind the client's approved gateway.`,
    `Calling every open model "free to use". Licences differ by family and by version. Read the one for your exact model and confirm it with counsel.`,
    `Forgetting upkeep. Someone must patch the server, update the model and watch the logs. Write the owner's name in the run book.`
  ],
  quiz: [
    { q: `How does a Q4_K_M file compare with a Q8_0 file of the same model?`, options: [`It has four times as many parameters inside the file`, `It is smaller and faster, with a bit more quality loss`, `It is the same size, but it can only run on a CPU`, `It is larger, because it stores four copies of each layer`], answer: 1, why: `Q4_K_M stores each weight in about half the bits of Q8_0, so the file is smaller and runs faster, at the price of a little more rounding error.` },
    { q: `Roughly how much memory do the weights of an 8 billion parameter model need at about 5 bits per weight?`, options: [`About 1 GB`, `About 16 GB`, `About 5 GB`, `About 40 GB`], answer: 2, why: `Parameters in billions times bits per weight, divided by 8: 8 x 5 / 8 = 5 GB. Add head-room for context on top.` },
    { q: `Your local model answers as if it never saw the end of a long document. What is the most likely cause?`, options: [`The quantisation level deleted the document's last pages`, `The licence stops the model from reading long documents`, `The temperature is 0, so the model stops reading early`, `The context length setting is smaller than the prompt`], answer: 3, why: `Local runtimes often start with a small context window. Text beyond it is cut, so the model never sees it. Raise num_ctx.` },
    { q: `An app already uses the OpenAI Python client. What is the smallest change to try a local Ollama model?`, options: [`Point base_url at the local /v1 endpoint and change the model`, `Convert each prompt into GGUF format before it is sent out`, `Rewrite every call to use the llama.cpp C++ library directly`, `Upload the local model to the provider and call it from there`], answer: 0, why: `Ollama exposes an OpenAI-compatible endpoint at /v1, so existing client code only needs a new base_url and model name.` },
    { q: `A client moves to a local model for privacy. What new duty do they take on?`, options: [`Paying the model's maker a fee for every token generated`, `Hardware, patching, monitoring and model updates are theirs`, `Sending prompts to the model's maker for a safety review`, `Training the model again from scratch on their own data`], answer: 1, why: `Running locally removes the per-token bill and the outside provider, but the client now owns the hardware and the upkeep.` },
    { q: `How should you decide whether a Q4 version is good enough for a task?`, options: [`Trust it, because Q4_K_M is known to be safe for all tasks`, `Compare the two file sizes and keep whichever one is larger`, `Run your task test set on both versions and compare scores`, `Ask the quantised model to grade its own answers afterwards`], answer: 2, why: `Quality loss from quantisation depends on the task. Only a side-by-side run on your own test set tells you if it matters.` }
  ],
  takeaways: [
    `Local means the weights run on hardware you control. You gain privacy, flat cost, offline use and low latency.`,
    `You pay with weaker models, hardware spend and upkeep. Say this to the client before they ask.`,
    `Ollama: pull, run, then call port 11434 with the native API or the OpenAI-compatible /v1 endpoint.`,
    `GGUF is the single-file model format of llama.cpp. Q4_K_M is the common balance; Q8_0 is near full quality and much larger.`,
    `Memory rule of thumb: billions of parameters x bits per weight / 8, plus about 20%.`,
    `Set the context length yourself, and test quality after quantising on your own test set.`
  ],
  checklist: [
    `Confirm with the client why local is needed: privacy, cost, offline or latency`,
    `Read the licence for the exact model and version and get counsel to confirm it`,
    `Estimate memory from parameter count and bits per weight before downloading`,
    `Pull the model and check with ollama ps that it sits fully on the GPU`,
    `Set the context length and temperature in a Modelfile or in API options`,
    `Run the task test set on a higher-precision version and on the quantised one`,
    `Measure tokens per second and time to first token on the target hardware`,
    `Keep the API port private and get IT security sign-off before any network exposure`,
    `Write a run book that names who patches, updates and monitors the service`
  ],
  interview: [
    { q: `When would you recommend a local model over a hosted API?`, a: `<p>When a hard rule or the numbers call for it: data that may not leave the client's network, sites with no reliable internet, very high steady volume where a flat hardware cost beats a per-token bill, or tight latency needs. I would also state the price: smaller models, hardware to buy and upkeep to own. And I would back the choice with a test on the client's own data.</p>` },
    { q: `What is quantisation and what does Q4_K_M mean?`, a: `<p>Quantisation stores each model weight with fewer bits than the usual 16, so the model needs less memory and runs faster, with some loss of precision. Q4_K_M is a GGUF level that uses about 4 to 5 bits per weight on average. It is the common middle ground between size and quality. Q8_0 is close to full quality but roughly twice the size of Q4.</p>` },
    { q: `How do you estimate whether a model fits on a given machine?`, a: `<p>Weights in GB are roughly parameters in billions times bits per weight divided by 8. An 8B model at about 4.9 bits is about 4.9 GB. I add around 20% for context and runtime, more for long contexts or parallel requests, and then confirm by loading it and checking that it sits fully in GPU memory.</p>` },
    { q: `A local model "ignores" the document in the prompt. How do you debug it?`, a: `<p>First I check the context length setting against the token count of the prompt. Local runtimes often default to a small window and cut the rest. I set the context explicitly, re-run, and log prompt sizes from then on. If that is not the cause, I compare against a higher-precision version on the same input to see whether quantisation is to blame.</p>` }
  ]
};

/* ------------------------------------------------------------------ */
/* fde-model-selection: Model Selection & Cost-Performance Trade-offs  */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-model-selection'] = {
  hook: `The best model for your client is rarely the one at the top of a leaderboard. It is the cheapest one that passes their test.`,
  intro: `<p>Every team has a favourite model. A forward deployed engineer needs something better than a favourite: a <strong>method</strong>. New models arrive every few weeks, prices move, and a model that was the right choice in spring can be the wrong one by autumn. A method still works when the names change.</p>
<p>The method is short. Define the task and build a <span class="term">test set</span>: a fixed list of real inputs with the answers the client expects. List the candidate models. Measure three things for each one: quality, speed and cost per task. Then pick the cheapest model that passes the quality bar you agreed with the client.</p>
<p>Two more ideas make this work in production. <span class="term">Routing</span> means sending easy requests to a small, cheap model and hard ones to a large model. A <span class="term">fallback</span> is a second model that takes over when the first one fails or is down.</p>
<p>In this lesson you build a small benchmark harness, read a quality-cost curve, apply the filters that have nothing to do with quality (such as where the data may travel), and plan for the day the model you picked is replaced.</p>`,
  realLife: {
    title: 'You do not send a lorry to deliver one pizza',
    body: `<p><strong>The analogy.</strong> A delivery firm owns scooters, vans and lorries. Nobody asks "which vehicle is best?" The question is "what is the cheapest vehicle that gets this load there on time?" A pizza goes by scooter. A piano goes by van. And before the firm buys a new van, a driver takes it on the firm's own routes. Nobody reads the brochure and signs. Choosing a model is the same: match the vehicle to the load, and test-drive it on your own roads.</p>
<p><strong>At a client site.</strong> A retailer needs five million product listings tagged with a category every month. The team already "knows" they want the largest hosted model. You ask for one week first. With the merchandising team you build a test set of 200 listings with agreed answers, and you agree the bar: 95% correct. Then you run three candidates. In this illustration the large hosted model scores 97%, a small hosted model 95.5%, and an open model on the retailer's own server 91%. The small model passes at a small fraction of the cost. You recommend it, with a rule that sends very long or mixed-language listings to the large model, and a date to run the test again.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>A method, not a favourite</h4>
<p>"Which model is best?" has no answer. "Which model is best <em>for this task, at this volume, under these rules</em>?" does. You find it by measuring, in the same way you would compare three job candidates by giving them the same work sample.</p>
<h4>Three kinds of candidate</h4>
<table><thead><tr><th>Kind</th><th>Good at</th><th>Watch out for</th></tr></thead><tbody>
<tr><td>Large hosted model</td><td>Hard reasoning, messy input, long documents</td><td>Highest price, often slower</td></tr>
<tr><td>Small hosted model</td><td>Simple, high-volume tasks; fast and cheap</td><td>Slips on hard or unusual cases</td></tr>
<tr><td>Open local model</td><td>Data stays on site; flat cost</td><td>Hardware and upkeep; often lower quality</td></tr>
</tbody></table>
<p>Always put at least one of each kind on your list. The surprise is usually how well the small one does.</p>
<h4>Three things to measure</h4>
<ul>
<li><strong>Quality.</strong> How many test items does the model get right? This is measured on <em>your</em> test set, not on a public ranking.</li>
<li><strong>Latency.</strong> How long the user waits. Two numbers matter. <span class="term">Time to first token</span> (TTFT) is the wait before any text appears. <span class="term">Tokens per second</span> is how fast the text flows after that.</li>
<li><strong>Cost per task.</strong> What one finished job costs: input tokens times the input price, plus output tokens times the output price, plus any retries.</li>
</ul>
<h4>The rule: cheapest model that passes</h4>
<p>Before you run anything, agree a <span class="term">pass bar</span> with the client, for example "95% of test items correct". Then the choice is simple. Remove every model below the bar. From the ones that are left, take the cheapest that is also fast enough.</p>
<div class="callout idea">A public leaderboard measures someone else's task. It is a fine way to choose which models to test. It is a poor way to choose which model to ship.</div>
<div class="callout warn">Agree the pass bar before you see the results. If you set it afterwards, it is tempting to draw the line just below your favourite.</div>` },
    { name: 'Intermediate', body: `<h4>Build the test set first</h4>
<ul>
<li>Take 50 to 200 <strong>real</strong> inputs from the client, through their approved data process.</li>
<li>Include the hard and odd ones on purpose: long inputs, other languages, missing fields.</li>
<li>Have the client's experts write or approve the expected answer for each.</li>
<li>Keep it fixed. If the set changes between runs, the numbers cannot be compared.</li>
</ul>
<h4>Measure fairly</h4>
<ul>
<li>Same test set and same scoring for every model. Each model may get its own tuned prompt, because prompts do not transfer well between models.</li>
<li>Set temperature to 0 where the model allows it, and run more than once.</li>
<li>Record the middle value (p50) and the slow tail (p95) of latency. Users remember the slow ones.</li>
<li>Measure from where the users are. A model in another region adds network time.</li>
<li>Count all billed tokens. Some reasoning models (the o1 family is one example) bill hidden thinking tokens as output.</li>
</ul>
<h4>The quality-cost curve</h4>
<p>Put cost per task on the horizontal axis and quality on the vertical axis, with one dot per model. Draw the pass bar as a horizontal line. Any dot below the line is out. Among the dots above it, the one furthest to the left is your pick. Often the curve bends: after some point you pay a lot more for one extra point of quality. Show the client that bend.</p>
<h4>Filters that are not about quality</h4>
<p>Apply these <strong>before</strong> you test. A model that fails one is not a candidate.</p>
<table><thead><tr><th>Filter</th><th>The question</th></tr></thead><tbody>
<tr><td>Data residency</td><td>May the data leave the country or the client's network?</td></tr>
<tr><td>Licence and terms</td><td>Is this use allowed, commercially and for this kind of data?</td></tr>
<tr><td>Context length</td><td>Does the largest real input fit, with room for the answer?</td></tr>
<tr><td>Rate limits</td><td>Can the provider serve the peak requests per minute?</td></tr>
<tr><td>Vendor risk</td><td>What if the price doubles or the model is retired?</td></tr>
</tbody></table>
<div class="callout tip"><strong>Coming from C#?</strong> In the harness, <code>time.perf_counter()</code> plays the role of <code>Stopwatch</code>. A Python function that uses <code>yield</code> is a generator, much like a C# method with <code>yield return</code>. Reading a streamed answer piece by piece is the same idea as <code>await foreach</code> over an <code>IAsyncEnumerable</code>.</div>` },
    { name: 'Expert', body: `<h4>Routing: two designs</h4>
<div class="compare"><div><h5>Router</h5><p>A cheap check looks at the request first and sends it to one model. The check can be simple rules or a small classifier. Each request is paid for once. The risk is a wrong guess that sends a hard case to the small model.</p></div><div><h5>Cascade</h5><p>Every request tries the small model first. If the answer fails a check, the request is sent again to the large model. Hard cases get caught by the check, but they are paid for twice and take longer.</p></div></div>
<p>The cascade sum is worth knowing by heart. If the small model costs 1 unit, the large one 20 units, and 25% of requests are escalated, the average is 1 + 0.25 × 20 = 6 units. That is 70% less than sending everything to the large model. The saving depends on the escalation rate, so measure that rate on real traffic.</p>
<div class="callout warn">Both designs need a check you can trust: output that parses, a label from the allowed list, a confidence score, or a rule on the input. If you cannot check the answer, you cannot cascade safely.</div>
<h4>Fallbacks</h4>
<ul>
<li>Plan for timeouts, rate-limit errors (HTTP 429) and provider outages.</li>
<li>The fallback can be a second provider, a smaller model or a local model.</li>
<li>Test the fallback on the same test set. An untested fallback is a second way to fail.</li>
<li>Each model in the chain needs its own tuned prompt.</li>
<li>If everything fails, hand the request to a person. Never invent an answer.</li>
</ul>
<h4>Re-testing when models change</h4>
<p>Many providers offer a moving name that always points at the newest version, and fixed version names next to it. Use a fixed version in production where you can. Then the model only changes when you decide. Keep the test set in your pipeline and re-run it before any version change, when a provider announces that a model will be retired, when prices change, and on a regular date in between.</p>
<h4>Failure modes of the method itself</h4>
<ul>
<li><strong>Tuning to the test.</strong> After many prompt tweaks the score is flattering. Keep a second, hidden set for the final check.</li>
<li><strong>Averages hide slices.</strong> 95% overall can mean 99% on easy categories and 60% on refunds. Report per category.</li>
<li><strong>Quiet-hour latency.</strong> Speed at 3 a.m. says little about speed at peak. Test under load.</li>
<li><strong>Judge bias.</strong> If a model scores the answers, check a sample by hand.</li>
</ul>
<h4>In front of the client</h4>
<p>You will hear "Why not just use the biggest model?" from one side of the table and "Why not the cheapest?" from the other. One page answers both:</p>
<ul>
<li>A table of candidates: accuracy, p95 latency, cost per 1,000 tasks, and monthly cost at their real volume.</li>
<li>The pass bar, with the date it was agreed and who agreed it.</li>
<li>Which filters each model passed: residency, licence, context length, rate limits.</li>
<li>Your pick, the runner-up, the fallback, and the date of the next re-test.</li>
</ul>
<p>Mark every price as "as of" a date. Prices and models change, and the client should see that you know it.</p>` }
  ],
  flow: {
    title: 'Choosing a model with evidence',
    steps: [
      { title: 'Define the task and the bar', desc: 'Write down the job, build a test set from real inputs, and agree the pass bar with the client.' },
      { title: 'Apply the filters', desc: 'Remove models that fail on residency, licence, context length, rate limits or vendor risk.' },
      { title: 'List the candidates', desc: 'Keep at least one large hosted, one small hosted and one open local model.' },
      { title: 'Run the benchmark', desc: 'Same test set and scoring for all. Record accuracy, time to first token, tokens per second and cost.' },
      { title: 'Read the curve', desc: 'Drop everything under the bar. Among the rest, take the cheapest that is fast enough.' },
      { title: 'Add routing and a fallback', desc: 'Send easy requests to the small model, hard ones to the large one, and plan for failures.' },
      { title: 'Pin the version and re-test', desc: 'Use a fixed model version and re-run the test set before any change and on a regular date.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Benchmark harness: accuracy, latency and cost for each candidate (stub models, runs as is)', code: `"""Benchmark candidate models on ONE test set: quality, speed and cost.
The "models" are stubs that stream text, so this runs anywhere."""
import time
from statistics import median
from typing import Callable, Iterator

TEST_SET = [  # (input, expected label). Real sets: 50-200 real client items.
    ("Refund not received after 10 days", "billing"),
    ("App crashes when I upload a photo", "bug"),
    ("How do I change my delivery address?", "how-to"),
    ("I was charged twice this month", "billing"),
    ("Where can I export all my data?", "how-to"),
    ("Screen goes blank after the update", "bug"),
]

def stub(rules: dict[str, str], first_s: float, per_token_s: float) -> Callable:
    def call(prompt: str) -> Iterator[str]:
        time.sleep(first_s)                        # wait before the first token
        text = prompt.lower()
        label = next((lab for word, lab in rules.items() if word in text), "other")
        for piece in ("label", ":", " ", label):   # stream it piece by piece
            time.sleep(per_token_s)
            yield piece
    return call

FULL = {"refund": "billing", "charged": "billing", "crash": "bug",
        "blank": "bug", "how do i": "how-to", "export": "how-to"}
SOME = {k: v for k, v in FULL.items() if k not in ("blank", "export")}
MOST = {k: v for k, v in FULL.items() if k != "export"}

# name: (model, USD per 1M input tokens, per 1M output tokens). EXAMPLE prices.
CANDIDATES = {
    "large-hosted": (stub(FULL, 0.030, 0.004), 3.00, 15.00),
    "small-hosted": (stub(SOME, 0.010, 0.002), 0.15, 0.60),
    # Local has no token bill: this is server cost spread over expected volume.
    "open-local":   (stub(MOST, 0.015, 0.006), 0.40, 0.40),
}
PASS_BAR = 0.80    # agreed with the client BEFORE running anything

def run(model: Callable, price_in: float, price_out: float) -> dict:
    correct, ttfts, speeds, cost = 0, [], [], 0.0
    for text, expected in TEST_SET:
        start, first, pieces = time.perf_counter(), None, []
        for piece in model(text):
            if first is None:
                first = time.perf_counter()        # the first token arrived
            pieces.append(piece)
        end = time.perf_counter()
        correct += "".join(pieces).endswith(expected)
        ttfts.append((first - start) * 1000)
        speeds.append((len(pieces) - 1) / (end - first + 1e-9))
        tokens_in = max(1, len(text) // 4)         # rough: 4 characters per token
        cost += (tokens_in * price_in + len(pieces) * price_out) / 1_000_000
    n = len(TEST_SET)
    return {"acc": correct / n, "ttft": median(ttfts),
            "tps": median(speeds), "per_1k": cost / n * 1000}

if __name__ == "__main__":
    results = {name: run(*spec) for name, spec in CANDIDATES.items()}
    print(f"{'model':<14}{'accuracy':>9}{'TTFT ms':>9}{'tok/s':>7}{'USD per 1k tasks':>18}")
    for name, r in results.items():
        print(f"{name:<14}{r['acc']:>9.0%}{r['ttft']:>9.0f}{r['tps']:>7.0f}{r['per_1k']:>18.4f}")
    passing = [n for n, r in results.items() if r["acc"] >= PASS_BAR]
    print("cheapest that passes:", min(passing, key=lambda n: results[n]["per_1k"]))

# Example output (the speed numbers change a little on every run):
# model          accuracy  TTFT ms  tok/s  USD per 1k tasks
# large-hosted       100%       34    241            0.0835
# small-hosted        67%       12    469            0.0036
# open-local          83%       22    161            0.0047
# cheapest that passes: open-local` },
    { lang: 'python', title: 'A simple router with validation and a fallback chain (runs as is)', code: `"""A simple router: easy requests go to a small, cheap model; hard ones
go to a large model; and there is a fallback if a call fails or the
answer does not pass a check. The models are stubs so this runs."""

ALLOWED = {"billing", "bug", "how-to"}

def small_model(text: str) -> str:
    if "export" in text.lower():
        return "I am not sure"                 # the small model's weak spot
    return "billing" if "charged" in text.lower() else "how-to"

def large_model(text: str) -> str:
    if "outage" in text.lower():
        raise TimeoutError("provider timed out")   # pretend the API is down
    return "how-to" if "export" in text.lower() else "billing"

def backup_model(text: str) -> str:
    return "bug"                               # a second provider or a local model

def looks_hard(text: str) -> bool:
    """Cheap signals only: length, several questions, risky words."""
    risky = ("legal", "complaint", "outage")
    return len(text) > 200 or text.count("?") > 1 or any(w in text.lower() for w in risky)

def answer(text: str) -> tuple[str, str]:
    """Returns (label, which path served it). Log the path in production."""
    chain = [("large", large_model), ("backup", backup_model)]
    if not looks_hard(text):
        chain.insert(0, ("small", small_model))    # try the cheap one first
    for name, model in chain:
        try:
            label = model(text)
        except (TimeoutError, ConnectionError):
            continue                           # fallback: next model in the chain
        if label in ALLOWED:                   # validate before you trust it
            return label, name
    return "needs-human", "none"               # never invent an answer

if __name__ == "__main__":
    for request in ["I was charged twice",
                    "Where can I export my data?",
                    "Legal complaint about the outage yesterday"]:
        print(answer(request), "<-", request)

# Prints:
# ('billing', 'small') <- I was charged twice
# ('how-to', 'large') <- Where can I export my data?
# ('bug', 'backup') <- Legal complaint about the outage yesterday` }
  ],
  pitfalls: [
    `Picking from a public leaderboard. It measures a different task. Use it to shortlist, then test on the client's own data.`,
    `Setting the pass bar after seeing the scores. Agree it first, in writing, or the bar will drift toward the favourite.`,
    `Comparing price per token. Models use different numbers of tokens and retries for the same job. Compare cost per finished task.`,
    `Reporting only average latency. Record p95 and test at peak load, because the slow tail is what users feel.`,
    `Testing quality before the filters. A model that breaks a data residency rule is not a candidate, however well it scores.`,
    `Shipping a fallback that was never tested. Run it through the same test set with its own prompt.`
  ],
  quiz: [
    { q: `To pick "the cheapest model that passes", what must be agreed with the client first?`, options: [`The provider's public leaderboard rank over the last quarter`, `A pass bar on a test set built from the client's real task`, `A promise from the vendor that prices will never go up`, `The largest context window among all of the candidates`], answer: 1, why: `"Passes" only has meaning against a bar on a test set that reflects the client's task, agreed before the results are seen.` },
    { q: `What does time to first token (TTFT) measure?`, options: [`How many tokens per second arrive once the text is flowing`, `How long the full answer takes from request to final token`, `How long the user waits before any text starts to appear`, `How long the provider needs to load a model after a deploy`], answer: 2, why: `TTFT is the wait before the first piece of the answer shows up. Tokens per second describes the speed after that.` },
    { q: `Why compare cost per task and not price per token?`, options: [`Price per token is kept secret until a contract is signed`, `Token prices are identical across all providers and models`, `Cost per task leaves out output tokens, so sums are simpler`, `Models use different token counts and retries for one job`], answer: 3, why: `One model may need a longer prompt, write longer answers or need retries. Only the cost of a finished task is comparable.` },
    { q: `A client's data must stay in one country. The fastest, cheapest model is only served from another country. What do you do?`, options: [`Remove it from the list before any quality testing starts`, `Test it anyway and let its score settle the residency point`, `Use it for the hard requests only, to limit data exposure`, `Keep it as the fallback for when the main model is down`], answer: 0, why: `Residency is a hard filter. A model that fails it is not a candidate in any role, including as a fallback.` },
    { q: `In a cascade, every request tries the small model first (1 unit). 25% are then sent to the large model (20 units). What is the average cost per request?`, options: [`5 units`, `6 units`, `5.75 units`, `21 units`], answer: 1, why: `Every request pays 1 unit for the small model, and a quarter also pay 20 units: 1 + 0.25 x 20 = 6 units.` },
    { q: `Your provider will soon point the model name you use at a newer version. What should you do?`, options: [`Nothing, as a newer version is always at least as good`, `Raise the pass bar so that the new version scores higher`, `Re-run the test set before the new version takes traffic`, `Move all requests to the fallback model from now on`], answer: 2, why: `A new version can be better on average and worse on your task. Re-running the fixed test set is the only way to know.` }
  ],
  takeaways: [
    `Use a method, not a favourite: task, test set, candidates, measurements, then the cheapest model that passes.`,
    `Measure quality on your own test set, latency as time to first token and tokens per second, and cost per finished task.`,
    `Apply the non-quality filters first: data residency, licence, context length, rate limits and vendor risk.`,
    `Routing and cascades cut cost by keeping the large model for the hard cases. They need a check you can trust.`,
    `A fallback must be tested like the main model, with its own prompt.`,
    `Models and prices change. Pin a version and re-run the test set before every change.`
  ],
  checklist: [
    `Write the task in one sentence and collect 50 to 200 real test inputs`,
    `Agree the pass bar and the latency limit with the client before any run`,
    `Remove candidates that fail residency, licence, context length or rate-limit filters`,
    `Shortlist at least one large hosted, one small hosted and one open local model`,
    `Run every candidate on the same test set and record accuracy, TTFT, tokens per second and cost per task`,
    `Report accuracy per category, not only the overall average`,
    `Pick the cheapest model above the bar and name a runner-up`,
    `Add a router or cascade with a validation check and measure the escalation rate`,
    `Test the fallback model on the same test set with its own prompt`,
    `Pin the model version and schedule the next re-test`
  ],
  interview: [
    { q: `How do you choose a model for a new client use case?`, a: `<p>I start from the task, not from a model. I build a test set from real client inputs with expected answers, and agree a pass bar and a latency limit. I filter out models that fail on residency, licence, context length or rate limits. Then I run a large hosted, a small hosted and an open local candidate on the same set, and record accuracy, time to first token, tokens per second and cost per task. I recommend the cheapest one above the bar, with a fallback and a re-test date.</p>` },
    { q: `What is the difference between a router and a cascade?`, a: `<p>A router decides up front which model gets the request, using rules or a small classifier, so each request is paid for once. A cascade always tries the small model first and escalates to the large one only when a check fails, so escalated requests cost and wait twice. A router is cheaper per request but can misjudge. A cascade catches hard cases but needs a reliable check on the answer.</p>` },
    { q: `Why are TTFT and tokens per second reported separately?`, a: `<p>They describe different parts of the wait and matter for different products. Time to first token decides how responsive a chat feels. Tokens per second decides how long a long answer takes to finish. A voice assistant cares most about the first. A batch job that writes long reports cares about total time, which depends mostly on the second.</p>` },
    { q: `The provider retires the model you shipped. What is your plan?`, a: `<p>The plan exists before the notice arrives. The test set lives in the pipeline, so I run the replacement and the runner-up through it straight away, with prompts tuned for each. I compare accuracy per category, latency and cost against the stored results of the old model. If one passes, I switch behind a flag and watch live metrics. If none passes, I tell the client early, with the numbers.</p>` }
  ]
};

/* ------------------------------------------------------------------ */
/* fde-edge-finetune-rag-local: FDE Edge, answered with numbers        */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-edge-finetune-rag-local'] = {
  hook: `"Should we fine-tune, use RAG, or run it ourselves?" is not a matter of taste. It is four test runs and one spreadsheet.`,
  intro: `<p>In the first week at almost every client, someone senior asks this question. Often they already have an answer in mind, because they read an article or a vendor told them. Your edge as a forward deployed engineer is that you do not argue. You measure, and you come back with numbers.</p>
<p>The method has three parts. First, <strong>name the gap</strong>: why is the current answer not good enough? If the model lacks the client's facts, that is a knowledge gap, and <span class="term">RAG</span> (retrieval-augmented generation: look up the right text and hand it to the model) is the fix. If it knows the facts but answers in the wrong shape or style, that is a behaviour gap, and <span class="term">fine-tuning</span> is the fix. If the problem is privacy or the price of each request, a <span class="term">local</span> or smaller model is the fix. And quite often it is only a prompt problem.</p>
<p>Second, <strong>test the options side by side</strong> on the same test set. Third, <strong>cost them over twelve months</strong>, not just for the demo. This full cost is called <span class="term">total cost of ownership</span> (TCO): what you pay to build, run, maintain and re-train the thing.</p>
<p>You finish with a short written recommendation that names the risks. This lesson gives you the framework, a calculator and the memo template.</p>`,
  realLife: {
    title: 'Diagnose before you prescribe',
    body: `<p><strong>The analogy.</strong> A new employee keeps giving customers wrong answers. A good manager does not jump to "send her on a course". He asks why. Does she lack the handbook? Then give her the handbook to look things up. That is RAG. Does she have the facts but write in the wrong style and skip steps? Then she needs practice with feedback. That is fine-tuning. Is the work too sensitive or too costly to give to an outside agency? Then do it in-house. That is a local model. Or were the instructions just unclear? Then rewrite the instructions. That is the prompt. Four causes, four different cures, and they can be combined.</p>
<p><strong>At a client site.</strong> A logistics firm wants to "fine-tune a model on our 30,000 pages of shipping procedures". You ask for two weeks to test first. With their operations team you write 150 real questions with agreed answers. You run four options on that set. In this illustration the plain prompt scores 58%, RAG scores 90%, and a small model fine-tuned on the procedures with no retrieval scores 66%. You also learn that the procedures change every month, so a fine-tuned model would go stale between training runs. Your memo recommends RAG now, and names the volume at which a fine-tuned small model for the answer format would start to pay for itself.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Four gaps, four fixes</h4>
<p>Start by asking: <em>what exactly is wrong with the answers today?</em> The symptom points to the gap, and the gap points to the fix.</p>
<table><thead><tr><th>Symptom</th><th>The gap</th><th>The fix</th></tr></thead><tbody>
<tr><td>It does not know our products, policies or last month's changes.</td><td>Knowledge</td><td>RAG: fetch the right text and put it in the prompt.</td></tr>
<tr><td>It knows the facts but the format, tone or steps are wrong, even with a long prompt.</td><td>Behaviour or format</td><td>Fine-tune on examples of good answers.</td></tr>
<tr><td>Data may not leave our network, or each request costs too much at our volume.</td><td>Privacy or unit cost</td><td>A local model, or a smaller model.</td></tr>
<tr><td>Instructions are vague and there are no examples.</td><td>Just a prompt problem</td><td>Write a clear prompt with examples.</td></tr>
</tbody></table>
<p><span class="term">Unit cost</span> means the cost of one request. It is small, but it is multiplied by every request you ever serve.</p>
<h4>Always try the prompt first</h4>
<p>A better prompt costs an afternoon. RAG costs weeks. Fine-tuning costs weeks plus training data. A local deployment costs hardware and people. So fix the prompt first and measure again. Many "we need to fine-tune" requests end here.</p>
<h4>They are not rivals</h4>
<p>These fixes solve different problems, so they stack. A common final design is a small fine-tuned model (for format and cost) that reads retrieved documents (for facts) and runs on the client's own servers (for privacy). You add one layer at a time and keep a layer only if the test score shows it earned its place.</p>
<div class="callout warn">Fine-tuning is a poor way to add facts that change. Once a price list is trained into the model, the model keeps the old prices until you train again. Use retrieval for facts and fine-tuning for habits.</div>
<div class="callout idea">Think "open-book exam" for RAG and "months of practice" for fine-tuning. A student may need both, but for different reasons.</div>` },
    { name: 'Intermediate', body: `<h4>Build the comparison</h4>
<p>Use one test set of real questions with agreed answers, and run every option on it with the same scoring. These numbers are an <strong>illustration</strong>, not a benchmark:</p>
<table><thead><tr><th>Option</th><th>Accuracy</th><th>p95 latency</th><th>Cost per 1,000 requests</th></tr></thead><tbody>
<tr><td>Baseline prompt, large hosted model</td><td>58%</td><td>2.1 s</td><td>$12</td></tr>
<tr><td>RAG, large hosted model</td><td>90%</td><td>2.8 s</td><td>$15</td></tr>
<tr><td>Fine-tuned small model, no retrieval</td><td>66%</td><td>0.6 s</td><td>$2</td></tr>
<tr><td>Local open model with RAG</td><td>84%</td><td>1.9 s</td><td>Flat hardware cost</td></tr>
</tbody></table>
<h4>Read the failures</h4>
<p>Take the wrong answers from the baseline and tag each one: <em>missing knowledge</em>, <em>wrong format</em>, <em>bad reasoning</em> or <em>unclear question</em>. Count the tags. If most failures are missing knowledge, RAG will help most. If most are format, look at fine-tuning. This small table of tags is strong evidence in a meeting.</p>
<h4>Total cost of ownership over 12 months</h4>
<ul>
<li><strong>Build:</strong> one-off work. Engineering, data preparation, the first training run or the first index.</li>
<li><strong>Run:</strong> the monthly bill. Tokens for a hosted model, or a GPU server and power for a local one, plus things like a vector database.</li>
<li><strong>Maintain:</strong> people time. Monitoring, evaluation runs, upgrades, fixing what breaks.</li>
<li><strong>Re-train:</strong> each new fine-tuning run or full re-index when data or the base model changes.</li>
</ul>
<h4>Break-even volume</h4>
<p>A hosted model costs little to start and more with every request. Your own GPU costs a lot each month and little per request. The <span class="term">break-even volume</span> is the number of requests where the two cost the same.</p>
<p>Example numbers only: a hosted model at $0.012 per request, against a GPU server at $2,500 a month plus $0.0003 per request. Break-even on running cost is 2,500 ÷ (0.012 − 0.0003), about 213,700 requests a month. Now add the larger build cost, the extra people time and re-training for the self-hosted option, as the calculator in the code tab does. Break-even moves to about 733,600 requests a month. Leaving people out made self-hosting look good at less than a third of the real volume.</p>
<div class="callout tip"><strong>Coming from C#?</strong> The calculator uses <code>@dataclass</code>, which is close to a C# <code>record</code>: you list the fields and Python writes the constructor for you. The return type <code>float | None</code> is like <code>double?</code>.</div>` },
    { name: 'Expert', body: `<h4>What the simple cost model hides</h4>
<ul>
<li><strong>GPU cost is a staircase.</strong> One GPU serves a limited number of requests per second. Past that you buy a second one. Cost jumps in steps.</li>
<li><strong>Idle time is paid for.</strong> A GPU that is busy for eight hours a day still costs money for twenty-four. You size for the peak and pay for that size all day, even when the average load is low.</li>
<li><strong>Availability doubles things.</strong> If the service must survive one server failing, you need at least two.</li>
<li><strong>People are usually the largest line.</strong> A day a week of an engineer can cost more than the hardware.</li>
<li><strong>Hosted prices move.</strong> They have often fallen over time, which pushes break-even further out. Re-check it at every review.</li>
<li><strong>Base models are retired.</strong> A fine-tune is tied to its base model. When that goes, you train again.</li>
</ul>
<h4>Test how sure you are</h4>
<p>Run the calculator with volume at half and at double your estimate, and with the hosted price halved. If the recommendation stays the same, say so. If it flips, say that too, and name the number at which it flips. A range you can defend beats a single figure you cannot.</p>
<h4>Risks by option</h4>
<table><thead><tr><th>Option</th><th>Main risk</th><th>Mitigation</th></tr></thead><tbody>
<tr><td>Prompt only</td><td>Hits a quality ceiling; long prompts cost more</td><td>Test set in the pipeline; watch token counts</td></tr>
<tr><td>RAG</td><td>Bad retrieval gives confident wrong answers</td><td>Measure retrieval separately; show sources</td></tr>
<tr><td>Fine-tune</td><td>Goes stale; needs good training data</td><td>Keep facts in retrieval; plan re-training</td></tr>
<tr><td>Local</td><td>Hardware, upkeep and lower model quality</td><td>Run book, named owner, hosted fallback if allowed</td></tr>
</tbody></table>
<h4>Presenting the recommendation</h4>
<ol>
<li>One sentence: what you recommend and why.</li>
<li>The evidence: every option on the same test set.</li>
<li>The cost: 12-month TCO at low, expected and high volume.</li>
<li>The risks and what you will do about each.</li>
<li>What would change your mind: the volume, rule or price that would make another option win.</li>
<li>The next step and a date.</li>
</ol>
<div class="callout tip">Only compare the cost of options that pass the quality bar. The cheapest option that gives wrong answers is not cheap.</div>
<h4>In front of the client</h4>
<p>The line you will hear is "Our CTO wants our own fine-tuned model" or "A vendor told us RAG is all we need". Do not debate it. Say: "Let us test that against the alternatives on your own questions. It takes two weeks." Then bring:</p>
<ul>
<li>The four-row results table and the count of failure tags.</li>
<li>The 12-month TCO at three volumes, and the break-even volume.</li>
<li>The assumptions list with a source for each number (quote, bill, measurement or estimate), agreed with their finance or IT owner.</li>
<li>The top three risks and the triggers for a re-check.</li>
</ul>
<p>Mark example figures as examples until real quotes replace them. If privacy or data rules drive the choice, note that this is general information and that their counsel or compliance team has the final word.</p>` }
  ],
  flow: {
    title: 'From "fine-tune, RAG or local?" to a signed-off recommendation',
    steps: [
      { title: 'Name the gap', desc: 'Ask what is wrong with answers today: knowledge, behaviour, privacy or cost, or just the prompt.' },
      { title: 'Build the test set', desc: 'Collect real questions with agreed answers and agree the pass bar with the client.' },
      { title: 'Fix the prompt first', desc: 'Write a clear prompt with examples. This score is the baseline every other option must beat.' },
      { title: 'Run the options', desc: 'Baseline prompt, RAG, fine-tuned small model and local model, all on the same test set.' },
      { title: 'Read the failures', desc: 'Tag each wrong answer by cause. The counts show which fix is worth building.' },
      { title: 'Cost twelve months', desc: 'Add build, run, maintain and re-train for each option at low, expected and high volume.' },
      { title: 'Find the break-even', desc: 'Work out the volume where self-hosting matches the hosted bill, and test how sure you are.' },
      { title: 'Recommend with risks', desc: 'One sentence, the evidence, the cost, the risks, and what would change your mind.' }
    ]
  },
  code: [
    { lang: 'python', title: 'TCO and break-even calculator (pure Python, runs as is; all numbers are examples)', code: `"""12-month total cost of ownership (TCO) and break-even volume.
EVERY number below is an EXAMPLE to show the method. Replace each one
with a quote, a bill or a measurement from the real client project."""
from dataclasses import dataclass

@dataclass
class Option:
    name: str
    build: float              # one-off: engineering, data prep, first training
    fixed_month: float        # paid even with zero traffic: GPU server, vector DB
    per_request: float        # paid per request: API tokens, or power per call
    maintain_month: float     # people time: monitoring, evals, upgrades
    retrain_cost: float = 0   # one re-train or one full re-index
    retrains_year: int = 0

    def fixed_total(self, months: int = 12) -> float:
        """Everything that does not depend on traffic."""
        retrain = self.retrain_cost * self.retrains_year * months / 12
        return self.build + months * (self.fixed_month + self.maintain_month) + retrain

    def tco(self, requests_month: int, months: int = 12) -> float:
        return self.fixed_total(months) + months * requests_month * self.per_request

def break_even(a: Option, b: Option, months: int = 12) -> float | None:
    """Monthly volume where a and b cost the same over the period.
    None means the lines never cross: one option is always cheaper."""
    slope = months * (a.per_request - b.per_request)
    if slope == 0:
        return None
    volume = (b.fixed_total(months) - a.fixed_total(months)) / slope
    return volume if volume > 0 else None

OPTIONS = [   # EXAMPLE numbers, in dollars
    Option("Prompt only, large hosted", 5_000, 0, 0.0120, 500),
    Option("RAG, large hosted", 30_000, 400, 0.0150, 1_500, 1_000, 4),
    Option("Fine-tuned small, hosted", 25_000, 0, 0.0020, 1_000, 4_000, 2),
    Option("Local model, own GPU", 40_000, 2_500, 0.0003, 3_000, 4_000, 2),
]

if __name__ == "__main__":
    volumes = (20_000, 200_000, 2_000_000)        # requests per month
    print(f"{'12-month TCO':<28}" + "".join(f"{v:>14,}" for v in volumes))
    for o in OPTIONS:
        print(f"{o.name:<28}" + "".join(f"{o.tco(v):>14,.0f}" for v in volumes))
    local = OPTIONS[3]
    for other in (OPTIONS[0], OPTIONS[2]):
        v = break_even(other, local)
        print(f"Break-even with own GPU, {other.name}: {v:,.0f} requests/month")

# Prints:
# 12-month TCO                        20,000       200,000     2,000,000
# Prompt only, large hosted           13,880        39,800       299,000
# RAG, large hosted                   60,400        92,800       416,800
# Fine-tuned small, hosted            45,480        49,800        93,000
# Local model, own GPU               114,072       114,720       121,200
# Break-even with own GPU, Prompt only, large hosted: 733,618 requests/month
# Break-even with own GPU, Fine-tuned small, hosted: 3,382,353 requests/month` },
    { lang: 'text', title: 'Decision memo template: one page the client can sign off', code: `DECISION MEMO: <use case name>
Date: <date>        Author: <name>        Version: <n>
Decision owner at the client: <name, role>

1. RECOMMENDATION (one sentence)
   We recommend <option> because <main reason>.
   Expected 12-month cost: <low> to <high> at <volume range>.

2. WHAT WE TESTED
   Task:      <one sentence>
   Test set:  <n> real items, answers agreed by <who> on <date>
   Pass bar:  <for example: 90% correct, p95 latency under 3 seconds>

3. RESULTS ON THE SAME TEST SET
   Option                    Accuracy   p95 latency   Cost per 1,000
   Baseline prompt           <..>       <..>          <..>
   RAG                       <..>       <..>          <..>
   Fine-tuned small model    <..>       <..>          <..>
   Local model               <..>       <..>          <..>
   Why the baseline failed:  <x% missing knowledge, y% format, z% other>

4. 12-MONTH COST
   Volume assumed (requests per month): low <..> / expected <..> / high <..>
   Per option: build <..>, run <..>, maintain <..>, re-train <..>
   Break-even, hosted vs self-hosted: <n> requests per month
   Assumptions and where each number came from:
     <quote | bill | measurement | estimate>

5. RISKS
   Risk               Likelihood   Impact   What we will do      Owner
   <..>               <..>         <..>     <..>                 <..>

6. WHAT WOULD CHANGE OUR MIND
   - Monthly volume passes <n> requests
   - The rules on where data may go change
   - The content starts changing more or less often than <rate>
   - A re-test shows a cheaper option passes the bar

7. NEXT STEP
   <action>, owner <name>, by <date>. Next re-test: <date>.

Note: privacy, licence and compliance points in this memo are general
information. They must be confirmed by <client counsel or compliance>.` }
  ],
  pitfalls: [
    `Starting from the solution. "We want to fine-tune" is not a problem statement. Ask what is wrong with the answers today and name the gap first.`,
    `Fine-tuning to add facts that change. The model goes stale the day the facts move. Put facts in retrieval and use fine-tuning for format and behaviour.`,
    `Skipping the prompt baseline. Without it you cannot show that RAG or fine-tuning added anything, and you may build something a better prompt would have solved.`,
    `Comparing options on different test data. Use one fixed test set and one scoring method, or the differences mean nothing.`,
    `Counting only the GPU rent against the API bill. People time, build cost and re-training usually decide the result.`,
    `Presenting example numbers as facts. Mark every assumption, give its source, and replace examples with real quotes before sign-off.`
  ],
  quiz: [
    { q: `The model gives wrong answers about a policy that changed last month. Which gap is this, and what is the fix?`, options: [`Knowledge: bring the current text in with retrieval`, `Behaviour: fine-tune it on examples of the house style`, `Unit cost: move the workload to a small local model`, `Prompt: add a stricter rule about the output format`], answer: 0, why: `The model lacks current facts. Retrieval puts the up-to-date text in front of it, and keeps working when the policy changes again.` },
    { q: `The model has the facts, but needs a 3,000-token prompt full of examples to produce the client's report format, at very high volume. What fits best?`, options: [`Add retrieval so that it can search the client's documents`, `Move to a local model so the prompt stays inside the site`, `Fine-tune a small model so that the format is built in`, `Raise the temperature so that it varies the format more`], answer: 2, why: `This is a behaviour and unit-cost gap. Fine-tuning teaches the format, so the long prompt of examples is no longer paid for on every request.` },
    { q: `Hosted costs $0.01 per request with no fixed fee. Self-hosted costs $3,000 a month plus $0.001 per request. On running cost alone, what is the monthly break-even volume?`, options: [`About 30,000 requests`, `About 333,000 requests`, `About 300,000 requests`, `About 3,000,000 requests`], answer: 1, why: `Divide the fixed cost by the saving per request: 3,000 / (0.01 - 0.001) = about 333,000 requests a month.` },
    { q: `Why must all the options be run on the same test set?`, options: [`So that the fine-tuned model can train on the test answers`, `So that the client pays for only one batch of API calls`, `So that the local model can learn the questions in advance`, `So that score differences come from the option, not the data`], answer: 3, why: `If the data differs, you cannot tell whether one option is better or just had easier questions. A fixed set makes scores comparable.` },
    { q: `A quick break-even sum compares GPU rent with the API bill. What does it most often leave out?`, options: [`The API provider's price for input and output tokens`, `People time to build, run, monitor and re-train it`, `The number of requests the client expects each month`, `The rent for the GPU server across the twelve months`], answer: 1, why: `Engineering and upkeep time is often the largest cost of a self-hosted system, and leaving it out makes self-hosting look cheaper than it is.` },
    { q: `Why does a good recommendation include "what would change our mind"?`, options: [`It lets the team avoid committing to any single option`, `It proves the example numbers were exact from the start`, `It tells the client which events should trigger a re-check`, `It removes the need to list risks for the chosen option`], answer: 2, why: `Volume, prices and rules change. Naming the trigger points tells the client when the decision should be looked at again.` }
  ],
  takeaways: [
    `Name the gap first: knowledge means RAG, behaviour or format means fine-tuning, privacy or unit cost means a local or smaller model.`,
    `Fix the prompt before anything else. It is the cheapest option and the baseline for every other one.`,
    `The fixes stack. Add one layer at a time and keep it only if the test score improves.`,
    `Compare all options on the same test set, and read the failures to see which fix is worth building.`,
    `Cost twelve months: build, run, maintain and re-train. People time is usually the largest part.`,
    `Give a break-even volume, a range, the risks, and what would change your mind. Mark examples as examples.`
  ],
  checklist: [
    `Ask the client what is wrong with answers today and write down the gap`,
    `Build one test set of real questions with agreed answers and a pass bar`,
    `Write a clear prompt with examples and record the baseline score`,
    `Run RAG, a fine-tuned small model and a local model on the same test set`,
    `Tag each baseline failure by cause and count the tags`,
    `Collect a source for every cost number: quote, bill, measurement or estimate`,
    `Calculate 12-month TCO at low, expected and high volume`,
    `Work out the break-even volume and test it with half and double the volume`,
    `Write the one-page memo with risks and what would change your mind`,
    `Get the assumptions agreed by the client's finance or IT owner before sign-off`
  ],
  interview: [
    { q: `A client says "we want to fine-tune a model on our documents". How do you respond?`, a: `<p>I ask what is wrong with the answers today. If the model lacks the content of those documents, that is a knowledge gap, and retrieval usually fixes it better and stays current when documents change. Fine-tuning suits behaviour: format, tone, steps. I would propose a short test: a real test set, then a prompt baseline, RAG and a fine-tuned small model side by side, and let the scores and the 12-month cost decide.</p>` },
    { q: `How do you decide between a hosted API and a self-hosted model on cost?`, a: `<p>I compute total cost of ownership over twelve months for both: build, run, maintain and re-train. Hosted is mostly a per-request cost. Self-hosted is mostly fixed: hardware, and the people to run it. Then I find the break-even volume where the two lines cross, and check it at half and double the expected volume. I also remind the client that GPU capacity comes in steps and that hosted prices change, so the answer has a review date.</p>` },
    { q: `Can RAG and fine-tuning be used together? Give an example.`, a: `<p>Yes, they solve different problems. For example, a support assistant can use a small model fine-tuned to answer in the company's format and tone, which keeps prompts short and cost low, while retrieval supplies the current policy text for each question. Fine-tuning supplies the habits and retrieval supplies the facts.</p>` },
    { q: `What goes into a recommendation memo for this decision?`, a: `<p>One sentence with the recommendation. The results of every option on the same test set. The 12-month cost at low, expected and high volume, with the break-even point and the source of each assumption. The main risks with mitigations and owners. The triggers that would change the recommendation. And the next step with a date.</p>` }
  ]
};
