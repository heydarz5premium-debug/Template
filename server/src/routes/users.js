const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// ساخت کاربر جدید (فقط admin)
router.post('/',
  authorize('admin'),
  userController.createUser
);

// لیست و جزئیات
router.get('/',
  authorize('admin', 'principal'),
  userController.getAllUsers
);

router.get('/:id',
  authorize('admin', 'principal'),
  userController.getUser
);

// به‌روزرسانی پایه
router.put('/:id',
  authorize('admin', 'principal'),
  userController.updateUser
);

// تنظیم نقش‌ها (فقط admin)
router.put('/:id/roles',
  authorize('admin'),
  userController.updateRoles
);

// فعال/غیرفعال (فقط admin)
router.put('/:id/status',
  authorize('admin'),
  userController.updateStatus
);

// پروفایل ولی
router.post('/:id/parent-profile',
  authorize('admin', 'principal'),
  userController.createParentProfile
);

router.put('/:id/parent-profile',
  authorize('admin', 'principal'),
  userController.updateParentProfile
);

// اتصال فرزندان
router.post('/:id/parent-children',
  authorize('admin', 'principal'),
  userController.linkChild
);

router.delete('/:id/parent-children/:studentId',
  authorize('admin', 'principal'),
  userController.unlinkChild
);

// حذف (فقط admin)
router.delete('/:id',
  authorize('admin'),
  userController.deleteUser
);

// ساخت پروفایل‌های گمشده (فقط admin)
router.post('/sync-profiles',
  authorize('admin'),
  userController.syncUserProfiles
);

module.exports = router;