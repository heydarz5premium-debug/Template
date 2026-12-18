const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/userRoleController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// مشاهده: admin + principal
router.get('/', authorize('admin', 'principal'), ctrl.getAllUserRoles);
router.get('/by-user/:userId', authorize('admin', 'principal'), ctrl.getByUser);
router.get('/by-subrole/:subRoleId', authorize('admin', 'principal'), ctrl.getBySubRole);
router.get('/:id', authorize('admin', 'principal'), ctrl.getOne);

// ایجاد / ویرایش / غیرفعال‌سازی: admin + principal
router.post('/', authorize('admin', 'principal'), ctrl.createUserRole);
router.put('/:id', authorize('admin', 'principal'), ctrl.updateUserRole);
router.put('/:id/deactivate', authorize('admin', 'principal'), ctrl.deactivateUserRole);

// حذف: فقط admin
router.delete('/:id', authorize('admin'), ctrl.deleteUserRole);

module.exports = router;