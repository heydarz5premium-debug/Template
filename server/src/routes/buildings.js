const express = require('express');
const router = express.Router();
const buildingController = require('../controllers/buildingController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  buildingController.getAllBuildings
);

router.get('/:id',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  buildingController.getBuilding
);

router.post('/',
  authorize('admin', 'principal', 'vice_principal'),
  buildingController.createBuilding
);

router.put('/:id',
  authorize('admin', 'principal', 'vice_principal'),
  buildingController.updateBuilding
);

router.delete('/:id',
  authorize('admin', 'principal'),
  buildingController.deleteBuilding
);

module.exports = router;