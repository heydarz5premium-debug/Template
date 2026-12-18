const jwt = require('jsonwebtoken');
const { User, UserRole, Role, SubRole } = require('../models');
const { hasAny, getAllPermissions } = require('../utils/permissionChecker');

const ACCESS_COOKIE_NAME = 'accessToken';

// ============ احراز هویت ============
const authenticate = async (req, res, next) => {
  try {
    // استخراج توکن
    let token = null;
    if (req.cookies && req.cookies[ACCESS_COOKIE_NAME]) {
      token = req.cookies[ACCESS_COOKIE_NAME];
    } else if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'دسترسی غیرمجاز - توکن احراز هویت ارسال نشده است',
        code: 'NO_TOKEN',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    const user = await User.findByPk(decoded.id, {
      include: [
        { model: require('../models').Student, as: 'studentProfile' },
        { model: require('../models').Teacher, as: 'teacherProfile' },
        {
          model: require('../models').ParentProfile,
          as: 'parentProfile',
          include: [
            {
              model: require('../models').Student,
              as: 'children',
              through: { attributes: [] },
            },
          ],
        },
      ],
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'کاربر یافت نشد یا غیرفعال است',
      });
    }

    // ============ تنظیم context احراز هویت ============
    req.user = user;
    req.activeRole = decoded.activeRole || user.role; // string (legacy)
    req.availableRoles = Array.isArray(decoded.availableRoles)
      ? decoded.availableRoles
      : user.getAllRoles();

    // ============ تلاش برای بارگذاری UserRole (اگر وجود دارد) ============
    try {
      const roleNameMap = {
        admin: 'admin',
        principal: 'principal',
        vice_principal: 'staff',
        teacher: 'staff',
        student: 'student',
        parent: 'parent',
      };
      const targetRoleName = roleNameMap[req.activeRole] || null;

      let userRole = null;

      // 1. جستجو با roleId (اگر JWT جدید باشد)
      if (decoded.activeRoleId) {
        userRole = await UserRole.findByPk(decoded.activeRoleId, {
          include: [
            { model: Role, as: 'role' },
            { model: SubRole, as: 'subRole' },
          ],
        });
      }

      // 2. جستجو بر اساس role.name (اگر JWT قدیمی باشد)
      if (!userRole && targetRoleName) {
        userRole = await UserRole.findOne({
          where: { userId: user.id, isActive: true },
          include: [
            { model: Role, as: 'role', where: { name: targetRoleName } },
            { model: SubRole, as: 'subRole' },
          ],
        });
      }

      if (userRole) {
        req.userRole = userRole;
        req.roleObj = userRole.role;
        req.subRole = userRole.subRole;
        req.permissions = getAllPermissions(userRole);
      } else {
        // fallback: از User.role استفاده کن، فقط Role.basePermissions
        if (targetRoleName) {
          const roleObj = await Role.findOne({ where: { name: targetRoleName } });
          req.roleObj = roleObj;
          req.subRole = null;
          req.permissions = roleObj?.basePermissions || [];
        } else {
          req.roleObj = null;
          req.subRole = null;
          req.permissions = [];
        }
      }
    } catch (e) {
      // اگر خطایی در بارگذاری RBAC بود، فقط لاگ کن و ادامه بده
      console.error('RBAC load error:', e.message);
      req.roleObj = null;
      req.subRole = null;
      req.permissions = [];
    }

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'توکن نامعتبر است',
        code: 'INVALID_TOKEN',
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'توکن منقضی شده است',
        code: 'TOKEN_EXPIRED',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'خطا در احراز هویت',
    });
  }
};

// ============ بررسی مجوز (dual-mode: role + permission) ============
const authorize = (...args) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'احراز هویت نشده‌اید',
      });
    }

    // تشخیص mode: اگر هیچ arg حاوی '.' نبود → role mode (legacy)
    // اگر حداقل یکی حاوی '.' بود → permission mode
    const hasPermissionSyntax = args.some((a) => typeof a === 'string' && a.includes('.'));

    if (hasPermissionSyntax) {
      // ============ Permission mode ============
      const permissions = args.filter((a) => typeof a === 'string' && a.includes('.'));
      if (!hasAny(req.userRole, permissions)) {
        return res.status(403).json({
          success: false,
          message: `دسترسی غیرمجاز. مجوز لازم: ${permissions.join(' یا ')}`,
          code: 'INSUFFICIENT_PERMISSIONS',
          requiredPermissions: permissions,
        });
      }
    } else {
      // ============ Role mode (legacy) ============
      const activeRole = req.activeRole || req.user.role;
      const roleObjName = req.roleObj?.name;

      const hasAccess = args.includes(activeRole) || (roleObjName && args.includes(roleObjName));

      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: `نقش ${activeRole} دسترسی به این بخش را ندارد. نقش‌های مجاز: ${args.join(', ')}`,
          activeRole,
          allowedRoles: args,
        });
      }
    }

    next();
  };
};

// ============ بررسی نقش (explicit) ============
const authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'احراز هویت نشده‌اید' });
    }
    const activeRole = req.activeRole || req.user.role;
    const roleObjName = req.roleObj?.name;
    if (!roles.includes(activeRole) && !(roleObjName && roles.includes(roleObjName))) {
      return res.status(403).json({
        success: false,
        message: `نقش ${activeRole} دسترسی به این بخش را ندارد`,
        activeRole,
        allowedRoles: roles,
      });
    }
    next();
  };
};

// ============ بررسی Permission (explicit) ============
const authorizePermission = (...permissions) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'احراز هویت نشده‌اید' });
    }
    if (!hasAny(req.userRole, permissions)) {
      return res.status(403).json({
        success: false,
        message: `دسترسی غیرمجاز. مجوز لازم: ${permissions.join(' یا ')}`,
        code: 'INSUFFICIENT_PERMISSIONS',
      });
    }
    next();
  };
};

module.exports = { authenticate, authorize, authorizeRole, authorizePermission };