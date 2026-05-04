const express = require('express');
const OrderModel = require('../models/OrderModel');
const CustomerModel = require('../models/CustomerModel');

const router = express.Router();

// POST /orders - Create order
router.post('/orders', (req, res) => {
  const { customer_id, subject, region, order_date, amount, status } = req.body;

  if (!customer_id || !subject || !region || !order_date || amount === undefined) {
    return res.status(400).json({ error: "customer_id, subject, region, order_date, and amount are required." });
  }

  const amountValue = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (!Number.isFinite(amountValue)) {
    return res.status(400).json({ error: "amount must be a numeric value." });
  }

  const orderDate = new Date(order_date);
  if (Number.isNaN(orderDate.getTime())) {
    return res.status(400).json({ error: "order_date must be a valid date in YYYY-MM-DD format." });
  }

  CustomerModel.getCustomerById(customer_id, (err, customerResult) => {
    if (err) {
      console.error('Error checking customer for order:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    if (!customerResult || customerResult.length === 0) {
      return res.status(400).json({ error: 'Customer not found. Create the customer first using POST /customers before placing an order.' });
    }

    OrderModel.createOrder(customer_id, subject, region, order_date, amountValue, status, (err, result) => {
      if (err) {
        console.error('Error creating order:', err);

        if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_NO_REFERENCED_ROW') {
          return res.status(400).json({ error: 'Customer not found. Create the customer first using POST /customers before placing an order.' });
        }

        if (err.code === 'ER_BAD_NULL_ERROR') {
          return res.status(400).json({ error: 'A required order field is missing or null.' });
        }

        return res.status(500).json({ error: 'Database error' });
      }

      res.status(201).json({ order_id: result.insertId, customer_id, subject, region, order_date, amount: amountValue, status: status || 'Pending' });
    });
  });
});

// GET /orders/:order_id - Get single order
router.get('/orders/:order_id', (req, res) => {
  OrderModel.getOrderById(req.params.order_id, (err, result) => {
    if (err) {
      console.error("Error fetching order:", err);
      return res.status(500).json({ error: "Database error" });
    }

    if (result.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json(result[0]);
  });
});

// GET /orders - Get all orders (with optional customer_id filter)
router.get('/orders', (req, res) => {
  const { customer_id } = req.query;

  if (customer_id) {
    OrderModel.getOrdersByCustomerId(customer_id, (err, result) => {
      if (err) {
        console.error("Error fetching orders:", err);
        return res.status(500).json({ error: "Database error" });
      }

      res.json(result);
    });
  } else {
    OrderModel.getAllOrders((err, result) => {
      if (err) {
        console.error("Error fetching orders:", err);
        return res.status(500).json({ error: "Database error" });
      }

      res.json(result);
    });
  }
});

// ✅ PUT /orders/:order_id - Full update (replace entire order)
router.put('/orders/:order_id', (req, res) => {
  const order_id = req.params.order_id;
  const { subject, region, order_date, amount, status } = req.body;

  // Validate required fields
  if (!subject && !region && !order_date && !amount && !status) {
    return res.status(400).json({ error: "At least one field to update is required" });
  }

  // Validate date if provided
  if (order_date) {
    const orderDate = new Date(order_date);
    if (Number.isNaN(orderDate.getTime())) {
      return res.status(400).json({ error: "order_date must be a valid date in YYYY-MM-DD format." });
    }
  }

  // Validate amount if provided
  if (amount !== undefined) {
    const amountValue = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (!Number.isFinite(amountValue)) {
      return res.status(400).json({ error: "amount must be a numeric value." });
    }
    req.body.amount = amountValue;
  }

  // Check if order exists first
  OrderModel.getOrderById(order_id, (err, orderResult) => {
    if (err) {
      console.error("Error checking order:", err);
      return res.status(500).json({ error: "Database error" });
    }

    if (orderResult.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Update the order
    OrderModel.updateOrderFields(order_id, req.body, (err, result) => {
      if (err) {
        console.error("Error updating order:", err);
        return res.status(500).json({ error: "Database error" });
      }

      // Fetch and return updated order
      OrderModel.getOrderById(order_id, (err, updatedOrder) => {
        if (err) {
          return res.status(500).json({ error: "Database error" });
        }
        res.json({ message: "Order updated successfully", order: updatedOrder[0] });
      });
    });
  });
});

// ✅ PATCH /orders/:order_id - Partial update (update specific fields)
router.patch('/orders/:order_id', (req, res) => {
  const order_id = req.params.order_id;
  const updates = req.body;

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: "No fields to update" });
  }

  // Validate date if provided
  if (updates.order_date) {
    const orderDate = new Date(updates.order_date);
    if (Number.isNaN(orderDate.getTime())) {
      return res.status(400).json({ error: "order_date must be a valid date in YYYY-MM-DD format." });
    }
  }

  // Validate amount if provided
  if (updates.amount !== undefined) {
    const amountValue = typeof updates.amount === 'string' ? parseFloat(updates.amount) : updates.amount;
    if (!Number.isFinite(amountValue)) {
      return res.status(400).json({ error: "amount must be a numeric value." });
    }
    updates.amount = amountValue;
  }

  // Check if order exists
  OrderModel.getOrderById(order_id, (err, orderResult) => {
    if (err) {
      console.error("Error checking order:", err);
      return res.status(500).json({ error: "Database error" });
    }

    if (orderResult.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Update the order
    OrderModel.updateOrderFields(order_id, updates, (err, result) => {
      if (err) {
        console.error("Error updating order:", err);
        return res.status(500).json({ error: "Database error" });
      }

      // Fetch and return updated order
      OrderModel.getOrderById(order_id, (err, updatedOrder) => {
        if (err) {
          return res.status(500).json({ error: "Database error" });
        }
        res.json({ message: "Order updated successfully", order: updatedOrder[0] });
      });
    });
  });
});

// ✅ DELETE /orders/:order_id - Delete order
router.delete('/orders/:order_id', (req, res) => {
  const order_id = req.params.order_id;

  // Optional: Check if order exists first
  OrderModel.getOrderById(order_id, (err, orderResult) => {
    if (err) {
      console.error("Error checking order:", err);
      return res.status(500).json({ error: "Database error" });
    }

    if (orderResult.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Delete the order
    OrderModel.deleteOrder(order_id, (err, result) => {
      if (err) {
        console.error("Error deleting order:", err);
        
        // Handle foreign key constraints if any
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
          return res.status(400).json({ error: "Cannot delete order because it has related records" });
        }
        
        return res.status(500).json({ error: "Database error" });
      }

      res.json({ 
        message: "Order deleted successfully", 
        order_id: order_id,
        affected_rows: result.affectedRows 
      });
    });
  });
});

// ✅ Soft delete alternative - PATCH /orders/:order_id/soft-delete
router.patch('/orders/:order_id/soft-delete', (req, res) => {
  const order_id = req.params.order_id;

  OrderModel.getOrderById(order_id, (err, orderResult) => {
    if (err) {
      console.error("Error checking order:", err);
      return res.status(500).json({ error: "Database error" });
    }

    if (orderResult.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    OrderModel.softDeleteOrder(order_id, (err, result) => {
      if (err) {
        console.error("Error soft deleting order:", err);
        return res.status(500).json({ error: "Database error" });
      }

      res.json({ 
        message: "Order status updated to 'Deleted'", 
        order_id: order_id 
      });
    });
  });
});

module.exports = router;