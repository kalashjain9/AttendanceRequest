const router = require('express').Router();
const {
  getTimetable, getLecturesForDates, addTimetableEntry,
  addBulkTimetable, updateTimetableEntry, deleteTimetableEntry,
  replaceTimetable, uploadTimetableCSV,
} = require('../controllers/timetableController');
const { protect, authorize } = require('../middleware/auth');
const { uploadCSV } = require('../middleware/upload');

router.use(protect);

router.get('/', getTimetable);
router.post('/lectures', getLecturesForDates);
router.post('/', authorize('ADMIN'), addTimetableEntry);
router.post('/bulk', authorize('ADMIN'), addBulkTimetable);
router.put('/:id', authorize('ADMIN'), updateTimetableEntry);
router.delete('/:id', authorize('ADMIN'), deleteTimetableEntry);
router.post('/replace', authorize('ADMIN'), replaceTimetable);
router.post('/upload-csv', authorize('ADMIN'), uploadCSV.single('file'), uploadTimetableCSV);

module.exports = router;
