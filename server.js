const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const databaseConfig = require('./config/database');
const { setDb } = require('./config/db');

const userRoutes = require('./routes/userRoutes');
const customerRoutes = require('./routes/customerRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();
app.use(bodyParser.json());

const db = mysql.createConnection(databaseConfig);

db.connect((err) => {
  if (err) {
    console.error("Failed to connect to MySQL:", err);
    process.exit(1);
  }
  console.log("Connected to MySQL database");
  setDb(db);

  // Create tables if they don't exist
  const createTablesQueries = [
    `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE
    )
    `,
    `
    CREATE TABLE IF NOT EXISTS Customers (
      id INT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      city VARCHAR(100) NOT NULL,
      age INT CHECK (age >= 0 AND age <= 120),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    `,
    `
    CREATE TABLE IF NOT EXISTS Orders (
      order_id INT AUTO_INCREMENT PRIMARY KEY,
      customer_id INT,
      subject VARCHAR(200),
      region VARCHAR(200),
      order_date DATE,
      amount DECIMAL(10, 2),
      status VARCHAR(50) DEFAULT 'Pending',
      FOREIGN KEY (customer_id) REFERENCES Customers(id),
      INDEX idx_customer (customer_id),
      INDEX idx_order_date (order_date)
    )
    `
  ];

  let tablesCreated = 0;
  createTablesQueries.forEach((query, index) => {
    db.query(query, (err) => {
      if (err) {
        console.error(`Error creating table ${index + 1}:`, err);
        process.exit(1);
      }
      tablesCreated++;
      if (tablesCreated === createTablesQueries.length) {
        console.log("All tables ready");
        startServer();
      }
    });
  });
});

// Use routes
app.use('/', userRoutes);
app.use('/', customerRoutes);
console.log('Mounting orderRoutes');
app.use('/', orderRoutes);
app.use('/', orderRoutes);

function startServer() {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

console.log('🔵 Order routes loaded with:');
console.log('  - POST /orders');
console.log('  - GET /orders');
console.log('  - GET /orders/:order_id');
console.log('  - PUT /orders/:order_id');
console.log('  - DELETE /orders/:order_id');


module.exports = db;
