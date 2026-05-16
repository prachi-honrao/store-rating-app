const express = require('express');
const { auth, role } = require('../middleware/auth');
const { getDashboard, getUsers, getUserById, createUser, getStores, createStore } = require('../controllers/adminController');
const r = express.Router();

r.use(auth, role('admin'));

r.get('/dashboard', getDashboard);
r.get('/users', getUsers);
r.get('/users/:id', getUserById);
r.post('/users', createUser);
r.get('/stores', getStores);
r.post('/stores', createStore);

module.exports = r;
