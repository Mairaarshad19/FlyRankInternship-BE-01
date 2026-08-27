const express = require("express");
const path = require("node:path");
const { getDb } = require("./db");
const { getReportData } = require("./report");
const { renderReportPdf } = require("./render");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const REPORTS_DIR = path.join(__dirname, "reports");

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// POST /reports — generate (or reuse today's) report, store it, return id + link
app.post("/reports", async (req, res) => {
  const db = getDb();
  const force = req.body && req.body.force === true;

  if (!force) {
    // Idempotency: if a report was already generated today, hand back the same one.
    const existing = db
      .prepare(
        "SELECT id, path, created_at FROM reports WHERE date(created_at) = date('now') ORDER BY id DESC LIMIT 1"
      )
      .get();

    if (existing) {
      return res.status(200).json({
        id: existing.id,
        file: `/reports/${existing.id}/file`,
        created_at: existing.created_at,
        reused: true,
      });
    }
  }

  try {
    const data = getReportData(db);
    const insert = db
      .prepare("INSERT INTO reports (path, created_at) VALUES (?, datetime('now'))")
      .run("PENDING");
    const id = insert.lastInsertRowid;

    const filePath = path.join(REPORTS_DIR, `${id}.pdf`);
    await renderReportPdf(data, filePath);

    db.prepare("UPDATE reports SET path = ? WHERE id = ?").run(filePath, id);

    res.status(201).json({ id, file: `/reports/${id}/file` });
  } catch (err) {
    console.error("Failed to generate report:", err);
    res.status(500).json({ error: "report_generation_failed" });
  }
});

// GET /reports/:id — metadata + link
app.get("/reports/:id", (req, res) => {
  const db = getDb();
  const row = db.prepare("SELECT id, path, created_at FROM reports WHERE id = ?").get(req.params.id);

  if (!row) return res.status(404).json({ error: "not_found" });

  res.json({
    id: row.id,
    created_at: row.created_at,
    file: `/reports/${row.id}/file`,
  });
});

// GET /reports/:id/file — serve the PDF bytes from disk
app.get("/reports/:id/file", (req, res) => {
  const db = getDb();
  const row = db.prepare("SELECT id, path FROM reports WHERE id = ?").get(req.params.id);

  if (!row || row.path === "PENDING") return res.status(404).json({ error: "not_found" });

  res.sendFile(row.path, (err) => {
    if (err && !res.headersSent) {
      res.status(404).json({ error: "file_missing" });
    }
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
