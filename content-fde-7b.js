// NexLearn content - Forward Deployed Engineering (file 7b)
// Lessons: fde-private-deployment, fde-enterprise-auth, fde-security-review, fde-throughput
window.CONTENT = window.CONTENT || {};

/* ------------------------------------------------------------------ */
/* fde-private-deployment                                              */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-private-deployment'] = {
  hook: `The best model in the world is useless to a client whose data is not allowed to travel to it. So you bring the model to the data.`,
  intro: `<p>Most demos call a model over the public internet. Many clients cannot do that. A bank, a hospital or a defence supplier has rules about where its data may go. If your design sends that data outside their walls, the project stops, no matter how good the answers are.</p>
<p><span class="term">Private deployment</span> means the AI system runs inside a network the client controls, and the data never crosses the public internet. The usual home for it is a <span class="term">VPC</span> (virtual private cloud): a private network inside the client's cloud account, cut off from the internet unless someone opens a door on purpose.</p>
<p>There is not one kind of private. There are four levels, from "public API with a signed data agreement" up to <span class="term">air-gapped</span>, which means the machines have no connection to the internet at all. Each level gives the client more control and gives you more work.</p>
<p>In this lesson you learn the four levels, how to design a VPC-only system, what really happens in an air-gapped site, what you give up, and what proof the client's security team will ask you for.</p>`,
  realLife: {
    title: 'The translator who comes to your office',
    body: `<p>Imagine you need private letters translated. You have four choices. You can post them to an agency that signs a promise not to keep copies. You can ask the agency to put a desk inside your building, reached only by an inside corridor. You can hire your own translator as staff. Or you can put your translator in a locked room with no phone and no window, and carry every dictionary in by hand after it has been checked at the door.</p>
<p>Each step keeps the letters closer to you. Each step also costs more. In the locked room, even a new dictionary takes a week of paperwork. That is the trade in private deployment: more control, slower change.</p>
<p><strong>At a client site:</strong> a hospital group wants an assistant that summarises discharge notes. The first design calls a public model API. The security team says no: patient data must stay inside the hospital's own cloud account, in one region. The forward deployed engineer redraws the design. The model is now the cloud provider's model service inside the hospital's account, reached through a private endpoint. The app runs in private subnets with no route to the internet. Two weeks later the design is approved. The model did not change much. The path the data takes changed completely.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Why clients demand it</h4>
<ul>
<li><strong>Regulated data.</strong> Health records, bank records and government data come with rules about where they may be stored and processed.</li>
<li><strong>Contracts.</strong> The client has promised <em>its</em> customers that their data stays in a certain country or a certain system. Your design must keep that promise too.</li>
<li><strong>Risk.</strong> Every outside connection is one more thing that can leak or be attacked. Security teams prefer fewer doors.</li>
<li><strong>Audit.</strong> The client must be able to show an auditor, with evidence, where the data went.</li>
</ul>
<h4>Four words you need first</h4>
<ul>
<li><span class="term">Subnet</span>: a slice of the private network. A <strong>private subnet</strong> has no road to the internet. A public subnet does.</li>
<li><span class="term">Private endpoint</span>: a private network address inside the VPC that leads straight to a cloud service. Traffic stays on the cloud provider's own network. AWS calls the technology PrivateLink, Azure calls it Private Link, Google calls it Private Service Connect.</li>
<li><span class="term">Egress</span>: traffic going <em>out</em> of the network. Ingress is traffic coming in.</li>
<li><span class="term">Model weights</span>: the big files of numbers that <em>are</em> the model. To run a model yourself you need these files on your own disk.</li>
</ul>
<h4>The four levels of isolation</h4>
<table><thead><tr><th>Level</th><th>Where the model runs</th><th>Who runs it</th><th>Typical client</th></tr></thead><tbody>
<tr><td>1. Public API with a data agreement</td><td>The model vendor's cloud, reached over the internet</td><td>The vendor</td><td>Low-sensitivity data, fast pilots</td></tr>
<tr><td>2. Cloud provider model service in the client account</td><td>The provider's managed service (for example Amazon Bedrock, Azure OpenAI, Google Vertex AI), reached by a private endpoint</td><td>The cloud provider</td><td>Most banks, insurers, hospitals in the cloud</td></tr>
<tr><td>3. Self-hosted in the VPC</td><td>GPU machines inside the client's VPC, running open-weight models</td><td>You and the client</td><td>Clients who want full control of the model</td></tr>
<tr><td>4. Air-gapped</td><td>Machines with no internet link at all, often in the client's own data centre</td><td>You and the client, on site</td><td>Defence, some government, critical industry</td></tr>
</tbody></table>
<p>A <span class="term">data agreement</span> at level 1 is a contract that says what the vendor may do with the data: for example, not train on it and delete it after a set time. It is a promise on paper. Levels 2 to 4 add walls you can test.</p>
<div class="callout tip">Ask this in the first week: "Which data classes will this system touch, and where is each class allowed to be processed?" The answer picks your level before you write any code.</div>` },
    { name: 'Intermediate', body: `<h4>VPC-only design, piece by piece</h4>
<p>A VPC-only design has one rule: nothing in it can talk to the internet, and nothing on the internet can talk to it. You build that rule from six parts.</p>
<ol>
<li><strong>Private subnets.</strong> Put every workload in subnets whose route table has no road to an internet gateway. If there is no road, a mistake in a firewall rule cannot open one.</li>
<li><strong>No public IPs.</strong> No machine, container or load balancer gets a public address. Load balancers are "internal" type.</li>
<li><strong>Private endpoints.</strong> For each cloud service you call (the model service, object storage, the secrets store, the container registry, logging) create a private endpoint. Count them early. A missing endpoint is the usual reason a private build hangs on start.</li>
<li><strong>Egress control.</strong> Outbound rules allow only the endpoints you listed. Everything else is denied. If some outside call is truly needed, it goes through a proxy with an <span class="term">allow-list</span> (a short list of permitted destinations) that the security team owns.</li>
<li><strong>DNS.</strong> DNS turns a name into an address. Inside the VPC, the normal service name must turn into the <em>private</em> address of your endpoint. If it turns into the public address, the call is blocked, or it quietly takes the public road.</li>
<li><strong>A private way in.</strong> Staff reach the app over the company network: a VPN or a dedicated line into the VPC. Your deploy pipeline also needs a runner inside the network.</li>
</ol>
<h4>Test it, do not assume it</h4>
<p>From a machine in the app subnet, do three checks and save the output:</p>
<ul>
<li>Look up the model service name. The answer must be a private address (for example one starting with 10.).</li>
<li>Call the model through the endpoint. It must work.</li>
<li>Try to reach any public website. It must fail.</li>
</ul>
<div class="callout warn">Read the provider's current terms for the model service: what is logged, how long prompts are kept, whether data is used for training, and in which region processing happens. A private endpoint protects the road. The terms cover what happens at the other end.</div>
<div class="callout idea"><strong>Coming from C# and Azure?</strong> You may know this already. An Azure Private Endpoint gives a service a private IP in your virtual network, and a Private DNS zone makes the normal host name resolve to that IP. The same idea exists in AWS and Google Cloud under other names.</div>
<h4>Level 3 adds your own model server</h4>
<p>With self-hosted models, the model server is just another workload in a private subnet. You now also own GPU capacity, scaling, the weights files, and patching. The network rules do not change.</p>` },
    { name: 'Expert', body: `<h4>Air-gapped realities</h4>
<p>In an air-gapped site, <code>pip install</code> and <code>docker pull</code> do nothing, because there is no internet to pull from. Everything arrives through an <strong>approved transfer</strong>: a process the client owns, where files are scanned, logged, checked against a hash, and carried or pushed one way into the closed network. Never bring anything in by another road.</p>
<ul>
<li><strong>Model weights.</strong> Tens of gigabytes. Download on a connected machine, record a hash (a fingerprint of the file) for every file, transfer, and check the hashes on the inside.</li>
<li><strong>Packages.</strong> Build an <span class="term">offline mirror</span>: a folder of wheels or a private package index inside the network, plus a private container registry. Pin exact versions.</li>
<li><strong>No telemetry.</strong> Many tools "phone home" with usage data or try to check for updates. Find the off switch for each one in its docs and set it. A blocked call can also hang start-up for minutes.</li>
<li><strong>Patching.</strong> Security fixes arrive on a schedule, for example a monthly import. Agree the cycle and who scans what.</li>
<li><strong>Licence checks.</strong> Some paid software validates its licence online. Ask for an offline licence. Also read each model's licence: some open-weight models limit commercial use.</li>
<li><strong>The boring basics.</strong> Time sync and TLS certificates must come from inside too.</li>
</ul>
<h4>What you lose, and how to plan</h4>
<table><thead><tr><th>You lose</th><th>Plan for it</th></tr></thead><tbody>
<tr><td>The latest models</td><td>Pick a model that passes the client's eval set on their hardware. Agree an upgrade cycle.</td></tr>
<tr><td>Managed scaling</td><td>Size GPUs for peak load with spare room. Buying more takes months.</td></tr>
<tr><td>Hosted tools (tracing, evals)</td><td>Use tools that run fully inside. Budget time to operate them.</td></tr>
<tr><td>Your own remote access</td><td>Write runbooks. Train the client's operators. Expect to debug by phone.</td></tr>
</tbody></table>
<div class="callout warn">Keep a staging copy on the connected side that matches the inside exactly: same OS, same versions, same GPU type. Rehearse every import there first. A failed install inside costs a full transfer cycle.</div>
<h4>In front of the client</h4>
<p>The security team will ask one question in many forms: <strong>"Prove that no data leaves."</strong> Bring evidence, not adjectives:</p>
<ul>
<li>A network diagram with every endpoint and every allowed flow.</li>
<li>The route tables and egress rules, plus a saved test showing an outbound call failing.</li>
<li>Network flow logs from a test week showing no traffic to public addresses.</li>
<li>The DNS lookup result showing private addresses.</li>
<li>The provider's data terms, or for self-hosted: the list of software (an SBOM, a software bill of materials), file hashes and a vulnerability scan.</li>
</ul>
<p>They will also ask, "What happens when a better model comes out?" Have an honest answer: the upgrade path, how long it takes at this level, and what it costs. Say plainly that more isolation means slower upgrades. Clients respect a clear trade more than a promise that everything stays easy.</p>` }
  ],
  flow: {
    title: 'From a public API demo to an approved private design',
    steps: [
      { title: 'Classify the data', desc: 'List each kind of data the system touches and where the client allows it to be processed.' },
      { title: 'Pick the isolation level', desc: 'Choose the lowest of the four levels that meets the rules. Higher levels cost more time and money.' },
      { title: 'Draw the network', desc: 'Private subnets, no public IPs, an internal load balancer, and one private endpoint per cloud service.' },
      { title: 'Close the exits', desc: 'No internet route. Egress rules allow only the listed endpoints. Everything else is denied.' },
      { title: 'Fix DNS', desc: 'Make service names resolve to private addresses inside the VPC, and check it from the app subnet.' },
      { title: 'Bring artefacts in', desc: 'Images, packages and weights come from private mirrors, or through the approved transfer when air-gapped.' },
      { title: 'Prove it', desc: 'Save tests and flow logs that show calls to the endpoint working and calls to the internet failing.' },
      { title: 'Plan the upgrades', desc: 'Agree how new models and security patches get in, how often, and who signs off.' }
    ]
  },
  code: [
    { lang: 'text', title: 'Reference architecture: VPC-only, model reached by a private endpoint', code: `CLIENT CORPORATE NETWORK                 CLIENT CLOUD ACCOUNT (one region)
+----------------------+   VPN or    +--------------------------------------------------+
| Staff laptops        |  dedicated  | VPC 10.20.0.0/16                                 |
| (signed in with SSO) |---- line -->| NO internet gateway. NO NAT gateway.             |
+----------------------+             |                                                  |
                                     |  Private subnet A        Private subnet B        |
                                     |  +----------------+      +--------------------+  |
                                     |  | Internal load  | ---> | App + RAG service  |  |
                                     |  | balancer (TLS) |      | (no public IP)     |  |
                                     |  +----------------+      +---------+----------+  |
                                     |                                    |             |
                                     |             only HTTPS 443, only to endpoints    |
                                     |                                    v             |
                                     |  Private subnet C: private endpoints             |
                                     |  +-----------+ +---------+ +---------+ +------+  |
                                     |  | Model     | | Object  | | Secrets | | Logs |  |
                                     |  | service   | | storage | | store   | |      |  |
                                     |  +-----+-----+ +----+----+ +----+----+ +--+---+  |
                                     +--------|------------|-----------|---------|------+
                                              v            v           v         v
                                     Cloud provider's private network (never the internet)

Private DNS: the normal service names resolve to 10.20.x.x addresses inside the VPC.
Vector database: runs in subnet B or is a managed service behind its own endpoint.

LEVEL 3 (self-hosted): replace the "Model service" endpoint with a GPU node group
in a private subnet running your inference server. Weights come from private storage.

LEVEL 4 (air-gapped): the same boxes in the client's own data centre. There is no
provider network. Everything enters through the approved transfer station:
connected build machine -> scan + hash + log -> one-way transfer -> inside mirror.` },
    { lang: 'text', title: 'Terraform-style sketch: a private endpoint and no way out (AWS flavour)', code: `# A SKETCH to show the shape, not a complete module.
# Region and names are examples. Check the current provider docs before use.

# 1. A route table with NO default route. Only the built-in local route exists,
#    so nothing in these subnets can reach an internet or NAT gateway.
resource "aws_route_table" "private" {
  vpc_id = aws_vpc.main.id
  # (no route blocks on purpose)
}

# 2. The endpoint's own firewall: accept HTTPS from inside the VPC only.
resource "aws_security_group" "endpoint" {
  name   = "model-endpoint"
  vpc_id = aws_vpc.main.id

  ingress {
    description = "HTTPS from inside the VPC"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = [aws_vpc.main.cidr_block]
  }
}

# 3. The private endpoint for the model service.
resource "aws_vpc_endpoint" "model" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.eu-west-1.bedrock-runtime"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = aws_subnet.endpoints[*].id
  security_group_ids  = [aws_security_group.endpoint.id]
  private_dns_enabled = true   # the normal service name now resolves to private IPs
}

# 4. Deny-all egress for the app, with ONE exception.
#    Security groups are allow-lists: whatever is not allowed is denied.
#    Terraform removes the cloud's default "allow all outbound" rule,
#    so the single rule below is the only way out.
resource "aws_security_group" "app" {
  name   = "app-private"
  vpc_id = aws_vpc.main.id

  egress {
    description     = "HTTPS to the private endpoints only"
    from_port       = 443
    to_port         = 443
    protocol        = "tcp"
    security_groups = [aws_security_group.endpoint.id]
  }
}

# Also add, in a real build: an endpoint policy that names which roles may call
# the model, flow logs on the VPC, and endpoints for storage, secrets and logs.` },
    { lang: 'bash', title: 'Offline install checklist: download, transfer, install with no index', code: `# ===== A. On the CONNECTED build machine =====
# Must match the target: same OS family, CPU type and Python version.
set -euo pipefail
mkdir -p bundle/wheels bundle/model

# 1. Download every package in requirements.txt (pinned versions) as wheels.
#    --only-binary=:all: refuses source packages that would need compiling inside.
pip download -r requirements.txt -d bundle/wheels --only-binary=:all:
cp requirements.txt bundle/

# 2. Save the container image to a file (example image name).
docker save -o bundle/inference-server.tar inference-server:1.0

# 3. Put the model weights in bundle/model/ using the model hub's official
#    download tool (check its current docs). Read the model licence first.

# 4. Record a fingerprint (hash) of every file in the bundle.
cd bundle
find . -type f ! -name SHA256SUMS -exec sha256sum {} + > SHA256SUMS
cd ..

# ===== B. TRANSFER =====
# Hand the bundle to the client's approved transfer process.
# They scan it, log it and move it. You do not carry it in yourself.

# ===== C. On the AIR-GAPPED target =====
cd bundle
sha256sum -c SHA256SUMS            # every line must say OK

python3 -m venv /opt/app/venv
# --no-index: never look for a package index on the network.
# --find-links: take packages only from this folder.
/opt/app/venv/bin/pip install --no-index --find-links wheels -r requirements.txt
/opt/app/venv/bin/pip check        # reports missing or clashing packages

docker load -i inference-server.tar

# Tell tools not to reach for the internet or send usage data.
# These two are for Hugging Face libraries. Find the same switch for each tool you run.
export HF_HUB_OFFLINE=1
export HF_HUB_DISABLE_TELEMETRY=1

# Last step: start the service and watch the logs for any outbound call attempt.` }
  ],
  pitfalls: [
    `Treating a signed data agreement as the same thing as isolation. An agreement is a promise. A network with no exit is a control you can test. Know which one the client needs.`,
    `Forgetting an endpoint. The app starts, then hangs for minutes trying to reach storage, secrets or logging over a road that does not exist. List every cloud service you call before you build.`,
    `Not checking DNS. If the service name still resolves to a public address, calls fail or take the public road. Look up the name from inside the app subnet and save the result.`,
    `Leaving telemetry and update checks on. Inside a closed network these calls fail slowly, fill the logs, and worry the security team. Switch them off per tool.`,
    `Rehearsing the offline install on a machine that differs from the target. A different Python version or CPU type means the wheels will not install. Mirror the target exactly.`,
    `Promising the newest models in an air-gapped site. Every upgrade is a transfer, a scan and a test cycle. Agree the cycle up front and plan around it.`
  ],
  quiz: [
    { q: 'A hospital says patient data must stay inside its own cloud account, but it is happy to use a managed model. Which level fits best?', options: ['A public model API called over the internet under a signed data-processing agreement', 'The cloud provider model service in its account, reached by a private endpoint', 'A fully air-gapped cluster in a data centre with no network link at all', 'A public API reached through a VPN client on each developer laptop'], answer: 1, why: 'The provider model service inside the client account, reached privately, keeps data in the account and still gives a managed model. Air-gapped is more than the rule asks for.' },
    { q: 'What makes a subnet "private"?', options: ['Its route table has no route to an internet gateway', 'Its machines use long passwords and disk encryption', 'Its name contains the word private in the cloud console', 'Its traffic is encrypted with TLS between all services'], answer: 0, why: 'Private is about routing: there is no road to the internet. Encryption and passwords are good, but they do not make a subnet private.' },
    { q: 'Inside the VPC, the model service name resolves to a public IP address. What is the most likely cause?', options: ['The model service is down in that region for maintenance today', 'The app security group has too many outbound rules defined', 'Private DNS for the endpoint is missing or not linked to the VPC', 'The TLS certificate on the internal load balancer has expired'], answer: 2, why: 'A private endpoint needs private DNS so the normal name maps to the private address. Without it, the name still points at the public address.' },
    { q: 'You must install Python packages on an air-gapped server. What is the correct approach?', options: ['Ask an operator to open the firewall for ten minutes while pip runs', 'Tether the server to a phone hotspot, install, then disconnect it', 'Copy the site-packages folder from your laptop onto the server', 'Bring wheels in through the approved transfer, then install with no index'], answer: 3, why: 'Files enter only through the approved transfer process, with hashes checked. Opening the firewall or tethering breaks the client controls, and a laptop folder may not match the target.' },
    { q: 'Why record a SHA-256 hash of each model weight file before transfer?', options: ['To prove the file that arrived is the same file that was sent', 'To compress the file so the transfer finishes more quickly', 'To encrypt the file so nobody can read it during the transfer', 'To convert the file into a format the GPU can load directly'], answer: 0, why: 'A hash is a fingerprint. If the hash on the inside matches, the file was not changed or damaged on the way. It does not compress or encrypt anything.' },
    { q: 'The security team asks you to prove that no data leaves the VPC. Which evidence is strongest?', options: ['A slide that says the design follows cloud security best practice', 'An email from the model vendor saying the service is secure', 'Flow logs and a saved test that show outbound calls being denied', 'A promise from your team lead that the code makes no outside calls'], answer: 2, why: 'Reviewers trust evidence they can check: logs, rules and test results. Statements and promises are not proof.' }
  ],
  takeaways: [
    `Private deployment has four levels: public API with a data agreement, provider model service by private endpoint, self-hosted in the VPC, and air-gapped.`,
    `Pick the lowest level that meets the client's data rules. Each step up adds control, cost and slower change.`,
    `VPC-only means private subnets, no public IPs, private endpoints, deny-by-default egress, and DNS that resolves to private addresses.`,
    `Air-gapped work runs on an approved transfer: hashes, offline mirrors, telemetry off, a patch cycle, offline licences.`,
    `You give up the latest models and managed scaling. Plan capacity, upgrades and runbooks before you start.`,
    `Security teams accept evidence: diagrams, rules, flow logs and saved tests. Bring those to the review.`
  ],
  checklist: [
    `Ask which data classes the system touches and where each may be processed.`,
    `Choose the isolation level and write down why a lower level was not enough.`,
    `List every cloud service the app calls and create a private endpoint for each.`,
    `Place all workloads in private subnets with no public IPs and no internet route.`,
    `Set egress to deny by default and allow only the listed endpoints.`,
    `Check from the app subnet that service names resolve to private addresses.`,
    `Save a test that shows the model call working and an internet call failing.`,
    `Build the offline bundle with pinned versions and a hash for every file.`,
    `Turn off telemetry and update checks in every tool you deploy.`,
    `Agree the model upgrade and patch cycle with the client in writing.`
  ],
  interview: [
    { q: 'A client says "our data cannot leave our environment". How do you turn that into a design?', a: `<p>First I ask what "environment" means: their cloud account, a region, or their own data centre. Then I ask which data classes are in scope. That picks one of four levels: a public API with a data agreement, the cloud provider's model service by private endpoint, self-hosted models in the VPC, or air-gapped. I choose the lowest level that meets the rule, draw the data flow, and list the evidence I will bring to the security review.</p>` },
    { q: 'What does a VPC-only design need besides a private endpoint?', a: `<p>Private subnets with no internet route, no public IPs, deny-by-default egress, private DNS so names resolve to private addresses, endpoints for every supporting service (storage, secrets, registry, logs), a private way in for users and for the deploy pipeline, and flow logs to prove it works.</p>` },
    { q: 'How do you get a model and its software into an air-gapped site?', a: `<p>I build a bundle on a connected machine that matches the target: pinned wheels, container images saved to files, and the model weights, with a hash for every file. The client's approved transfer process scans and moves it. Inside, I check the hashes, install with no package index, load the images into a private registry, and switch off telemetry. I rehearse the whole thing on a matching staging machine first.</p>` },
    { q: 'What do you lose by going air-gapped, and how do you manage it?', a: `<p>You lose fast access to new models, managed scaling, hosted tooling and your own remote access. I manage it by choosing a model that passes the client's evals on their hardware, sizing GPUs for peak with headroom, agreeing an upgrade and patch cycle, running tracing and evals inside, and writing runbooks so the client's operators can run the system without me.</p>` }
  ]
};

/* ------------------------------------------------------------------ */
/* fde-enterprise-auth                                                 */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-enterprise-auth'] = {
  hook: `At a client site the login page is not yours to build. Your job is to trust the right token, and nothing else.`,
  intro: `<p>Two questions sit in front of every enterprise app. <span class="term">Authentication</span>: who are you? <span class="term">Authorization</span>: what are you allowed to do? In a demo you can skip both. At a client you cannot ship without them.</p>
<p>Large companies already have one system that knows every employee. It is called an <span class="term">identity provider (IdP)</span>. Microsoft Entra ID (the new name for Azure Active Directory) and Okta are two common ones. Staff sign in there once and then reach many apps. That is <span class="term">single sign-on (SSO)</span>.</p>
<p>Your AI app must plug into that system. It does not keep passwords. It receives a signed message from the IdP that says who the user is and which groups they belong to. Then it decides what that user may see and do. For an AI assistant this matters twice, because the assistant reads documents on the user's behalf. If the user may not open a file, the assistant must not read it for them.</p>
<p>This lesson covers the two SSO standards (SAML and OIDC), identities for machines, role-based access, how to check a token properly, and how to carry document permissions into retrieval.</p>`,
  realLife: {
    title: 'The front desk and the badge',
    body: `<p>Think of a big office building. You show your ID once, at the front desk. The desk gives you a badge. After that, every door just reads the badge. The doors do not ask for your passport. They trust the front desk, and they check that the badge is real, is for this building, and has not run out.</p>
<p>The badge also carries facts about you: your department, your floor. The lab door opens only for badges that say "Lab team". And the cleaning robot has its own badge too. Nobody lends the robot a human's badge.</p>
<p>The front desk is the identity provider. The badge is a token. The facts on it are claims. The doors are your API. The robot's badge is a service principal.</p>
<p><strong>At a client site:</strong> an insurer pilots a claims assistant. To move fast, the team gives all twenty testers one shared login. In week three the internal auditor asks, "Who opened the fraud playbook through this tool?" Nobody can say. The pilot is paused. The fix takes a week: sign-in through the insurer's own IdP, roles mapped from its existing groups, and search results filtered by those groups. The auditor's question now has an answer in the logs.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>Why you never build your own login at a client</h4>
<ul>
<li><strong>Passwords are a liability.</strong> If you store them, you must protect them forever. The IdP already does this.</li>
<li><strong>Extra checks come free.</strong> Multi-factor sign-in, "only from company laptops" rules and lockouts are set once at the IdP and apply to your app too.</li>
<li><strong>Leavers.</strong> When someone leaves the company, their account is switched off in one place. With your own login, they could still get in.</li>
<li><strong>Audit.</strong> The client needs one record of who signed in to what. A second user list is a second thing to audit.</li>
</ul>
<h4>The three parties</h4>
<p>Every SSO sign-in has the same three parties: the <strong>user</strong>, the <strong>identity provider</strong> that checks the user, and <strong>your app</strong>, which trusts the IdP. Your app and the IdP are introduced to each other once, in a set-up step, where they swap addresses and public keys.</p>
<h4>SAML in plain words</h4>
<p><span class="term">SAML</span> is the older standard. Your app is called the <span class="term">service provider</span>. When a user arrives, your app sends their browser to the IdP. The user signs in there. The IdP then sends the browser back with a <span class="term">signed assertion</span>: an XML note that says "this is Priya, she is in these groups, valid for the next few minutes". Your app checks the signature with the IdP's public certificate. If the signature is good, your app trusts the note.</p>
<h4>OIDC in plain words</h4>
<p><span class="term">OIDC</span> (OpenID Connect) is the newer standard. It is built on top of <span class="term">OAuth 2.0</span>, which is a way for an app to get a token to call an API. OIDC adds an <span class="term">ID token</span> that says who signed in. The ID token is a <span class="term">JWT</span> (JSON Web Token): three chunks of text joined by dots. The header says how it was signed. The payload holds the facts, called <span class="term">claims</span>. The last chunk is the signature.</p>
<div class="callout warn">A JWT is signed, not hidden. Anyone who holds it can read the claims. Nobody can change them without breaking the signature. So never put secrets in a token, and never trust a token until you have checked the signature.</div>
<h4>Which one will the client ask for?</h4>
<table><thead><tr><th></th><th>SAML 2.0</th><th>OIDC</th></tr></thead><tbody>
<tr><td>Message format</td><td>XML assertion</td><td>JSON tokens (JWT)</td></tr>
<tr><td>Best fit</td><td>Browser sign-in to web apps</td><td>Web apps, single-page apps, mobile, APIs</td></tr>
<tr><td>You will hear it when</td><td>The client's standard form says "SAML"</td><td>You have an API behind an Angular or React front end</td></tr>
</tbody></table>
<p>Most IdPs speak both. Ask the client's identity team which one they prefer, and follow their answer. If you have a choice and you are building an API, OIDC is the simpler fit.</p>` },
    { name: 'Intermediate', body: `<h4>The authorization code flow with PKCE</h4>
<p>This is the standard OIDC sign-in for apps with users. The Flow tab shows it step by step. The key idea: the browser only ever carries a short-lived <strong>code</strong>, and the app swaps that code for tokens on a direct call to the IdP.</p>
<p><span class="term">PKCE</span> (say "pixy") protects the swap. Before the sign-in, the app makes up a random secret and sends only a hash of it to the IdP. When it swaps the code, it must show the secret itself. A thief who steals the code cannot finish the swap, because they do not have the secret.</p>
<h4>Three tokens, three jobs</h4>
<table><thead><tr><th>Token</th><th>Who reads it</th><th>Job</th></tr></thead><tbody>
<tr><td>ID token</td><td>Your app's front end</td><td>Says who signed in. Not for calling APIs.</td></tr>
<tr><td>Access token</td><td>Your API</td><td>Sent on each API call. Short life.</td></tr>
<tr><td>Refresh token</td><td>The IdP</td><td>The app sends it back to the IdP to get a new access token without a new sign-in.</td></tr>
</tbody></table>
<h4>Groups and claims</h4>
<p>The IdP can put the user's groups or roles into the token as claims. The details differ by product. Entra ID normally sends groups as long IDs, not names, and it can send app roles in a <code>roles</code> claim. Okta lets the admin add a groups claim with names. A user in very many groups may get a token with the groups left out, and your app must then look them up by API. So ask the identity team for a sample token from a test user before you write any mapping code.</p>
<h4>Identities for machines</h4>
<p>Your nightly indexing job has no human to sign in. It needs its own identity. The names vary: <span class="term">service principal</span> (Entra ID), <span class="term">service account</span> (Google Cloud, Kubernetes and many others), and <span class="term">managed identity</span> (an identity the cloud platform gives to a workload, with no secret for you to store). The sign-in for machines is the <span class="term">client credentials flow</span>: the job shows its own ID plus a secret or certificate, and gets an access token for itself.</p>
<div class="callout warn"><strong>No shared human accounts.</strong> A login like "ai-pilot-user" shared by a team, or a job that runs as a developer, breaks audit (who did it?), breaks multi-factor sign-in, and stops working the day that developer leaves.</div>
<div class="callout idea"><strong>Coming from C#?</strong> You have done this with <code>AddJwtBearer</code> and <code>[Authorize(Roles = "...")]</code>. In Python the same two jobs are a token check with the PyJWT library and a FastAPI <em>dependency</em>, which is a function FastAPI runs before your endpoint, much like a policy or filter in ASP.NET Core.</div>
<table><thead><tr><th>ASP.NET Core</th><th>Python (FastAPI)</th></tr></thead><tbody>
<tr><td><code>AddJwtBearer(...)</code> options</td><td><code>jwt.decode(...)</code> arguments</td></tr>
<tr><td><code>[Authorize(Roles = "x")]</code></td><td><code>Depends(require_role("x"))</code></td></tr>
<tr><td><code>HttpContext.User</code> claims</td><td>the dict your dependency returns</td></tr>
</tbody></table>` },
    { name: 'Expert', body: `<h4>RBAC: roles mapped from groups</h4>
<p><span class="term">RBAC</span> (role-based access control) means permissions hang on roles, and people get roles. At a client, do not invent a new list of people. Map the client's existing IdP groups to your app's roles in a config file the client can review. Follow <span class="term">least privilege</span>: each role gets only what its job needs, and a user with no matching group gets nothing.</p>
<h4>Document permissions carried into retrieval</h4>
<p>An assistant that searches documents can leak them. The rule is simple to say: <strong>the assistant may only retrieve what this user could open themselves.</strong></p>
<ul>
<li><strong>At index time</strong>, copy each document's access list from the source system into the chunk's metadata.</li>
<li><strong>At query time</strong>, filter by the groups in the <em>validated</em> token, inside the search query, before ranking.</li>
<li><strong>Keep it fresh.</strong> If access is removed in the source, your index is wrong until the next sync. Agree the sync delay with the client. For the most sensitive sets, re-check against the source at query time.</li>
<li><strong>Watch the caches.</strong> A cached answer for one user must never be served to another user with fewer rights.</li>
</ul>
<div class="callout warn">A prompt that says "do not reveal restricted documents" is not access control. If the text reached the model, it can come out. Enforce permissions in code, before retrieval results reach the prompt.</div>
<h4>Token validation checklist</h4>
<ol>
<li>Verify the signature with the IdP's public keys from its <span class="term">JWKS</span> URL (a published set of keys).</li>
<li>Pin the algorithm in your code. Never accept the one the token names without checking it against your list.</li>
<li>Check the issuer matches the client's IdP exactly.</li>
<li>Check the audience is <em>your</em> API, not some other app.</li>
<li>Check expiry and not-before, with a small allowance for clock drift.</li>
<li>Require the claims you depend on, and accept access tokens only, not ID tokens.</li>
<li>Handle key rotation: cache keys, and refresh when an unknown key ID appears.</li>
<li>Never write tokens to logs.</li>
</ol>
<h4>Provisioning (SCIM)</h4>
<p>SSO controls who can sign in. It does not clean up what is already inside your app, such as user records, saved chats or API keys. <span class="term">SCIM</span> is a standard API that lets the IdP create, update and switch off users and groups in your app automatically. The lighter option is "just-in-time" provisioning: create the user record at first sign-in from the token claims. Ask which one the client expects.</p>
<h4>In front of the client</h4>
<p>Expect three questions. <strong>"When someone leaves on Friday, when do they lose access?"</strong> Answer with numbers: the access token lifetime set at the IdP, your session length, and the index sync delay. <strong>"Can user X see document Y through the assistant?"</strong> Bring a permission test: a table of test users against restricted documents, with expected and actual results, run on every release. <strong>"Which machine identities exist?"</strong> Bring a list of each service principal, its owner, its permissions and when its secret was last rotated. Also show test results proving that expired, wrong-audience, wrong-issuer and tampered tokens are all rejected.</p>` }
  ],
  flow: {
    title: 'OIDC sign-in with PKCE, then a permission-aware answer',
    steps: [
      { title: 'Redirect to the IdP', desc: 'The app makes a random PKCE secret, sends only its hash, and sends the browser to the client identity provider.' },
      { title: 'User signs in', desc: 'The user enters a password and a second factor at the IdP. Your app never sees either.' },
      { title: 'Code comes back', desc: 'The IdP returns the browser to your app with a short-lived authorization code.' },
      { title: 'Swap code for tokens', desc: 'The app sends the code plus the PKCE secret to the IdP and gets an ID token and an access token.' },
      { title: 'Call the API', desc: 'The front end sends the access token in the Authorization header on each request.' },
      { title: 'Validate the token', desc: 'The API checks signature, pinned algorithm, issuer, audience and expiry. Any failure returns 401.' },
      { title: 'Check the role', desc: 'Groups in the token are mapped to roles. A missing role returns 403.' },
      { title: 'Filter retrieval', desc: 'Search runs with a filter on the user groups, so only permitted documents reach the model.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Validate a JWT with PyJWT against the IdP key set (JWKS)', code: `# Save as auth_tokens.py.   Install: pip install "pyjwt[crypto]"
import jwt                      # this is the PyJWT package
from jwt import PyJWKClient

# These values come from the client's identity team. The ones below are examples.
# The JWKS address is listed as "jwks_uri" in the IdP's OpenID discovery document.
ISSUER = "https://login.example.com/tenant-123/v2.0"
AUDIENCE = "api://claims-assistant"      # the ID of YOUR API, as registered at the IdP
JWKS_URL = "https://login.example.com/tenant-123/discovery/keys"
ALGORITHMS = ["RS256"]                   # pinned by us, never taken from the token

# Fetches the IdP's public keys and caches them. Create once and reuse.
_jwks_client = PyJWKClient(JWKS_URL)


class AuthError(Exception):
    """The token must not be trusted."""


def validate_access_token(token: str) -> dict:
    """Return the claims if the token is valid. Raise AuthError if not."""
    try:
        # Finds the right public key using the key ID ("kid") in the token header.
        signing_key = _jwks_client.get_signing_key_from_jwt(token)
        claims = jwt.decode(
            token,
            signing_key.key,
            algorithms=ALGORITHMS,   # blocks "none" and algorithm-swap tricks
            issuer=ISSUER,           # who made the token
            audience=AUDIENCE,       # who the token is for: us
            leeway=30,               # seconds of clock drift we accept
            options={"require": ["exp", "iat", "iss", "aud", "sub"]},
        )
    except jwt.PyJWTError as err:
        # Covers a bad signature, an expired token, a wrong issuer or audience,
        # a missing claim, and a key that cannot be fetched.
        raise AuthError(type(err).__name__) from err
    return claims

# Expiry ("exp") is checked by default. Never pass verify_signature False in real code.` },
    { lang: 'python', title: 'FastAPI dependency: map groups to roles and enforce a role', code: `from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from auth_tokens import AuthError, validate_access_token   # the block above

app = FastAPI()
bearer = HTTPBearer()   # reads the token from the "Authorization: Bearer ..." header

# Group names or IDs come from the client's IdP. Keep this mapping in config
# so the client's identity team can review it. These are examples.
GROUP_TO_ROLES = {
    "grp-claims": {"claims.read"},
    "grp-claims-leads": {"claims.read", "claims.approve"},
}


def current_user(cred: HTTPAuthorizationCredentials = Depends(bearer)) -> dict:
    try:
        claims = validate_access_token(cred.credentials)
    except AuthError:
        # 401 means: we do not know who you are.
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    groups = set(claims.get("groups", []))
    roles: set[str] = set()
    for group in groups:
        roles |= GROUP_TO_ROLES.get(group, set())   # unknown group = no roles
    return {"sub": claims["sub"], "groups": groups, "roles": roles}


def require_role(role: str):
    """Build a dependency that lets the request through only if the user has the role."""
    def check(user: dict = Depends(current_user)) -> dict:
        if role not in user["roles"]:
            # 403 means: we know who you are, and the answer is no.
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Missing role")
        return user
    return check


@app.post("/claims/{claim_id}/approve")
def approve_claim(claim_id: str, user: dict = Depends(require_role("claims.approve"))):
    # "sub" is the stable user ID from the IdP. Write it to the audit log.
    return {"claim_id": claim_id, "approved_by": user["sub"]}` },
    { lang: 'python', title: 'Retrieval filter by user groups (runs with the standard library)', code: `# Document-level permissions carried into retrieval.
# Rule: filter by the user's groups BEFORE ranking, on the server,
# using groups from the validated token. Never trust groups sent by the browser.
from dataclasses import dataclass


@dataclass(frozen=True)
class Chunk:
    doc_id: str
    text: str
    allowed_groups: frozenset[str]   # copied from the source system at index time
    score: float                     # similarity to the question (made up here)


INDEX = [
    Chunk("claims-handbook", "How to assess water damage...", frozenset({"grp-claims", "grp-audit"}), 0.82),
    Chunk("fraud-playbook", "Signals that a claim is staged...", frozenset({"grp-fraud"}), 0.91),
    Chunk("hr-salary-bands", "Salary bands for 2026...", frozenset({"grp-hr"}), 0.88),
    Chunk("office-guide", "Where to park at head office...", frozenset({"grp-all-staff"}), 0.40),
]


def retrieve(user_groups: set[str], top_k: int = 3) -> list[Chunk]:
    # 1. Keep only chunks that share at least one group with the user.
    #    In a real vector database this is a metadata filter inside the query,
    #    so chunks the user may not see are never ranked or returned.
    visible = [c for c in INDEX if c.allowed_groups & user_groups]
    # 2. Rank what is left.
    return sorted(visible, key=lambda c: c.score, reverse=True)[:top_k]


def groups_from_claims(claims: dict) -> set[str]:
    # No groups claim means no access. Deny by default.
    return set(claims.get("groups", []))


if __name__ == "__main__":
    adjuster = {"sub": "u-101", "groups": ["grp-claims", "grp-all-staff"]}
    investigator = {"sub": "u-202", "groups": ["grp-fraud", "grp-claims", "grp-all-staff"]}
    nobody = {"sub": "u-303"}
    for person in (adjuster, investigator, nobody):
        docs = [c.doc_id for c in retrieve(groups_from_claims(person))]
        print(person["sub"], "->", docs)

# Prints:
# u-101 -> ['claims-handbook', 'office-guide']
# u-202 -> ['fraud-playbook', 'claims-handbook', 'office-guide']
# u-303 -> []` }
  ],
  pitfalls: [
    `Running the pilot on one shared login. The first audit question, "who saw this?", has no answer. Use the client's SSO from the first week, even for ten testers.`,
    `Reading a token without verifying it. Decoding a JWT only shows what it claims. Until the signature, issuer, audience and expiry are checked, anyone could have written it.`,
    `Skipping the audience check. A token that the same IdP issued for a different app has a valid signature. Without the audience check, your API accepts it.`,
    `Sending the ID token to your API. The ID token is for the front end. APIs should accept access tokens whose audience is the API.`,
    `Taking the user's groups from the request body or a custom header. The browser can send anything. Use only claims from the validated token, or a server-side lookup.`,
    `Enforcing document permissions in the prompt or after generation. Filter inside the retrieval query, so restricted text never reaches the model.`
  ],
  quiz: [
    { q: 'What is the main reason not to build your own username and password login at a client?', options: ['Password forms are too hard to build well in a Python web framework', 'The client IdP already handles sign-in rules, leavers and audit in one place', 'Tokens from an identity provider never expire, so users sign in only once', 'SSO removes the need for any authorization checks inside your own app'], answer: 1, why: 'The identity provider is the single place where sign-in policy, multi-factor checks and leaver removal are managed. A second login creates a second, weaker door. You still need authorization checks in your app.' },
    { q: 'In OIDC, what is the ID token?', options: ['An encrypted copy of the user password that the app keeps for later', 'A long-lived secret that a background job uses to call an API', 'A signed JWT that tells the app who the signed-in user is', 'A browser cookie that the identity provider sets on your domain'], answer: 2, why: 'The ID token is a signed JSON Web Token with claims about the user. It is not a password, and it is not meant for calling APIs.' },
    { q: 'What does PKCE protect against in the authorization code flow?', options: ['A stolen authorization code being swapped for tokens by someone else', 'A user choosing a password that is too short or too easy to guess', 'An access token being read by the API it was issued for', 'A group being removed from the user while a session is still open'], answer: 0, why: 'With PKCE the app must present a secret it created at the start. A thief holding only the code cannot complete the swap.' },
    { q: 'A nightly indexing job must call your API. Which identity should it use?', options: ['The account of the developer who wrote the job, with a long-lived password', 'A shared team login, with multi-factor sign-in turned off so it can run', 'The access token of whichever user signed in most recently that day', 'Its own service principal or managed identity, using client credentials'], answer: 3, why: 'Machines get their own identity with only the permissions the job needs. Human or shared accounts break audit and stop working when people leave.' },
    { q: 'Your API gets a JWT with a valid signature from the client IdP, but its audience is a different app. What should the API do?', options: ['Accept it, because the signature proves the IdP issued the token', 'Accept it, but give the caller read-only access to be safe', 'Reject it, because the token was not issued for this API', 'Reject it only if the token is also within a minute of expiry'], answer: 2, why: 'A valid signature only proves who issued the token. The audience says who it is for. A token meant for another app must be refused.' },
    { q: 'Where should document permissions be enforced in a RAG assistant?', options: ['In the retrieval query, as a filter on the user groups before ranking', 'In the system prompt, by telling the model which files are restricted', 'In a check on the final answer that removes any restricted sentences', 'In the user interface, by hiding citations to restricted documents'], answer: 0, why: 'If restricted text reaches the model it can leak. Filtering inside the retrieval query means the model never sees documents the user may not open.' }
  ],
  takeaways: [
    `Plug into the client's identity provider. Do not keep your own passwords or your own user list.`,
    `SAML sends a signed XML assertion. OIDC sends signed JSON tokens and sits on OAuth 2.0. Most IdPs offer both; follow the client's identity team.`,
    `Use the authorization code flow with PKCE for users, and the client credentials flow with a service principal or managed identity for machines.`,
    `Validate every token: signature from the JWKS keys, pinned algorithm, issuer, audience, expiry, required claims.`,
    `Map IdP groups to app roles in reviewable config, with least privilege and deny by default.`,
    `Carry document permissions into retrieval as a filter. The model must never see what the user could not open.`
  ],
  checklist: [
    `Ask the client's identity team whether they want SAML or OIDC, and get a test tenant or test users.`,
    `Register the app and the API at the IdP and record issuer, audience and JWKS address.`,
    `Request a sample token from a test user and read which group and role claims it carries.`,
    `Validate signature, pinned algorithm, issuer, audience and expiry on every API call.`,
    `Map IdP groups to app roles in a config file and have the client review it.`,
    `Create a service principal or managed identity for each job, with only the rights it needs.`,
    `Store document access lists as metadata at index time and filter on them at query time.`,
    `Write tests that prove expired, wrong-audience and tampered tokens are rejected.`,
    `Run a permission test of users against restricted documents on every release.`,
    `Agree how leavers are removed: token lifetime, SCIM or just-in-time, and index sync delay.`
  ],
  interview: [
    { q: 'Explain SAML and OIDC to a non-specialist, and say when you would use each.', a: `<p>Both let a user sign in once at the company's identity provider and then use my app. SAML sends my app a signed XML note, called an assertion, through the browser. OIDC is newer, sits on OAuth 2.0, and gives signed JSON tokens. I use whichever the client's identity team supports and prefers. For a new API with a single-page front end I would suggest OIDC, because the same tokens protect the API calls.</p>` },
    { q: 'Walk me through how your API validates an incoming JWT.', a: `<p>I read the key ID from the token header and fetch the matching public key from the IdP's JWKS endpoint, with caching. Then I verify the signature using an algorithm list pinned in my code. I check that the issuer is the client's IdP, the audience is my API, and the token is inside its valid time window with a small leeway. I require the claims I depend on. Any failure returns 401, and the token itself is never logged.</p>` },
    { q: 'How do you stop a RAG assistant from showing a user documents they are not allowed to see?', a: `<p>At index time I copy each document's access list into the chunk metadata. At query time I take the user's groups from the validated token and apply them as a filter inside the retrieval query, before ranking. I keep the index in sync with the source permissions on an agreed schedule, make sure caches are keyed by user or permission set, and run an automated permission test on every release. I do not rely on the prompt to hide anything.</p>` },
    { q: 'What is a service principal, and why not just use a developer account for a batch job?', a: `<p>A service principal is an identity for software, not for a person. It signs in with the client credentials flow using a secret, a certificate or a platform-managed identity. A developer account ties the job to a person: it breaks when they leave, it defeats multi-factor sign-in, it usually has far more rights than the job needs, and the audit log shows a human doing things a machine did.</p>` }
  ]
};

/* ------------------------------------------------------------------ */
/* fde-security-review                                                 */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-security-review'] = {
  hook: `Your first architecture will probably be rejected. That is the review doing its job. The skill is knowing the reasons before the reviewers say them.`,
  intro: `<p>Before your system may touch real client data, a group of people must say yes. That group is the client's security team, and the process is called a <span class="term">security review</span>. They read your design, ask questions, and write down <span class="term">findings</span>: things that must change before go-live.</p>
<p>First designs usually fail this review. Not because the engineers are careless, but because a first design is built to prove the idea works. It uses the fastest path: a public endpoint, one powerful key, logs that keep everything. The reviewers do not grade how clever the answers are. They compare your design with the client's written security rules, line by line.</p>
<p>AI systems add new worries on top. Data may travel to an outside model. Prompts with personal details may sit in logs. The model may be able to <em>do</em> things, such as send an email or change a record.</p>
<p>The good news: the reasons for rejection are nearly always the same ten. In this lesson you learn those ten, the documents reviewers need to see, how to answer a security questionnaire, and how to run your own check before the real one.</p>`,
  realLife: {
    title: 'The building inspector',
    body: `<p>You build a lovely extension on your house. The inspector arrives. She does not look at the kitchen tiles. She asks where the fire exit is, who signed off the wiring, and whether that wall holds up the roof. If the answers are wrong, you take the wall down and build it again. If you had shown her the drawings before the builders started, it would have cost you one afternoon.</p>
<p>A security review is that inspection. The reviewers are not against your project. They are the people who will be blamed if it leaks data, so they look at the parts you were not looking at.</p>
<p><strong>At a client site:</strong> a logistics firm builds an assistant that handles shipment problems. It can read delivery records, email customers and update a delivery date. The first review returns eleven findings. The demo endpoint is public. An API key sits in a config file. The assistant can change records with no human approval. The model vendor is not on the approved supplier list. Logs keep full prompts, with customer addresses, forever. Fixing it takes three weeks. On the next project the same team invites a security architect to the first design session, and the review passes in one round.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>How a security review works</h4>
<ol>
<li><strong>Intake.</strong> You fill in a form: what the system does, what data it uses, where it runs, which outside companies are involved.</li>
<li><strong>Documents.</strong> You send a pack: diagrams, lists and answers. (The Intermediate level lists them.)</li>
<li><strong>Review meeting.</strong> You walk the reviewers through the design. They ask "what if" questions.</li>
<li><strong>Findings.</strong> You get a list of problems, each with a severity such as critical, high, medium or low.</li>
<li><strong>Fixes and evidence.</strong> You fix each finding and show proof.</li>
<li><strong>Sign-off.</strong> Approval, often with conditions, such as "pilot data only" or "re-review before adding new tools".</li>
</ol>
<p>The reviewers are usually a security architect, someone from privacy or data protection, and someone who checks outside suppliers. Larger changes may also need a penetration test, where specialists try to break in with permission.</p>
<h4>One word to know: trust boundary</h4>
<p>A <span class="term">trust boundary</span> is a line where data moves from one zone to another zone that is trusted differently. From a staff laptop into the data centre. From the client's cloud into a vendor's cloud. Reviewers care most about what crosses each line and how it is protected.</p>
<h4>The ten usual reasons for "no"</h4>
<ol>
<li><strong>Data leaves the boundary.</strong> Client data goes to a service outside the approved zone or region.</li>
<li><strong>A public endpoint.</strong> Something is reachable from the internet that does not need to be.</li>
<li><strong>Over-broad permissions.</strong> One identity can read or change far more than the job needs.</li>
<li><strong>Secrets in config.</strong> Keys or passwords sit in code, files or plain environment settings.</li>
<li><strong>No audit log.</strong> Nobody can show who did what, and when.</li>
<li><strong>Unclear data retention.</strong> Nobody can say how long prompts, logs and copies are kept.</li>
<li><strong>Third-party sub-processors.</strong> A <span class="term">sub-processor</span> is another company that handles the client's data for you, such as a model provider or a hosted logging tool. Each one needs approval.</li>
<li><strong>No threat model.</strong> Nobody has written down what could go wrong and what stops it.</li>
<li><strong>Unpatched base images.</strong> The container starts from an old image with known security holes.</li>
<li><strong>The model can act without approval.</strong> The assistant can send, pay, delete or change things with no human check.</li>
</ol>
<div class="callout tip">Read this list before you draw your first diagram. Every item you fix in week one is a finding you never receive in week eight.</div>` },
    { name: 'Intermediate', body: `<h4>What the reviewers need to see</h4>
<table><thead><tr><th>Document</th><th>What it must show</th></tr></thead><tbody>
<tr><td>Data flow diagram</td><td>Every component, every arrow of data, and the trust boundaries they cross</td></tr>
<tr><td>Data classification</td><td>Each kind of data with the client's own label (for example public, internal, confidential, restricted)</td></tr>
<tr><td>Threat model</td><td>What could go wrong, who might do it, and the control that stops it</td></tr>
<tr><td>Access matrix</td><td>Each role and service identity, and exactly what it may do to each resource</td></tr>
<tr><td>Encryption</td><td>In transit (TLS on every hop) and at rest (disks, databases, backups), and who holds the keys</td></tr>
<tr><td>Logging</td><td>What is logged, what is left out or masked, where logs go, how long they stay</td></tr>
<tr><td>Incident plan</td><td>Who is called, how fast, how you shut off access and how the client is told</td></tr>
<tr><td>Vendor list</td><td>Every outside company that touches the data, what it receives, and where it processes it</td></tr>
</tbody></table>
<h4>A simple threat model</h4>
<p>You do not need a heavy method. For each arrow that crosses a trust boundary, ask six questions. Many teams use the word STRIDE to remember them: could someone <strong>S</strong>poof an identity, <strong>T</strong>amper with data, <strong>R</strong>epudiate (deny) an action, cause <strong>I</strong>nformation disclosure, cause <strong>D</strong>enial of service, or <strong>E</strong>levate their privilege? Write one line for each real risk: the risk, the control, the owner. For AI, add two more: could text inside a document steer the model (prompt injection), and what is the worst action the model can take?</p>
<h4>Answering a security questionnaire</h4>
<p>Many clients send a long spreadsheet of questions. Some use a standard set such as SIG or CAIQ. Others write their own.</p>
<ul>
<li>Answer the exact question. Yes, no or partly, then one or two sentences, then where the evidence is.</li>
<li>Never guess. Write "to be confirmed by" and a date, check, and come back.</li>
<li>Say "not applicable" only with a reason.</li>
<li>Keep the answers consistent with your diagram. Reviewers compare them.</li>
<li>Keep an answer library, so the next questionnaire takes days and not weeks.</li>
</ul>
<div class="callout warn">Questionnaire answers often become part of the contract. A hopeful "yes" that turns out false is far worse than an honest "not yet, planned for this date". This is general information, not legal advice. Confirm legal and compliance points with the client's counsel or compliance team, and with your own.</div>
<h4>Fixing the ten reasons</h4>
<p>Most fixes are lessons in this module: private endpoints for data leaving and public endpoints, least privilege and an access matrix for broad permissions, a secrets store with rotation for secrets, a signed-in user on every log line for audit, a written retention period with automatic deletion, and a human approval step for any model action that changes something.</p>` },
    { name: 'Expert', body: `<h4>Security as a partner, and early</h4>
<p>The cheapest review is the one that starts before you build. In the first two weeks, ask for a named security contact and a 45-minute session. Bring a draft data flow diagram and three questions: Which data classes may this system touch? Which model services and vendors are already approved? Which of your standards apply to us? You leave with the rules of the game. They leave knowing the project exists, which removes the surprise that causes many hard rejections.</p>
<h4>Findings are a negotiation with rules</h4>
<ul>
<li><strong>Ask which policy a finding maps to.</strong> It tells you what "fixed" means and stops arguments about taste.</li>
<li><strong>Offer options.</strong> "We can remove the public endpoint now, or restrict it to the corporate IP range for the pilot and remove it before go-live."</li>
<li><strong>Compensating control.</strong> When the standard control is not possible, a different control may lower the risk enough. The security team decides if it does.</li>
<li><strong>Risk acceptance.</strong> Sometimes the business chooses to live with a risk for a time. That is signed by the client's risk owner. It is never your decision, and never a quiet one.</li>
</ul>
<h4>What is different for AI systems</h4>
<table><thead><tr><th>Worry</th><th>What reviewers accept</th></tr></thead><tbody>
<tr><td>Prompts and answers hold sensitive data</td><td>Masked or short-lived logs, with access limited by role</td></tr>
<tr><td>The model provider is a sub-processor</td><td>An approved provider, written data terms, a named region</td></tr>
<tr><td>Text in a document may steer the model</td><td>Model output treated as untrusted; tools with narrow, checked inputs</td></tr>
<tr><td>The model takes actions</td><td>Read-only by default; human approval for anything that changes, sends or pays</td></tr>
</tbody></table>
<div class="callout idea">Scope is your strongest tool. A pilot that is read-only, on one data class, for fifty named users is much easier to approve than the full vision. Get that approved, earn trust, then widen it through a planned re-review.</div>
<h4>The pre-review self-check</h4>
<p>One week before the real review, run your own. Give the diagram to an engineer who did not build the system and ask them to attack it with the ten reasons. Scan the container images and the code repository for secrets. Try to call the endpoint from outside. Try a user with no role. Fix what you find, and list what you could not fix, with a plan and a date. Walking in with your own list of known gaps earns more trust than pretending there are none.</p>
<h4>In front of the client</h4>
<p>The question behind every other question is: <strong>"What is the worst thing that can happen here, and what stops it?"</strong> Answer it directly. Name the worst case in one sentence. Then show the controls on the diagram. Bring numbers and evidence: how many findings are open by severity and when each closes, the image scan report with zero critical issues, the log retention period in days, the access matrix, and a saved test of the endpoint refusing an outside call. If you do not know an answer, say "I will confirm by Thursday" and do it. Reviewers remember who was straight with them, and that memory speeds up every review after this one.</p>` }
  ],
  flow: {
    title: 'The path through an enterprise security review',
    steps: [
      { title: 'Engage early', desc: 'In the first weeks, meet a named security contact with a draft data flow diagram and ask which rules apply.' },
      { title: 'Intake form', desc: 'Describe the system, the data classes, where it runs and which outside vendors touch the data.' },
      { title: 'Self-check', desc: 'Test your own design against the ten usual reasons for rejection and fix what you can.' },
      { title: 'Submit the pack', desc: 'Send the diagram, classification, threat model, access matrix, logging, incident plan and vendor list.' },
      { title: 'Review meeting', desc: 'Walk the reviewers through each trust boundary and answer their what-if questions honestly.' },
      { title: 'Findings', desc: 'Receive a list of problems with a severity each. Ask which policy each finding maps to.' },
      { title: 'Fix and prove', desc: 'Close each finding with a change and evidence, or agree a compensating control or signed risk acceptance.' },
      { title: 'Sign-off', desc: 'Approval arrives, often with conditions. Any later change of scope goes back for re-review.' }
    ]
  },
  code: [
    { lang: 'text', title: 'Data flow diagram with trust boundaries (shipment assistant, example)', code: `Legend:  ( ) person    [ ] process    [= =] data store    ===== trust boundary (TB)

ZONE A: managed staff laptops
    (Dispatcher)
         |
         | F1
=========|======================================== TB-1: corporate network -> app VPC
ZONE B: application VPC in the client cloud account (private subnets)
         v
    [API + orchestrator] ----F2----> [= Vector index =]
         |        |
         |        +----------F3----> [= Shipment database (read replica) =]
         |        |
         |        +----------F4----> [= Audit log =]      [= Prompt log (masked) =]
         | F5
=========|======================================== TB-2: app VPC -> provider model service
ZONE C: cloud provider model service (same account and region, private endpoint)
         v
    [Model endpoint]

ZONE B (continued): actions
    [API + orchestrator] --F6--> [Approval queue] --F7--> (Team lead) --F8--> [Email service]
=================================================== TB-3: client -> customer (internet)

FLOWS
 #   Data                               Class         Protection
 F1  Question + SSO access token        Internal      TLS, token validated at the API
 F2  Search query + user groups         Confidential  TLS, filter by groups in the query
 F3  Shipment rows for one shipment     Confidential  TLS, read-only service identity
 F4  Who, what, when (no prompt text)   Internal      TLS, append-only, kept 400 days
 F5  Prompt with shipment context       Confidential  TLS over private endpoint, no public route
 F6  Draft email to customer            Confidential  Held in queue, nothing is sent yet
 F7  Approve or reject                  Internal      SSO, role "dispatch.lead" required
 F8  Approved email only                Confidential  TLS, sent by the approved mail service

NOT IN THIS DESIGN: no public endpoint, no data to any vendor outside the cloud account,
no write access to the shipment database, no action without approval.
Numbers such as "400 days" are examples. Use the client's retention standard.` },
    { lang: 'text', title: 'Pre-review self-check (run it one week before the real review)', code: `PRE-REVIEW SELF-CHECK                         answer YES / NO / PARTLY + where the proof is

DATA
[ ] 1. Every kind of data is listed with the client's classification label.
[ ] 2. No data crosses a trust boundary that the classification does not allow.
[ ] 3. Region and location of processing are named for every component.
[ ] 4. Retention is written for prompts, logs, indexes, caches and backups,
       and deletion is automatic.

NETWORK
[ ] 5. No public endpoint. Tested from outside the network; test output saved.
[ ] 6. Outbound traffic is denied by default; allowed destinations are listed.
[ ] 7. TLS on every hop. Encryption at rest on every store; key owner named.

IDENTITY AND ACCESS
[ ] 8. Users sign in through the client's SSO. No shared accounts.
[ ] 9. Each service has its own identity with only the rights it needs.
[ ] 10. The access matrix is current and matches what is deployed.
[ ] 11. No secrets in code, config files or images. Repository and images scanned.

LOGGING AND RESPONSE
[ ] 12. Audit log records who did what and when, and cannot be edited by the app.
[ ] 13. Sensitive values are masked in logs. Log access is limited by role.
[ ] 14. Incident plan names contacts, first steps and how to cut off access.

SUPPLY CHAIN
[ ] 15. Every outside vendor that touches data is listed and approved.
[ ] 16. Base images are current; scan shows no critical or high issues open.
[ ] 17. Dependencies are pinned; a software bill of materials can be produced.

AI-SPECIFIC
[ ] 18. Threat model covers prompt injection and the worst action the model can take.
[ ] 19. Model output is treated as untrusted input by every tool and downstream system.
[ ] 20. Every action that changes, sends, pays or deletes needs human approval.

KNOWN GAPS (be honest)
  Gap: ______________________   Plan: ______________________   Date: __________` },
    { lang: 'json', title: 'Access matrix example (deny by default)', code: `{
  "system": "shipment-exception-assistant",
  "reviewed_on": "2026-12-01",
  "owner": "logistics-platform-team",
  "default": "deny",
  "principals": [
    {
      "id": "role:dispatcher",
      "kind": "human-role",
      "from_idp_group": "grp-dispatch",
      "allow": {
        "assistant_api": ["ask"],
        "vector_index": ["query-own-groups"],
        "shipment_db": ["read-via-assistant"],
        "approval_queue": ["create-draft"]
      }
    },
    {
      "id": "role:dispatch.lead",
      "kind": "human-role",
      "from_idp_group": "grp-dispatch-leads",
      "allow": {
        "assistant_api": ["ask"],
        "vector_index": ["query-own-groups"],
        "shipment_db": ["read-via-assistant"],
        "approval_queue": ["create-draft", "approve", "reject"]
      }
    },
    {
      "id": "svc:orchestrator",
      "kind": "managed-identity",
      "allow": {
        "model_endpoint": ["invoke"],
        "vector_index": ["query"],
        "shipment_db": ["read"],
        "audit_log": ["append"],
        "secrets_store": ["read:own-secrets"]
      }
    },
    {
      "id": "svc:indexer",
      "kind": "managed-identity",
      "allow": {
        "document_store": ["read"],
        "vector_index": ["write"],
        "audit_log": ["append"]
      }
    },
    {
      "id": "role:platform-admin",
      "kind": "human-role",
      "from_idp_group": "grp-platform-admins",
      "allow": {
        "deployment": ["deploy"],
        "audit_log": ["read"],
        "prompt_log": ["read-masked"]
      },
      "conditions": ["just-in-time elevation", "every use is logged"]
    }
  ],
  "nobody_may": ["write shipment_db", "edit or delete audit_log", "send email without approval"]
}` }
  ],
  pitfalls: [
    `Meeting the security team for the first time at the formal review. By then the design is built and every change is expensive. Ask for a contact and a design session in the first two weeks.`,
    `Drawing an architecture diagram instead of a data flow diagram. Boxes and logos do not show what data crosses which boundary. Label every arrow with the data, its class and its protection.`,
    `Answering "yes" on a questionnaire when you mean "probably". The answer may end up in the contract. Write "to be confirmed", check, and return with evidence.`,
    `Forgetting the quiet vendors. The hosted tracing tool, the error tracker and the email service all receive data. Each one is a sub-processor the client must approve.`,
    `Giving the assistant write access "for later". Reviewers judge what the system can do today. Keep it read-only until an approved action with a human check is added.`,
    `Arguing with a finding instead of asking which policy it maps to. Once you know the policy, you can offer a fix or a compensating control that meets it.`
  ],
  quiz: [
    { q: 'Why does a first architecture usually fail the client security review?', options: ['Security teams reject every AI project the first time as a matter of habit', 'It was built for demo speed, and reviewers judge it against written policy', 'The reviewers rarely understand cloud systems well enough to approve one', 'The team picked an older model instead of the newest one on the market'], answer: 1, why: 'A first design takes the fastest path to prove the idea. The review compares it with the client security rules, and the shortcuts show up as findings.' },
    { q: 'What is a trust boundary in a data flow diagram?', options: ['A line where data moves between zones that are trusted differently', 'A box that marks the most expensive part of the cloud deployment', 'A limit on how many users may sign in to the system at one time', 'A list of the people who are allowed to approve the final design'], answer: 0, why: 'A trust boundary marks a change in trust, for example from the client network to a vendor cloud. Reviewers focus on what crosses it and how it is protected.' },
    { q: 'A reviewer finds that the assistant can issue refunds with no human step. Which change best answers the finding?', options: ['Add a line to the system prompt telling the model to be careful with refunds', 'Lower the model temperature so that its refund decisions are more stable', 'Keep refunds automatic, but write each one to a log for a yearly check', 'Let the assistant only draft the refund, and require a person to approve it'], answer: 3, why: 'The risk is an action taken without approval. Limiting the assistant to drafting and adding human approval removes that risk. Prompts and temperature are not controls.' },
    { q: 'A questionnaire asks whether data is encrypted at rest. You are not sure about the vector database. What do you write?', options: ['Yes, because nearly all cloud services encrypt stored data by default', 'Not applicable, because a vector index holds numbers and not real data', 'To be confirmed, with a date, and then check and reply with evidence', 'Nothing, and hope that the reviewers do not notice the empty answer'], answer: 2, why: 'Never guess on a questionnaire. Mark it to be confirmed, find out, and answer with proof. A vector index is still client data.' },
    { q: 'Which of these is a sub-processor in your design?', options: ['The client identity team that manages staff groups and sign-in rules', 'The hosted model provider that receives prompts with client data', 'An open-source library that runs inside your own container image', 'The internal auditor who reads the audit log every three months'], answer: 1, why: 'A sub-processor is an outside company that handles the client data on your behalf. A library inside your container sends data to nobody, and client staff are not vendors.' },
    { q: 'When is the best time to involve the client security team?', options: ['After the pilot, once real users have shown the system is useful', 'On the day of the formal review, so that the design is complete', 'Only if the system will handle data in the most restricted class', 'In the first weeks, with a draft data flow diagram and questions'], answer: 3, why: 'Early contact tells you the rules before you build and removes surprise. Changes on a diagram are cheap. Changes after the build are slow and costly.' }
  ],
  takeaways: [
    `A security review compares your design with the client's written rules. Clever answers from the model do not count.`,
    `The same ten reasons cause most rejections. Check your design against them before anyone else does.`,
    `Reviewers want a data flow diagram with trust boundaries, data classification, a threat model, an access matrix, encryption, logging, an incident plan and a vendor list.`,
    `On questionnaires, answer exactly, attach evidence, and never guess. "To be confirmed" beats a wrong "yes".`,
    `Meet the security team in the first weeks. A narrow, read-only pilot scope is the easiest thing to approve.`,
    `For AI: treat model output as untrusted, and put a human approval step in front of every action that changes something.`
  ],
  checklist: [
    `Ask for a named security contact and a design session in the first two weeks.`,
    `Draw the data flow diagram with every trust boundary and label each arrow.`,
    `Classify each kind of data with the client's own labels.`,
    `Write a short threat model, including prompt injection and the worst model action.`,
    `Build the access matrix and check it matches what is deployed.`,
    `List every outside vendor that touches data and confirm each is approved.`,
    `Scan the repository and images for secrets and known vulnerabilities.`,
    `Write down retention for prompts, logs, indexes and backups.`,
    `Run the pre-review self-check and record known gaps with a plan and date.`,
    `Track each finding to closure with evidence or a signed risk acceptance.`
  ],
  interview: [
    { q: 'The client security team has just rejected your architecture. What do you do next?', a: `<p>I treat the findings as a work list, not a verdict. For each one I ask which policy it maps to, so I know what "fixed" means. I group them: quick fixes, design changes, and items that need a decision from the client. I offer options where there is a trade, such as a narrower pilot scope. For anything that cannot be fixed in time I propose a compensating control, or the client's risk owner signs a risk acceptance. Then I close each finding with evidence, and I bring security into the next design from the start.</p>` },
    { q: 'What makes a data flow diagram useful to a security reviewer?', a: `<p>It shows every component, every data store and every flow of data, with trust boundaries drawn as clear lines. Each arrow is labelled with what data moves, its classification and how it is protected. It also says what is deliberately absent, such as no public endpoint. An architecture diagram of boxes and logos does not answer the reviewer's real question, which is what crosses each boundary.</p>` },
    { q: 'Which AI-specific risks do reviewers raise, and how do you answer them?', a: `<p>Four come up most. Sensitive data in prompts and logs: I mask and limit retention and access. The model provider as a sub-processor: I use an approved provider, in a named region, with written data terms. Prompt injection from documents: I treat model output as untrusted and give tools narrow, validated inputs. The model taking actions: I keep it read-only by default and require human approval for anything that changes, sends or pays.</p>` },
    { q: 'How do you handle a security questionnaire item you cannot honestly answer "yes" to?', a: `<p>I answer truthfully: "no" or "partly", what exists today, what is planned and by when. If I do not know, I mark it to be confirmed with a date and follow up with evidence. I never stretch an answer, because questionnaire answers are often attached to the contract. Where the gap matters, I raise it myself with a proposed compensating control, so the client hears it from me first.</p>` }
  ]
};

/* ------------------------------------------------------------------ */
/* fde-throughput                                                      */
/* ------------------------------------------------------------------ */
window.CONTENT['fde-throughput'] = {
  hook: `A model that answers one user in two seconds can take two minutes for the hundredth. Throughput planning is how you find that out before the client does.`,
  intro: `<p>In a pilot, ten people use your assistant and it feels fast. Then the client rolls it out to five thousand people, they all open it on Monday morning, and answers crawl. Nothing is broken. There is simply more work arriving than the system can finish.</p>
<p>Two words describe this. <span class="term">Latency</span> is how long one request takes. <span class="term">Throughput</span> is how much work the system finishes per second. Clients write their expectations into an <span class="term">SLA</span> (service level agreement): a written promise such as "95 out of 100 answers start within two seconds, during business hours".</p>
<p><span class="term">Throughput planning</span> turns that promise into hardware and limits. If you host the model yourself, the answer is a number of GPUs. If you call a hosted API, the answer is the rate limit you must ask the provider for. Either way the method is the same: measure the traffic, measure the model, do the sums, add spare room, and then test it with a load test.</p>
<p>This lesson gives you the numbers that matter, the sums, the reason queues blow up near full load, and the safety valves for when demand still wins.</p>`,
  realLife: {
    title: 'The ski lift and the supermarket queue',
    body: `<p>A taxi carries one group at a time. A bus carries many, but an old-style bus waits until it is full and lets nobody on halfway. A ski lift is smarter: the chairs never stop, and you hop onto the next free chair the moment one comes past. Serving a language model works the same way. Handling one request at a time wastes the GPU. Handling many together is called batching. The ski-lift version, where requests join and leave at any moment, is called <strong>continuous batching</strong>.</p>
<p>Now think of a supermarket with every till busy 95% of the time. One customer with a full trolley and a price check, and the line reaches the back of the shop. There is no spare room to absorb a bump. A till that is busy only 60% of the time clears the same bump in a minute.</p>
<p><strong>At a client site:</strong> a retailer gives store staff an assistant for stock questions. In the pilot, thirty stores use it and it is quick. At rollout, nine hundred stores open at the same hour. The time to the first word of an answer goes from about one second to most of a minute. Nobody had worked out the peak. The forward deployed engineer measures the real peak, sizes the GPUs with spare room, sets a limit on the queue, and adds a smaller backup model for overload. The next Monday is quiet.</p>`
  },
  levels: [
    { name: 'Beginner', body: `<h4>What an inference server does</h4>
<p><span class="term">Inference</span> means running a trained model to get an answer. An <span class="term">inference server</span> is a program that loads the model onto one or more GPUs and answers requests from many users over the network. It decides which requests run together and in what order. You will meet names such as vLLM, Text Generation Inference and Triton. The Intermediate level says a little about each.</p>
<h4>Batching, in a picture</h4>
<p>A GPU is like a very wide oven. Baking one tray takes almost as long as baking eight trays. So the server puts several requests through the model in the same pass. That is <span class="term">batching</span>.</p>
<ul>
<li><strong>Static batching:</strong> wait for a group, run them all to the end, then take the next group. A short answer has to wait for the longest one in its group.</li>
<li><strong>Continuous batching:</strong> the model writes one token at a time anyway. So at every token step, finished requests leave and waiting requests join. Nobody waits for a whole group. This is the normal way to serve language models today.</li>
</ul>
<h4>The numbers you will be asked for</h4>
<table><thead><tr><th>Number</th><th>Plain meaning</th></tr></thead><tbody>
<tr><td>Time to first token (TTFT)</td><td>How long until the first word appears. This is what "feels fast" to a user.</td></tr>
<tr><td>Tokens per second, per request</td><td>How fast one answer streams out.</td></tr>
<tr><td>Tokens per second, per GPU</td><td>The total for all requests on that GPU together. This is throughput.</td></tr>
<tr><td>Concurrent requests</td><td>How many requests are being worked on at the same moment.</td></tr>
<tr><td>Queue time</td><td>How long a request waits before the model even starts on it.</td></tr>
<tr><td>p95</td><td>95 out of 100 requests are faster than this. SLAs use it because averages hide the slow ones.</td></tr>
</tbody></table>
<h4>Two ways to get a model, two things to plan</h4>
<div class="compare"><div><h5>You host the model</h5><p>You plan <strong>GPUs</strong>. You own the queue, the scaling and the failures. Common in private and air-gapped deployments.</p></div><div><h5>You call a hosted API</h5><p>You plan <strong>rate limits</strong>: how many requests and tokens per minute the provider lets you send. The provider owns the GPUs.</p></div></div>
<div class="callout warn">Plan for the busiest minute, not the average day. A system sized for the daily average is too small every single morning.</div>` },
    { name: 'Intermediate', body: `<h4>The inference servers, in general terms</h4>
<ul>
<li><strong>vLLM:</strong> an open-source server built for high-throughput language model serving. It does continuous batching and offers an HTTP API in the same shape as the OpenAI API.</li>
<li><strong>Text Generation Inference (TGI):</strong> Hugging Face's server for text models, with continuous batching and token streaming.</li>
<li><strong>Triton Inference Server:</strong> NVIDIA's general-purpose server. It hosts many kinds of models, not only language models, and batches requests for them.</li>
</ul>
<p>Features and names change quickly. Check the current docs before you choose.</p>
<h4>Why batching raises throughput but touches latency</h4>
<p>One pass through the model with sixteen requests takes far less than sixteen times as long as a pass with one. So the GPU's total tokens per second goes up a lot. But each single request now streams a little slower, and a newcomer with a very long prompt makes one pass slower for everyone. More load means more total work done and a slower ride for each rider. Your job is to find the highest load where the p95 still meets the SLA.</p>
<h4>From an SLA to a GPU count</h4>
<p>Work through it with example numbers. The first code block does the same sums.</p>
<ol>
<li><strong>Traffic at peak:</strong> 4 requests per second, about 3,000 input tokens and 400 output tokens each.</li>
<li><strong>Measure one GPU</strong> with your model and your prompts. Say it can hold 32 requests at once while the p95 still meets the SLA. At that load each request streams 40 tokens per second, and TTFT is 0.6 seconds.</li>
<li><strong>Time per request:</strong> 0.6 + 400 / 40 = 10.6 seconds.</li>
<li><strong>Requests in flight:</strong> 4 per second times 10.6 seconds is about 42 at the same moment. (This rule, arrival rate times time in the system, is called Little's law.)</li>
<li><strong>One GPU finishes</strong> 32 / 10.6, about 3 requests per second.</li>
<li><strong>Add headroom:</strong> plan to run each GPU at about 60% of that. 4 / (3.02 x 0.6) rounds up to 3 GPUs. Add 1 spare so a failure does not break the SLA. Total: 4.</li>
</ol>
<h4>Hosted APIs: rate limits and provisioned throughput</h4>
<p>Providers limit you in <strong>requests per minute</strong> and <strong>tokens per minute</strong>. Go over and you get an HTTP 429 error. With the same traffic you need 240 requests and 816,000 tokens per minute at peak. Ask for about 30% more than that. Read how your provider counts: some count input and output tokens separately. If you need steady latency, most clouds sell <span class="term">provisioned throughput</span>: reserved model capacity for a fixed price. Names and units differ by provider, so check the current docs.</p>
<div class="callout idea"><strong>Coming from C#?</strong> The p95 here is the same percentile you see in Application Insights. And where you would cap parallel calls with <code>SemaphoreSlim</code>, Python uses <code>asyncio.Semaphore</code> in the same way.</div>` },
    { name: 'Expert', body: `<h4>Queueing basics: why latency explodes near 100%</h4>
<p><span class="term">Utilisation</span> is the share of time your servers are busy. For the simplest queue (one server, random arrivals), the average time a request spends in the system is the service time divided by (1 minus utilisation).</p>
<table><thead><tr><th>Utilisation</th><th>Average time in system</th></tr></thead><tbody>
<tr><td>50%</td><td>2 x the service time</td></tr>
<tr><td>80%</td><td>5 x</td></tr>
<tr><td>90%</td><td>10 x</td></tr>
<tr><td>95%</td><td>20 x</td></tr>
</tbody></table>
<p>The reason is that requests do not arrive evenly. They come in clumps. A server with slack clears a clump quickly. A server with no slack never catches up before the next clump lands. More servers soften the curve, but it still bends upward near full load. And language models make it worse, because answers vary so much in length. That is why you plan for roughly 50 to 70% at peak, and why you cap the maximum output tokens.</p>
<h4>When demand still wins</h4>
<ul>
<li><strong>Back-pressure:</strong> give the queue a fixed maximum size. When it is full, tell callers to slow down, instead of letting work pile up without limit.</li>
<li><strong>Load shedding:</strong> refuse extra requests quickly with a clear "busy, try again shortly" reply. A fast no is kinder than a timeout after ninety seconds.</li>
<li><strong>Priorities:</strong> a person waiting at a screen goes before a nightly batch job.</li>
<li><strong>Fallbacks:</strong> a smaller model, a shorter answer, a cached answer, or a second region.</li>
<li><strong>Timeouts and careful retries:</strong> every call has a deadline. Retries wait longer each time, with some randomness, and stop after a few tries. Instant retries turn a busy system into a dead one.</li>
</ul>
<h4>Test the plan with a load test</h4>
<p>A plan is a guess until you test it. Replay real prompts with real lengths. Send requests at a fixed rate that does not slow down when the server does, because real users do not wait politely. Step the load up: 50%, 100%, 150% and 200% of the planned peak. Record TTFT p95, tokens per second, queue time and errors at each step. Find the <em>knee</em>: the load where p95 starts to climb steeply. Then switch off one GPU in the middle of a run and watch. Tools such as Locust or k6 can drive the load, and most inference servers publish their own metrics.</p>
<div class="callout warn">Do not size from a benchmark you read online. Tokens per second depends on the model, the GPU, the prompt length, the quantisation and the server settings. Only a test with the client's own prompts on the client's own hardware counts.</div>
<h4>In front of the client</h4>
<p>The client will ask: <strong>"Will it hold on our busiest day, and what happens if it does not?"</strong> Bring four things. First, the worksheet, with the peak traffic number and where it came from, agreed by the client. Second, the load test chart: p95 against load, with the SLA drawn as a line and the knee marked. Third, the headroom as a number: "at planned peak we run at 60%, and we stay inside the SLA up to 1.5 times peak". Fourth, the overload behaviour: what users see, which requests are shed first, and when the backup model takes over. Also agree where the SLA is measured, at the server or at the user's screen. That one sentence prevents many arguments later.</p>` }
  ],
  flow: {
    title: 'From an SLA to a tested capacity plan',
    steps: [
      { title: 'Read the SLA', desc: 'Write down the exact promise: which percentile, which number, measured where, during which hours.' },
      { title: 'Measure the traffic', desc: 'Find requests per second in the busiest minute, and the average input and output tokens per request.' },
      { title: 'Measure the model', desc: 'Load test one GPU, or one API deployment, with real prompts to get TTFT and tokens per second under load.' },
      { title: 'Do the sums', desc: 'Time per request, requests in flight, and what one GPU can finish per second. Or requests and tokens per minute for a hosted API.' },
      { title: 'Add headroom', desc: 'Plan for about 50 to 70% utilisation at peak, and add a spare so one failure does not break the promise.' },
      { title: 'Add safety valves', desc: 'A queue limit, load shedding, priorities, timeouts and a fallback model for the moments demand wins.' },
      { title: 'Load test the plan', desc: 'Step the load to twice the planned peak, find the knee, and fail one node on purpose.' },
      { title: 'Watch and re-plan', desc: 'Track p95, queue time and utilisation in production. Re-plan when traffic or prompts change.' }
    ]
  },
  code: [
    { lang: 'python', title: 'Capacity planner: traffic and tokens to GPUs or rate limits (all numbers are examples)', code: `# EVERY number here is an EXAMPLE. Replace each one with your own measurement.
import math
from dataclasses import dataclass


@dataclass
class Traffic:
    peak_rps: float          # requests per second in the busiest minute
    avg_input_tokens: int    # prompt plus retrieved context
    avg_output_tokens: int   # the answer


@dataclass
class GpuProfile:
    # Measured in YOUR load test: one GPU, your model, your prompts,
    # at the highest load where p95 latency still met the SLA.
    max_streams: int                   # requests in flight at that load
    tokens_per_sec_per_stream: float   # how fast each answer streams at that load
    ttft_s: float                      # time to first token at that load


def request_seconds(t: Traffic, g: GpuProfile) -> float:
    # One request = wait for the first token + stream the rest.
    return g.ttft_s + t.avg_output_tokens / g.tokens_per_sec_per_stream


def plan_self_hosted(t: Traffic, g: GpuProfile, target_util: float = 0.6, spares: int = 1) -> dict:
    secs = request_seconds(t, g)
    in_flight = t.peak_rps * secs      # Little's law: arrival rate x time in system
    gpu_rps = g.max_streams / secs     # requests one GPU can finish per second
    gpus = math.ceil(t.peak_rps / (gpu_rps * target_util))
    return {
        "seconds_per_request": round(secs, 1),
        "requests_in_flight_at_peak": round(in_flight, 1),
        "output_tokens_per_sec_at_peak": round(t.peak_rps * t.avg_output_tokens),
        "one_gpu_rps": round(gpu_rps, 2),
        "gpus_for_load": gpus,
        "gpus_with_spare": gpus + spares,   # survive one GPU or node failing
    }


def plan_hosted(t: Traffic, headroom: float = 0.3) -> dict:
    rpm = t.peak_rps * 60
    tpm = rpm * (t.avg_input_tokens + t.avg_output_tokens)
    return {
        "requests_per_min_needed": math.ceil(rpm * (1 + headroom)),
        "tokens_per_min_needed": math.ceil(tpm * (1 + headroom)),
    }


if __name__ == "__main__":
    traffic = Traffic(peak_rps=4, avg_input_tokens=3000, avg_output_tokens=400)   # example
    gpu = GpuProfile(max_streams=32, tokens_per_sec_per_stream=40, ttft_s=0.6)    # example
    for name, plan in (("self-hosted", plan_self_hosted(traffic, gpu)), ("hosted API", plan_hosted(traffic))):
        print(name)
        for key, value in plan.items():
            print("  ", key, "=", value)

# Prints:
# self-hosted
#    seconds_per_request = 10.6
#    requests_in_flight_at_peak = 42.4
#    output_tokens_per_sec_at_peak = 1600
#    one_gpu_rps = 3.02
#    gpus_for_load = 3
#    gpus_with_spare = 4
# hosted API
#    requests_per_min_needed = 312
#    tokens_per_min_needed = 1060800` },
    { lang: 'python', title: 'Queue simulation: latency against utilisation', code: `# One server, one queue. Requests arrive at random and each takes a random time.
# We raise the load step by step and watch the time each request spends in the system.
import random


def simulate(utilisation: float, n: int = 200_000, service_s: float = 1.0, seed: int = 7) -> tuple[float, float]:
    """Return (mean, p95) time in system, in seconds, for one busy server."""
    rng = random.Random(seed)
    arrival_rate = utilisation / service_s      # requests per second
    wait = 0.0                                  # how long the current request waits in the queue
    totals = []
    for _ in range(n):
        service = rng.expovariate(1.0 / service_s)
        totals.append(wait + service)           # time in system = queue wait + service
        gap = rng.expovariate(arrival_rate)     # time until the next request arrives
        # The next request waits for whatever work is still left when it arrives.
        wait = max(0.0, wait + service - gap)
    totals.sort()
    return sum(totals) / n, totals[int(0.95 * n)]


if __name__ == "__main__":
    print("util   mean_s   p95_s   theory_mean_s")
    for u in (0.50, 0.70, 0.80, 0.90, 0.95):
        mean, p95 = simulate(u)
        theory = 1.0 / (1.0 - u)                # service time / (1 - utilisation)
        print(f"{u:.2f}   {mean:6.1f}   {p95:6.1f}   {theory:6.1f}")

# Prints (service time is 1 second, so read the numbers as "times slower"):
# util   mean_s   p95_s   theory_mean_s
# 0.50      2.0      6.1      2.0
# 0.70      3.4     10.2      3.3
# 0.80      5.1     15.4      5.0
# 0.90     10.1     30.1     10.0
# 0.95     19.7     55.5     20.0
#
# From 50% to 95% busy the server does less than twice the work,
# but the p95 wait grows about nine times. That is the queueing cliff.
# A different seed or Python version can change the last digit.` },
    { lang: 'text', title: 'SLA worksheet (fill in with the client; values shown are examples)', code: `THROUGHPUT AND SLA WORKSHEET                                   version: ____  date: ________

1. THE PROMISE
   Metric and target ......... time to first token, p95 <= 2.0 s        (example)
   Second metric ............. full answer, p95 <= 20 s                 (example)
   Measured where ............ at the API gateway / at the user's screen
   Measured when ............. business hours, over each calendar month
   Availability target ....... ______ %        Agreed by (client): ____________

2. TRAFFIC ASSUMPTIONS                          source of each number: logs / estimate
   Users in scope ............ ______
   Requests per second, peak minute .......... 4                        (example)
   Peak pattern .............. e.g. Monday 08:30 to 09:30
   Growth expected in 12 months .............. ______ %

3. TOKEN ASSUMPTIONS (from real prompts, not guesses)
   Input tokens, average / p95 ............... 3,000 / ______           (example)
   Output tokens, average / p95 .............. 400 / ______             (example)
   Maximum output tokens (hard cap) .......... ______

4. MEASURED SERVER PROFILE (self-hosted)        model: ______  GPU: ______  server: ______
   Requests in flight per GPU inside SLA ..... 32                       (example)
   Tokens per second per request at that load  40                       (example)
   Time to first token at that load .......... 0.6 s                    (example)

5. CAPACITY SUMS
   Seconds per request ....................... 0.6 + 400 / 40 = 10.6
   Requests in flight at peak ................ 4 x 10.6 = 42.4
   One GPU, requests per second .............. 32 / 10.6 = 3.02
   Target utilisation at peak ................ 60 %
   GPUs for load ............................. ceil(4 / (3.02 x 0.6)) = 3
   Spares for failure ........................ 1          TOTAL GPUs: 4

6. HOSTED API ALTERNATIVE
   Requests per minute at peak ............... 4 x 60 = 240
   Tokens per minute at peak ................. 240 x 3,400 = 816,000
   With 30 % headroom ........................ 312 RPM, 1,060,800 TPM
   Current limits from provider .............. ______ RPM, ______ TPM
   Provisioned throughput needed? ............ yes / no

7. OVERLOAD BEHAVIOUR
   Queue limit ............... ______ requests or ______ seconds
   When the queue is full .... reply "busy, retry shortly" (HTTP 429 or 503)
   Priority order ............ 1. interactive users  2. background jobs
   Fallback .................. smaller model / shorter answer / cached answer
   Client timeout and retries  ______ s, max ______ retries with growing wait

8. LOAD TEST RESULTS                            date: ________  tool: ________
   Load (x peak)    TTFT p95    Full answer p95    Errors    Utilisation
   0.5              ______      ______             ______    ______
   1.0              ______      ______             ______    ______
   1.5              ______      ______             ______    ______
   2.0              ______      ______             ______    ______
   Knee of the curve at ...... ______ x peak
   One GPU removed at 1.0 x peak: SLA still met?   yes / no

9. SIGN-OFF     Engineering: __________   Client owner: __________   Review again on: ______` }
  ],
  pitfalls: [
    `Sizing for the average instead of the peak. The average includes nights and weekends. Use the busiest minute from real logs, or an estimate the client has agreed.`,
    `Copying tokens per second from a blog post or a vendor slide. Speed depends on the model, GPU, prompt length and settings. Measure with the client's prompts on the client's hardware.`,
    `Planning to run at 90% or more. The queueing curve is steep there. A small bump in traffic turns into a very long wait. Aim for roughly 50 to 70% at peak.`,
    `Forgetting input tokens. Long prompts slow the first token on your own GPUs, and they count against the tokens-per-minute limit on a hosted API.`,
    `Leaving the queue without a limit. Requests pile up, every one of them times out, and users retry, which adds even more load. Limit the queue and shed load early.`,
    `Load testing with one short prompt sent again and again. Real traffic has long prompts, long answers and bursts. Replay a sample of real requests at a fixed arrival rate.`
  ],
  quiz: [
    { q: 'Why does batching raise the throughput of a GPU?', options: ['It shortens every prompt, so the model has fewer tokens to read', 'It stores finished answers, so repeated questions cost nothing', 'It runs many requests in one pass, so less of the GPU sits idle', 'It lets each request skip the step that reads the whole prompt'], answer: 2, why: 'A pass with many requests takes far less time than running them one after another, so the total work done per second goes up. Batching does not shorten prompts or cache answers.' },
    { q: 'How is continuous batching different from static batching?', options: ['Requests join and leave the running batch at each token step', 'The server waits until a full group arrives before it starts work', 'Every request in a group must finish before any new one can start', 'The batch size is fixed once when the inference server starts up'], answer: 0, why: 'In continuous batching a finished request frees its place at once and a waiting request takes it, so short answers do not wait for long ones.' },
    { q: 'At peak, 5 requests arrive per second and each one takes 8 seconds. About how many requests are in flight at the same moment?', options: ['About 5', 'About 8', 'About 13', 'About 40'], answer: 3, why: 'Requests in flight equal the arrival rate times the time in the system: 5 x 8 = 40. This is Little\'s law.' },
    { q: 'In the simplest one-server queue, about how long does a request spend in the system at 90% utilisation?', options: ['About 1.1 times the service time', 'About 2 times the service time', 'About 10 times the service time', 'About 90 times the service time'], answer: 2, why: 'Average time in system is the service time divided by (1 minus utilisation). At 90% that is 1 / 0.1 = 10 times.' },
    { q: 'Your app hits the provider tokens-per-minute limit at peak every day. What is the right long-term fix?', options: ['Retry each failed call at once, in a loop, until it finally passes', 'Size your peak tokens per minute and get a higher limit or reserved capacity', 'Raise the client timeout so that each call can wait for much longer', 'Lower the temperature so that the model writes far fewer tokens'], answer: 1, why: 'A daily limit hit is a capacity problem. Work out the real peak and obtain the limit or provisioned throughput to match. Instant retries add load, and temperature does not control length.' },
    { q: 'The request queue has reached its limit and a new request arrives. What should the service do?', options: ['Accept it and let it wait for as long as the queue happens to take', 'Drop it without any reply so that the caller gives up on its own', 'Restart the inference server so that the whole queue is cleared', 'Refuse it quickly with a clear reply that says to retry shortly'], answer: 3, why: 'This is load shedding. A fast, clear refusal protects the requests already in the system and lets the caller back off or use a fallback.' }
  ],
  takeaways: [
    `Throughput planning turns an SLA into GPUs (self-hosted) or rate limits (hosted API).`,
    `Continuous batching lets requests join and leave at every token step. It raises total tokens per second and slows each single request a little.`,
    `Know your numbers: time to first token, tokens per second per request and per GPU, concurrent requests, queue time, p95.`,
    `Requests in flight = arrival rate x time per request. Size from the peak minute, with real token counts.`,
    `Waiting time explodes near 100% utilisation. Plan for roughly 50 to 70% at peak, plus a spare for failures.`,
    `Add a queue limit, load shedding, priorities and a fallback. Then prove the plan with a load test using real prompts.`
  ],
  checklist: [
    `Write down the SLA: metric, percentile, target, where it is measured and during which hours.`,
    `Get peak requests per second from real logs or an estimate the client signs off.`,
    `Measure average and p95 input and output tokens from real prompts.`,
    `Load test one GPU or one API deployment to get TTFT and tokens per second under load.`,
    `Calculate GPUs or rate limits with headroom and at least one spare.`,
    `Set a hard cap on output tokens and a timeout on every call.`,
    `Limit the queue and return a clear "busy" reply when it is full.`,
    `Define priorities and a fallback model or answer for overload.`,
    `Run a stepped load test to twice the peak and fail one node during it.`,
    `Fill in the SLA worksheet and review it with the client before go-live.`
  ],
  interview: [
    { q: 'What is continuous batching, and what is the trade-off?', a: `<p>A language model writes one token per step. With continuous batching the server rebuilds the batch at every step: finished requests leave and queued requests join. The GPU stays full, so total tokens per second is much higher than serving one request at a time, and short requests do not wait for long ones. The trade-off is that each request streams somewhat slower as the batch grows, and long prompts joining the batch add latency for the others. You tune the load to the highest point where the p95 still meets the SLA.</p>` },
    { q: 'A client expects 10 requests per second at peak. How do you work out how many GPUs they need?', a: `<p>I ask for the token profile: average and p95 input and output tokens. I load test one GPU with their model and real prompts, to find how many concurrent requests it holds while meeting the p95, and the streaming speed and time to first token at that load. Time per request is TTFT plus output tokens divided by streaming speed. One GPU's capacity is its concurrent requests divided by that time. I divide peak traffic by that capacity at about 60% utilisation, round up, add a spare for failure, and then confirm with a load test at up to twice the peak.</p>` },
    { q: 'Why does latency rise so sharply as utilisation approaches 100%?', a: `<p>Arrivals and service times are random, so work comes in clumps. With slack, the system clears a clump before the next one. Near full load there is no slack, so the queue rarely empties and each new clump adds to it. In the simplest queue model the average time in system is the service time divided by one minus utilisation: twice at 50%, ten times at 90%, twenty times at 95%. Language models add high variance in answer length, which makes it worse.</p>` },
    { q: 'Demand is above capacity right now. What should a well-designed system do?', a: `<p>It should fail in a controlled way. The queue has a limit. Beyond it the service sheds load with a fast, clear "busy" reply and a hint about when to retry. Interactive users get priority over batch jobs. A fallback takes over where it makes sense: a smaller model, a shorter answer or a cached answer. Clients use timeouts and retries with growing, randomised waits, so they do not stampede. Then I use the metrics from the event to re-plan capacity.</p>` }
  ]
};
