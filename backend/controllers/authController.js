const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

// Validation helpers
const validateName    = v => v && v.length >= 20 && v.length <= 60;
const validateAddress = v => !v || v.length <= 400;
const validateEmail   = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const validatePassword = v => /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/.test(v);

const makeToken = (user) =>
  jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// POST /api/auth/register  (Normal User only)
const register = async (req, res) => {
  try {
    const { name, email, address, password } = req.body;

    if (!validateName(name))
      return res.status(400).json({ success: false, message: 'Name must be 20–60 characters' });
    if (!validateEmail(email))
      return res.status(400).json({ success: false, message: 'Invalid email format' });
    if (!validateAddress(address))
      return res.status(400).json({ success: false, message: 'Address must be max 400 characters' });
    if (!validatePassword(password))
      return res.status(400).json({ success: false, message: 'Password must be 8–16 chars and include at least one uppercase letter and one special character' });

    const [exists] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (exists.length) return res.status(409).json({ success: false, message: 'Email already registered' });

    const hash = await bcrypt.hash(password, 10);
    const [r] = await pool.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hash, address || null, 'user']
    );
    const [rows] = await pool.query('SELECT id, name, email, address, role FROM users WHERE id = ?', [r.insertId]);
    const token = makeToken(rows[0]);
    res.status(201).json({ success: true, token, user: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password required' });

    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (!rows.length || !(await bcrypt.compare(password, rows[0].password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const { password: _, ...user } = rows[0];
    const token = makeToken(user);
    res.json({ success: true, token, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/auth/me
const me = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, address, role FROM users WHERE id = ?', [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user: rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/auth/password  (any logged-in user)
const updatePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!validatePassword(newPassword))
      return res.status(400).json({ success: false, message: 'New password must be 8–16 chars with at least one uppercase letter and one special character' });

    const [rows] = await pool.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'User not found' });

    const match = await bcrypt.compare(oldPassword, rows[0].password);
    if (!match) return res.status(400).json({ success: false, message: 'Current password is incorrect' });

    const hash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hash, req.user.id]);
    res.json({ success: true, message: 'Password updated successfully' });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { register, login, me, updatePassword };
