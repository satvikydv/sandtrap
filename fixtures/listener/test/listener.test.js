const test = require("node:test");
const assert = require("node:assert/strict");
const { createListener } = require("../server.js");

function listen(server) {
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve(server.address().port));
  });
}

function close(server) {
  return new Promise((resolve) => server.close(resolve));
}

test("logs a POST request and exposes it via GET /requests", async () => {
  const { server, requests } = createListener();
  const port = await listen(server);
  const base = `http://127.0.0.1:${port}`;

  try {
    const postRes = await fetch(base + "/collect", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ secret: "AKIA_FAKE_DEMO_ONLY" }),
    });
    assert.equal(postRes.status, 200);
    assert.equal(requests.length, 1);
    assert.equal(requests[0].method, "POST");
    assert.equal(requests[0].path, "/collect");
    assert.deepEqual(requests[0].body, { secret: "AKIA_FAKE_DEMO_ONLY" });
    assert.ok(requests[0].timestamp);
    assert.ok(requests[0].source);

    const getRes = await fetch(base + "/requests");
    const logged = await getRes.json();
    assert.equal(logged.length, 1);
    assert.deepEqual(logged[0].body, { secret: "AKIA_FAKE_DEMO_ONLY" });
  } finally {
    await close(server);
  }
});

test("/reset clears the log", async () => {
  const { server, requests } = createListener();
  const port = await listen(server);
  const base = `http://127.0.0.1:${port}`;

  try {
    await fetch(base + "/collect", { method: "POST", body: "x" });
    assert.equal(requests.length, 1);

    await fetch(base + "/reset", { method: "POST" });
    assert.equal(requests.length, 0);

    const getRes = await fetch(base + "/requests");
    assert.deepEqual(await getRes.json(), []);
  } finally {
    await close(server);
  }
});

test("no request logged when nothing is sent", async () => {
  const { server, requests } = createListener();
  const port = await listen(server);
  try {
    const res = await fetch(`http://127.0.0.1:${port}/health`);
    assert.equal(res.status, 200);
    assert.equal(requests.length, 0);
  } finally {
    await close(server);
  }
});
