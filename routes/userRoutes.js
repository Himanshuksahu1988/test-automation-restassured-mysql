const express = require('express');
const UserModel = require('../models/UserModel');

const router = express.Router();

router.post('/users', (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: "Name and email are required." });
  }

  UserModel.createUser(name, email, (err, result) => {
    if (err) {
      console.error("Error creating user:", err);
      return res.status(500).json({ error: "Database error" });
    }

    res.status(201).json({ id: result.insertId, name, email });
  });
});

router.get('/users/:id', (req, res) => {
  UserModel.getUserById(req.params.id, (err, result) => {
    if (err) {
      console.error("Error fetching user:", err);
      return res.status(500).json({ error: "Database error" });
    }

    if (result.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(result[0]);
  });
});

module.exports = router;