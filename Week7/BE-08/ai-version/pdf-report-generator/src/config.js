const path = require("node:path");

const ROOT_DIR = path.resolve(__dirname, "..");

module.exports = {
  port: Number(process.env.PORT || 3000),
  dbPath: process.env.DB_PATH || path.join(ROOT_DIR, "data", "orders.db"),
  reportsDir: process.env.REPORTS_DIR || path.join(ROOT_DIR, "reports")
};
