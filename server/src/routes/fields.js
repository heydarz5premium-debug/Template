const express = require('express');
const router = express.Router();
const fieldController = require('../controllers/fieldController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  fieldController.getAllFields
);

// ⚠️ این routeها باید قبل از /:id باشند
router.get('/branches',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  fieldController.getBranches
);

router.get('/groups',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  fieldController.getGroups
);

router.post('/bulk',
  authorize('admin', 'principal', 'vice_principal'),
  fieldController.bulkCreateFields
);

router.get('/:id',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  fieldController.getField
);

router.post('/',
  authorize('admin', 'principal', 'vice_principal'),
  fieldController.createField
);

router.put('/:id',
  authorize('admin', 'principal', 'vice_principal'),
  fieldController.updateField
);

router.delete('/:id',
  authorize('admin', 'principal'),
  fieldController.deleteField
);

module.exports = router;