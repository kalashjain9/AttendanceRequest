const router = require('express').Router();
const {
  getUsers, createUser, updateUser, deleteUser,
  resetPassword, bulkUploadStudents, getFaculty, approveUser, rejectUser,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const { uploadCSV } = require('../middleware/upload');

router.use(protect);

router.get('/', authorize('ADMIN', 'HOD'), getUsers);
router.get('/faculty', authorize('ADMIN', 'HOD'), getFaculty);
router.post('/', authorize('ADMIN'), createUser);
router.put('/:id', authorize('ADMIN'), updateUser);
router.patch('/:id/approve', authorize('ADMIN'), approveUser);
router.patch('/:id/reject', authorize('ADMIN'), rejectUser);
router.delete('/:id', authorize('ADMIN'), deleteUser);
router.post('/:id/reset-password', authorize('ADMIN'), resetPassword);
router.post('/bulk-upload', authorize('ADMIN'), uploadCSV.single('file'), bulkUploadStudents);

module.exports = router;
