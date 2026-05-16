const express = require('express');
const { auth, role } = require('../middleware/auth');
const { getStores, submitRating } = require('../controllers/storeController');
const { getOwnerDashboard } = require('../controllers/ownerController');
const r = express.Router();

// Normal user: browse stores and rate
r.get('/', auth, role('user'), getStores);
r.post('/:id/rating', auth, role('user'), submitRating);

// Store owner dashboard
r.get('/owner/dashboard', auth, role('store_owner'), getOwnerDashboard);

module.exports = r;
