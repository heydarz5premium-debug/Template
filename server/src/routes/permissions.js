const express = require('express');
const router = express.Router();
const permissionController = require('../controllers/permissionController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// همه read-only
router.get('/', authorize('admin', 'principal'), permissionController.getAllPermissions);
router.get('/by-category', authorize('admin', 'principal'), permissionController.getPermissionsByCategory);
router.get('/categories', authorize('admin', 'principal'), permissionController.getCategories);
router.get('/:id', authorize('admin', 'principal'), permissionController.getPermission);

module.exports = router;