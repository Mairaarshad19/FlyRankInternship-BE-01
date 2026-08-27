const { getDb } = require("./db");

const CUSTOMERS = [
  "Ali Raza", "Sara Khan", "Bilal Ahmed", "Ayesha Malik", "Hamza Tariq",
  "Zainab Iqbal", "Usman Farooq", "Mahnoor Butt", "Hassan Sheikh", "Fatima Noor",
];

const PRODUCTS = ["Notebook", "Wireless Mouse", "Desk Lamp", "Coffee Mug", "USB Cable", "Backpack"];

function randomBetween(min, max) {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

function randomRecentDate(daysBack) {
  const now = Date.now();
  const offsetMs = Math.floor(Math.random() * daysBack) * 24 * 60 * 60 * 1000;
  const randomTimeOfDay = Math.floor(Math.random() * 24 * 60 * 60 * 1000);
  return new Date(now - offsetMs - randomTimeOfDay).toISOString();
}

function seed() {
  const db = getDb();

  // Delete all rows first so running this script twice leaves exactly one clean copy.
  db.exec("DELETE FROM orders;");
  db.exec("DELETE FROM sqlite_sequence WHERE name = 'orders';");

  const insert = db.prepare(
    "INSERT INTO orders (customer, product, amount, created_at) VALUES (?, ?, ?, ?)"
  );

  const ORDER_COUNT = 200;
  for (let i = 0; i < ORDER_COUNT; i++) {
    const customer = CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)];
    const product = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
    const amount = randomBetween(5, 200);
    const createdAt = randomRecentDate(30);
    insert.run(customer, product, amount, createdAt);
  }

  const { count } = db.prepare("SELECT COUNT(*) AS count FROM orders").get();
  console.log(`Seeded ${count} orders into report.db`);
}

seed();
