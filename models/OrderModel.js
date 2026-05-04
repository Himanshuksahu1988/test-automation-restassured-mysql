const { getDb } = require('../config/db');

class OrderModel {
  static createOrder(customer_id, subject, region, order_date, amount, status = 'Pending', callback) {
    const db = getDb();
    const insertOrderQuery = "INSERT INTO Orders (customer_id, subject, region, order_date, amount, status) VALUES (?, ?, ?, ?, ?, ?)";
    db.query(insertOrderQuery, [customer_id, subject, region, order_date, amount, status], callback);
  }

  static getOrderById(order_id, callback) {
    const db = getDb();
    const selectOrderQuery = "SELECT * FROM Orders WHERE order_id = ?";
    db.query(selectOrderQuery, [order_id], callback);
  }

  static getAllOrders(callback) {
    const db = getDb();
    const selectAllQuery = "SELECT * FROM Orders";
    db.query(selectAllQuery, callback);
  }

  static getOrdersByCustomerId(customer_id, callback) {
    const db = getDb();
    const selectByCustomerQuery = "SELECT * FROM Orders WHERE customer_id = ?";
    db.query(selectByCustomerQuery, [customer_id], callback);
  }

  // ✅ UPDATE order
  static updateOrder(order_id, updates, callback) {
    const db = getDb();
    const { subject, region, order_date, amount, status } = updates;
    
    const updateQuery = `
      UPDATE Orders 
      SET subject = COALESCE(?, subject),
          region = COALESCE(?, region),
          order_date = COALESCE(?, order_date),
          amount = COALESCE(?, amount),
          status = COALESCE(?, status)
      WHERE order_id = ?
    `;
    
    db.query(updateQuery, [subject, region, order_date, amount, status, order_id], callback);
  }

  // Alternative: Update specific fields only
  static updateOrderFields(order_id, fields, callback) {
    const db = getDb();
    
    // Build dynamic SET clause based on provided fields
    const setClauses = [];
    const values = [];
    
    if (fields.subject !== undefined) {
      setClauses.push('subject = ?');
      values.push(fields.subject);
    }
    if (fields.region !== undefined) {
      setClauses.push('region = ?');
      values.push(fields.region);
    }
    if (fields.order_date !== undefined) {
      setClauses.push('order_date = ?');
      values.push(fields.order_date);
    }
    if (fields.amount !== undefined) {
      setClauses.push('amount = ?');
      values.push(fields.amount);
    }
    if (fields.status !== undefined) {
      setClauses.push('status = ?');
      values.push(fields.status);
    }
    
    if (setClauses.length === 0) {
      return callback(new Error('No fields to update'), null);
    }
    
    const updateQuery = `UPDATE Orders SET ${setClauses.join(', ')} WHERE order_id = ?`;
    values.push(order_id);
    
    db.query(updateQuery, values, callback);
  }

  // ✅ DELETE order
  static deleteOrder(order_id, callback) {
    const db = getDb();
    const deleteQuery = "DELETE FROM Orders WHERE order_id = ?";
    db.query(deleteQuery, [order_id], callback);
  }

  // Optional: Soft delete (add a 'deleted' column to your table)
  static softDeleteOrder(order_id, callback) {
    const db = getDb();
    const softDeleteQuery = "UPDATE Orders SET status = 'Deleted' WHERE order_id = ?";
    db.query(softDeleteQuery, [order_id], callback);
  }
}

module.exports = OrderModel;