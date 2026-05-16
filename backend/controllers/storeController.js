const { pool } = require('../config/db');

// GET /api/stores?search=&sort=name&order=asc
const getStores = async (req, res) => {
  try {
    const { search = '', sort = 'name', order = 'asc' } = req.query;
    const userId = req.user.id;
    const allowed = ['name', 'address', 'avg_rating'];
    const col = allowed.includes(sort) ? sort : 'name';
    const dir = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    let q = `
      SELECT s.id, s.name, s.address,
             ROUND(AVG(r.rating), 1) AS avg_rating,
             COUNT(r.id) AS rating_count,
             ur.rating AS my_rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      LEFT JOIN ratings ur ON s.id = ur.store_id AND ur.user_id = ?
      WHERE 1=1
    `;
    const params = [userId];

    if (search) {
      q += ' AND (s.name LIKE ? OR s.address LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    q += ` GROUP BY s.id, ur.rating ORDER BY ${col} ${dir}`;

    const [rows] = await pool.query(q, params);
    res.json({ success: true, data: rows });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/stores/:id/rating
const submitRating = async (req, res) => {
  try {
    const { rating } = req.body;
    const storeId = req.params.id;
    const userId = req.user.id;

    if (!rating || rating < 1 || rating > 5)
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });

    const [store] = await pool.query('SELECT id FROM stores WHERE id = ?', [storeId]);
    if (!store.length) return res.status(404).json({ success: false, message: 'Store not found' });

    await pool.query(
      'INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE rating = ?, updated_at = NOW()',
      [userId, storeId, rating, rating]
    );

    res.json({ success: true, message: 'Rating submitted successfully' });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getStores, submitRating };
