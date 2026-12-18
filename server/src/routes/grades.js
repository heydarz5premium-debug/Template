const express = require('express');
const router = express.Router();
const gradeController = require('../controllers/gradeController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// ⚠️ قبل از /:id
router.get('/stats', gradeController.getGradeStats);
router.get('/student/:studentId', gradeController.getStudentGrades);
router.get('/course/:courseId', gradeController.getCourseGrades);

router.get('/', gradeController.getAllGrades);
router.get('/:id', gradeController.getGrade);

router.post('/',
  authorize('admin', 'principal', 'vice_principal', 'teacher'),
  gradeController.createGrade
);

router.post('/bulk',
  authorize('admin', 'principal', 'vice_principal', 'teacher'),
  gradeController.bulkCreateGrades
);

router.put('/:id',
  authorize('admin', 'principal', 'vice_principal', 'teacher'),
  gradeController.updateGrade
);

router.delete('/:id',
  authorize('admin', 'principal'),
  gradeController.deleteGrade
);

module.exports = router;