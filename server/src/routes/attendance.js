const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// ⚠️ قبل از /:id
router.get('/stats', attendanceController.getAttendanceStats);
router.get('/student/:studentId', attendanceController.getStudentAttendance);
router.get('/by-date', attendanceController.getDailyAttendance); // ⭐ جدید

router.get('/', attendanceController.getAllAttendance);
router.get('/:id', attendanceController.getAttendance);

router.post('/',
  authorize('admin', 'principal', 'vice_principal', 'teacher'),
  attendanceController.createAttendance
);

router.post('/bulk',
  authorize('admin', 'principal', 'vice_principal', 'teacher'),
  attendanceController.bulkCreateAttendance
);

router.put('/:id',
  authorize('admin', 'principal', 'vice_principal', 'teacher'),
  attendanceController.updateAttendance
);

router.delete('/:id',
  authorize('admin', 'principal'),
  attendanceController.deleteAttendance
);

module.exports = router;