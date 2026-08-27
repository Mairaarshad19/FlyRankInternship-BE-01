const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "pdf-report-http-"));
process.env.DB_PATH = path.join(tempDir, "test.db");
process.env.REPORTS_DIR = path.join(tempDir, "reports");

const db = require("../src/db");
require("../scripts/seed");

const app = require("../src/app");

function request(server, method, requestPath, body) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      server.address(),
      {
        method,
        path: requestPath,
        headers: body ? { "Content-Type": "application/json" } : {}
      },
      (res) => {
        const chunks = [];

        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          const raw = Buffer.concat(chunks).toString();
          let parsed = raw;

          try {
            parsed = JSON.parse(raw);
          } catch {}

          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: parsed
          });
        });
      }
    );

    req.on("error", reject);

    if (body) {
      req.write(JSON.stringify(body));
    }

    req.end();
  });
}

test("HTTP API exposes health, duplicate prevention, forced generation and 404", async () => {
  const server = app.listen(0);

  try {
    const health = await request(server, "GET", "/health");
    assert.equal(health.status, 200);
    assert.equal(health.body.status, "ok");

    const first = await request(server, "POST", "/reports");
    assert.equal(first.status, 201);

    const duplicate = await request(server, "POST", "/reports");
    assert.equal(duplicate.status, 200);
    assert.equal(duplicate.body.reportId, first.body.reportId);

    const forced = await request(server, "POST", "/reports", { force: true });
    assert.equal(forced.status, 201);
    assert.notEqual(forced.body.reportId, first.body.reportId);

    const metadata = await request(
      server,
      "GET",
      `/reports/${first.body.reportId}`
    );
    assert.equal(metadata.status, 200);

    const missing = await request(server, "GET", "/reports/not-found");
    assert.equal(missing.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    db.close();
  }
});
