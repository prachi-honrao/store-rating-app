const { pool } = require('../config/db');

// GET /api/owner/dashboard
const getOwnerDashboard = async (req, res) => {
  try {
    const ownerId = req.user.id;

    const [stores] = await pool.query('SELECT id, name FROM stores WHERE owner_id = ?', [ownerId]);
    if (!stores.length)
      return res.json({ success: true, data: { stores: [], avgRating: null, raters: [] } });

    const storeIds = stores.map(s => s.id);
    const placeholders = storeIds.map(() => '?').join(',');

    const [[{ avgRating }]] = await pool.query(
      `SELECT ROUND(AVG(rating), 2) AS avgRating FROM ratings WHERE store_id IN (${placeholders})`,
      storeIds
    );

    const [raters] = await pool.query(
      `SELECT u.name, u.email, r.rating, r.updated_at, s.name AS store_name
       FROM ratings r
       JOIN users u ON r.user_id = u.id
       JOIN stores s ON r.store_id = s.id
       WHERE r.store_id IN (${placeholders})
       ORDER BY r.updated_at DESC`,
      storeIds
    );

    res.json({ success: true, data: { stores, avgRating, raters } });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getOwnerDashboard };
