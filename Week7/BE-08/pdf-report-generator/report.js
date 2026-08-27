/**
 * Turns the raw `orders` rows into the four things a report needs:
 * total order count, total revenue, top 5 products by revenue,
 * and orders per day for the last 7 days.
 */
function getReportData(db) {
  const { totalOrders } = db.prepare("SELECT COUNT(*) AS totalOrders FROM orders").get();

  const { totalRevenue } = db.prepare("SELECT SUM(amount) AS totalRevenue FROM orders").get();

  const topProducts = db
    .prepare(
      `SELECT product, SUM(amount) AS revenue
       FROM orders
       GROUP BY product
       ORDER BY revenue DESC
       LIMIT 5`
    )
    .all();

  const ordersPerDay = db
    .prepare(
      `SELECT date(created_at) AS day, COUNT(*) AS count
       FROM orders
       WHERE date(created_at) >= date('now', '-6 days')
       GROUP BY day
       ORDER BY day ASC`
    )
    .all();

  return {
    totalOrders,
    totalRevenue: totalRevenue || 0,
    topProducts,
    ordersPerDay,
    allOrders: db.prepare("SELECT customer, product, amount, created_at FROM orders ORDER BY created_at DESC").all(),
  };
}

module.exports = { getReportData };
