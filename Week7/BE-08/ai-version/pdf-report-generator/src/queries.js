const db = require("./db");

function getReportAggregates() {
  // Calculate one total per order first.
  // This ensures average_order_value means average value of an order,
  // rather than average value of an individual order line.
  const summary = db.prepare(`
    SELECT
      COALESCE(SUM(order_total), 0) AS total_revenue,
      COUNT(*) AS total_orders,
      COALESCE(AVG(order_total), 0) AS average_order_value
    FROM (
      SELECT
        order_number,
        SUM(quantity * unit_price) AS order_total
      FROM orders
      GROUP BY order_number
    )
  `).get();

  // Calculate the top 5 products by total revenue.
  const topProducts = db.prepare(`
    SELECT
      product_name,
      SUM(quantity) AS units_sold,
      ROUND(SUM(quantity * unit_price), 2) AS revenue
    FROM orders
    GROUP BY product_name
    ORDER BY revenue DESC, product_name ASC
    LIMIT 5
  `).all();

  return {
    totalRevenue: Number(summary.total_revenue),
    totalOrders: Number(summary.total_orders),
    averageOrderValue: Number(summary.average_order_value),
    topProducts
  };
}

module.exports = {
  getReportAggregates
};