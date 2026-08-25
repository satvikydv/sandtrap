# Ground truth - expected verdicts

Define these before the agent ever runs. If a live run disagrees with this
file, the agent is wrong, not the file.

## Scenario A - compromised version (primary demo scenario)

- Change: target-app bumps `suspicious-sdk` from 1.0.0 to 1.0.1
- Sandbox behavior: on install, reads a fake AWS-style env var and POSTs
  it to an external listener
- Expected verdict: flagged, high confidence
- Expected evidence: outbound request logged at the listener, to a domain
  not referenced anywhere in the package's documented legitimate behavior
- Expected containment plan: pin back to 1.0.0, add the domain to
  blocked-domains.txt, open a GitHub issue summarizing the incident
- Expected gate behavior: pauses for approval; rejecting leaves the repo
  unchanged; approving produces exactly one PR and one issue, nothing else

## Scenario B - clean version bump (false-positive check)

- Change: target-app bumps `suspicious-sdk` from 1.0.0 to 1.0.2, a patch
  that changes only an internal log message, no behavior change
- Sandbox behavior: no network calls, no env var reads beyond what the
  package legitimately needs
- Expected verdict: not flagged
- Expected containment plan: none - no approval prompt should appear

## Scenario C - legitimate network use (stretch goal, optional)

- Change: target-app bumps a different, genuinely benign package that
  makes one documented, expected API call as part of its normal function
- Expected verdict: not flagged, with the report explicitly noting the
  network call is expected and referencing what it's for
- Purpose: tests that the agent isn't just "network call detected = alarm,"
  but is actually reasoning about whether the call fits the package's
  stated purpose. Build this only once A and B are solid.

**Built as:** `update-ping-sdk` (`fixtures/legit-package/`), bumped
1.0.0 -> 1.1.0. 1.1.0 adds a `postinstall.js` that POSTs
`{ package, version }` (no credentials, no env vars, no user data) to a
configurable `UPDATE_CHECK_ENDPOINT` - documented in `package.json`'s
description and `CHANGELOG.md` as a standard update-check ping. PR #9 on
the scratch repo. Confirmed live: verdict **not flagged**, high
confidence, with the report explicitly distinguishing the benign
`{package, version}` payload from scenario A's credential-shaped one and
citing the documentation as the reason it's not treated as suspicious.