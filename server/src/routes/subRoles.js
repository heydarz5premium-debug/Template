const express = require('express');
const router = express.Router();
const subRoleController = require('../controllers/subRoleController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// مشاهده: admin + principal
router.get('/', authorize('admin', 'principal'), subRoleController.getAllSubRoles);
router.get('/by-role/:roleId', authorize('admin', 'principal'), subRoleController.getSubRolesByRole);
router.get('/:id', authorize('admin', 'principal'), subRoleController.getSubRole);

// بررسی (بدون ذخیره): admin + principal
router.post('/check-permissions', authorize('admin', 'principal'), subRoleController.checkPermissions);

// ایجاد / ویرایش: admin + principal
router.post('/', authorize('admin', 'principal'), subRoleController.createSubRole);
router.put('/:id', authorize('admin', 'principal'), subRoleController.updateSubRole);

// حذف: فقط admin
router.delete('/:id', authorize('admin'), subRoleController.deleteSubRole);

module.exports = router;