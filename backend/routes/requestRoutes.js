const router = require('express').Router();
const {
  createRequest, getRequests, getRequest,
  coordinatorAction, hodAction,
} = require('../controllers/requestController');
const { generateAttendanceRequestPDF } = require('../utils/pdfGenerator');
const AttendanceRequest = require('../models/AttendanceRequest');
const User = require('../models/User');
const { protect, authorize, checkPasswordChange } = require('../middleware/auth');
const { uploadProof } = require('../middleware/upload');

router.use(protect);
router.use(checkPasswordChange);

router.get('/', getRequests);
router.get('/:id', getRequest);
router.post('/', uploadProof.single('proof'), createRequest);
router.put('/:id/coordinator-action', authorize('FACULTY_COORDINATOR', 'ADMIN'), coordinatorAction);
router.put('/:id/hod-action', authorize('HOD', 'ADMIN'), hodAction);

// PDF download
router.get('/:id/pdf', async (req, res) => {
  try {
    const request = await AttendanceRequest.findByPk(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    const studentInfo = await User.findByPk(request.studentId, {
      attributes: ['id', 'name', 'email', 'sapId', 'rollNo', 'year', 'division', 'batch'],
    });
    const pdfBuffer = await generateAttendanceRequestPDF(request, studentInfo);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Attendance_Request_${request.requestNo}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ message: 'PDF generation failed', error: error.message });
  }
});

module.exports = router;
