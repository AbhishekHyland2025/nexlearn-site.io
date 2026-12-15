// NexLearn content — Forward Deployed Engineering, Cloud & DevOps (file 6b)
// Topics: fde-terraform, fde-aws, fde-inference-cost, fde-observability
window.CONTENT = window.CONTENT || {};

/* ------------------------------------------------------------------ */
/* fde-terraform — Terraform: IaC, Reproducible Environments & State   */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-terraform'] = {
  hook: `If the only record of how the client's cloud was built is someone's memory of which buttons they clicked, you do not have an environment. You have a rumour.`,
  intro: `<p><span class="term">Infrastructure</span> is everything your app runs on: servers, networks, databases, storage buckets and the permissions between them. You can create all of it by clicking in a cloud console. That works once. It does not work the day you must build the same thing again for production, or explain to a security team exactly what you built.</p>
<p><span class="term">Infrastructure as code (IaC)</span> means you describe the infrastructure in text files, and a tool builds it for you. <span class="term">Terraform</span> is the most widely used tool for this. You write what you want to exist. Terraform compares that with what really exists, shows you the difference, and makes the changes only after you say yes.</p>
<p>For a forward deployed engineer this is daily work. You build a staging environment in the client's cloud account, then production, and the client's security team wants to see every change before it happens. Files in Git give you review, history and the power to rebuild. Clicking gives you none of these.</p>
<p>The part that hurts people is <span class="term">state</span>: the file where Terraform remembers what it built. This lesson spends real time on it, because most Terraform disasters are state disasters.</p>`,
  realLife: {
    title: 'The blueprint, the builder and the site log',
    body: `<p>Think of building a house. The <strong>blueprint</strong> is your Terraform code: it says what the house should look like. The <strong>builder</strong> is Terraform. Before any work, the builder walks around the house, compares it with the blueprint, and hands you a list: "add one window, move this door, knock down that wall". That list is the <strong>plan</strong>. You read it and sign it. Only then does the builder pick up a hammer.</p>
<p>The builder also keeps a <strong>site log</strong>: a notebook that says "the window on line 12 of the blueprint is this real window here". That notebook is the <strong>state</strong>. If two builders write in the notebook at the same time, or someone rips out a page, the next job goes badly wrong. So the notebook is kept in one safe place, and only one builder may write in it at a time.</p>
<p><strong>At a client site:</strong> a regional insurer ran a pilot of a claims assistant. The staging environment had been built by clicking in the console. When it was time for production, nobody could remember every setting. The production storage bucket was created without the access block that staging had, and the security review failed. The team rebuilt both environments with Terraform. Production became the same code with a different variables file. The security team now reviews the plan inside each pull request, and when an auditor later asked "who opened that firewall rule, and when?", the answer was one line of Git history.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Why write infrastructure as code?</h4>
<ul>
<li><strong>Repeatable.</strong> The same files build staging today and production next month.</li>
<li><strong>Reviewable.</strong> A change is a pull request. Someone else reads it before it happens.</li>
<li><strong>Has a history.</strong> Git shows who changed what, and when.</li>
<li><strong>Recoverable.</strong> If an environment is lost, you rebuild it from the files.</li>
</ul>
<p>Terraform is <span class="term">declarative</span>. That means you describe the end result ("one bucket, one database"), not the steps to get there. Terraform works out the steps.</p>
<h4>The five words you need</h4>
<table><thead><tr><th>Word</th><th>What it is</th><th>Coming from C#?</th></tr></thead><tbody>
<tr><td><strong>Provider</strong></td><td>A plugin that talks to one platform's API, such as AWS, Azure or Kubernetes</td><td>A NuGet SDK package</td></tr>
<tr><td><strong>Resource</strong></td><td>One real thing to create: a bucket, a database, a firewall rule</td><td>An object you declare</td></tr>
<tr><td><strong>Variable</strong></td><td>An input, such as the environment name or the server size</td><td>A method parameter</td></tr>
<tr><td><strong>Output</strong></td><td>A value handed back after the build, such as a bucket name or a URL</td><td>A return value</td></tr>
<tr><td><strong>Module</strong></td><td>A folder of resources packaged for reuse</td><td>A method in a class library</td></tr>
</tbody></table>
<p>The files are written in a small language called <span class="term">HCL</span> (HashiCorp Configuration Language) and end in <code>.tf</code>. If you have used Bicep or ARM templates on Azure, the idea is the same. Terraform works across many clouds through its providers.</p>
<h4>The plan and apply cycle</h4>
<ol>
<li><code>terraform init</code> downloads the providers and connects to the state.</li>
<li><code>terraform plan</code> compares your code with reality and prints the differences.</li>
<li>You (and a reviewer) read the plan.</li>
<li><code>terraform apply</code> makes the changes.</li>
</ol>
<h4>Reading a plan</h4>
<table><thead><tr><th>Symbol</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>+</code></td><td>Create a new resource</td></tr>
<tr><td><code>~</code></td><td>Change an existing resource in place</td></tr>
<tr><td><code>-</code></td><td>Destroy a resource</td></tr>
<tr><td><code>-/+</code></td><td>Replace: destroy it, then create a new one</td></tr>
</tbody></table>
<p>The last line is a summary, such as <code>Plan: 2 to add, 1 to change, 0 to destroy.</code></p>
<div class="callout warn">Read the destroy count first. A <code>-/+</code> on a database means the old database is deleted and an empty one is created. Some small-looking edits, such as renaming a resource, force a replace.</div>
<h4>State, in one paragraph</h4>
<p>After an apply, Terraform writes down what it built and the real ID of each thing. That record is the <span class="term">state</span>. Without it, Terraform would not know that the bucket in your code and the bucket in the cloud are the same bucket, and it would try to create a second one.</p>` },
    { name: 'Intermediate', body: `<h4>State must be remote and locked</h4>
<p>By default the state is a file named <code>terraform.tfstate</code> on your laptop. That fails a team in three ways: only you have it, two people can apply at once and overwrite each other, and the file can hold secrets. The fix is a <span class="term">remote backend</span>: a shared place to store state. On AWS that is usually an S3 bucket with versioning and encryption turned on, and access for very few people.</p>
<p><span class="term">Locking</span> means only one plan or apply can write the state at a time. A second run fails with a "state is locked" message instead of corrupting the file. With the S3 backend you turn this on with <code>use_lockfile = true</code> on current versions. Older set-ups used a DynamoDB table for the lock, which is now deprecated, so check the current backend docs.</p>
<h4>Rules for state</h4>
<ul>
<li><strong>Never edit it by hand.</strong> Use <code>terraform state list</code>, <code>terraform state mv</code> and <code>terraform state rm</code>, or <code>moved</code> and <code>import</code> blocks in code.</li>
<li><strong>Never commit it to Git.</strong> Add <code>*.tfstate</code> to <code>.gitignore</code>.</li>
<li><strong>Treat it as secret.</strong> A database password that passes through Terraform is stored in state as plain text. Marking a variable <code>sensitive = true</code> only hides it from screen output. It is still in the state.</li>
</ul>
<div class="callout tip">The best secret in state is the one that never gets there. Let the cloud create and hold the password (for example, RDS can manage its master password in Secrets Manager), and have Terraform pass around only the secret's address. Newer Terraform versions also have write-only and ephemeral values for this; check the current docs.</div>
<h4>Staging and production</h4>
<div class="compare"><div><h5>Workspaces</h5><p>One folder of code, several named states. You switch with <code>terraform workspace select prod</code>. Quick to set up. The risk: it is easy to apply to the wrong workspace, and both environments share one backend and one set of credentials.</p></div><div><h5>Separate folders or files</h5><p>Each environment has its own backend, state and variables file, and calls the same shared modules. A few more files. The gain: a mistake in staging cannot touch production, and each can live in its own cloud account.</p></div></div>
<p>For client work, prefer separation. The code tab shows a common form: one set of code, plus one variables file and one backend file per environment. CI runs each environment from a clean checkout.</p>
<h4>Reproducible environments</h4>
<p>"Same code" is only half of it. You also need the same tool versions.</p>
<ul>
<li>Set <code>required_version</code> for Terraform and a version rule for each provider.</li>
<li>Commit <code>.terraform.lock.hcl</code>. This is the <span class="term">dependency lock file</span>: it records the exact provider versions and their checksums.</li>
<li>Pin module versions when modules come from a registry or another repo.</li>
<li>Keep every difference between environments in the variables files, nowhere else.</li>
</ul>
<p>Same code, same versions, different variables: that is what makes production the same shape as the staging you tested.</p>` },
    { name: 'Expert', body: `<h4>Drift</h4>
<p><span class="term">Drift</span> is when reality no longer matches the code, usually because someone changed a setting in the console. Terraform refreshes its view of the real resources on every plan, so drift shows up as changes you did not write. <code>terraform plan -refresh-only</code> shows the drift alone. In CI, run a plan on a schedule with <code>-detailed-exitcode</code> (exit code 2 means "there are changes") and raise an alert.</p>
<p>Then decide: if the console change was right, put it in the code. If it was wrong, apply to put things back. Agree the rule with the client early: console changes only in an emergency, followed by a pull request the same day.</p>
<h4>Importing existing resources</h4>
<p>Clients nearly always have things that were built before you arrived: a network, a database, DNS records. To manage one with Terraform without recreating it, you <span class="term">import</span> it: you write the resource block, then tell Terraform which real ID it maps to, with an <code>import</code> block or the older <code>terraform import</code> command. The job is done only when a plan shows no changes. Until then your code does not yet describe the real thing.</p>
<h4>Destroying safely</h4>
<ul>
<li>Preview with <code>terraform plan -destroy</code> before any teardown.</li>
<li>Put <code>prevent_destroy = true</code> on databases and document buckets, and turn on the cloud's own deletion protection.</li>
<li>To stop managing something without deleting it, remove it from state (<code>terraform state rm</code> or a <code>removed</code> block).</li>
<li>Keep <code>-target</code> for emergencies. It skips part of the graph and hides problems.</li>
</ul>
<h4>Code review of plans</h4>
<p>Review the plan, not only the code. CI runs <code>terraform plan -out=tfplan</code> and posts the plan text on the pull request. After approval, CI applies that saved file, so what was reviewed is exactly what runs. A reviewer looks for:</p>
<ul>
<li>Any destroy or replace, above all on data stores.</li>
<li>Changes to permissions and firewall rules, and anything that becomes public.</li>
<li>Large or costly resources, such as GPU machines.</li>
</ul>
<div class="callout warn">A saved plan file can contain secret values. Store it as a short-lived, access-controlled CI artefact, never in the repo.</div>
<h4>Failure modes</h4>
<table><thead><tr><th>What happened</th><th>What to do</th></tr></thead><tbody>
<tr><td>Lock stuck after a crashed run</td><td>Confirm nobody is applying, then <code>terraform force-unlock</code></td></tr>
<tr><td>Apply failed half way</td><td>State holds what succeeded. Fix the cause and apply again</td></tr>
<tr><td>One huge state for everything</td><td>Split by blast radius: network, data, app</td></tr>
</tbody></table>
<p><strong>Terraform vs OpenTofu:</strong> OpenTofu is an open-source fork of Terraform, kept under the Linux Foundation and started after Terraform's licence changed in 2023; the language and workflow are close, so use whichever the client already runs.</p>
<h4>In front of the client</h4>
<p>The question you will get: <em>"How do we know production matches what you tested, and who can change it?"</em> Bring evidence, not promises:</p>
<ul>
<li>The side-by-side difference between the staging and production variables files. It should fit on one screen.</li>
<li>The plan attached to the approved pull request for the last production change.</li>
<li>A clean drift report: a scheduled plan that shows zero changes.</li>
<li>One number: how long it takes to rebuild staging from nothing. Measure it once.</li>
</ul>
<p>They will also ask what happens when you leave. The answer is that the repo, the state bucket and the pipeline all live in their account, and their team has run an apply with you watching.</p>` }
  ],
  flow: {
    title: 'From a code change to changed infrastructure',
    steps: [
      { title: 'Edit the code', desc: 'You change a .tf file on a branch, for example a larger database size in the staging variables file.' },
      { title: 'Init', desc: 'terraform init downloads the pinned providers and connects to the remote state for that environment.' },
      { title: 'Plan', desc: 'Terraform takes the lock, refreshes its view of real resources, compares it with the code and saves the differences to a plan file.' },
      { title: 'Review', desc: 'CI posts the plan on the pull request. A reviewer checks destroys, replaces, permissions and anything public.' },
      { title: 'Apply the saved plan', desc: 'After approval, CI applies that exact plan file. The state lock stops any other run from writing at the same time.' },
      { title: 'State is updated', desc: 'Terraform records the new real IDs and settings in the remote state and releases the lock.' },
      { title: 'Check for drift', desc: 'A scheduled plan runs later. Zero changes means reality still matches the code. Anything else raises an alert.' }
    ]
  },
  code: [
    { lang: 'text', title: 'HCL: provider, remote backend, an S3 bucket and a module call', code: `# ---------- versions.tf ----------
terraform {
  required_version = ">= 1.11"     # example floor; S3 lock files need a recent version

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"           # example pin; take the current major from the registry
    }
  }

  # Remote state: one shared, encrypted, locked copy instead of a file on a laptop.
  # A backend block cannot read variables, so the bucket and key for each
  # environment come from a small backend file passed to "terraform init".
  backend "s3" {
    region       = "eu-west-1"
    encrypt      = true
    use_lockfile = true            # state locking (older set-ups used a DynamoDB table)
  }
}

provider "aws" {
  region = var.region

  default_tags {                   # every resource gets these tags: useful for cost reports
    tags = {
      Project     = "rag-api"
      Environment = var.environment
      ManagedBy   = "terraform"
    }
  }
}

# ---------- main.tf ----------
# A bucket for the client's source documents. All public access is blocked below.
resource "aws_s3_bucket" "docs" {
  # format() builds a name such as "client-rag-docs-staging".
  bucket = format("client-rag-docs-%s", var.environment)

  lifecycle {
    prevent_destroy = true         # a plan that would delete this bucket fails
  }
}

resource "aws_s3_bucket_public_access_block" "docs" {
  bucket                  = aws_s3_bucket.docs.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# A module is a folder of resources that you call like a function.
module "api" {
  source = "./modules/ecs-service" # your own module in this repo

  name          = "rag-api"
  environment   = var.environment
  image         = var.api_image
  desired_count = var.api_desired_count
  cpu           = var.api_cpu
  memory        = var.api_memory
  docs_bucket   = aws_s3_bucket.docs.bucket
}

output "docs_bucket_name" {
  value = aws_s3_bucket.docs.bucket
}` },
    { lang: 'text', title: 'Variables, and one tfvars + backend file per environment', code: `# ---------- variables.tf : the inputs, with types and checks ----------
variable "environment" {
  type        = string
  description = "staging or prod"

  validation {
    condition     = contains(["staging", "prod"], var.environment)
    error_message = "The environment must be staging or prod."
  }
}

variable "region" {
  type    = string
  default = "eu-west-1"
}

variable "api_image" {
  type        = string
  description = "Full image reference, including the tag that CI built"
}

variable "api_desired_count" {
  type    = number
  default = 1
}

variable "api_cpu" {
  type    = number
  default = 512
}

variable "api_memory" {
  type    = number
  default = 1024
}

# ---------- envs/staging.tfvars : small and cheap ----------
environment       = "staging"
api_image         = "123456789012.dkr.ecr.eu-west-1.amazonaws.com/rag-api:3f2a91c"
api_desired_count = 1
api_cpu           = 512
api_memory        = 1024

# ---------- envs/prod.tfvars : the same shape, bigger numbers ----------
environment       = "prod"
api_image         = "123456789012.dkr.ecr.eu-west-1.amazonaws.com/rag-api:3f2a91c"
api_desired_count = 3
api_cpu           = 1024
api_memory        = 2048

# ---------- envs/staging.s3.tfbackend : where staging state lives ----------
bucket = "client-tfstate-staging-example"
key    = "rag-api/terraform.tfstate"

# ---------- envs/prod.s3.tfbackend : a different bucket, ideally a different account ----------
bucket = "client-tfstate-prod-example"
key    = "rag-api/terraform.tfstate"

# No passwords or API keys in any of these files. They are committed to Git.
# Secrets live in a secret store; Terraform passes around only their address.` },
    { lang: 'bash', title: 'init, plan, review and apply for one environment', code: `# 1. Once per checkout: download providers and connect to the staging state.
terraform init -backend-config=envs/staging.s3.tfbackend

# 2. Tidy and check the files before anyone reviews them.
terraform fmt -check -recursive
terraform validate

# 3. Make a plan and SAVE it. The saved file is what gets reviewed and applied.
terraform plan -var-file=envs/staging.tfvars -out=staging.tfplan

# 4. Turn the saved plan into text for the pull request.
terraform show -no-color staging.tfplan > staging-plan.txt

# 5. After approval, apply exactly the plan that was reviewed.
terraform apply staging.tfplan

# 6. Read an output, for example to pass the bucket name to the next CI step.
terraform output -raw docs_bucket_name

# ---------- Day-two commands ----------

# What does Terraform think it manages?
terraform state list

# Scheduled drift check. Exit code 0 = no changes, 1 = error, 2 = changes found.
terraform plan -var-file=envs/staging.tfvars -detailed-exitcode

# Preview a teardown of staging without doing it.
terraform plan -var-file=envs/staging.tfvars -destroy

# Point this folder at production state. CI should use a clean checkout instead,
# so nobody applies staging values to production by mistake.
terraform init -reconfigure -backend-config=envs/prod.s3.tfbackend` }
  ],
  pitfalls: [
    `Keeping state on a laptop or in Git. One lost laptop, or one merge conflict in a state file, and nobody can safely change the environment. Use a remote backend with locking from day one.`,
    `Approving a plan after reading only the code diff. A one-line rename can mean "destroy and recreate". Read the plan summary and every <code>-/+</code> line.`,
    `Running a fresh <code>terraform apply</code> in CI after review. The world may have changed since the plan was approved. Save the plan with <code>-out</code> and apply that file.`,
    `Believing <code>sensitive = true</code> keeps a password out of state. It only hides the value on screen. Lock down the state bucket, and keep secrets out of Terraform where you can.`,
    `Fixing things in the console and never updating the code. The next apply quietly reverts your fix, often at the worst moment. Every console change needs a matching pull request.`,
    `Putting staging and production in one state. A mistake in a test change can then plan the deletion of production resources. Give each environment its own state, and ideally its own account.`
  ],
  quiz: [
    { q: 'What is Terraform state for?', options: ['It maps each resource in your code to the real thing in the cloud', 'It stores a backup copy of the data inside your databases and buckets', 'It keeps the list of people who are allowed to run plan and apply', 'It caches provider plugins so that init runs faster the next time'], answer: 0, why: 'State records which real resource belongs to which block of code. Without it, Terraform cannot tell what it already built.' },
    { q: 'Two engineers run <code>terraform apply</code> on the same environment at the same moment. What protects you?', options: ['The provider version pin, which makes both runs give one result', 'State locking, so the second run fails instead of overwriting', 'The saved plan file, which merges both sets of changes on apply', 'Git branch rules, which stop two people pushing at the same time'], answer: 1, why: 'A lock lets only one run write the state at a time. The second run stops with a "state is locked" message.' },
    { q: 'A plan shows <code>-/+</code> next to the production database. What does that mean?', options: ['It will be changed in place, with no loss of data and no downtime', 'It will be imported into state, with no change to the real database', 'It will be destroyed and a new one created, so stop and check', 'It was changed in the console, and the code will be updated to match'], answer: 2, why: 'The -/+ symbol means replace: delete the old resource and create a new one. For a database that means the data is gone unless you act first.' },
    { q: 'A variable holding a database password is marked <code>sensitive = true</code>. Where can the password still be read?', options: ['In the summary line that plan prints on screen', 'In the provider lock file that is kept in Git', 'In the folder where provider plugins are cached', 'In the state file, where it sits as plain text'], answer: 3, why: 'The sensitive flag only hides the value in screen output. Values that pass through Terraform are still written to state.' },
    { q: 'The client built a network by hand years ago. You want Terraform to manage it without recreating it. What do you do?', options: ['Import it into state, then edit the code until plan shows no changes', 'Write the resource block and apply, so that Terraform adopts it itself', 'Delete it in the console and let Terraform build a fresh one in its place', 'Add its ID to the tfvars file, so that the next plan can discover it'], answer: 0, why: 'Import links a real resource to a block of code. Applying without importing would try to create a second copy.' },
    { q: 'Why does CI apply a saved plan file instead of running a fresh apply after review?', options: ['Because a saved plan file skips the state lock and so runs faster', 'Because a saved plan file hides all secret values from the CI logs', 'So that what gets applied is exactly what the reviewer approved', 'So that the apply step can run without any cloud credentials'], answer: 2, why: 'A fresh apply makes a new plan, which may differ from the one that was reviewed. Applying the saved file removes that gap.' }
  ],
  takeaways: [
    `Infrastructure as code gives you four things clicking cannot: repeatable builds, review, history and recovery.`,
    `Terraform is declarative: you describe the result, it works out the plan, and nothing changes until you apply.`,
    `State is Terraform's memory. Keep it remote, locked, encrypted and out of Git, and never edit it by hand.`,
    `Read the plan before every apply. Look at destroys and replaces first.`,
    `Staging and production are the same code with different variables files and separate states.`,
    `Drift is normal. Detect it with a scheduled plan and fix it through a pull request.`
  ],
  interview: [
    { q: 'What is Terraform state, and why should it be remote and locked?', a: `<p>State is the record that maps each resource in the code to a real resource and its settings. Terraform needs it to work out what to create, change or delete. Kept on a laptop it can be lost, it cannot be shared, and two people can overwrite each other. A remote backend such as an encrypted, versioned S3 bucket gives one shared copy, and locking makes sure only one run writes at a time.</p>` },
    { q: 'How do you manage staging and production with Terraform?', a: `<p>The same modules for both, with one variables file and one state per environment, ideally in separate cloud accounts. Workspaces are fine for short-lived copies, but for production I prefer separate backends so a mistake in staging cannot reach production. Provider and Terraform versions are pinned and the lock file is committed, so both environments are built by the same tools.</p>` },
    { q: 'Someone changed a firewall rule in the console. What happens next, and what do you do?', a: `<p>That is drift. The next plan will show a change that nobody wrote, and an apply would revert it. I find it with a scheduled plan, then decide with the owner: if the change is right, I add it to the code so the plan is clean again. If it is wrong, I apply to restore the reviewed setting. Either way the fix goes through a pull request.</p>` },
    { q: 'How do you handle secrets with Terraform?', a: `<p>I keep them out of code and variables files, and as far as possible out of state. The cloud creates and stores the secret, and Terraform passes only its address to the service that needs it. Because some values still end up in state, the state bucket is encrypted and readable by very few people, and saved plan files are treated as secret too.</p>` },
    { q: 'How do you bring resources that already exist under Terraform?', a: `<p>I write a resource block that describes the existing thing and import it with an <code>import</code> block or the import command, so state links the two. Then I adjust the code until a plan shows no changes. I never apply before that point, because a plan with differences means my code would alter the real resource.</p>` }
  ],
  checklist: [
    `Create the state bucket with versioning, encryption and access for a short list of people.`,
    `Turn on state locking in the backend block and test it with two runs at once in staging.`,
    `Add state files, plan files and local tfvars with secrets to .gitignore.`,
    `Pin the Terraform and provider versions and commit the dependency lock file.`,
    `Write one variables file and one backend file per environment, with no secrets in either.`,
    `Make CI save the plan, post it on the pull request and apply only that saved file.`,
    `Add prevent_destroy and cloud deletion protection to every data store.`,
    `Schedule a drift check and send its result where the team will see it.`,
    `Import the client's existing resources and confirm that plan shows no changes.`,
    `Time a full rebuild of staging and hand the client's team a run of apply.`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-aws — AWS for AI Apps                                           */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-aws'] = {
  hook: `AWS has hundreds of services. A typical AI service needs about nine of them. Learn what each of the nine is for, and most architecture diagrams stop looking scary.`,
  intro: `<p>Most AI services you will ship at a client look alike from the outside. A container runs your API. Documents sit in storage. A database holds app data and maybe the search index. A load balancer lets users in. A set of permissions and network rules keeps everyone else out. On <span class="term">AWS</span> (Amazon Web Services) each of those jobs has a named service, and this lesson walks through them.</p>
<p>The names you need are <strong>ECR</strong> (stores container images), <strong>ECS on Fargate</strong> (runs containers with no servers to manage), <strong>EC2</strong> (virtual machines you manage, needed for GPUs), <strong>S3</strong> (file storage), <strong>RDS</strong> (managed databases), <strong>VPC</strong> (your private network), <strong>IAM</strong> (permissions), a <strong>load balancer</strong>, and <strong>Secrets Manager</strong> (passwords and keys).</p>
<p>As a forward deployed engineer you rarely get an empty account. The client's cloud team hands you an account with rules already in place, and a security review at the end. The three things they question hardest are the network, the permissions and the secrets. So we spend the most time there.</p>
<p>Azure and Google Cloud have a matching service for almost every box. If you learn the jobs, not just the names, you can move between clouds.</p>`,
  realLife: {
    title: 'A restaurant, room by room',
    body: `<p>Picture a restaurant. The <strong>freezer of ready meal kits</strong> is ECR: every version of your app, packed and labelled. <strong>Fargate</strong> is renting kitchen time: you bring the kit, someone else owns and cleans the ovens. <strong>EC2</strong> is renting the whole kitchen: more work, but you can install a special oven (a GPU). The <strong>warehouse</strong> is S3. The <strong>order book kept by a hired bookkeeper</strong> is RDS. The <strong>walls and doors</strong> are the VPC, and the <strong>guard on each door with a guest list</strong> is a security group. <strong>Staff badges</strong> that open only certain rooms are IAM roles. The <strong>host at the front door</strong> who sends guests to a free table is the load balancer. And the <strong>safe in the office</strong> is Secrets Manager.</p>
<p><strong>At a client site:</strong> a hospital group wanted an assistant that answers staff questions from its clinical policy documents. Their cloud team gave a locked-down account: no public addresses on any compute, and all data in one region. The build was the standard shape. The image went to ECR. The API ran on Fargate in private subnets behind an internal load balancer that only the hospital network could reach. The PDFs went to S3, the search index to PostgreSQL with pgvector on RDS, and the database password to Secrets Manager. In the security review the first question was: "Where is the database password, and who can read it?" The team showed two things: a task definition that held only a reference to the secret, and a permission policy that named that one secret. The review passed in one meeting.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>The building blocks</h4>
<table><thead><tr><th>Service</th><th>What it is</th><th>Its job in an AI service</th></tr></thead><tbody>
<tr><td><strong>ECR</strong></td><td>A private registry for container images</td><td>Holds each version of the API image that CI builds</td></tr>
<tr><td><strong>ECS on Fargate</strong></td><td>Runs containers; AWS owns the servers</td><td>Runs the API and background workers</td></tr>
<tr><td><strong>EC2</strong></td><td>Virtual machines that you manage</td><td>GPU machines, when you host a model yourself</td></tr>
<tr><td><strong>S3</strong></td><td>Storage for files of any size</td><td>Source documents, exports, model files</td></tr>
<tr><td><strong>RDS PostgreSQL</strong></td><td>A database that AWS patches and backs up</td><td>App data; with the pgvector extension, embeddings too</td></tr>
<tr><td><strong>VPC</strong></td><td>Your own private network</td><td>Keeps the database and containers off the internet</td></tr>
<tr><td><strong>IAM</strong></td><td>The permission system</td><td>One role per service, with only the rights it needs</td></tr>
<tr><td><strong>Load balancer</strong></td><td>One front door that spreads requests</td><td>HTTPS entry point, health checks</td></tr>
<tr><td><strong>Secrets Manager</strong></td><td>An encrypted store for secrets</td><td>Database password, model API keys</td></tr>
</tbody></table>
<h4>Fargate or EC2?</h4>
<div class="compare"><div><h5>ECS on Fargate</h5><ul><li>No servers to patch or size.</li><li>You pay for the CPU and memory a container asks for, while it runs.</li><li>No GPUs at the time of writing. Check the current docs.</li></ul></div><div><h5>EC2</h5><ul><li>You pick the machine, including GPU types.</li><li>You patch the operating system and plan capacity.</li><li>Needed when you host model weights yourself.</li></ul></div></div>
<p>A simple rule: if your app calls a hosted model API, it is an ordinary web service and Fargate fits. If you must run the model yourself, you need GPU machines on EC2 (directly, or as the machines under ECS or Kubernetes).</p>
<h4>Four ECS words</h4>
<ul>
<li><span class="term">Cluster</span>: a named group that your services run in.</li>
<li><span class="term">Task definition</span>: the recipe. Which image, how much CPU and memory, which settings, secrets and roles.</li>
<li><span class="term">Task</span>: one running copy of that recipe.</li>
<li><span class="term">Service</span>: keeps a set number of tasks running, replaces any that die, and connects them to the load balancer.</li>
</ul>
<h4>pgvector as an option</h4>
<p><span class="term">pgvector</span> is a PostgreSQL extension that stores embeddings and searches them by similarity. On RDS you turn it on with <code>CREATE EXTENSION vector;</code>. One database then holds both app data and the search index: one backup, one set of access rules, one less system to run. It suits small and medium collections well. For very large or very busy indexes, test with the client's real data before you commit.</p>
<div class="callout idea">Most AI services at client sites need no GPU at all. They call a hosted model and spend their own compute on retrieval, checks and plumbing. Start with Fargate and add GPUs only when a real requirement forces it.</div>` },
    { name: 'Intermediate', body: `<h4>A reference architecture</h4>
<p>In words: users reach a load balancer over HTTPS. It forwards to API tasks on Fargate in private subnets. The tasks read the database password from Secrets Manager, query PostgreSQL on RDS, read documents from S3, and call the model. Images come from ECR when a task starts.</p>
<pre>Users on the client network
        |  HTTPS 443
        v
[ Load balancer ]             public or internal subnets
        |  port 8000
        v
[ API tasks on ECS Fargate ]  private subnets, two zones
   |          |          |
   v          v          v
[ RDS ]    [ S3 ]    [ Secrets Manager ]
 private    reached by VPC endpoint or NAT

[ ECR ]  image is pulled when a task starts
[ Model API or GPU EC2 ]  called by the API tasks</pre>
<h4>VPC basics</h4>
<ul>
<li>A <span class="term">subnet</span> is a slice of the network inside one <span class="term">availability zone</span> (a separate group of data centres). Use at least two zones.</li>
<li>A <strong>public subnet</strong> has a route to the internet. A <strong>private subnet</strong> does not. Tasks and databases belong in private subnets.</li>
<li>Private tasks reach the outside through a <span class="term">NAT gateway</span> (an outbound-only door) or through <span class="term">VPC endpoints</span> (private doors straight to AWS services such as S3, ECR and Secrets Manager).</li>
<li>A <span class="term">security group</span> is a firewall around one resource. It lists who may connect and on which port.</li>
</ul>
<p>Chain the security groups: the load balancer accepts port 443 from the client network. The tasks accept port 8000 only from the load balancer's group. The database accepts port 5432 only from the tasks' group.</p>
<h4>IAM roles and least privilege</h4>
<p>A <span class="term">role</span> is a set of permissions that a service takes on. It gets short-lived credentials automatically, so no access keys sit in your code. <span class="term">Least privilege</span> means each role can do only what its job needs: named actions on named resources, not a star.</p>
<table><thead><tr><th>ECS role</th><th>Who uses it</th><th>Typical rights</th></tr></thead><tbody>
<tr><td>Task execution role</td><td>ECS itself, while starting the task</td><td>Pull the image, write logs, fetch the secrets to inject</td></tr>
<tr><td>Task role</td><td>Your code, while it runs</td><td>Read one S3 prefix, call the model service</td></tr>
</tbody></table>
<div class="callout warn">Do not create an IAM user with long-lived access keys for the app. Keys get copied into files and chats, and they do not expire. Use roles for services and short-lived sign-in for people.</div>
<h4>The same boxes on other clouds</h4>
<table><thead><tr><th>Job</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr></thead><tbody>
<tr><td>Image registry</td><td>ECR</td><td>Container Registry</td><td>Artifact Registry</td></tr>
<tr><td>Containers, no servers</td><td>ECS on Fargate</td><td>Container Apps</td><td>Cloud Run</td></tr>
<tr><td>Virtual machines</td><td>EC2</td><td>Virtual Machines</td><td>Compute Engine</td></tr>
<tr><td>File storage</td><td>S3</td><td>Blob Storage</td><td>Cloud Storage</td></tr>
<tr><td>Managed PostgreSQL</td><td>RDS</td><td>Database for PostgreSQL</td><td>Cloud SQL</td></tr>
<tr><td>Secrets</td><td>Secrets Manager</td><td>Key Vault</td><td>Secret Manager</td></tr>
<tr><td>Service identity</td><td>IAM roles</td><td>Managed identities</td><td>Service accounts</td></tr>
<tr><td>Private network</td><td>VPC</td><td>Virtual Network</td><td>VPC</td></tr>
</tbody></table>
<p><strong>Coming from C#?</strong> <code>boto3</code> is the Python twin of the AWS SDK for .NET. Both find the role's credentials by themselves, so the code has no keys in it.</p>` },
    { name: 'Expert', body: `<h4>Secrets Manager or Vault?</h4>
<table><thead><tr><th></th><th>AWS Secrets Manager</th><th>HashiCorp Vault</th></tr></thead><tbody>
<tr><td>Who runs it</td><td>AWS. Nothing to operate</td><td>You run a cluster, or buy the hosted version</td></tr>
<tr><td>Where it works</td><td>Best inside AWS</td><td>Any cloud, and on-premises</td></tr>
<tr><td>Rotation</td><td>Built-in schedules; managed for RDS</td><td>Dynamic secrets: short-lived credentials made on request</td></tr>
<tr><td>Cost shape</td><td>Per secret per month, plus API calls</td><td>Licence or hosting, plus the people to run it</td></tr>
<tr><td>Pick it when</td><td>The client is mostly on AWS</td><td>The client already runs Vault or spans clouds</td></tr>
</tbody></table>
<p>Use what the client already trusts. A second secret store is a second thing to audit.</p>
<h4>Injecting secrets into ECS tasks</h4>
<p>In the task definition, a <code>secrets</code> entry gives a variable name and a <code>valueFrom</code> address. When a task starts, ECS uses the <strong>execution role</strong> to fetch the value and sets it as an environment variable inside the container. The task definition itself holds only the address.</p>
<p>The value is read once, at start. After a rotation, running tasks keep the old value until they restart. You have two answers: force a new deployment after each rotation, or have the code fetch the secret at run time with a short cache and re-read it when a login fails.</p>
<h4>Rotation</h4>
<p><span class="term">Rotation</span> means changing a secret on a schedule, so a leaked copy stops working. For RDS, let AWS manage and rotate the master password. For model API keys, most providers allow two live keys: create the new one, store it, deploy, then revoke the old one.</p>
<div class="callout warn">Never put a secret in a <code>.env</code> file in Git, in a Docker image layer, in a Terraform variables file, or in the plain <code>environment</code> list of a task definition. Each of those can be read by people who should not have the secret.</div>
<h4>Cost basics</h4>
<ul>
<li><strong>Fargate:</strong> billed for the CPU and memory each task requests, for as long as it runs.</li>
<li><strong>RDS:</strong> the instance runs all day, every day. A standby copy in a second zone roughly doubles the instance cost.</li>
<li><strong>NAT gateway:</strong> an hourly fee plus a fee per gigabyte. A common surprise. An S3 gateway endpoint has no charge and takes S3 traffic off the NAT.</li>
<li><strong>Logs:</strong> billed per gigabyte taken in. Logging full prompts at high volume adds up.</li>
<li><strong>GPU machines:</strong> usually the largest infrastructure line by far.</li>
<li><strong>The model API bill:</strong> often larger than all of the above together.</li>
</ul>
<p>Tag every resource with project and environment, set a budget alert, and take prices from the current AWS pricing pages, never from memory.</p>
<h4>In front of the client</h4>
<p>The security team will ask: <em>"Where do our documents and secrets live, and who or what can reach them?"</em> Bring:</p>
<ul>
<li>The architecture diagram with every network path drawn, and the security group chain.</li>
<li>The task role policy. It should be short enough to read aloud.</li>
<li>A list of secrets by name, where each is stored, who can read it and how often it rotates.</li>
<li>Proof that no secret is in the image or the repo: a secret scan result from CI.</li>
<li>A monthly cost estimate with each line marked "measured" or "assumed".</li>
</ul>` }
  ],
  flow: {
    title: 'What happens when ECS starts one API task',
    steps: [
      { title: 'Service asks for a task', desc: 'The ECS service sees fewer running tasks than it should have, and schedules a new one in a private subnet.' },
      { title: 'Execution role is used', desc: 'ECS takes on the task execution role. This role belongs to the platform, not to your code.' },
      { title: 'Image is pulled', desc: 'The image tag named in the task definition is pulled from ECR through a VPC endpoint or the NAT gateway.' },
      { title: 'Secrets are injected', desc: 'ECS reads each valueFrom address from Secrets Manager and sets the values as environment variables in the container.' },
      { title: 'Container starts', desc: 'Your code starts under the task role. boto3 picks up its short-lived credentials without any keys in the code.' },
      { title: 'Health check passes', desc: 'The load balancer calls the health endpoint. Once it answers, the task is added to the pool.' },
      { title: 'Traffic flows', desc: 'Requests arrive through the load balancer. The task talks to RDS, S3 and the model, each allowed by a security group or the task role.' }
    ]
  },
  code: [
    { lang: 'python', title: 'boto3: read a secret and upload a document, with no keys in code', code: `"""Read a secret and upload a document using the task's IAM role.
pip install boto3
No access keys appear anywhere. When this runs on ECS, EC2 or Lambda,
boto3 finds the role's short-lived credentials by itself."""
import json
import time

import boto3
from botocore.exceptions import ClientError

REGION = "eu-west-1"                    # example region
SECRET_ID = "rag-api/prod/db"           # the secret's name, or its full ARN
DOCS_BUCKET = "client-rag-docs-prod"    # example bucket name

secrets = boto3.client("secretsmanager", region_name=REGION)
s3 = boto3.client("s3", region_name=REGION)

_cache: dict[str, tuple[float, dict]] = {}
CACHE_SECONDS = 300   # re-read every 5 minutes, so a rotated secret is picked up


def get_secret(secret_id: str) -> dict:
    """Return the secret as a dict. Cached for a short time to save calls."""
    hit = _cache.get(secret_id)
    if hit and time.monotonic() - hit[0] < CACHE_SECONDS:
        return hit[1]
    try:
        resp = secrets.get_secret_value(SecretId=secret_id)
    except ClientError as err:
        code = err.response["Error"]["Code"]
        # AccessDeniedException here means the role lacks rights on THIS secret.
        raise RuntimeError("Could not read secret: " + code) from err
    value = json.loads(resp["SecretString"])   # this secret is stored as JSON text
    _cache[secret_id] = (time.monotonic(), value)
    return value


def upload_document(local_path: str, customer_id: str, filename: str) -> str:
    """Upload one file under a per-customer prefix and return its key."""
    key = "raw/" + customer_id + "/" + filename
    s3.upload_file(
        Filename=local_path,
        Bucket=DOCS_BUCKET,
        Key=key,
        ExtraArgs={"ServerSideEncryption": "aws:kms"},   # encrypt with a KMS key
    )
    return key


if __name__ == "__main__":
    db = get_secret(SECRET_ID)
    # Never print or log the password. Log only that the read worked.
    print("Read DB secret for user:", db["username"])
    print("Uploaded to:", upload_document("policy.pdf", "cust-042", "policy.pdf"))` },
    { lang: 'bash', title: 'AWS CLI: build an image and push it to ECR', code: `# Push one image to ECR. In CI this runs under a role, not with personal keys.
set -euo pipefail

REGION="eu-west-1"                                   # example region
ACCOUNT_ID="$(aws sts get-caller-identity --query Account --output text)"
REGISTRY="$ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com"
REPO="rag-api"
TAG="$(git rev-parse --short HEAD)"                  # tag = commit, so each image is traceable

# 1. Create the repository if it does not exist yet.
#    IMMUTABLE means a tag can never be overwritten with a different image.
aws ecr describe-repositories --repository-names "$REPO" --region "$REGION" > /dev/null 2>&1 \\
  || aws ecr create-repository \\
       --repository-name "$REPO" \\
       --image-tag-mutability IMMUTABLE \\
       --image-scanning-configuration scanOnPush=true \\
       --region "$REGION"

# 2. Log Docker in to ECR. The password is a short-lived token, piped in
#    so that it never shows up in the shell history or the CI log.
aws ecr get-login-password --region "$REGION" \\
  | docker login --username AWS --password-stdin "$REGISTRY"

# 3. Build, tag and push.
docker build -t "$REPO:$TAG" .
docker tag "$REPO:$TAG" "$REGISTRY/$REPO:$TAG"
docker push "$REGISTRY/$REPO:$TAG"

# 4. Check that it arrived.
aws ecr describe-images \\
  --repository-name "$REPO" \\
  --image-ids imageTag="$TAG" \\
  --region "$REGION"

echo "Pushed $REGISTRY/$REPO:$TAG"
# Next: put this exact image reference in the task definition (through Terraform
# or CI) and let the ECS service roll out the new revision.` },
    { lang: 'text', title: 'ECS task definition excerpt: a secret by reference, never by value', code: `# Task definition (JSON). Lines starting with # are notes for you, not part of the file.
{
  "family": "rag-api",
  "requiresCompatibilities": ["FARGATE"],
  "networkMode": "awsvpc",
  "cpu": "1024",
  "memory": "2048",
  "executionRoleArn": "arn:aws:iam::123456789012:role/rag-api-execution",
  "taskRoleArn": "arn:aws:iam::123456789012:role/rag-api-task",
  "containerDefinitions": [
    {
      "name": "api",
      "image": "123456789012.dkr.ecr.eu-west-1.amazonaws.com/rag-api:3f2a91c",
      "essential": true,
      "portMappings": [{ "containerPort": 8000, "protocol": "tcp" }],

# Plain settings only. Anyone who can view the task definition can read these.
      "environment": [
        { "name": "APP_ENV", "value": "prod" },
        { "name": "DOCS_BUCKET", "value": "client-rag-docs-prod" }
      ],

# Secrets: the file holds an ADDRESS. ECS fetches the value when the task starts.
# The ending ":password::" picks one key out of a JSON secret.
      "secrets": [
        {
          "name": "DB_PASSWORD",
          "valueFrom": "arn:aws:secretsmanager:eu-west-1:123456789012:secret:rag-api/prod/db-AbCdEf:password::"
        },
        {
          "name": "MODEL_API_KEY",
          "valueFrom": "arn:aws:secretsmanager:eu-west-1:123456789012:secret:rag-api/prod/model-key-GhIjKl"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/rag-api",
          "awslogs-region": "eu-west-1",
          "awslogs-stream-prefix": "api"
        }
      }
    }
  ]
}

# The EXECUTION role needs this statement, naming only the two secrets above:
{
  "Effect": "Allow",
  "Action": "secretsmanager:GetSecretValue",
  "Resource": [
    "arn:aws:secretsmanager:eu-west-1:123456789012:secret:rag-api/prod/db-AbCdEf",
    "arn:aws:secretsmanager:eu-west-1:123456789012:secret:rag-api/prod/model-key-GhIjKl"
  ]
}` }
  ],
  pitfalls: [
    `Confusing the two ECS roles. The execution role is for ECS to start the task (image, logs, injected secrets). The task role is for your code. If your code gets "access denied", fix the task role.`,
    `Giving a role a star, such as all S3 actions on all buckets, "to get it working". It never gets tightened later. Start from the exact actions and resources, and add only what a real error asks for.`,
    `Putting the database in a public subnet or opening its port to the whole network "for debugging". Keep it private and allow only the tasks' security group.`,
    `Baking an API key into the image or a committed <code>.env</code> file. Anyone who can pull the image or read the repo now has the key. Inject secrets by reference at start, or fetch them at run time.`,
    `Rotating a secret and forgetting that running tasks still hold the old value. Plan the restart, or make the code re-read the secret when a login fails.`,
    `Ignoring NAT gateway and log costs until the first bill. Add VPC endpoints for heavy AWS traffic and decide early how much prompt text you really need in the logs.`
  ],
  quiz: [
    { q: 'You must host an open model on a GPU yourself. Which compute fits?', options: ['Fargate tasks set to the largest memory size on offer', 'EC2 GPU instances, because Fargate offers no GPUs', 'Fargate tasks, once the task role allows GPU access', 'An RDS instance with the pgvector extension turned on'], answer: 1, why: 'Fargate runs containers without servers but, at the time of writing, has no GPU option. Self-hosted models need GPU machines on EC2.' },
    { q: 'A task starts fine and pulls its image, but your code gets "access denied" when reading S3. Which role needs the permission?', options: ['The task execution role, which ECS uses during start-up', 'The role of the load balancer that forwards each request', 'The IAM user of the engineer who created the service', 'The task role, which is what your own code runs as'], answer: 3, why: 'Calls made by your code use the task role. The execution role is only used by ECS to pull the image, write logs and fetch injected secrets.' },
    { q: 'The database should accept connections only from the API tasks. Which rule is best?', options: ['Allow port 5432 from the security group of the API tasks', 'Allow port 5432 from the address range of the whole VPC', 'Allow port 5432 from anywhere and rely on the password', 'Allow every port from the load balancer security group'], answer: 0, why: 'Naming the tasks\' security group as the source means only those tasks can connect, however their addresses change.' },
    { q: 'A database password was rotated an hour ago. Running ECS tasks that got it through the <code>secrets</code> setting now fail to log in. Why?', options: ['Secrets Manager keeps serving the old value for one full day', 'Injected secrets are read once, at the time the task starts', 'The execution role caches each secret across every new task', 'Rotation only works for secrets that are stored inside Vault'], answer: 1, why: 'ECS fetches the value when the task starts and sets it as an environment variable. Running tasks keep that old value until they restart.' },
    { q: 'Why should an API key never be copied into a Docker image?', options: ['ECR refuses any push of an image that holds a key', 'The key is rotated each time that the image is built', 'Anyone who can pull the image can read it from the layers', 'ECS cannot start an image that has extra text files in it'], answer: 2, why: 'Image layers keep every file that was added. Everyone with pull rights, now or later, can extract the key.' },
    { q: 'Tasks in private subnets download large files from S3 through a NAT gateway, and the bill jumps. What is a common fix?', options: ['Turn on S3 versioning so that repeat downloads are free', 'Pick a bigger NAT gateway with a higher data allowance', 'Give the task role wider S3 rights so downloads speed up', 'Add an S3 gateway endpoint so the traffic skips the NAT'], answer: 3, why: 'A NAT gateway charges per gigabyte. An S3 gateway endpoint gives private subnets a direct path to S3 with no such charge.' }
  ],
  takeaways: [
    `Nine boxes cover most AI services on AWS: ECR, ECS on Fargate, EC2, S3, RDS, VPC, IAM, a load balancer and Secrets Manager.`,
    `Fargate for ordinary containers, EC2 when you need GPUs. Most client AI services call a hosted model and need no GPU.`,
    `Keep tasks and databases in private subnets, and chain security groups: load balancer to tasks to database.`,
    `Two ECS roles: the execution role starts the task, the task role is what your code runs as. Give each the least it needs.`,
    `A task definition holds the address of a secret, never the value. No secrets in images, repos or env files.`,
    `Rotation is only finished when running tasks have picked up the new value.`
  ],
  interview: [
    { q: 'Describe a reference architecture for an LLM-backed API on AWS.', a: `<p>An image in ECR, run as an ECS service on Fargate in private subnets across two zones, behind a load balancer that ends HTTPS. Documents in S3, app data in RDS PostgreSQL (with pgvector if one database is enough), secrets in Secrets Manager injected by reference. Security groups chain from load balancer to tasks to database. The task role has narrow rights on one bucket and the model service. If the model is self-hosted, GPU machines on EC2 sit behind the same pattern.</p>` },
    { q: 'What is the difference between the task execution role and the task role in ECS?', a: `<p>The execution role is used by ECS itself to start the task: pull the image from ECR, send logs, and fetch secrets named in the task definition. The task role is assumed by the running container, so it covers what the app code does, such as reading S3. Keeping them apart means the app cannot read secrets it was not given, and the platform has no app-level data rights.</p>` },
    { q: 'How do you get a database password into a container safely, and what happens on rotation?', a: `<p>The password lives in Secrets Manager. The task definition names it with <code>valueFrom</code>, and the execution role is allowed to read only that secret. ECS injects it at start. Because it is read once, a rotation needs either a new deployment or code that re-reads the secret at run time when a login fails. For RDS I let AWS manage the rotation.</p>` },
    { q: 'When would you choose Vault over AWS Secrets Manager?', a: `<p>When the client already runs Vault, works across several clouds or on-premises, or wants dynamic secrets, meaning short-lived database credentials created per service on request. If the client is mostly on AWS and has no Vault team, Secrets Manager is simpler: nothing to operate, built-in rotation, and access through IAM.</p>` },
    { q: 'Where does the money go in this architecture?', a: `<p>Always-on items first: the RDS instance, the load balancer, NAT gateways and any GPU machines. Then usage items: Fargate CPU and memory, S3 storage and requests, log volume. And outside AWS infrastructure, the model API tokens, which are often the largest line. I tag everything, set budget alerts and use VPC endpoints to cut NAT traffic.</p>` }
  ],
  checklist: [
    `Draw the architecture with every network path and get the client's cloud team to confirm it.`,
    `Create the ECR repository with immutable tags and image scanning.`,
    `Place tasks and the database in private subnets across at least two zones.`,
    `Chain the security groups: load balancer to tasks, tasks to database, nothing wider.`,
    `Write separate execution and task roles that name exact actions and resources.`,
    `Store every secret in the client's approved secret store and reference it by address.`,
    `Scan the repo and the image for secrets in CI before every push.`,
    `Test a rotation in staging and confirm that the service recovers.`,
    `Tag all resources with project and environment and set a budget alert.`,
    `Hand over a one-page list of secrets, owners and rotation periods.`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-inference-cost — Spot, Auto-Scaling & Always-On Inference Cost  */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-inference-cost'] = {
  hook: `A GPU bills you the same for an hour of silence as for an hour of flat-out work. Most inference budgets are lost in the silence.`,
  intro: `<p><span class="term">Inference</span> means running a trained model to get an answer. Every answer costs money, and there are two very different ways to pay. With a <strong>hosted API</strong> you pay per <span class="term">token</span> (a small piece of text) and nothing when nobody is asking. With <strong>your own GPUs</strong> you pay per hour for a machine, whether it is working or not.</p>
<p>That second way hides a trap called the <span class="term">always-on problem</span>. A GPU server that waits all night for a request costs exactly as much as one that is busy all night. So the number that decides your cost is <span class="term">utilisation</span>: the share of paid-for capacity that does real work.</p>
<p>This lesson gives you the levers that raise utilisation or lower the hourly price: auto-scaling, scale to zero, spot instances, batching, caching, smaller models and reserved capacity. Each one saves money and each one charges you something back, usually in latency or risk.</p>
<p>At a client, the finance lead will ask one question: "What will this cost per month at our volume?" By the end you can answer with a model instead of a guess.</p>`,
  realLife: {
    title: 'Taxi, own car, or a car that can be taken back',
    body: `<p>A <strong>taxi</strong> charges per trip. If you travel twice a week, it is cheap, and it costs nothing on the days you stay home. That is a hosted API. <strong>Owning a car</strong> costs the same every month whether you drive or not. If you drive all day, every day, it beats taxis easily. If it sits in the garage, each trip is very expensive. That is your own GPU.</p>
<p>Now two more options. You could <strong>give the car back at night and collect it in the morning</strong>: cheaper, but the first trip of the day starts late. That is scale to zero, and the late start is the cold start. Or you could rent a <strong>very cheap car that the rental firm may take back with two minutes' warning</strong>. Great for moving boxes at the weekend. Bad for driving someone to the airport. That is a spot instance.</p>
<p><strong>At a client site:</strong> a logistics firm ran a model that reads shipping documents. For data-control reasons the pilot used two GPU servers in the firm's own cloud account, running all day and night. The paperwork only arrived on weekdays in office hours. When the team measured utilisation, it was under ten percent. They changed two things. Most documents moved to a nightly batch job on spot machines, with progress saved after every file. The small live service scaled on queue length, with one warm server by day and none at night. The monthly bill fell by well over half, and the only thing users noticed was that the first request on a Monday took a few minutes.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Two ways to pay</h4>
<div class="compare"><div><h5>Hosted API</h5><ul><li>You pay per token, in and out.</li><li>Idle time costs nothing.</li><li>The provider owns the GPUs and the scaling.</li><li>You live with rate limits, and data leaves your network under a contract.</li></ul></div><div><h5>Your own GPUs</h5><ul><li>You pay per machine, per hour.</li><li>Idle time costs the same as busy time.</li><li>You own scaling, patching and model loading.</li><li>Data stays inside the client's cloud.</li></ul></div></div>
<h4>Where the money goes</h4>
<p><strong>With tokens:</strong> input and output tokens have separate prices, and output usually costs more. The long system prompt and the documents you paste in are paid for on every single call. Agents that call the model many times per task multiply the bill.</p>
<p><strong>With GPUs:</strong> machine hours are the big line. Then storage for model files, network traffic, and the engineers who keep it running. That last one is real money and is often left out.</p>
<h4>The always-on problem</h4>
<p>Say a GPU server costs 2 dollars an hour. That is an example, not a real price. A month has about 730 hours, so one server costs about 1,460 dollars a month. It costs that if it serves a million requests. It costs that if it serves ten.</p>
<h4>Utilisation: the key number</h4>
<p><span class="term">Utilisation</span> is work done divided by work possible. Suppose that same server can handle 2,000 requests an hour when full.</p>
<table><thead><tr><th>Requests served per hour</th><th>Utilisation</th><th>Cost per request (example)</th></tr></thead><tbody>
<tr><td>2,000</td><td>100%</td><td>0.001 dollars</td></tr>
<tr><td>1,000</td><td>50%</td><td>0.002 dollars</td></tr>
<tr><td>100</td><td>5%</td><td>0.02 dollars</td></tr>
</tbody></table>
<p>Same machine, same price per hour. At 5 percent use, each request costs 20 times more than at full use. This is why "our own GPU is cheaper per token" is only true when the GPU is busy.</p>
<div class="callout idea">Real traffic is lumpy. Office tools are busy from nine to five on weekdays, which is under a quarter of the hours in a week. If you size for the busiest hour and run all week, low utilisation is the normal result, not a mistake someone made.</div>
<h4>The plain-words rule</h4>
<ul>
<li>Low or uneven traffic: a hosted API usually wins, because idle time is free.</li>
<li>High and steady traffic: your own GPUs can win, because they stay busy.</li>
<li>In between: you need the numbers. The code tab has a model you can fill in.</li>
</ul>` },
    { name: 'Intermediate', body: `<h4>Auto-scaling</h4>
<p><span class="term">Auto-scaling</span> adds servers when traffic rises and removes them when it falls. Each running copy is called a <span class="term">replica</span>. The key choice is the signal you scale on.</p>
<table><thead><tr><th>Signal</th><th>Good for model servers?</th></tr></thead><tbody>
<tr><td>CPU use</td><td>Poor. The GPU can be full while the CPU is nearly idle</td></tr>
<tr><td>Queue depth (requests waiting)</td><td>Good. It measures unmet demand directly</td></tr>
<tr><td>Concurrent requests per replica</td><td>Good. Easy to tie to a load-test result</td></tr>
</tbody></table>
<p>A typical rule: "keep about 8 requests in flight per replica". You find that number with a load test, by raising traffic until latency is no longer acceptable.</p>
<h4>Cold starts and model load time</h4>
<p>A <span class="term">cold start</span> is the wait before a new replica can serve. For a GPU model server it has several parts: get a machine, pull a container image that may be many gigabytes, fetch the model files, load them into GPU memory, and warm up. Together this often takes minutes, not seconds. Measure it on the client's set-up.</p>
<p>Ways to shorten it: keep model files on a fast local disk or in a pre-built machine image, keep the container small, start scaling early, and add more than one replica at a time. Scale down slowly, so a short dip does not throw away a warm server.</p>
<h4>Scale to zero, and what it costs in latency</h4>
<p><span class="term">Scale to zero</span> means no replicas run when there is no traffic, so idle time is free. The price: the first request after a quiet period waits for the whole cold start.</p>
<ul>
<li><strong>Fine for:</strong> batch jobs, internal tools, staging environments.</li>
<li><strong>Not fine for:</strong> a live chat with a latency promise.</li>
<li><strong>Middle path:</strong> one warm replica in work hours, zero at night and weekends.</li>
</ul>
<h4>Spot (preemptible) instances</h4>
<p>A <span class="term">spot instance</span> is spare cloud capacity sold at a large discount. AWS describes discounts of up to 90 percent; the real figure moves with machine type, region and time. The catch: the cloud can take the machine back at short notice. AWS gives a two-minute warning, and on some clouds the notice is about 30 seconds. Check the current docs.</p>
<div class="compare"><div><h5>Good on spot</h5><ul><li>Batch jobs and embedding backfills</li><li>Evaluation runs</li><li>Fine-tuning that saves checkpoints</li></ul></div><div><h5>Risky on spot</h5><ul><li>Live serving on spot alone</li><li>Anything that cannot resume</li><li>A service with one replica</li></ul></div></div>
<div class="callout warn">For live serving, mix the two. Keep an on-demand base that can carry the minimum load by itself, and put spot on top. Spread spot across several zones and machine types, so one reclaim does not take every replica at once.</div>` },
    { name: 'Expert', body: `<h4>The other levers</h4>
<table><thead><tr><th>Lever</th><th>How it saves</th><th>What it costs you</th></tr></thead><tbody>
<tr><td>Batching</td><td>The server runs several requests through the GPU together, so each GPU hour yields more tokens</td><td>A little extra wait per request</td></tr>
<tr><td>Caching</td><td>Repeat questions skip the model; providers also discount repeated prompt prefixes</td><td>Stale or wrongly matched answers</td></tr>
<tr><td>Smaller models</td><td>Easy requests go to a cheaper model</td><td>Quality risk; needs an evaluation set</td></tr>
<tr><td>Reserved capacity</td><td>Commit for one to three years for a lower hourly rate</td><td>Locked in if traffic or the model changes</td></tr>
</tbody></table>
<p>Hosted APIs have matching offers: batch endpoints for work that can wait, and reserved throughput for steady load. Terms change, so check the provider's current docs.</p>
<h4>A monthly cost model</h4>
<p>Inputs: requests per month, tokens in and out per request, the ratio of peak hour to average hour, GPU capacity from your own load test, the hourly price, the minimum replicas, and headroom. Outputs: monthly cost for each option, utilisation, and the break-even volume. The code tab runs this with <strong>example</strong> numbers:</p>
<table><thead><tr><th>Requests per month</th><th>Always-on, sized for peak</th><th>Autoscaled</th><th>Hosted API</th></tr></thead><tbody>
<tr><td>10,000</td><td>1,095</td><td>1,095</td><td>14</td></tr>
<tr><td>1,000,000</td><td>4,380</td><td>1,095</td><td>1,350</td></tr>
<tr><td>10,000,000</td><td>33,945</td><td>10,833</td><td>13,500</td></tr>
</tbody></table>
<p>Read the shape, not the figures. At low volume the API wins by a wide margin. The <span class="term">break-even</span> point is the monthly GPU cost divided by the API cost per request; with these examples it is about 811,000 requests a month. Sizing for the peak and never scaling is the dearest option at every volume. The model also leaves out engineer time, which pushes the real break-even higher.</p>
<h4>Failure modes</h4>
<ul>
<li><strong>Flapping:</strong> replicas added and removed in a loop. Add cool-down periods.</li>
<li><strong>Retry storms:</strong> clients retry during a cold start and double the load. Use back-off and a queue.</li>
<li><strong>No capacity:</strong> the cloud has no GPU of your type right now, or your quota is too low. Ask for quota weeks ahead.</li>
<li><strong>Token creep:</strong> prompts grow, agents loop more, and the API bill rises with no change in traffic.</li>
<li><strong>Forgotten machines:</strong> a test GPU left on over a holiday.</li>
</ul>
<h4>In front of the client</h4>
<p>The question: <em>"What will this cost each month at our volume, and what if volume triples?"</em> Bring one page:</p>
<ul>
<li>Three scenarios (low, expected, high) with a monthly figure for each option.</li>
<li>Cost per task next to the cost of doing that task by hand today.</li>
<li>The utilisation you measured in the pilot, not a guess.</li>
<li>The latency price of each saving, measured: "scale to zero adds about four minutes to the first request".</li>
<li>Every assumption listed, with the date the prices were taken.</li>
</ul>
<div class="callout tip">Give a range, not a single number, and say which input moves it most. It is nearly always tokens per request or the peak-to-average ratio.</div>` }
  ],
  flow: {
    title: 'How an autoscaled GPU service rides a traffic spike',
    steps: [
      { title: 'Traffic rises', desc: 'More requests arrive than the warm replicas can handle. The extra ones wait in a queue.' },
      { title: 'Signal crosses the target', desc: 'In-flight requests per replica or queue wait goes above the target for long enough to count.' },
      { title: 'Scaler asks for replicas', desc: 'The autoscaler requests two more replicas, spot if available, on-demand if not.' },
      { title: 'Machine and image', desc: 'A GPU machine starts and pulls the container image. This is the first part of the cold start.' },
      { title: 'Model loads', desc: 'Model files are read and loaded into GPU memory. Usually the longest part of the wait.' },
      { title: 'Ready check passes', desc: 'The replica reports ready and the load balancer starts sending it requests. The queue drains.' },
      { title: 'Traffic falls', desc: 'The signal drops below the target. The scaler waits out a cool-down so a short dip does not waste a warm replica.' },
      { title: 'Drain and stop', desc: 'One replica stops taking new requests, finishes the ones in hand, and shuts down. The bill follows the traffic.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Monthly cost model: always-on vs autoscaled vs hosted API (runs as is)', code: `"""Monthly cost model: always-on GPU vs autoscaled GPU vs hosted API.
EVERY price and capacity below is an EXAMPLE, not a quote. Replace them
with the provider's current prices and your own load-test results."""
import math

HOURS_PER_MONTH = 730          # average hours in one month
GPU_HOUR = 1.50                # EXAMPLE on-demand price of one GPU server per hour
REQS_PER_GPU_HOUR = 1800       # EXAMPLE capacity from a load test (1 request per 2 s)
PEAK_TO_AVERAGE = 4.0          # EXAMPLE: the busiest hour is 4x the average hour
MIN_REPLICAS = 1               # autoscaled: one warm server, so no cold start by day
HEADROOM = 1.3                 # autoscaled: run 30% more capacity than traffic needs
TOKENS_IN, TOKENS_OUT = 1500, 400           # EXAMPLE tokens per request
API_IN_PER_M, API_OUT_PER_M = 0.50, 1.50    # EXAMPLE price per million tokens


def always_on(reqs: int) -> tuple[float, int]:
    """Enough GPUs for the peak hour, running all month."""
    peak_per_hour = reqs / HOURS_PER_MONTH * PEAK_TO_AVERAGE
    gpus = max(1, math.ceil(peak_per_hour / REQS_PER_GPU_HOUR))
    return gpus * HOURS_PER_MONTH * GPU_HOUR, gpus


def autoscaled(reqs: int) -> float:
    """GPU hours follow the traffic, plus headroom, never below the warm minimum."""
    needed_hours = reqs / REQS_PER_GPU_HOUR * HEADROOM
    return max(needed_hours, MIN_REPLICAS * HOURS_PER_MONTH) * GPU_HOUR


def hosted_api(reqs: int) -> float:
    """Pay per token: nothing when idle, and no ceiling when busy."""
    per_request = (TOKENS_IN * API_IN_PER_M + TOKENS_OUT * API_OUT_PER_M) / 1_000_000
    return reqs * per_request


if __name__ == "__main__":
    print("requests/mo | always-on (GPUs, use) | autoscaled | hosted API | cheapest")
    for reqs in (10_000, 100_000, 1_000_000, 10_000_000):
        on_cost, gpus = always_on(reqs)
        use = reqs / (gpus * HOURS_PER_MONTH * REQS_PER_GPU_HOUR)   # utilisation
        costs = {"always-on": on_cost, "autoscaled": autoscaled(reqs), "hosted API": hosted_api(reqs)}
        best = min(costs, key=costs.get)
        print(f"{reqs:>11,} | {on_cost:>9,.0f} ({gpus:>2}, {use:>4.0%}) | "
              f"{costs['autoscaled']:>10,.0f} | {costs['hosted API']:>10,.0f} | {best}")
    one_gpu_month = HOURS_PER_MONTH * GPU_HOUR
    print("Break-even vs one always-on GPU:",
          f"{one_gpu_month / hosted_api(1):,.0f} requests per month")

# Output with the example numbers:
# requests/mo | always-on (GPUs, use) | autoscaled | hosted API | cheapest
#      10,000 |     1,095 ( 1,   1%) |      1,095 |         14 | hosted API
#     100,000 |     1,095 ( 1,   8%) |      1,095 |        135 | hosted API
#   1,000,000 |     4,380 ( 4,  19%) |      1,095 |      1,350 | autoscaled
#  10,000,000 |    33,945 (31,  25%) |     10,833 |     13,500 | autoscaled
# Break-even vs one always-on GPU: 811,111 requests per month` },
    { lang: 'text', title: 'Autoscaling policy sketch for a GPU model server', code: `# Autoscaling policy SKETCH for a GPU model server.
# This is plain-words config, NOT the syntax of a real tool. The same ideas map
# onto Kubernetes HPA or KEDA, and onto AWS Application Auto Scaling.
# Every number is a starting example. Tune each one with a load test.

service: llm-server

capacity:
  min_replicas: 1             # one warm copy in work hours: no cold start for users
  max_replicas: 8             # a hard cap: protects the budget and fits the GPU quota
  on_demand_base: 1           # this many replicas are never spot
  spot_share_above_base: 70%  # the rest may be spot, across 3 zones and 2 GPU types

signal:
  metric: in_flight_requests_per_replica    # NOT cpu: the GPU can be full while CPU idles
  target: 8                                 # load test: p95 latency is fine up to about 10
  also_scale_out_if: queue_wait_p95_seconds > 2

scale_out:
  step: add 2 replicas                      # cold start is slow, so do not add one by one
  cooldown_seconds: 60
  measured_cold_start_seconds: 240          # machine + image pull + model load

scale_in:
  step: remove 1 replica
  stabilisation_seconds: 600                # wait 10 quiet minutes: avoids flapping
  drain: stop new requests, finish running ones, then stop

schedule:
  weekdays 07:00-19:00: min_replicas = 1
  nights and weekends:  min_replicas = 0    # scale to zero: first request waits ~4 minutes

spot_interruption:
  on_notice: mark the replica not ready, drain it, let the scaler replace it
  fallback: if no spot capacity for 5 minutes, use on-demand up to max_replicas

alerts:
  - replicas == max_replicas for 15 minutes   # capped: users are queueing
  - monthly_gpu_spend > 80% of budget
  - utilisation < 20% for 7 days              # paying for silence: shrink or batch` },
    { lang: 'python', title: 'Graceful shutdown: what a worker does when its machine is taken away (runs as is)', code: `"""Graceful shutdown for a batch worker.
A spot reclaim or a scale-in ends with the platform sending SIGTERM to your
process, then killing it some seconds later. So: finish the job in hand,
take no new ones, and exit cleanly. Runs on Linux and macOS."""
import os
import signal
import time

stopping = False


def on_sigterm(signum, frame):
    global stopping
    stopping = True               # only set a flag here; the main loop does the rest
    print("SIGTERM received: finishing the current job, taking no new ones")


signal.signal(signal.SIGTERM, on_sigterm)


def run_worker(jobs: list[str]) -> list[str]:
    done = []
    for job in jobs:
        if stopping:
            break                 # leave the rest on the queue for another worker
        time.sleep(0.1)           # stand-in for one inference job
        done.append(job)          # in real code: save the result before moving on
        if job == "doc-2":        # demo only: pretend the platform stops us now
            os.kill(os.getpid(), signal.SIGTERM)
    return done


if __name__ == "__main__":
    finished = run_worker(["doc-1", "doc-2", "doc-3", "doc-4"])
    print("finished:", finished)
    print("left on the queue:", 4 - len(finished))

# Output:
# SIGTERM received: finishing the current job, taking no new ones
# finished: ['doc-1', 'doc-2']
# left on the queue: 2` }
  ],
  pitfalls: [
    `Comparing a GPU's cost per token at full use with an API's price. Your GPU will not be at full use. Divide the monthly bill by the requests you really serve.`,
    `Scaling a model server on CPU. The GPU saturates while the CPU looks calm, so nothing scales and users queue. Scale on queue depth or concurrent requests.`,
    `Promising a latency target and scale to zero in the same design. The first request after idle waits for the whole cold start. Keep a warm replica wherever a latency promise applies.`,
    `Running a live service on spot alone, in one zone, on one machine type. One reclaim removes every replica. Keep an on-demand base and spread the spot part.`,
    `Running batch jobs on spot without saving progress. A reclaim near the end throws the whole run away. Save a checkpoint after every item or small group.`,
    `Presenting a cost model with no dates and no listed assumptions. Prices and traffic change. Mark every figure as measured or assumed, and date the prices.`
  ],
  quiz: [
    { q: 'A GPU server runs all day and night but is busy only 5 percent of the time. Compared with full use, what happens to the cost per request?', options: ['It stays the same, because a GPU is billed for each request', 'It is about 5 percent lower, because the GPU does less work', 'It is about 20 times higher, as the same bill covers less work', 'It drops to zero in every hour that has no traffic at all'], answer: 2, why: 'The hourly price is fixed. At 5 percent use the same bill is spread over one twentieth of the requests.' },
    { q: 'Why is CPU use a poor auto-scaling signal for a GPU model server?', options: ['The GPU can be saturated while the CPU sits almost idle', 'CPU numbers are only reported by the cloud once per hour', 'An autoscaler cannot read CPU numbers from a container', 'CPU use always climbs well before the request queue grows'], answer: 0, why: 'The heavy work happens on the GPU. CPU can stay low while requests pile up, so a CPU rule never fires.' },
    { q: 'What do you pay for the savings of scale to zero?', options: ['Every request uses more tokens once the model reloads', 'Spot prices go up for an hour after each new restart', 'Answers are lower in quality until the model warms up', 'The first request after idle waits for a full cold start'], answer: 3, why: 'With no replica running, a new one must start and load the model before it can answer. That wait can be minutes.' },
    { q: 'Which workload suits spot instances best?', options: ['A live chat API with a strict two-second latency target', 'A nightly embedding job that saves progress as it goes', 'A single database server that holds the only data copy', 'A voice assistant that must answer callers in real time'], answer: 1, why: 'A job that can stop and resume loses almost nothing when a machine is taken back, so it can enjoy the discount safely.' },
    { q: 'In an example, one always-on GPU costs 1,000 a month and the hosted API costs 0.002 per request. What is the break-even volume?', options: ['5,000 requests a month', '50,000 requests a month', '500,000 requests a month', '2,000,000 requests a month'], answer: 2, why: 'Break-even is the fixed monthly cost divided by the API cost per request: 1,000 / 0.002 = 500,000.' },
    { q: 'A live service runs only on spot machines of one type in one zone. What is the main risk?', options: ['All replicas can be reclaimed at the same moment', 'Spot machines run the model at a lower precision', 'Spot machines are billed at twice the normal rate', 'Spot machines cannot sit behind a load balancer'], answer: 0, why: 'Machines from the same pool tend to be reclaimed together. Mixing zones, types and an on-demand base avoids losing everything at once.' }
  ],
  takeaways: [
    `Hosted APIs bill per token and cost nothing when idle. Your own GPUs bill per hour, busy or not.`,
    `Utilisation is the number that decides GPU cost per request. Measure it; do not assume it.`,
    `Scale model servers on queue depth or concurrent requests, never on CPU.`,
    `Scale to zero trades money for latency: the first request waits for the cold start.`,
    `Spot is for work that can be interrupted. For live serving, mix it with an on-demand base.`,
    `Answer cost questions with a model: scenarios, break-even, assumptions and dates.`
  ],
  interview: [
    { q: 'When is self-hosting a model on GPUs cheaper than a hosted API?', a: `<p>When utilisation is high and steady. A GPU costs the same per hour whether busy or idle, so its cost per request depends on how full it is. I work out the break-even volume: the monthly GPU cost divided by the API cost per request. Below that, the API wins. I also add engineer time and the cost of headroom for peaks, which move the break-even higher. Data-control rules can justify self-hosting even when it costs more.</p>` },
    { q: 'How would you auto-scale an LLM inference service?', a: `<p>On a signal that tracks unmet demand: queue depth or in-flight requests per replica, with a target taken from a load test. I scale out early and by more than one replica because cold starts take minutes, and scale in slowly with a cool-down to avoid flapping. I set a minimum of one warm replica where latency matters, a hard maximum for budget, and an alert when the service sits at the maximum.</p>` },
    { q: 'What are spot instances, and how would you use them for inference?', a: `<p>Spare capacity sold at a large discount that the cloud can take back at short notice. I use them freely for batch work, evaluation runs and fine-tuning with checkpoints. For live serving I keep an on-demand base that can carry the minimum load, add spot on top across several zones and machine types, and handle the termination signal by draining the replica.</p>` },
    { q: 'What is a cold start for a model server, and how do you reduce it?', a: `<p>It is the time before a new replica can serve: getting a machine, pulling the image, fetching the model files, loading them into GPU memory and warming up. I reduce it by keeping model files on fast local storage or in a machine image, keeping the container small, holding a warm replica, and scaling before the queue is long. I always measure it, because it sets how early scaling must begin.</p>` },
    { q: 'A client asks what the system will cost per month. How do you answer?', a: `<p>With a small model, not a single figure. Inputs are requests per month, tokens per request, peak-to-average ratio, measured GPU capacity and current prices. Outputs are monthly cost for each option in low, expected and high scenarios, the cost per task, and the break-even point. I list the assumptions, date the prices, and say which input moves the result most.</p>` }
  ],
  checklist: [
    `Measure tokens in and out per request on real client traffic, not on demo prompts.`,
    `Load test one replica to find its real capacity and the concurrency where latency breaks.`,
    `Measure the cold start from "replica requested" to "ready" and write it down.`,
    `Compute utilisation for the pilot and show it on the dashboard.`,
    `Fill in the cost model with dated prices for low, expected and high volume.`,
    `Choose a scaling signal based on queue or concurrency and set minimum and maximum replicas.`,
    `Decide with the client where scale to zero is acceptable and where a warm replica is required.`,
    `Move interruptible work to spot and add checkpoints and a SIGTERM handler.`,
    `Set budget alerts and an alert for replicas stuck at the maximum.`,
    `Review the bill against the model after the first full month and correct the assumptions.`
  ]
};

/* ------------------------------------------------------------------ */
/* fde-observability — Tracing, Dashboards & Correlation IDs           */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-observability'] = {
  hook: `The client says "it was slow and wrong on Tuesday afternoon". Without traces, all you can do is shrug. With them, you can point at the exact step that failed.`,
  intro: `<p><span class="term">Observability</span> is the power to answer questions about what your system is doing, using only the data it sends out. You do not attach a debugger to production. You look at what was recorded.</p>
<p>Three kinds of data do the work. <span class="term">Logs</span> are records of single events. <span class="term">Metrics</span> are numbers measured over time. <span class="term">Traces</span> tell the story of one request as it passes through every step. Ordinary web services need all three. Apps built on a <span class="term">large language model (LLM)</span> need more, because one request may make several model calls, each call costs money, and the same input can give a different output tomorrow.</p>
<p>So for LLM apps you also record the prompt, the output, the model name, the tokens used, the cost, and a quality score where you have one. Tools such as <strong>LangSmith</strong> are built for this. And you tie everything together with a <span class="term">correlation ID</span>: one short ID per request that appears on every log line in every service.</p>
<p>For a forward deployed engineer, this is how you keep trust. When something goes wrong at a client, the team that can show what happened in ten minutes is believed. The team that says "we could not reproduce it" is not.</p>`,
  realLife: {
    title: 'The parcel tracking number',
    body: `<p>When you send a parcel, you get a tracking number. Every time the parcel is scanned, at the depot, on the van, at the door, the scan is saved under that number. If the parcel is late, nobody has to guess. You type the number and see where it sat for two days.</p>
<p>A <strong>correlation ID</strong> is the tracking number for one request. Each <strong>span</strong> in a trace is one scan: a step with a start time and an end time. The <strong>dashboard</strong> is the depot manager's wall board. It does not show single parcels. It shows how many are late today and whether that is getting worse.</p>
<p><strong>At a client site:</strong> a bank ran an internal assistant that answers staff questions about lending policy. Users complained that it was "slow after lunch". The dashboard showed latency per step. Retrieval was fine. The model calls were fine. One tool call, to the bank's own customer system, took nine seconds at busy times. The assistant passed its correlation ID in a header on that call, so the bank's platform team could search their own gateway logs for the same ID. They found a connection pool that was too small. Without the ID, the ticket would have read "the AI is slow", and it would have stayed with the wrong team for weeks.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Three signals</h4>
<table><thead><tr><th>Signal</th><th>What it is</th><th>Question it answers</th><th>LLM example</th></tr></thead><tbody>
<tr><td><strong>Logs</strong></td><td>A time-stamped record of one event</td><td>What exactly happened?</td><td>"Model call failed: rate limit"</td></tr>
<tr><td><strong>Metrics</strong></td><td>Numbers counted or measured over time</td><td>How many, how fast, how often?</td><td>Requests per minute, tokens per hour</td></tr>
<tr><td><strong>Traces</strong></td><td>The timed steps of one request</td><td>Where did the time go?</td><td>Retrieval 130 ms, model 2,050 ms</td></tr>
</tbody></table>
<h4>What a trace of one request looks like</h4>
<p>A trace is a tree of <span class="term">spans</span>. A span is one timed step: it has a name, a start, an end and some details. The top span is the whole request. Under it sit the steps.</p>
<pre>POST /ask                         3,480 ms
  embed_question                     45 ms
  retrieve (top 5 chunks)           130 ms
  llm_call 1 (choose a tool)        900 ms   in 1,250 tok, out 40 tok
  tool: get_account_limits          310 ms
  llm_call 2 (final answer)       2,050 ms   in 1,900 tok, out 310 tok</pre>
<p>One look tells you the final model call took most of the time, and that this request used two model calls, not one. For an LLM app you want a span for retrieval, one for <strong>each</strong> model call and one for <strong>each</strong> tool call.</p>
<h4>What LLM apps add</h4>
<ul>
<li><strong>The prompt and the output</strong> of each model call, so you can see why an answer was wrong.</li>
<li><strong>Model name and settings</strong>, because providers update models.</li>
<li><strong>Tokens in and out</strong>, and the cost worked out from them.</li>
<li><strong>Fallbacks</strong>: whether a backup model or a canned answer was used.</li>
<li><strong>Quality scores</strong>: a thumbs up or down from the user, or a score from an automatic check.</li>
</ul>
<h4>The correlation ID</h4>
<p>A <span class="term">correlation ID</span> is a random ID created when a request first arrives. Your code writes it on every log line for that request and sends it along on every call to another service. It also goes back to the caller in a response header. When a user reports a problem, they quote the ID and you find every record in seconds.</p>
<div class="callout tip">Show the correlation ID in the error message the user sees. "Something went wrong. Reference: 3f2a91c0" turns a vague complaint into a one-minute search.</div>
<div class="callout warn">Prompts and outputs hold whatever users typed and whatever documents were fetched. That can include names, account numbers or health details. Decide with the client what may be recorded before you turn tracing on with real data.</div>` },
    { name: 'Intermediate', body: `<h4>LangSmith, in general terms</h4>
<p><strong>LangSmith</strong> is a hosted platform from the team behind LangChain for tracing and evaluating LLM apps. It works with or without LangChain. The main things you do with it:</p>
<ul>
<li><strong>Trace runs.</strong> Set a few environment variables and mark functions with the <code>@traceable</code> decorator. Each call becomes a <span class="term">run</span>, and nested calls form a trace.</li>
<li><strong>Inspect prompts and outputs.</strong> Open any step to see exactly what went in and what came out.</li>
<li><strong>Build datasets and run evaluations.</strong> Save examples, often taken from real traces, and score each new version of your app against them.</li>
<li><strong>Watch cost and latency.</strong> See tokens, cost and timing per run and over time, filtered by tags or metadata such as customer.</li>
<li><strong>Collect feedback.</strong> Attach a user rating or a score to a run.</li>
</ul>
<p>Screens and settings change often. Follow the current docs at docs.langchain.com/langsmith.</p>
<h4>Alternatives exist</h4>
<p><strong>Langfuse</strong> is an open-source tool with a similar job that you can host yourself. <strong>OpenTelemetry</strong> is a vendor-neutral standard for traces, metrics and logs; with it you can send LLM spans to the monitoring system the client already owns. Ask three questions: where will the data live, can it be self-hosted, and what does the client already run?</p>
<h4>Structured logging with correlation IDs</h4>
<p><span class="term">Structured logging</span> means each log line is a JSON object with fixed field names, not free text. Log tools can then filter by field. Every line carries <code>correlation_id</code>. Forward the ID to other services in a header such as <code>X-Correlation-ID</code>. If you use OpenTelemetry, its standard <code>traceparent</code> header does this job.</p>
<table><thead><tr><th>Python</th><th>Coming from C#?</th></tr></thead><tbody>
<tr><td><code>contextvars.ContextVar</code></td><td><code>AsyncLocal&lt;T&gt;</code></td></tr>
<tr><td>FastAPI middleware</td><td>ASP.NET Core middleware</td></tr>
<tr><td><code>logging.Filter</code> that adds fields</td><td><code>ILogger.BeginScope</code> or a Serilog enricher</td></tr>
<tr><td>An OpenTelemetry span</td><td><code>System.Diagnostics.Activity</code></td></tr>
</tbody></table>
<h4>Dashboards that matter</h4>
<table><thead><tr><th>Panel</th><th>Why it is there</th></tr></thead><tbody>
<tr><td>p50 and p95 latency, per step</td><td>The typical wait and the bad-day wait</td></tr>
<tr><td>Time to first token</td><td>What a user feels when answers stream</td></tr>
<tr><td>Tokens and cost per request</td><td>Catches prompts that quietly grow</td></tr>
<tr><td>Cost per customer or team</td><td>Budgets, charge-back, spotting misuse</td></tr>
<tr><td>Error rate and fallback rate</td><td>Failures, and "worked, but on the backup"</td></tr>
<tr><td>Quality scores over time</td><td>Whether answers are getting better or worse</td></tr>
</tbody></table>
<p><span class="term">p50</span> is the value that half of requests are faster than. <span class="term">p95</span> is the value that 95 percent are faster than, so 1 request in 20 is slower. <span class="term">Time to first token</span> is the wait until the first piece of the answer appears.</p>` },
    { name: 'Expert', body: `<h4>Why percentiles, not averages</h4>
<p>LLM latency has a long tail: most requests are quick and a few are very slow. An average hides this. In the code tab's sample, the mean is 1,602 ms but the p50 is 950 ms and the p95 is 6,400 ms. One slow request moved the mean and told you nothing about who suffered. Two rules: compute percentiles from raw values or histograms, never by averaging the percentiles of several servers; and track total latency and time to first token as separate numbers.</p>
<h4>Sampling</h4>
<p>Keeping every full trace gets costly at volume, because each one holds long prompts and outputs. <span class="term">Sampling</span> means keeping only some.</p>
<div class="compare"><div><h5>Head sampling</h5><p>Decide at the start of a request, for example keep 10 percent. Simple. But it throws away most of the failures too.</p></div><div><h5>Tail sampling</h5><p>Decide at the end. Keep every error, every slow request and every low score, plus a small share of the normal ones. More moving parts, far more useful.</p></div></div>
<p>Keep the cheap numbers (latency, tokens, cost, status) for every request. Sample only the heavy payloads.</p>
<h4>Redaction</h4>
<p><span class="term">Redaction</span> means removing or masking sensitive data before it is stored. Your choices, from light to strict:</p>
<ul>
<li>Mask known patterns such as account numbers and email addresses before the trace leaves the app.</li>
<li>Hide inputs and outputs fully and keep only timing, tokens and metadata.</li>
<li>Limit who can open traces, and set a retention period.</li>
</ul>
<p>LangSmith has settings for hiding and masking inputs and outputs; see its docs. Whatever the tool, never record API keys, passwords or auth headers.</p>
<h4>Data residency</h4>
<p><span class="term">Data residency</span> means the country or region where data is stored. A trace store holds copies of client data, so it falls under the same rules as the database. Options are a hosted service in an approved region, or self-hosting inside the client's cloud. Agree in writing what is captured, where it is stored, for how long, and who can see it. This is general information, not legal advice. Confirm with the client's compliance team or counsel.</p>
<h4>Failure modes</h4>
<ul>
<li><strong>Tracing slows the app.</strong> Send traces in the background and in batches. Flush on shutdown.</li>
<li><strong>The trace backend is down.</strong> The app must keep serving. Drop traces rather than fail requests.</li>
<li><strong>Metric labels explode.</strong> A user ID as a metric label creates millions of series. Put IDs in logs and traces, not in labels.</li>
<li><strong>Cost numbers go stale.</strong> Store tokens, and compute cost from a dated price table.</li>
</ul>
<h4>In front of the client</h4>
<p>Two questions come up again and again: <em>"Why was it slow or wrong for this user on Tuesday?"</em> and <em>"What does each department cost us?"</em> Bring:</p>
<ul>
<li>The trace for that request, found by its correlation ID, with the slow or wrong step marked.</li>
<li>A dashboard with p50 and p95 latency, time to first token, error and fallback rate, and the quality trend.</li>
<li>Cost per request and per team for the last month.</li>
<li>A one-page data sheet for traces: what is stored, what is masked, where, how long, who has access.</li>
</ul>
<div class="callout idea">Show a trace in the first demo, not after the first incident. Clients relax when they see that every answer can be explained.</div>` }
  ],
  flow: {
    title: 'One request, followed end to end',
    steps: [
      { title: 'Request arrives', desc: 'Middleware reads the X-Correlation-ID header, or creates a new ID, and stores it in a context variable.' },
      { title: 'Root span opens', desc: 'A top-level span starts for the whole request. Every later step is recorded as a child of it.' },
      { title: 'Retrieval span', desc: 'The search step is timed. The span notes how many chunks came back and from which sources.' },
      { title: 'Model call spans', desc: 'Each model call gets its own span with the prompt, the output, the model name, tokens in and out, and latency.' },
      { title: 'Tool call span', desc: 'A call to another service is timed, and the correlation ID travels with it in a header.' },
      { title: 'Response returns', desc: 'The answer goes back with the correlation ID in a response header, so the user can quote it.' },
      { title: 'Data is shipped', desc: 'In the background, logs and traces are masked, sampled and sent to the stores the client approved.' },
      { title: 'Dashboards and alerts', desc: 'Metrics roll up into p50 and p95 latency, cost per customer, error rate and quality, and alerts fire on bad trends.' }
    ]
  },
  code: [
    { lang: 'python', title: 'FastAPI: correlation-id middleware with contextvars and JSON logs', code: `"""Correlation-id middleware for FastAPI.
pip install fastapi uvicorn
One id per request, kept in a ContextVar, so every log line can read it
without the id being passed through every function."""
import contextvars
import json
import logging
import re
import uuid

from fastapi import FastAPI, Request

HEADER = "X-Correlation-ID"
SAFE_ID = re.compile(r"^[A-Za-z0-9._-]{8,64}$")   # only accept sane ids from callers

# A ContextVar holds a separate value for each request being handled.
correlation_id: contextvars.ContextVar[str] = contextvars.ContextVar(
    "correlation_id", default="-"
)


class CorrelationFilter(logging.Filter):
    """Copy the current id onto every log record."""
    def filter(self, record: logging.LogRecord) -> bool:
        record.correlation_id = correlation_id.get()
        return True


class JsonFormatter(logging.Formatter):
    """One JSON object per line: easy for log tools to search."""
    def format(self, record: logging.LogRecord) -> str:
        return json.dumps({
            "time": self.formatTime(record),
            "level": record.levelname,
            "correlation_id": getattr(record, "correlation_id", "-"),
            "message": record.getMessage(),
        })


handler = logging.StreamHandler()
handler.setFormatter(JsonFormatter())
handler.addFilter(CorrelationFilter())
logging.basicConfig(level=logging.INFO, handlers=[handler])
log = logging.getLogger("rag-api")

app = FastAPI()


@app.middleware("http")
async def add_correlation_id(request: Request, call_next):
    incoming = request.headers.get(HEADER, "")
    # Reuse the caller's id if it looks safe. Otherwise make a new one.
    cid = incoming if SAFE_ID.match(incoming) else uuid.uuid4().hex
    token = correlation_id.set(cid)
    try:
        response = await call_next(request)
    finally:
        correlation_id.reset(token)
    response.headers[HEADER] = cid    # the caller can quote it in a bug report
    return response


@app.get("/ask")
async def ask(q: str):
    log.info("question received")     # this line carries the id by itself
    # When you call another service, forward the id:
    #   headers = {HEADER: correlation_id.get()}
    return {"answer": "stub", "correlation_id": correlation_id.get()}` },
    { lang: 'python', title: 'LangSmith: trace a small pipeline with the traceable decorator', code: `"""Tracing with the LangSmith traceable decorator.
pip install langsmith openai
Set these in the environment (names can change: see the LangSmith docs):
  LANGSMITH_TRACING=true
  LANGSMITH_API_KEY=...     from a secret store, never written in code
Docs: https://docs.langchain.com/langsmith
"""
from langsmith import traceable
from langsmith.wrappers import wrap_openai
from openai import OpenAI

MODEL = "your-model-name"   # take a current model name from your provider's docs

# wrap_openai records each model call as a child run, with token counts.
client = wrap_openai(OpenAI())


@traceable(run_type="retriever", name="retrieve_chunks")
def retrieve(question: str) -> list[dict]:
    # Stand-in for a real vector search. Each decorated function becomes one step.
    return [{
        "page_content": "Refunds are paid within 14 days.",
        "type": "Document",
        "metadata": {"source": "refund-policy.pdf"},
    }]


@traceable(run_type="chain", name="answer_question")
def answer_question(question: str) -> str:
    chunks = retrieve(question)                     # nested run 1: retrieval
    context = " ".join(c["page_content"] for c in chunks)
    reply = client.chat.completions.create(         # nested run 2: the model call
        model=MODEL,
        messages=[
            {"role": "system", "content": "Answer only from the context."},
            {"role": "user", "content": "Context: " + context + " Question: " + question},
        ],
    )
    return reply.choices[0].message.content


if __name__ == "__main__":
    # Tags and metadata make traces searchable: by customer, by correlation id.
    text = answer_question(
        "How long do refunds take?",
        langsmith_extra={
            "tags": ["prod"],
            "metadata": {"customer": "claims-team", "correlation_id": "3f2a91c0d4e84b7a"},
        },
    )
    print(text)
    # Traces are sent from a background thread. In a short script, flush the
    # LangSmith client before exit (see the docs) so the last trace is not lost.` },
    { lang: 'python', title: 'p50/p95 latency, error rate and cost per customer from log records (runs as is)', code: `"""p50/p95 latency, error rate and cost per customer from log records.
Pure standard library. Prices are EXAMPLES: use your provider's current ones."""
import math
from collections import defaultdict

PRICE_IN_PER_M, PRICE_OUT_PER_M = 0.50, 1.50    # EXAMPLE price per million tokens

FIELDS = ("cid", "customer", "ms", "ttft_ms", "tok_in", "tok_out", "status", "fallback")
ROWS = [    # one row per request, as your JSON logs would hold them
    ("a1", "claims", 820, 310, 1400, 220, "ok", False),
    ("a2", "claims", 950, 340, 1500, 260, "ok", False),
    ("a3", "claims", 1100, 400, 1650, 300, "ok", False),
    ("a4", "claims", 6400, 2900, 5200, 900, "ok", True),        # slow; used the backup model
    ("b1", "underwriting", 700, 280, 900, 150, "ok", False),
    ("b2", "underwriting", 760, 300, 1000, 180, "ok", False),
    ("b3", "underwriting", 890, 330, 1200, 210, "ok", False),
    ("b4", "underwriting", 30000, 0, 1100, 0, "error", False),  # timed out
    ("c1", "legal", 1300, 450, 3000, 500, "ok", False),
    ("c2", "legal", 1500, 520, 3400, 620, "ok", False),
]
LOGS = [dict(zip(FIELDS, row)) for row in ROWS]


def percentile(values: list[float], p: float) -> float:
    """Nearest-rank: the smallest value with at least p% of values at or below it."""
    ordered = sorted(values)
    rank = max(1, math.ceil(p / 100 * len(ordered)))
    return ordered[rank - 1]


def cost(rec: dict) -> float:
    return (rec["tok_in"] * PRICE_IN_PER_M + rec["tok_out"] * PRICE_OUT_PER_M) / 1_000_000


ok = [r for r in LOGS if r["status"] == "ok"]
errors = len(LOGS) - len(ok)
latencies = [r["ms"] for r in ok]
ttfts = [r["ttft_ms"] for r in ok]
print("requests:", len(LOGS), "| errors:", errors, "| error rate:", f"{errors / len(LOGS):.0%}",
      "| fallback rate:", f"{sum(r['fallback'] for r in LOGS) / len(LOGS):.0%}")
print("latency  p50:", percentile(latencies, 50), "ms | p95:", percentile(latencies, 95), "ms",
      "| mean:", round(sum(latencies) / len(latencies)), "ms")
print("TTFT     p50:", percentile(ttfts, 50), "ms | p95:", percentile(ttfts, 95), "ms")

per_customer: dict[str, list[dict]] = defaultdict(list)
for r in LOGS:
    per_customer[r["customer"]].append(r)
for name, recs in sorted(per_customer.items()):
    total = sum(cost(r) for r in recs)
    print(f"{name:<13} requests: {len(recs)}  cost: {total:.5f}  per request: {total / len(recs):.5f}")

slowest = max(ok, key=lambda r: r["ms"])
print("slowest ok request:", slowest["cid"], "-> look up this id in the traces")

# Output:
# requests: 10 | errors: 1 | error rate: 10% | fallback rate: 10%
# latency  p50: 950 ms | p95: 6400 ms | mean: 1602 ms
# TTFT     p50: 340 ms | p95: 2900 ms
# claims        requests: 4  cost: 0.00740  per request: 0.00185
# legal         requests: 2  cost: 0.00488  per request: 0.00244
# underwriting  requests: 4  cost: 0.00291  per request: 0.00073
# slowest ok request: a4 -> look up this id in the traces` }
  ],
  pitfalls: [
    `Logging free text such as "error in step 2". Nobody can filter or count it. Log JSON with fixed field names and always include the correlation ID.`,
    `Creating a new ID in every service instead of passing one along. You end up with three IDs for one request and no way to join them. Accept the incoming header and forward it on every call.`,
    `Watching only average latency. One user in twenty can be waiting ten seconds while the average looks fine. Put p95 and time to first token on the dashboard.`,
    `Turning on full prompt and output tracing with real client data before agreeing what may be stored. Settle masking, region, retention and access first.`,
    `Sending traces inside the request path. A slow or broken trace backend then slows or breaks your app. Send in the background and drop traces when the backend is down.`,
    `Storing a cost figure worked out with last quarter's prices. Store token counts and compute cost from a dated price table, so old numbers can be redone.`
  ],
  quiz: [
    { q: 'A user reports one slow answer. Which signal shows where the time went inside that single request?', options: ['A metric, such as the average latency for the day', 'A trace, with one timed span for each step it took', 'A dashboard of token cost for each customer team', 'A log line saying that the request has finished'], answer: 1, why: 'A trace breaks one request into timed spans, so you can see which step was slow. Metrics and dashboards only show totals across many requests.' },
    { q: 'Why do you pass the same correlation ID to every service a request touches?', options: ['So each service can skip its own authentication checks', 'So the model can reuse its cache from earlier requests', 'So load balancers send the user to the same server again', 'So records from all services for that request can be joined'], answer: 3, why: 'With one shared ID you can search every service\'s logs and find all records for the same request.' },
    { q: 'Average latency is 1.2 seconds, yet users complain about long waits. What should you look at first?', options: ['The p95 latency, because an average hides the slow tail', 'The p50 latency, because it shows the slowest requests', 'The token total, because it sets the average speed', 'The CPU graph, because model calls are bound by CPU'], answer: 0, why: 'A few very slow requests barely move the average. The p95 shows what the unluckiest 1 in 20 users experience.' },
    { q: 'Why is a <code>ContextVar</code> a good place to keep the correlation ID in an async FastAPI app?', options: ['It is one global value that every request shares and updates', 'It writes the ID to disk, so that it survives a restart', 'Each request sees its own value, even when many run at once', 'It sends the ID on to other services with no extra code'], answer: 2, why: 'A ContextVar keeps a separate value per running task, so concurrent requests do not overwrite each other\'s ID.' },
    { q: 'A hospital client worries that traces will contain patient details. What is the best first step?', options: ['Sample 10 percent, so that most patient data is never stored', 'Keep full traces, but put a strong password on the dashboard', 'Send full traces to a second vendor, kept only as a backup', 'Mask or hide inputs and outputs before traces leave the app'], answer: 3, why: 'Masking at the source means sensitive text is never stored. Sampling or access control alone still stores patient data.' },
    { q: 'You must cut trace volume but still catch problems. Which sampling plan fits best?', options: ['Keep the first thousand requests of each day, then stop for the day', 'Keep all errors and slow requests, plus a small share of the rest', 'Keep only the successful requests, since they are the large majority', 'Keep a random one percent of requests, and drop every error trace'], answer: 1, why: 'Tail sampling keeps the traces you will actually need for debugging, and a small random share shows what normal looks like.' }
  ],
  takeaways: [
    `Logs say what happened, metrics say how much and how fast, traces say where the time went for one request.`,
    `Trace an LLM request with a span for retrieval, every model call and every tool call, with tokens and cost on each.`,
    `One correlation ID per request, on every log line, forwarded on every call, returned to the user.`,
    `Watch p50 and p95, time to first token, cost per request and per customer, error and fallback rate, and quality.`,
    `Traces hold client data. Settle masking, sampling, region, retention and access before you turn them on.`,
    `Observability must never take the app down: send in the background and fail open.`
  ],
  interview: [
    { q: 'What is the difference between logs, metrics and traces?', a: `<p>A log is a record of one event with its details. A metric is a number measured over time, such as request rate or p95 latency, and is cheap to keep for everything. A trace follows one request through every step as a tree of timed spans. I use metrics to see that something is wrong, traces to see where, and logs to see why.</p>` },
    { q: 'What would you record for each LLM request in production?', a: `<p>A correlation ID, the user or tenant, the spans for retrieval, each model call and each tool call, with latency on each. For model calls: model name, prompt version, tokens in and out, and time to first token. Also status, whether a fallback was used, and any quality score or user feedback. Prompt and output text is recorded only as far as the client's data rules allow, with masking.</p>` },
    { q: 'How do you carry a correlation ID through an async Python service?', a: `<p>Middleware reads the ID from an incoming header or creates one, and stores it in a <code>ContextVar</code>, which keeps a separate value per request task. A logging filter copies it onto every log record, so the code never passes it by hand. Outgoing HTTP calls add it as a header, and the response returns it. With OpenTelemetry, the standard trace context headers do the same job.</p>` },
    { q: 'Why p95 and not the average?', a: `<p>Latency for LLM calls is skewed: most are quick and a few are very slow. The average blends them into a number no user experiences. The p95 tells you how bad it is for the slowest 1 in 20, which is what drives complaints. Percentiles must be computed from raw data or histograms, not averaged across servers.</p>` },
    { q: 'A client will not allow prompts to leave their cloud. How do you still get observability?', a: `<p>I host the trace store inside their cloud, using a self-hosted tool or their existing OpenTelemetry backend. If a hosted tool must be used, I hide inputs and outputs and send only timing, tokens, cost and metadata. Either way the client's compliance team signs off what is captured, where it is kept and for how long.</p>` }
  ],
  checklist: [
    `Add middleware that accepts or creates a correlation ID and returns it in a response header.`,
    `Switch logs to JSON with fixed field names and the correlation ID on every line.`,
    `Forward the correlation ID on every outgoing call, including calls to the client's own systems.`,
    `Trace retrieval, each model call and each tool call, with tokens and latency on each span.`,
    `Tag every trace with customer or team, environment and prompt version.`,
    `Agree masking, sampling, region, retention and access for traces with the client in writing.`,
    `Build one dashboard: p50 and p95 latency, time to first token, cost, errors, fallbacks, quality.`,
    `Check that the app keeps serving when the trace backend is switched off.`,
    `Show the correlation ID in user-facing error messages and in the support guide.`,
    `Walk the client's team through finding one request by its ID.`
  ]
};
