const express = require('express');
const router = express.Router();
const settingController = require('../controllers/settingController');
const { authenticate, authorize } = require('../middleware/auth');

// GET endpoints عمومی هستند (برای صفحه لاگین و...)
router.get('/', settingController.getAllSettings);
router.get('/:key', settingController.getSetting);

// PUT endpoints نیاز به احراز هویت دارند
router.use(authenticate);

router.put('/', 
  authorize('admin', 'principal'),
  settingController.updateSettings
);

router.put('/:key', 
  authorize('admin', 'principal'),
  settingController.updateSetting
);

module.exports = router;
