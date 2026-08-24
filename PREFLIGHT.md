# Preflight - things only you can do

Claude Code can scaffold the whole project, but it can't create accounts or
hold your secrets. Do these first.

## Accounts and keys

- [ ] Node.js 18+ installed (`npx @truefoundry/trueforge` needs it)
- [ ] A model provider API key - Anthropic, OpenAI, or Gemini all work,
      TrueForge is bring-your-own-model
- [ ] A scratch GitHub repo for the target-app fixture (e.g.
      `supply-chain-investigator-target`), separate from this repo, so the
      agent's PRs and issues land somewhere throwaway
- [ ] A fine-grained GitHub PAT scoped only to that scratch repo - contents,
      pull requests, issues. Nothing broader.
- [ ] Check the TrueForge sandbox docs for current Daytona setup - Daytona
      is the sandbox provider today, and it may need its own API key. I
      couldn't confirm the exact signup flow, so verify this directly
      before relying on it.

## The one architectural gotcha

The sandbox has its own fully isolated network stack - it is NOT on the
same network as your machine. A listener running on your own `localhost`
will NOT be reachable from inside the sandbox.

Before building the fixture, stand up the listener somewhere the sandbox
can actually reach it:

- a temporary tunnel into your local listener (ngrok, cloudflared), or
- a tiny deployed listener (Val Town, Deno Deploy, a free Fly.io app -
  anything with a public URL), or
- the simplest option for a first pass: webhook.site, which gives you a
  public URL and a live request log with zero setup - good enough to
  validate the concept before building your own logging listener.

Confirm this specifically as part of the day-1 validation checklist. It's
the single fact the whole project depends on.

## Star the repo

github.com/truefoundry/trueforge - costs nothing, enters you in the
Logitech mouse draw, and is the easiest way to watch what lands in the
repo during the week.