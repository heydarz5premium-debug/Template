const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/classRepresentativeController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// ⚠️ قبل از /:id
router.get('/current',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  ctrl.getCurrent
);

router.get('/student/:studentId',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  ctrl.getStudentHistory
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
  authorize('admin', 'principal', 'vice_principal'),
  ctrl.appoint
);

router.put('/:id/terminate',
  authorize('admin', 'principal', 'vice_principal'),
  ctrl.terminate
);

router.put('/:id',
  authorize('admin', 'principal', 'vice_principal'),
  ctrl.update
);

router.delete('/:id',
  authorize('admin', 'principal'),
  ctrl.deleteRecord
);

module.exports = router;