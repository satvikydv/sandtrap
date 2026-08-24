# Supply-chain attack investigator

An agent, built on TrueFoundry's TrueForge harness, that investigates a
suspicious dependency bump by actually running the package inside an
isolated sandbox and watching what it does, then proposes a containment
plan that waits for human approval before touching anything real.

Built for the Agent Harness Hackathon (WeMakeDevs x TrueFoundry), Aug 22-30 2026.

## Why this project

TrueForge's own docs describe the sandbox as a fully isolated compute
environment - its own kernel, filesystem, and network stack - built so that
a sandboxed process shouldn't automatically inherit production credentials,
and consequential egress needs a gate. This project is a direct
demonstration of exactly that: without the sandbox, there's no safe way to
find out what a suspicious package actually does.

## Start here

1. `PREFLIGHT.md` - one-time setup only you can do (accounts, keys, the
   network gotcha)
2. `CLAUDE.md` - the build plan, meant to be handed to Claude Code
3. `tests/ground_truth.md` - expected outcomes, defined before the agent runs
4. `docs/architecture.md` - how the pieces map to the hackathon's judging criteria

## Structure

- `trueforge/` - catalog config, orchestrator + subagent prompts
- `fixtures/` - the self-authored malicious package, target app, and listener
- `tests/` - ground-truth expected verdicts for each fixture scenario
- `docs/` - architecture notes and demo script

## Safety

Every "malicious" artifact in this repo is authored locally for this demo,
never published anywhere, and only ever talks to a listener we control.
See `PREFLIGHT.md` and `CLAUDE.md` for the full constraints.