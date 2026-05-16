const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

const validateName     = v => v && v.length >= 20 && v.length <= 60;
const validateAddress  = v => !v || v.length <= 400;
const validateEmail    = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const validatePassword = v => /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/.test(v);

// GET /api/admin/dashboard
const getDashboard = async (req, res) => {
  try {
    const [[{ userCount }]] = await pool.query("SELECT COUNT(*) AS userCount FROM users WHERE role != 'admin'");
    const [[{ storeCount }]] = await pool.query('SELECT COUNT(*) AS storeCount FROM stores');
    const [[{ ratingCount }]] = await pool.query('SELECT COUNT(*) AS ratingCount FROM ratings');
    res.json({ success: true, data: { userCount, storeCount, ratingCount } });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/admin/users?sort=name&order=asc&search=
const getUsers = async (req, res) => {
  try {
    const { sort = 'name', order = 'asc', search = '' } = req.query;
    const allowed = ['name', 'email', 'address', 'role'];
    const col = allowed.includes(sort) ? sort : 'name';
    const dir = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    let q = 'SELECT id, name, email, address, role, created_at FROM users WHERE 1=1';
    const params = [];
    if (search) {
      q += ' AND (name LIKE ? OR email LIKE ? OR address LIKE ? OR role LIKE ?)';
      params.push(...Array(4).fill(`%${search}%`));
    }
    q += ` ORDER BY ${col} ${dir}`;
    const [rows] = await pool.query(q, params);
    res.json({ success: true, data: rows });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/admin/users/:id
const getUserById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role,
        (SELECT AVG(r.rating) FROM ratings r
         JOIN stores s ON r.store_id = s.id
         WHERE s.owner_id = u.id) AS avg_store_rating
       FROM users u WHERE u.id = ?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/admin/users
const createUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;
    if (!validateName(name))
      return res.status(400).json({ success: false, message: 'Name must be 20–60 characters' });
    if (!validateEmail(email))
      return res.status(400).json({ success: false, message: 'Invalid email' });
    if (!validateAddress(address))
      return res.status(400).json({ success: false, message: 'Address max 400 characters' });
    if (!validatePassword(password))
      return res.status(400).json({ success: false, message: 'Password must be 8–16 chars with uppercase and special character' });
    if (!['admin', 'user', 'store_owner'].includes(role))
      return res.status(400).json({ success: false, message: 'Invalid role' });

    const [exists] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (exists.length) return res.status(409).json({ success: false, message: 'Email already registered' });

    const hash = await bcrypt.hash(password, 10);
    const [r] = await pool.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hash, address || null, role]
    );
    const [rows] = await pool.query('SELECT id, name, email, address, role FROM users WHERE id = ?', [r.insertId]);
    res.status(201).json({ success: true, data: rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/admin/stores?sort=name&order=asc&search=
const getStores = async (req, res) => {
  try {
    const { sort = 'name', order = 'asc', search = '' } = req.query;
    const allowed = ['name', 'email', 'address', 'avg_rating'];
    const col = allowed.includes(sort) ? sort : 'name';
    const dir = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    let q = `
      SELECT s.id, s.name, s.email, s.address,
             ROUND(AVG(r.rating), 1) AS avg_rating,
             COUNT(r.id) AS rating_count
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE 1=1
    `;
    const params = [];
    if (search) {
      q += ' AND (s.name LIKE ? OR s.email LIKE ? OR s.address LIKE ?)';
      params.push(...Array(3).fill(`%${search}%`));
    }
    q += ` GROUP BY s.id ORDER BY ${col} ${dir}`;
    const [rows] = await pool.query(q, params);
    res.json({ success: true, data: rows });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/admin/stores
const createStore = async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;
    if (!validateName(name))
      return res.status(400).json({ success: false, message: 'Store name must be 20–60 characters' });
    if (!validateEmail(email))
      return res.status(400).json({ success: false, message: 'Invalid email' });
    if (!validateAddress(address))
      return res.status(400).json({ success: false, message: 'Address max 400 characters' });

    const [exists] = await pool.query('SELECT id FROM stores WHERE email = ?', [email]);
    if (exists.length) return res.status(409).json({ success: false, message: 'Store email already exists' });

    const [r] = await pool.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [name, email, address || null, owner_id || null]
    );
    const [rows] = await pool.query('SELECT * FROM stores WHERE id = ?', [r.insertId]);
    res.status(201).json({ success: true, data: rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getDashboard, getUsers, getUserById, createUser, getStores, createStore };
