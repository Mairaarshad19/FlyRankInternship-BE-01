const db = require("../src/db");

const orders = [
  ["ORD-1001", "Ayesha Khan", "Wireless Headphones", 2, 79.99, "2026-08-01"],
  ["ORD-1002", "Bilal Ahmed", "Mechanical Keyboard", 1, 119.00, "2026-08-02"],
  ["ORD-1003", "Sara Malik", "USB-C Hub", 3, 39.50, "2026-08-03"],
  ["ORD-1004", "Hamza Iqbal", "Wireless Headphones", 1, 79.99, "2026-08-04"],
  ["ORD-1005", "Fatima Noor", "4K Monitor", 1, 329.00, "2026-08-05"],
  ["ORD-1006", "Usman Tariq", "Laptop Stand", 2, 54.95, "2026-08-06"],
  ["ORD-1007", "Hira Shah", "Mechanical Keyboard", 2, 119.00, "2026-08-07"],
  ["ORD-1008", "Omar Farooq", "Webcam", 2, 89.00, "2026-08-08"],
  ["ORD-1009", "Zainab Ali", "USB-C Hub", 4, 39.50, "2026-08-09"],
  ["ORD-1010", "Danish Raza", "4K Monitor", 2, 329.00, "2026-08-10"],
  ["ORD-1011", "Maham Yousaf", "Laptop Stand", 1, 54.95, "2026-08-11"],
  ["ORD-1012", "Saad Hassan", "Webcam", 3, 89.00, "2026-08-12"],
  ["ORD-1013", "Iqra Javed", "Wireless Headphones", 3, 79.99, "2026-08-13"],
  ["ORD-1014", "Ali Raza", "Mechanical Keyboard", 1, 119.00, "2026-08-14"],
  ["ORD-1015", "Noor Fatima", "4K Monitor", 1, 329.00, "2026-08-15"],
  ["ORD-1016", "Ahmed Khan", "USB-C Hub", 2, 39.50, "2026-08-16"],
  ["ORD-1017", "Maryam Saeed", "Laptop Stand", 3, 54.95, "2026-08-17"],
  ["ORD-1018", "Talha Mahmood", "Webcam", 1, 89.00, "2026-08-18"],
  ["ORD-1019", "Laiba Aslam", "Wireless Headphones", 2, 79.99, "2026-08-19"],
  ["ORD-1020", "Arham Shah", "Mechanical Keyboard", 2, 119.00, "2026-08-20"],
  ["ORD-1021", "Eman Zahid", "4K Monitor", 1, 329.00, "2026-08-21"],
  ["ORD-1022", "Hassan Rauf", "USB-C Hub", 5, 39.50, "2026-08-22"],
  ["ORD-1023", "Anaya Malik", "Laptop Stand", 2, 54.95, "2026-08-23"],
  ["ORD-1024", "Rayyan Ali", "Webcam", 2, 89.00, "2026-08-24"],
  ["ORD-1025", "Areeba Khan", "Wireless Headphones", 4, 79.99, "2026-08-25"],
  ["ORD-1026", "Waleed Ahmed", "Mechanical Keyboard", 1, 119.00, "2026-08-26"],
  ["ORD-1027", "Mina Shah", "4K Monitor", 2, 329.00, "2026-08-27"]
];

const insert = db.prepare(`
  INSERT OR IGNORE INTO orders (
    order_number,
    customer_name,
    product_name,
    quantity,
    unit_price,
    order_date
  )
  VALUES (?, ?, ?, ?, ?, ?)
`);

const seed = db.transaction(() => {
  let inserted = 0;

  for (const order of orders) {
    inserted += insert.run(...order).changes;
  }

  return inserted;
});

const inserted = seed();

const total = db.prepare(`
  SELECT COUNT(*) AS count
  FROM orders
`).get().count;

console.log(`Seed complete. Inserted ${inserted} new orders. Total orders: ${total}.`);
