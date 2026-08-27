const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "pdf-report-generator-"));
process.env.DB_PATH = path.join(tempDir, "test.db");
process.env.REPORTS_DIR = path.join(tempDir, "reports");

const db = require("../src/db");
const { createReport, getReport } = require("../src/reportService");

db.prepare(`
  INSERT INTO orders (
    order_number,
    customer_name,
    product_name,
    quantity,
    unit_price,
    order_date
  )
  VALUES (?, ?, ?, ?, ?, ?)
`).run("TEST-001", "Test User", "Test Product", 2, 50, "2026-08-27");

test("automatic reports are generated only once per day", async () => {
  const first = await createReport();
  const second = await createReport();

  assert.equal(first.created, true);
  assert.equal(second.created, false);
  assert.equal(first.report.id, second.report.id);
  assert.equal(fs.existsSync(
    path.join(process.env.REPORTS_DIR, `${first.report.id}.pdf`)
  ), true);
});

test("forced report generation creates a different report", async () => {
  const automatic = await createReport();
  const forced = await createReport({ force: true });

  assert.equal(forced.created, true);
  assert.equal(forced.report.isForced, true);
  assert.notEqual(forced.report.id, automatic.report.id);
  assert.equal(fs.existsSync(
    path.join(process.env.REPORTS_DIR, `${forced.report.id}.pdf`)
  ), true);
});

test("missing reports return null", () => {
  assert.equal(getReport("does-not-exist"), null);
});
