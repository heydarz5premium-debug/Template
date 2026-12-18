const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/disciplinaryController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', authorize('admin', 'principal', 'vice_principal', 'teacher'), ctrl.getAllRecords);
router.get('/:id', authorize('admin', 'principal', 'vice_principal', 'teacher'), ctrl.getRecord);

router.post('/', authorize('admin', 'principal', 'vice_principal', 'teacher'), ctrl.createRecord);

router.put('/:id', authorize('admin', 'principal', 'vice_principal'), ctrl.updateRecord);

router.put('/:id/notify-vice-principal',
  authorize('admin', 'principal', 'vice_principal'),
  ctrl.notifyVicePrincipal
);

router.put('/:id/notify-parent',
  authorize('admin', 'principal', 'vice_principal', 'teacher'),
  ctrl.notifyParent
);

router.delete('/:id', authorize('admin', 'principal'), ctrl.deleteRecord);

module.exports = router;