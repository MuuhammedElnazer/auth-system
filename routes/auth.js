const express = require('express');
const bcrypt = require('bcrypt');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { SECRET } = require('../middleware');

const router = express.Router();

router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;

  const hashed = await bcrypt.hash(password, 10);
  const secret = speakeasy.generateSecret({ length: 20 });

  db.run(
    "INSERT INTO users (name, email, password, role, secret) VALUES (?, ?, ?, ?, ?)",
    [name, email, hashed, role, secret.base32],
    function (err) {
      if (err) return res.send(err);

      QRCode.toDataURL(secret.otpauth_url, (err, data_url) => {
        res.json({ qr: data_url });
      });
    }
  );
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;

  db.get("SELECT * FROM users WHERE email = ?", [email], async (err, user) => {
    if (!user) return res.send("User not found");

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.send("Wrong password");

    res.json({ userId: user.id });
  });
});

router.post('/verify-2fa', (req, res) => {
  const { userId, token } = req.body;

  db.get("SELECT * FROM users WHERE id = ?", [userId], (err, user) => {
    const verified = speakeasy.totp({
      secret: user.secret,
      encoding: 'base32',
      token
    });

    if (!verified) return res.send("Invalid 2FA");

    const jwtToken = jwt.sign(
      { id: user.id, role: user.role },
      SECRET
    );

    res.json({ token: jwtToken });
  });
});

module.exports = router;