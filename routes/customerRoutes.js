const express = require('express');
const CustomerModel = require('../models/CustomerModel');

const router = express.Router();

router.post('/customers', (req, res) => {
  const { id, name, city, age } = req.body;

  if (!id || !name || !city || age === undefined) {
    return res.status(400).json({ error: "id, name, city, and age are required." });
  }

  CustomerModel.createCustomer(id, name, city, age, (err, result) => {
    if (err) {
      console.error("Error creating customer:", err);
      return res.status(500).json({ error: "Database error" });
    }

    res.status(201).json({ id, name, city, age });
  });
});

router.get('/customers/:id', (req, res) => {
  CustomerModel.getCustomerById(req.params.id, (err, result) => {
    if (err) {
      console.error("Error fetching customer:", err);
      return res.status(500).json({ error: "Database error" });
    }

    if (result.length === 0) {
      return res.status(404).json({ error: "Customer not found" });
    }

    res.json(result[0]);
  });
});

router.get('/customers', (req, res) => {
  CustomerModel.getAllCustomers((err, result) => {
    if (err) {
      console.error("Error fetching customers:", err);
      return res.status(500).json({ error: "Database error" });
    }

    res.json(result);
  });
});

module.exports = router;