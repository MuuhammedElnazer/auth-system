const express = require('express');
const { authenticateToken, authorizeRole } = require('../middleware');

const router = express.Router();

router.get('/profile', authenticateToken, authorizeRole('User'), (req, res) => {
  res.send("User Profile");
});

router.get('/admin', authenticateToken, authorizeRole('Admin'), (req, res) => {
  res.send("Admin Page");
});

router.get('/manager', authenticateToken, authorizeRole('Manager'), (req, res) => {
  res.send("Manager Page");
});

module.exports = router;