const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', 
  authorize('admin', 'principal', 'vice_principal', 'teacher'),
  studentController.getAllStudents
);

router.get('/my-students', 
  authorize('teacher'),
  studentController.getMyStudents
);

router.get('/:id', studentController.getStudent);

router.post('/', 
  authorize('admin', 'principal', 'vice_principal'),
  studentController.createStudent
);

router.put('/:id', 
  authorize('admin', 'principal', 'vice_principal'),
  studentController.updateStudent
);

router.delete('/:id', 
  authorize('admin', 'principal'),
  studentController.deleteStudent
);

module.exports = router;
