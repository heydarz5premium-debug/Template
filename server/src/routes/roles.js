const express = require('express');
const router = express.Router();
const roleController = require('../controllers/roleController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// مشاهده: admin + principal
router.get('/', authorize('admin', 'principal'), roleController.getAllRoles);
router.get('/:id', authorize('admin', 'principal'), roleController.getRole);

// تغییرات: فقط admin
router.post('/', authorize('admin'), roleController.createRole);
router.put('/:id', authorize('admin'), roleController.updateRole);
router.delete('/:id', authorize('admin'), roleController.deleteRole);

module.exports = router;