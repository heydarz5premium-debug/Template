const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// ============ کوئری‌های خاص (⚠️ قبل از /:id) ============
router.get('/class/:fieldId/:gradeLevel',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  scheduleController.getClassSchedule
);

router.get('/teacher/:teacherId',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  scheduleController.getTeacherSchedule
);

router.get('/location/:locationId',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  scheduleController.getLocationSchedule
);

router.get('/day/:dayOfWeek',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  scheduleController.getDaySchedule
);

router.get('/for-date',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  scheduleController.getSchedulesForDate
);

router.post('/check-conflict',
  authorize('admin', 'principal', 'vice_principal'),
  scheduleController.checkConflict
);

// ============ CRUD عمومی ============
router.get('/',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  scheduleController.getAllSchedules
);

router.get('/:id',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  scheduleController.getSchedule
);

router.post('/',
  authorize('admin', 'principal', 'vice_principal'),
  scheduleController.createSchedule
);

router.put('/:id',
  authorize('admin', 'principal', 'vice_principal'),
  scheduleController.updateSchedule
);

router.delete('/:id',
  authorize('admin', 'principal'),
  scheduleController.deleteSchedule
);

module.exports = router;