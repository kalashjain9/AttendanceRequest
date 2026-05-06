const router = require('express').Router();
const { getEventTypes, createEventType, deleteEventType } = require('../controllers/eventTypeController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getEventTypes);
router.post('/', authorize('ADMIN'), createEventType);
router.delete('/:id', authorize('ADMIN'), deleteEventType);

module.exports = router;
