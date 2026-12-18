const express = require('express');
const router = express.Router();
const workshopController = require('../controllers/workshopController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', workshopController.getAllWorkshops);
router.get('/:id', workshopController.getWorkshop);

router.post('/', 
  authorize('admin', 'principal'),
  workshopController.createWorkshop
);

router.put('/:id', 
  authorize('admin', 'principal'),
  workshopController.updateWorkshop
);

router.delete('/:id', 
  authorize('admin'),
  workshopController.deleteWorkshop
);

module.exports = router;
