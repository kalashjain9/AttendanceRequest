const router = require('express').Router();
const { getDashboardAnalytics } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/dashboard', authorize('ADMIN', 'HOD', 'FACULTY_COORDINATOR'), getDashboardAnalytics);

module.exports = router;
