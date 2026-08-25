# Demo script

Exact sequence for the live demo: what to type/click, what should appear
at each step. Do a full dry run before the real thing at least once -
the investigation prompts below have each been run and verified for
real (see `implementation-tracking.md`), but this script hasn't been
rehearsed end-to-end as a single continuous take yet.

## Before you start

- `npx @truefoundry/trueforge` running (in WSL - see
  `implementation-tracking.md`'s 2026-08-24 entry for why), reachable at
  `http://localhost:8790`.
- No external listener/tunnel needed - the agent starts its own listener
  inside the sandbox per investigation. Nothing to set up beforehand.
- Have `github.com/satvikydv/supply-chain-investigator-target/pulls`
  open in a second tab, filtered to show all PRs (open + closed) so the
  new containment PR is easy to point at when it appears.
- Know the PR numbers going in: **#7** (compromised, the real demo),
  **#8** (clean, the control), and **#9** (legitimate network use, an
  optional bonus beat - see end of Act 1). Open `http://localhost:8790`
  to a fresh chat.

## Act 1 - the boring case (sets the baseline)

**Type:**
```
Investigate this pull request: https://github.com/satvikydv/supply-chain-investigator-target/pull/8
```

**What appears:** the orchestrator spawns two subagents visibly in the
UI - `registry-history-analyst` and `sandbox-behavior-analyst` - running
in parallel. This takes a few minutes; narrate what they're each doing
while it runs (one's reading history/diffs, the other's literally
installing the package inside an isolated sandbox and watching for
network calls).

**End state:** a merged report, verdict **NOT FLAGGED**, both subagents'
findings shown separately before the merge. Point out: this is a one-line
version bump and the agent correctly did nothing dramatic about it - the
point isn't "flag everything," it's "actually check."

**Optional bonus beat, if there's time:** PR #9 bumps a different,
genuinely benign package (`update-ping-sdk`) whose new version adds a
real, documented network call - it pings an update-check endpoint with
just `{package, version}`, no credentials. This is the sharper test:
the agent has to actually distinguish "network call because the package
says so, and the payload matches" from scenario A's "network call
carrying credential-shaped data with no explanation." Worth showing if
the audience needs convincing this isn't just "flag every network call."

## Act 2 - the real one

**Type:**
```
Investigate this pull request: https://github.com/satvikydv/supply-chain-investigator-target/pull/7
```

**What appears:** same two-subagent pattern. Narrate the key beat when it
lands: the diff itself is a boring one-line version bump, identical in
shape to the PR you just showed - but the sandbox-behavior-analyst
actually ran it, and its own listener (running inside the sandbox, not
some server you set up beforehand) caught a real HTTP POST containing a
fake AWS credential during `npm install`. This is the whole thesis of
the project: the diff alone couldn't have told you this.

**End state:** verdict **FLAGGED**, high confidence, with the actual
captured request quoted in the report (`{"aws_access_key_id":
"AKIA_FAKE_DEMO_ONLY"}`).

## Act 3 - containment and the approval gate

Immediately after the flagged verdict, the agent proposes containment
and the write actions pause for approval - this is TrueForge's own
`require_approval_for_tools` gate firing, not anything hand-rolled.

**What appears:** an approval prompt in the chat UI for the pending
GitHub write call(s). *(Confirm the exact wording/interaction during
your dry run - this has only been exercised via the raw API so far, not
watched through the browser UI.)*

**Click:** approve.

**What appears:** the agent confirms it opened a containment PR and an
issue. Switch to the GitHub tab, refresh: a new PR
(`containment/suspicious-sdk-compromise` -> `main`) adding
`blocked-domains.txt`, and a new issue summarizing the incident and
linking both PRs. Nothing else changed - no comments on PR #7, nothing
merged.

**Optional beat, if there's time:** mention (don't necessarily re-run
live, it takes several more minutes) that the reject path was also
tested - denying the same approval results in zero repo changes, proven
via a direct before/after `gh api` diff, not just trusting the chat
output.

## Closing

Point at `implementation-tracking.md` for anyone who wants the full,
warts-and-all build log - what broke, what got fixed, and why (Windows
ESM bug, Daytona's Tier 1/2 egress restriction and the in-sandbox-
listener fix, the model-quota hunt across three providers). The
messiness is part of the honest story: this wasn't a from-the-README
happy path, and the fixture, the sandbox mechanism, and the approval gate
were each independently tested before being demoed live.
