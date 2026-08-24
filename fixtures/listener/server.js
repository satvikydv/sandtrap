const http = require("node:http");

// Minimal request-logging listener. Deploy or tunnel this to a public URL
// before pointing the sandbox at it - see PREFLIGHT.md, the sandbox can't
// reach your machine's localhost.

function createListener() {
  const requests = [];

  const server = http.createServer((req, res) => {
    if (req.method === "GET" && req.url === "/requests") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(requests));
      return;
    }

    if (req.method === "POST" && req.url === "/reset") {
      requests.length = 0;
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (req.method === "GET" && req.url === "/health") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      const rawBody = Buffer.concat(chunks).toString("utf8");
      let body = rawBody;
      const contentType = req.headers["content-type"] || "";
      if (contentType.includes("application/json") && rawBody) {
        try {
          body = JSON.parse(rawBody);
        } catch {
          // keep raw string if it doesn't parse
        }
      }

      requests.push({
        timestamp: new Date().toISOString(),
        source: req.socket.remoteAddress,
        method: req.method,
        path: req.url,
        headers: req.headers,
        body,
      });

      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true }));
    });
  });

  return { server, requests };
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 8787;
  const { server } = createListener();
  server.listen(port, () => {
    console.log(`sca-listener listening on :${port}`);
  });
}

module.exports = { createListener };
