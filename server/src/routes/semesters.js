const express = require('express');
const router = express.Router();
const semesterController = require('../controllers/semesterController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// ⚠️ ترتیب مهم: /active قبل از /:id
router.get('/active',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  semesterController.getActiveSemester
);

router.get('/',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  semesterController.getAllSemesters
);

router.get('/:id',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  semesterController.getSemester
);

router.post('/',
  authorize('admin', 'principal', 'vice_principal'),
  semesterController.createSemester
);

router.put('/:id',
  authorize('admin', 'principal', 'vice_principal'),
  semesterController.updateSemester
);

router.delete('/:id',
  authorize('admin', 'principal'),
  semesterController.deleteSemester
);

module.exports = router;