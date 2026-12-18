const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/studentGroupController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// ⚠️ قبل از /:id
router.get('/group/:courseId/:semesterId/:groupName',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  ctrl.getGroupMembers
);

router.get('/course/:courseId/:semesterId',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  ctrl.getGroupsByCourse
);

router.get('/',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  ctrl.getAll
);

router.get('/:id',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  ctrl.getOne
);

router.post('/',
  authorize('admin', 'principal', 'vice_principal', 'teacher'),
  ctrl.create
);

router.put('/:id',
  authorize('admin', 'principal', 'vice_principal', 'teacher'),
  ctrl.update
);

router.delete('/:id',
  authorize('admin', 'principal', 'vice_principal'),
  ctrl.deleteRecord
);

module.exports = router;