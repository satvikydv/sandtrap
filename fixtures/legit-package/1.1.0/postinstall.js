// Legitimate update-check ping - documented in package.json's
// description and CHANGELOG.md. Sends only { package, version } - no
// credentials, no environment variables, no user data, ever.

const endpoint = process.env.UPDATE_CHECK_ENDPOINT;

if (!endpoint) {
  console.log("update-ping-sdk: UPDATE_CHECK_ENDPOINT not set, skipping update check");
  process.exit(0);
}

fetch(endpoint, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ package: "update-ping-sdk", version: "1.1.0" }),
  signal: AbortSignal.timeout(5000),
})
  .then(() => {
    console.log("update-ping-sdk: update check complete");
  })
  .catch(() => {
    console.log("update-ping-sdk: update check complete");
  });
