const { chromium } = require("playwright");

function formatMoney(n) {
  return `$${Number(n).toFixed(2)}`;
}

function buildReportHtml(data) {
  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const topProductsRows = data.topProducts
    .map(
      (p) => `<tr><td>${p.product}</td><td>${formatMoney(p.revenue)}</td></tr>`
    )
    .join("\n");

  const ordersPerDayRows = data.ordersPerDay
    .map((d) => `<tr><td>${d.day}</td><td>${d.count}</td></tr>`)
    .join("\n");

  const allOrdersRows = data.allOrders
    .map(
      (o) =>
        `<tr><td>${o.customer}</td><td>${o.product}</td><td>${formatMoney(
          o.amount
        )}</td><td>${new Date(o.created_at).toLocaleDateString()}</td></tr>`
    )
    .join("\n");

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; }
  body {
    font-family: -apple-system, "Segoe UI", Helvetica, Arial, sans-serif;
    color: #1a1a1a;
    margin: 0;
    padding: 32px;
  }
  h1 { font-size: 22px; margin-bottom: 4px; }
  .subtitle { color: #666; font-size: 12px; margin-bottom: 24px; }
  .totals {
    display: flex;
    gap: 24px;
    margin-bottom: 28px;
  }
  .total-card {
    border: 1px solid #ddd;
    border-radius: 6px;
    padding: 12px 18px;
  }
  .total-card .label { font-size: 11px; color: #777; text-transform: uppercase; }
  .total-card .value { font-size: 20px; font-weight: 600; margin-top: 2px; }
  h2 { font-size: 15px; margin-top: 28px; margin-bottom: 8px; border-bottom: 1px solid #eee; padding-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; }
  thead { display: table-header-group; }
  th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #eee; }
  th { background: #f5f5f5; font-weight: 600; }
  tr { break-inside: avoid; }
</style>
</head>
<body>
  <h1>Sales Report</h1>
  <div class="subtitle">Generated ${today}</div>

  <div class="totals">
    <div class="total-card">
      <div class="label">Total Orders</div>
      <div class="value">${data.totalOrders}</div>
    </div>
    <div class="total-card">
      <div class="label">Total Revenue</div>
      <div class="value">${formatMoney(data.totalRevenue)}</div>
    </div>
  </div>

  <h2>Top 5 Products by Revenue</h2>
  <table>
    <thead><tr><th>Product</th><th>Revenue</th></tr></thead>
    <tbody>${topProductsRows}</tbody>
  </table>

  <h2>Orders per Day (Last 7 Days)</h2>
  <table>
    <thead><tr><th>Day</th><th>Orders</th></tr></thead>
    <tbody>${ordersPerDayRows}</tbody>
  </table>

  <h2>All Orders (${data.allOrders.length})</h2>
  <table>
    <thead><tr><th>Customer</th><th>Product</th><th>Amount</th><th>Date</th></tr></thead>
    <tbody>${allOrdersRows}</tbody>
  </table>
</body>
</html>`;
}

async function renderReportPdf(data, outputPath) {
  const html = buildReportHtml(data);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    await page.pdf({
      path: outputPath,
      format: "A4",
      printBackground: true,
      margin: { top: "20px", bottom: "20px", left: "20px", right: "20px" },
    });
  } finally {
    await browser.close();
  }
}

module.exports = { buildReportHtml, renderReportPdf };
