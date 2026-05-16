const express = require('express');
const { register, login, me, updatePassword } = require('../controllers/authController');
const { auth, role } = require('../middleware/auth');
const r = express.Router();

r.post('/register', register);
r.post('/login', login);
r.get('/me', auth, me);
r.put('/password', auth, updatePassword);

module.exports = r;
