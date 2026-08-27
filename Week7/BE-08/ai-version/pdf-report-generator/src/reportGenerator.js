const fs = require("node:fs/promises");
const path = require("node:path");
const puppeteer = require("puppeteer");
const { reportsDir } = require("./config");
const { escapeHtml, money } = require("./utils/html");

function buildReportHtml({ reportDate, generatedAt, aggregates }) {
  const productRows = aggregates.topProducts.length
    ? aggregates.topProducts.map((product, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${escapeHtml(product.product_name)}</td>
          <td class="number">${Number(product.units_sold).toLocaleString("en-US")}</td>
          <td class="number">${money(product.revenue)}</td>
        </tr>
      `).join("")
    : `
      <tr>
        <td colspan="4" class="empty">No product data available.</td>
      </tr>
    `;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Orders Report - ${escapeHtml(reportDate)}</title>
  <style>
    @page {
      size: A4;
      margin: 18mm 14mm 18mm 14mm;
    }

    * {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      padding: 0;
    }

    body {
      font-family: Arial, Helvetica, sans-serif;
      color: #202124;
      font-size: 11px;
      line-height: 1.45;
      background: white;
    }

    h1 {
      margin: 0 0 5px;
      font-size: 24px;
    }

    h2 {
      margin: 24px 0 10px;
      font-size: 15px;
    }

    .muted {
      color: #6b7280;
    }

    .header {
      border-bottom: 2px solid #202124;
      padding-bottom: 12px;
      margin-bottom: 18px;
    }

    .summary {
      width: 100%;
      border-collapse: separate;
      border-spacing: 8px;
      margin: 0 -8px;
    }

    .summary td {
      width: 33.33%;
      border: 1px solid #d9dde3;
      padding: 12px;
      vertical-align: top;
    }

    .metric-label {
      display: block;
      color: #6b7280;
      font-size: 9px;
      text-transform: uppercase;
      letter-spacing: .06em;
      margin-bottom: 4px;
    }

    .metric-value {
      font-size: 18px;
      font-weight: 700;
    }

    table.data {
      width: 100%;
      border-collapse: collapse;
      margin-top: 4px;
    }

    .data thead {
      display: table-header-group;
    }

    .data tfoot {
      display: table-footer-group;
    }

    .data tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .data th,
    .data td {
      border: 1px solid #d9dde3;
      padding: 7px 8px;
      text-align: left;
    }

    .data th {
      background: #f0f2f5;
      font-weight: 700;
    }

    .data .number {
      text-align: right;
      white-space: nowrap;
    }

    .empty {
      text-align: center !important;
      color: #6b7280;
    }

    .footer {
      margin-top: 22px;
      padding-top: 8px;
      border-top: 1px solid #d9dde3;
      color: #6b7280;
      font-size: 9px;
    }
  </style>
</head>
<body>
  <header class="header">
    <h1>Orders Revenue Report</h1>
    <div class="muted">
      Report date: ${escapeHtml(reportDate)} · Generated: ${escapeHtml(generatedAt)}
    </div>
  </header>

  <table class="summary">
    <tbody>
      <tr>
        <td>
          <span class="metric-label">Total Revenue</span>
          <span class="metric-value">${money(aggregates.totalRevenue)}</span>
        </td>
        <td>
          <span class="metric-label">Total Orders</span>
          <span class="metric-value">${aggregates.totalOrders.toLocaleString("en-US")}</span>
        </td>
        <td>
          <span class="metric-label">Average Order Value</span>
          <span class="metric-value">${money(aggregates.averageOrderValue)}</span>
        </td>
      </tr>
    </tbody>
  </table>

  <h2>Top 5 Products by Revenue</h2>

  <table class="data">
    <thead>
      <tr>
        <th>#</th>
        <th>Product</th>
        <th class="number">Units Sold</th>
        <th class="number">Revenue</th>
      </tr>
    </thead>
    <tbody>
      ${productRows}
    </tbody>
  </table>

  <div class="footer">
    Generated from the SQLite orders database using SQL aggregation queries.
  </div>
</body>
</html>`;
}

async function generatePdf({ reportId, reportDate, generatedAt, aggregates }) {
  await fs.mkdir(reportsDir, { recursive: true });

  const html = buildReportHtml({
    reportDate,
    generatedAt,
    aggregates
  });

  const htmlPath = path.join(reportsDir, `${reportId}.html`);
  const pdfPath = path.join(reportsDir, `${reportId}.pdf`);

  await fs.writeFile(htmlPath, html, "utf8");

  let browser;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"]
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    await page.pdf({
      path: pdfPath,
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true
    });
  } finally {
    if (browser) {
      await browser.close();
    }
  }

  await fs.rm(htmlPath, { force: true });

  return pdfPath;
}

module.exports = {
  buildReportHtml,
  generatePdf
};
