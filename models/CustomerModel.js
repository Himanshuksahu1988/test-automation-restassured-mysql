const { getDb } = require('../config/db');

class CustomerModel {
  static createCustomer(id, name, city, age, callback) {
    const db = getDb();
    const insertCustomerQuery = "INSERT INTO Customers (id, name, city, age) VALUES (?, ?, ?, ?)";
    db.query(insertCustomerQuery, [id, name, city, age], callback);
  }

  static getCustomerById(id, callback) {
    const db = getDb();
    const selectCustomerQuery = "SELECT * FROM Customers WHERE id = ?";
    db.query(selectCustomerQuery, [id], callback);
  }

  static getAllCustomers(callback) {
    const db = getDb();
    const selectAllQuery = "SELECT * FROM Customers";
    db.query(selectAllQuery, callback);
  }
}

module.exports = CustomerModel;