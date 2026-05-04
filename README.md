# Test Automation Framework: Rest Assured with MySQL

This project is a simple REST API server built with Node.js, Express, and MySQL. It is designed for testing with Rest Assured to validate API endpoints and database interactions.

## Features
- RESTful APIs for managing Users, Customers, and Orders
- MySQL database with automatic table creation
- Secure environment-based configuration
- Modular structure with separate routes and models

## Prerequisites
- Node.js (version 14 or higher)
- MySQL Server (running locally or remotely)
- A MySQL database named `mycompany` (or update in `.env`)

## Step-by-Step Setup

### Step 1: Clone the Repository
```bash
git clone https://github.com/Himanshuksahu1988/test-automation-restassured-mysql.git
cd test-automation-restassured-mysql
```

### Step 2: Install Dependencies
Run this command to install all required packages:
```bash
npm install
```
This installs Express, MySQL2, Body-Parser, and Dotenv.

### Step 3: Set Up Environment Variables
Create a `.env` file in the root directory:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=mycompany
PORT=3000
```
- Replace `your_password_here` with your MySQL password.
- Ensure the database `mycompany` exists.

### Step 4: Prepare MySQL Database
- Start your MySQL server.
- Create the database if needed:
  ```sql
  CREATE DATABASE mycompany;
  ```
- The server will create tables automatically on startup.

### Step 5: Run the Server
Start the server with:
```bash
npm start
```
Or:
```bash
node server.js
```
You should see:
```
Connected to MySQL database
All tables ready
Server running on port 3000
```

## API Endpoints

### Users
- **POST /users**: Create a user
  - Body: `{"name": "John Doe", "email": "john@example.com"}`
- **GET /users/:id**: Get user by ID

### Customers
- **POST /customers**: Create a customer
  - Body: `{"id": 1, "name": "Alice", "city": "New York", "age": 30}`
- **GET /customers/:id**: Get customer by ID
- **GET /customers**: Get all customers

### Orders
- **POST /orders**: Create an order
  - Body: `{"customer_id": 1, "subject": "Laptop", "region": "North", "order_date": "2023-10-01", "amount": 1500.00, "status": "Pending"}`
- **GET /orders/:order_id**: Get order by ID
- **GET /orders**: Get all orders (optional: `?customer_id=1` for orders by customer)
- **PUT /orders/:order_id**: Update entire order (full replacement)
  - Body: `{"subject": "Desktop", "region": "South", "order_date": "2023-10-05", "amount": 2000.00, "status": "Completed"}`
- **PATCH /orders/:order_id**: Partial update (update specific fields)
  - Body: `{"status": "Shipped"}` (only update status)
- **DELETE /orders/:order_id**: Delete an order

## Testing with Rest Assured
Use Rest Assured in your Java tests to interact with the API. Ensure the server is running on port 3000.

Example workflow:
1. Create customers via POST /customers
2. Create orders via POST /orders
3. Retrieve data via GET endpoints
4. Verify responses and database state

## Project Structure
- `server.js`: Main server file
- `config/`: Database configuration
- `models/`: Data models for Users, Customers, Orders
- `routes/`: API route handlers

## Troubleshooting & Fixes

### Issue: "Cannot PUT /orders/:order_id" Error
**Problem:** When attempting to use the PUT method on `/orders/:order_id`, the server was returning a "Cannot PUT" error.

**Root Cause:** The `routes/orderRoutes.js` file had incomplete placeholder syntax on lines 13-15:
```javascript
router.post('/orders', ...);
router.get('/orders/:order_id', ...);
// etc.
```
These incomplete route definitions with `...` caused a **SyntaxError** preventing the entire routes file from loading correctly.

**Solution Applied:**
- Removed the incomplete placeholder route declarations
- Removed the test route that was added for debugging
- Cleaned up the file structure to only contain fully implemented routes

**Result:** All HTTP methods now work correctly:
- ✅ POST /orders - Create
- ✅ GET /orders - List all
- ✅ GET /orders/:order_id - Get single order
- ✅ **PUT /orders/:order_id - Full update** (was broken, now fixed)
- ✅ PATCH /orders/:order_id - Partial update
- ✅ DELETE /orders/:order_id - Delete

**To verify it's working:**
1. Ensure the server is running: `npm start`
2. The console should show: `Server running on port 3000`
3. Send a PUT request to: `http://localhost:3000/orders/101`
4. Include header: `Content-Type: application/json`
5. Include body with fields to update: `{"status": "Completed", "amount": 5000}`

## Troubleshooting
- Ensure MySQL is running and credentials are correct.
- Check console logs for errors.
- Tables are created automatically; no manual SQL needed.

### Common Issues
- **MySQL Connection Failed**: Check `.env` credentials and ensure MySQL is running.
- **Table Creation Error**: Verify database permissions for the user.
- **Port Already in Use**: Change `PORT` in `.env` if 3000 is occupied.

## Project Structure
- `server.js`: Main server file with Express routes and MySQL connection.
- `package.json`: Dependencies and scripts.
- `.env`: Environment variables (not committed).
- `.gitignore`: Files to ignore in Git.

## License
ISC
