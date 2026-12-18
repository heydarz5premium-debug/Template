const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', courseController.getAllCourses);
router.get('/:id', courseController.getCourse);

router.post('/', 
  authorize('admin', 'principal'),
  courseController.createCourse
);

router.put('/:id', 
  authorize('admin', 'principal'),
  courseController.updateCourse
);

router.delete('/:id', 
  authorize('admin'),
  courseController.deleteCourse
);

module.exports = router;
