const { getDb } = require('../config/db');
const mysql = require('mysql2');

class UserModel {
  static createUser(name, email, callback) {
    const db = getDb();
    const insertUserQuery = "INSERT INTO users (name, email) VALUES (?, ?)";
    db.query(insertUserQuery, [name, email], callback);
  }

  static getUserById(id, callback) {
    const db = getDb();
    const selectUserQuery = "SELECT * FROM users WHERE id = ?";
    db.query(selectUserQuery, [id], callback);
  }
}

module.exports = UserModel;