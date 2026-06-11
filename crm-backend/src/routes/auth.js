const express = require('express');
const router = express.Router();
const { register, login, getCurrentUser, forgotPassword, resetPassword } = require('../controllers/auth');
const { protect } = require('../middlewares/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getCurrentUser);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

module.exports = router;
