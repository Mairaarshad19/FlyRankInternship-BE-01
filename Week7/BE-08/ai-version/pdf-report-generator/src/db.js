const fs = require("node:fs");
const path = require("node:path");
const Database = require("better-sqlite3");
const { dbPath } = require("./config");

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      product_name TEXT NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      unit_price REAL NOT NULL CHECK (unit_price >= 0),
      order_date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      report_date TEXT NOT NULL,
      generated_at TEXT NOT NULL,
      file_path TEXT NOT NULL,
      is_forced INTEGER NOT NULL DEFAULT 0 CHECK (is_forced IN (0, 1))
    );

    CREATE TABLE IF NOT EXISTS daily_report_locks (
      report_date TEXT PRIMARY KEY,
      report_id TEXT NOT NULL UNIQUE,
      FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_reports_report_date
      ON reports(report_date);

    CREATE INDEX IF NOT EXISTS idx_orders_order_date
      ON orders(order_date);
  `);
}

initializeDatabase();

module.exports = db;
