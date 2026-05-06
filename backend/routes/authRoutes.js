const router = require('express').Router();
const { login, register, changePassword, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { uploadProof } = require('../middleware/upload');

router.post('/login', login);
router.post('/register', uploadProof.single('proofIdCard'), register);
router.post('/change-password', protect, changePassword);
router.get('/me', protect, getMe);

module.exports = router;
