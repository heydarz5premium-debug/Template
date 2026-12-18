const express = require('express');
const router = express.Router();
const locationController = require('../controllers/locationController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  locationController.getAllLocations
);

router.get('/:id',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  locationController.getLocation
);

router.post('/',
  authorize('admin', 'principal', 'vice_principal'),
  locationController.createLocation
);

router.put('/:id',
  authorize('admin', 'principal', 'vice_principal'),
  locationController.updateLocation
);

router.delete('/:id',
  authorize('admin', 'principal'),
  locationController.deleteLocation
);

module.exports = router;