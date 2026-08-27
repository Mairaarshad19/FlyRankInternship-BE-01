const fs = require("node:fs/promises");
const crypto = require("node:crypto");
const db = require("./db");
const { getReportAggregates } = require("./queries");
const { generatePdf } = require("./reportGenerator");

function getLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toReportResponse(row) {
  if (!row) return null;

  return {
    id: row.id,
    reportDate: row.report_date,
    generatedAt: row.generated_at,
    isForced: Boolean(row.is_forced),
    fileUrl: `/reports/${row.id}/file`
  };
}

async function createReport({ force = false } = {}) {
  const reportDate = getLocalDate();

  if (!force) {
    const existing = db.prepare(`
      SELECT r.*
      FROM daily_report_locks l
      JOIN reports r ON r.id = l.report_id
      WHERE l.report_date = ?
    `).get(reportDate);

    if (existing) {
      return {
        created: false,
        report: toReportResponse(existing)
      };
    }
  }

  const reportId = crypto.randomUUID();
  const generatedAt = new Date().toISOString();
  const filePath = require("node:path").join(
    require("./config").reportsDir,
    `${reportId}.pdf`
  );

  const createRecord = db.transaction(() => {
    db.prepare(`
      INSERT INTO reports (id, report_date, generated_at, file_path, is_forced)
      VALUES (?, ?, ?, ?, ?)
    `).run(reportId, reportDate, generatedAt, filePath, force ? 1 : 0);

    if (!force) {
      const result = db.prepare(`
        INSERT OR IGNORE INTO daily_report_locks (report_date, report_id)
        VALUES (?, ?)
      `).run(reportDate, reportId);

      if (result.changes === 0) {
        db.prepare(`DELETE FROM reports WHERE id = ?`).run(reportId);
        return false;
      }
    }

    return true;
  });

  const created = createRecord();

  if (!created) {
    const existing = db.prepare(`
      SELECT r.*
      FROM daily_report_locks l
      JOIN reports r ON r.id = l.report_id
      WHERE l.report_date = ?
    `).get(reportDate);

    return {
      created: false,
      report: toReportResponse(existing)
    };
  }

  try {
    const aggregates = getReportAggregates();

    await generatePdf({
      reportId,
      reportDate,
      generatedAt,
      aggregates
    });

    const saved = db.prepare(`
      SELECT *
      FROM reports
      WHERE id = ?
    `).get(reportId);

    return {
      created: true,
      report: toReportResponse(saved)
    };
  } catch (error) {
    db.transaction(() => {
      db.prepare(`DELETE FROM daily_report_locks WHERE report_id = ?`).run(reportId);
      db.prepare(`DELETE FROM reports WHERE id = ?`).run(reportId);
    })();

    await fs.rm(filePath, { force: true }).catch(() => {});
    throw error;
  }
}

function getReport(id) {
  const row = db.prepare(`
    SELECT *
    FROM reports
    WHERE id = ?
  `).get(id);

  return toReportResponse(row);
}

async function getReportFile(id) {
  const row = db.prepare(`
    SELECT file_path
    FROM reports
    WHERE id = ?
  `).get(id);

  if (!row) {
    return null;
  }

  try {
    await fs.access(row.file_path);
  } catch {
    return null;
  }

  return row.file_path;
}

module.exports = {
  createReport,
  getReport,
  getReportFile,
  getLocalDate
};
