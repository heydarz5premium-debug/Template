const express = require('express');
const router = express.Router();
const floorController = require('../controllers/floorController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  floorController.getAllFloors
);

router.get('/:id',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  floorController.getFloor
);

router.post('/',
  authorize('admin', 'principal', 'vice_principal'),
  floorController.createFloor
);

router.put('/:id',
  authorize('admin', 'principal', 'vice_principal'),
  floorController.updateFloor
);

router.delete('/:id',
  authorize('admin', 'principal'),
  floorController.deleteFloor
);

module.exports = router;