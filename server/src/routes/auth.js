const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  loginSchema,
  registerSchema,
  changePasswordSchema,
  selectRoleSchema,
  switchRoleSchema,
} = require('../validators/authValidator');

// عمومی
router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/select-role', validate(selectRoleSchema), authController.selectRole); // ⭐ جدید
router.post('/refresh', authController.refreshToken);
router.post('/logout', authController.logout);

// نیازمند احراز هویت
router.post('/switch-role', authenticate, validate(switchRoleSchema), authController.switchRole); // ⭐ جدید
router.get('/me', authenticate, authController.getMe);
router.put('/change-password', authenticate, validate(changePasswordSchema), authController.changePassword);

module.exports = router;