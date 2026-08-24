# Architecture - judging criteria mapping

## Flow

1. Trigger: a dependency bump (PR or manifest diff) on the target app
2. Orchestrator reads the diff via GitHub MCP
3. Two subagents run in parallel:
   - `registry-history-analyst` - checks publish history, maintainer
     changes, and diff size against the package's own history, before any
     code runs
   - `sandbox-behavior-analyst` - installs and executes the package inside
     TrueForge's isolated sandbox, and observes what it actually does:
     network calls, env var reads, filesystem access
4. Findings converge into a single report
5. If the report indicates compromise, a containment plan (pin to the
   safe version, block the domain, open a security issue) pauses for
   human approval before anything is written back via GitHub MCP
6. On approval, the agent opens the PR and issue; on rejection, nothing
   changes

## Mapping to the six judging criteria

**Potential impact** - supply-chain compromise is one of the highest-cost,
hardest-to-catch categories of production incident; most teams currently
have no automated way to safely find out what a new dependency actually
does before it's running in production.

**Creativity and originality** - the sandbox isn't used here for safety or
verification on top of an otherwise-complete investigation, it's the
entire mechanism. Nothing about this investigation is possible without an
isolated execution environment.

**Technical excellence** - the fixture, the two-subagent split, and the
approval-gated containment plan are each independently testable, with
ground-truth expected outcomes checked in tests/ground_truth.md before any
live demo.

**Use of TrueForge** - a real GitHub MCP integration, sandbox execution as
the load-bearing step rather than decorative, genuinely independent
subagents doing different jobs, a human approval gate before the only
irreversible action, and a session that can be reconnected to mid-run.

**Control and safety** - the agent never touches a real registry, a real
credential, or a real third party. It demonstrates the exact principle
TrueForge's own team describes as the reason the sandbox exists: a
sandboxed process shouldn't inherit real credentials, and consequential
egress needs a gate.

**Presentation** - the demo has a natural three-act shape: here's a
routine dependency bump, here's what happens when we actually run it,
here's the agent asking permission before doing anything about it.