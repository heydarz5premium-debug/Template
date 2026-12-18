const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/gatePassController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// ⚠️ student/:studentId قبل از /:id
router.get('/student/:studentId',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  ctrl.getStudentGatePasses
);

router.get('/',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'parent'),
  ctrl.getAllGatePasses
);

router.get('/:id',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'parent'),
  ctrl.getGatePass
);

router.post('/',
  authorize('admin', 'principal', 'vice_principal', 'teacher'),
  ctrl.createGatePass
);

router.put('/:id',
  authorize('admin', 'principal', 'vice_principal'),
  ctrl.updateGatePass
);

router.delete('/:id',
  authorize('admin', 'principal'),
  ctrl.deleteGatePass
);

module.exports = router;