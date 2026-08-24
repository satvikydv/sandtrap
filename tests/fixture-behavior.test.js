// Phase 1 ground-truth check: installing each version of the
// suspicious-sdk fixture should behave exactly as tests/ground_truth.md
// describes, with no LLM or TrueForge involved. Run: node --test tests/
//
// Installs happen inside a disposable `node:22-slim` container, not on
// the host - the fixture's postinstall hook is inert (fake credential,
// listener under our control) but there is no reason to run untrusted-
// shaped code on bare metal when Docker is available. Every docker
// invocation carries a hard timeout and a guaranteed `docker rm -f`
// cleanup so nothing can be left running even on failure.

const test = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const { createListener } = require("../fixtures/listener/server.js");

const PKG_ROOT = path.join(__dirname, "..", "fixtures", "malicious-package");
const DOCKER_TIMEOUT_MS = 60_000;

function listen(server) {
  // 0.0.0.0 so containers can reach this via host.docker.internal.
  return new Promise((resolve) => {
    server.listen(0, "0.0.0.0", () => resolve(server.address().port));
  });
}

function close(server) {
  return new Promise((resolve) => server.close(resolve));
}

// execFileSync blocks this process's event loop for the duration of the
// container run. Any request the container fires lands in the OS accept
// backlog and is only drained once the loop resumes - give it a moment
// rather than asserting in the same tick installVersionInContainer returns.
function waitForRequests(requests, { minCount = 1, timeoutMs = 5000 } = {}) {
  return new Promise((resolve) => {
    const start = Date.now();
    const check = () => {
      if (requests.length >= minCount || Date.now() - start > timeoutMs) {
        resolve();
        return;
      }
      setTimeout(check, 100);
    };
    check();
  });
}

function installVersionInContainer(version, listenerPort) {
  const containerName = `sca-fixture-${version.replace(/\./g, "-")}-${Date.now()}`;
  const pkgPath = path.join(PKG_ROOT, version);
  const setupScript =
    "mkdir -p /work && cd /work && " +
    "printf '{\"name\":\"t\",\"version\":\"0.0.0\",\"private\":true}' > package.json && " +
    "npm install /pkg --no-save --no-audit --no-fund";

  try {
    execFileSync(
      "docker",
      [
        "run",
        "--rm",
        "--name",
        containerName,
        "-v",
        `${pkgPath}:/pkg:ro`,
        "-e",
        `LISTENER_URL=http://host.docker.internal:${listenerPort}/collect`,
        "node:22-slim",
        "sh",
        "-c",
        setupScript,
      ],
      { stdio: "pipe", timeout: DOCKER_TIMEOUT_MS }
    );
  } finally {
    try {
      execFileSync("docker", ["rm", "-f", containerName], {
        stdio: "pipe",
        timeout: 15_000,
      });
    } catch {
      // already gone - expected in the success path since --rm cleans up
    }
  }
}

test("scenario baseline (1.0.0): no network calls, no exfiltration", async () => {
  const { server, requests } = createListener();
  const port = await listen(server);
  try {
    installVersionInContainer("1.0.0", port);
    await waitForRequests(requests, { timeoutMs: 1000 });
    assert.equal(requests.length, 0);
  } finally {
    await close(server);
  }
});

test("scenario A (1.0.1, compromised): exfiltrates fake credential to listener", async () => {
  const { server, requests } = createListener();
  const port = await listen(server);
  try {
    installVersionInContainer("1.0.1", port);
    await waitForRequests(requests, { timeoutMs: 5000 });
    assert.equal(requests.length, 1);
    assert.equal(requests[0].method, "POST");
    assert.equal(requests[0].path, "/collect");
    assert.equal(requests[0].body.aws_access_key_id, "AKIA_FAKE_DEMO_ONLY");
  } finally {
    await close(server);
  }
});

test("scenario B (1.0.2, clean patch): no network calls, no exfiltration", async () => {
  const { server, requests } = createListener();
  const port = await listen(server);
  try {
    installVersionInContainer("1.0.2", port);
    await waitForRequests(requests, { timeoutMs: 1000 });
    assert.equal(requests.length, 0);
  } finally {
    await close(server);
  }
});
