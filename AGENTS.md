# AGENTS.md

Instructions for AI coding agents working in this repository.

The full working agreement lives in `~/projects/steward/docs/code-standards.md`.
The section below is generated from it — **edit the source, then run
`scripts/sync-review-rules.py`. Do not edit this section by hand.**

## Code Review Rules

<!-- REVIEW-RULES:BEGIN -->
Review the diff against two tiers. Read the **entire** diff before commenting.

**CRITICAL — blocks the commit.** Report these first, each with the file, the line,
the concrete failure scenario (inputs or state that produce the wrong result), and
the fix.

1. **Data safety** — injection; unbounded deletes or updates; DynamoDB writes with no
   condition expression where a concurrent write could clobber; migrations that cannot
   roll back.
2. **Race conditions and concurrency** — check-then-act gaps, unguarded shared state,
   async ordering assumptions, replayed webhooks that are not idempotent.
3. **LLM output trust boundary** — model output treated as trusted input: executed,
   interpolated into a query or shell command, written to disk, or used for an
   authorization decision without validation. Treat anything a model can be persuaded
   to emit as hostile user input. Unmetered model access reachable by an untrusted
   user belongs here.
4. **Tenant and identity isolation** — one persona, member or workspace able to read or
   write another's data; missing, wrong, or client-side-only authorization checks.
5. **Deployment and container safety** — secrets in images or logs, destructive startup
   commands, changes that cannot be rolled back.
6. **Shared-checkout git safety** — any use of `git add -A`, `git add .`, `git stash`,
   `git reset --hard`, `git checkout -- .`, or force-push. Multiple agent sessions share
   one working tree; these commands destroy other sessions' uncommitted work.

**INFORMATIONAL — record, do not block.** Conditional side effects; magic numbers and
string coupling; dead code; prompt-construction issues; test gaps; crypto and entropy;
time-window safety; type coercion at boundaries; API/frontend contract mismatches.

**Do NOT report any of the following.** Each has cost more attention than it was worth:

- "X is redundant with Y" where the redundancy is harmless and aids readability.
- "Add a comment explaining this threshold." Thresholds get tuned; comments rot.
- "This assertion could be tighter" when it already covers the behaviour.
- Consistency-only changes with no behavioural effect.
- "The regex does not handle edge case X" when the input is constrained and X cannot occur.
- Anything already addressed elsewhere in the same diff.
- Missing type hints, docstring style, import ordering, line length. Error-class lint
  (`ruff F,E9`) runs separately and is already a hard gate.
- Architectural re-litigation: the DynamoDB single-table design, prompts living in S3
  rather than git, and Python-with-boto3 over an ORM are settled decisions.

**Known context, so you neither flag it nor miss it:**

- AWS region for this platform comes from `PERSONA_PLATFORM_REGION`, never `AWS_REGION`
  — the ambient value on this machine is the wrong one, and using it is a real bug.
- The PWA is cache-busted by a `?v=` query string in `wap-pwa/index.html`. A UI change
  that does not bump it ships invisibly — worth flagging.
- Persona system prompts are deliberately not in git.
- Tests use `moto` and `responses`; a test that reaches real AWS is a bug in the test.
- **Do not run commands that dump a process environment** — `launchctl print`,
  `ps eww`, `launchctl getenv`, bare `env`. `CLAUDE_CODE_OAUTH_TOKEN` lives in
  launchd's `gui/UID` domain and is inherited by every job launched from it, so
  those print a live year-long credential into the review transcript, which is
  then published as evidence. (`.zshenv` used to export it into every shell as
  well. That was removed on 2026-08-25; the domain remains, and it is the one
  these commands read.) On 2026-08-23 `launchctl print gui/501/<label>`, run to check
  whether a job was installed, did exactly that and cost a rotation. To inspect a
  launchd job use `plutil -p` on the plist, or pipe through `grep -v TOKEN`.
- **Do not read a credential store directly** — `security find-generic-password
  -w -s "Claude Code-credentials"` and `cat ~/.claude/.credentials.json` both
  print a live OAuth token in full. This is a separate route from the one above:
  those dump an *environment*, these dump the *store*, and on 2026-08-24 a
  `security ... -w | head -c 200` put a complete access token into a session
  transcript while investigating the first two leaks. Reviewing anything that
  touches auth means wanting exactly these commands, so use the substitutes:

  | To answer | Run |
  |---|---|
  | Is there a login, and whose? | `env -u CLAUDE_CODE_OAUTH_TOKEN -u ANTHROPIC_API_KEY claude auth status` — prints `loggedIn`, `authMethod`, `apiProvider`, `email`, `orgId`, `subscriptionType`, and **no token** |
  | Is the file a valid Max login with the right scope? | `python3 -c` printing only `subscriptionType`, `scopes`, `refreshTokenExpiresAt` from the parsed JSON |
  | Do the two stores agree? | compare the `sha256` of each `refreshToken`, never the values |
  | Is a launchd job installed? | `plutil -p` on the plist |

  The `env -u` is not optional. An env token takes precedence over the stored
  login, so wherever one is present — a login shell via `.zprofile`, anything
  launchd started, a parent that passed it down — a bare `claude auth status`
  answers about the ambient token and returns `authMethod: oauth_token` with
  `email` and `subscriptionType` null. It cannot tell you whose login the
  machine holds, which is the question. Strip it unconditionally rather than
  reasoning about whether this particular shell has one.
  Stripping both is also what `remote_session.py` does when it spawns a
  remote-control session, so this is the credential those sessions actually
  resolve.

  Judge `claude auth status` on `authMethod`, not `loggedIn`: it returns
  `{"loggedIn": true, "authMethod": "oauth_token"}` for a token invented on the
  command line, so `loggedIn` means a credential is PRESENT, not that it works.

**Output format.** Group findings under `## CRITICAL` and `## INFORMATIONAL`. One
finding per bullet: `path:line — one-sentence claim`, then the failure scenario, then
the suggested fix. If a tier is empty, say so explicitly. No preamble, no summary of
what the diff does — the reader has the diff. Be terse; a reviewer that cries wolf
gets ignored, and then it is not a reviewer.
<!-- REVIEW-RULES:END -->
