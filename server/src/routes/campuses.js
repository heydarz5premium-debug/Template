const express = require('express');
const router = express.Router();
const campusController = require('../controllers/campusController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  campusController.getAllCampuses
);

router.get('/:id',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  campusController.getCampus
);

router.post('/',
  authorize('admin', 'principal', 'vice_principal'),
  campusController.createCampus
);

router.put('/:id',
  authorize('admin', 'principal', 'vice_principal'),
  campusController.updateCampus
);

router.delete('/:id',
  authorize('admin', 'principal'),
  campusController.deleteCampus
);

module.exports = router;