const { SubRole, Role, Permission, UserRole } = require('../models');
const { Op } = require('sequelize');
const { logAction } = require('../utils/auditLogger');

// ============ Helper: بررسی restrictedTo ============
/**
 * بررسی اینکه آیا Permissionها با Role والد SubRole سازگارند
 * @param {string[]} permissionNames - نام Permissionهای درخواستی
 * @param {string} roleName - نام Role والد (مثال: 'staff')
 * @returns {Promise<{ valid: string[], restricted: Array }>}
 */
async function checkRestrictedPermissions(permissionNames, roleName) {
  if (!Array.isArray(permissionNames) || permissionNames.length === 0) {
    return { valid: [], restricted: [] };
  }

  const perms = await Permission.findAll({
    where: { name: { [Op.in]: permissionNames }, isActive: true },
    attributes: ['name', 'label', 'restrictedTo', 'isSensitive', 'allowOverride'],
  });

  const foundNames = perms.map((p) => p.name);
  const missing = permissionNames.filter((p) => !foundNames.includes(p));
  if (missing.length > 0) {
    const err = new Error('INVALID_PERMISSIONS');
    err.code = 'INVALID_PERMISSIONS';
    err.invalidPermissions = missing;
    throw err;
  }

  const valid = [];
  const restricted = [];

  for (const perm of perms) {
    const rt = perm.restrictedTo;
    if (!rt || rt.length === 0 || rt.includes(roleName)) {
      valid.push(perm.name);
    } else {
      restricted.push({
        permission: perm.name,
        label: perm.label,
        restrictedTo: rt,
        isSensitive: perm.isSensitive,
        allowOverride: perm.allowOverride,
        subRoleRole: roleName,
      });
    }
  }

  return { valid, restricted };
}

// @desc    دریافت همه زیر-نقش‌ها
// @route   GET /api/subroles
// @access  admin, principal
exports.getAllSubRoles = async (req, res, next) => {
  try {
    const { roleId, isActive, search } = req.query;

    const where = {};
    if (roleId) where.roleId = roleId;
    if (isActive !== undefined) where.isActive = isActive === 'true';
    if (search) where.name = { [Op.iLike]: `%${search}%` };

    const subRoles = await SubRole.findAll({
      where,
      include: [
        { model: Role, as: 'role', attributes: ['id', 'name', 'label'] },
      ],
      order: [
        [{ model: Role, as: 'role' }, 'sortOrder', 'ASC'],
        ['sortOrder', 'ASC'],
        ['name', 'ASC'],
      ],
    });

    const withStats = await Promise.all(
      subRoles.map(async (sr) => {
        const usersCount = await UserRole.count({
          where: { subRoleId: sr.id, isActive: true },
        });
        return {
          ...sr.toJSON(),
          stats: {
            permissions: sr.permissions?.length || 0,
            users: usersCount,
          },
        };
      })
    );

    res.json({ success: true, count: withStats.length, data: withStats });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت زیر-نقش‌های یک Role
// @route   GET /api/subroles/by-role/:roleId
// @access  admin, principal
exports.getSubRolesByRole = async (req, res, next) => {
  try {
    const role = await Role.findByPk(req.params.roleId);
    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'نقش یافت نشد',
        code: 'ROLE_NOT_FOUND',
      });
    }

    const subRoles = await SubRole.findAll({
      where: { roleId: role.id, isActive: true },
      order: [['sortOrder', 'ASC'], ['name', 'ASC']],
    });

    res.json({
      success: true,
      count: subRoles.length,
      role: { id: role.id, name: role.name, label: role.label },
      data: subRoles,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک زیر-نقش
// @route   GET /api/subroles/:id
// @access  admin, principal
exports.getSubRole = async (req, res, next) => {
  try {
    const subRole = await SubRole.findByPk(req.params.id, {
      include: [
        { model: Role, as: 'role', attributes: ['id', 'name', 'label', 'basePermissions'] },
      ],
    });

    if (!subRole) {
      return res.status(404).json({
        success: false,
        message: 'زیر-نقش یافت نشد',
        code: 'SUBROLE_NOT_FOUND',
      });
    }

    // Permissionهای کامل
    const permissionsDetails = await Permission.findAll({
      where: { name: { [Op.in]: subRole.permissions || [] } },
      attributes: ['name', 'label', 'category', 'scope', 'restrictedTo', 'isSensitive'],
    });

    // آمار کاربران
    const usersCount = await UserRole.count({
      where: { subRoleId: subRole.id, isActive: true },
    });

    res.json({
      success: true,
      data: {
        ...subRole.toJSON(),
        permissionsDetails,
        stats: {
          permissions: subRole.permissions?.length || 0,
          users: usersCount,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    بررسی یک آرایه Permission (بدون ذخیره)
// @route   POST /api/subroles/check-permissions
// @access  admin, principal
exports.checkPermissions = async (req, res, next) => {
  try {
    const { permissionNames, roleName } = req.body;

    if (!Array.isArray(permissionNames)) {
      return res.status(400).json({
        success: false,
        message: 'permissionNames باید آرایه باشد',
        code: 'INVALID_INPUT',
      });
    }
    if (!roleName) {
      return res.status(400).json({
        success: false,
        message: 'roleName الزامی است',
        code: 'ROLE_NAME_REQUIRED',
      });
    }

    const role = await Role.findOne({ where: { name: roleName } });
    if (!role) {
      return res.status(404).json({
        success: false,
        message: `Role «${roleName}» یافت نشد`,
        code: 'ROLE_NOT_FOUND',
      });
    }

    try {
      const result = await checkRestrictedPermissions(permissionNames, role.name);
      res.json({
        success: true,
        role: { name: role.name, label: role.label },
        validPermissions: result.valid,
        restrictedPermissions: result.restricted,
        hasRestricted: result.restricted.length > 0,
      });
    } catch (err) {
      if (err.code === 'INVALID_PERMISSIONS') {
        return res.status(400).json({
          success: false,
          message: `Permissionهای نامعتبر: ${err.invalidPermissions.join(', ')}`,
          code: 'INVALID_PERMISSIONS',
          invalidPermissions: err.invalidPermissions,
        });
      }
      throw err;
    }
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد زیر-نقش جدید
// @route   POST /api/subroles
// @access  admin, principal
exports.createSubRole = async (req, res, next) => {
  try {
    const { roleId, name, description, permissions, sortOrder, forceOverride } = req.body;

    // ============ اعتبارسنجی پایه ============
    if (!roleId) {
      return res.status(400).json({
        success: false,
        message: 'roleId الزامی است',
        code: 'ROLE_ID_REQUIRED',
      });
    }
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'نام زیر-نقش الزامی است',
        code: 'NAME_REQUIRED',
      });
    }

    const role = await Role.findByPk(roleId);
    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'نقش والد یافت نشد',
        code: 'ROLE_NOT_FOUND',
      });
    }

    // بررسی یکتایی (roleId + name)
    const existing = await SubRole.findOne({
      where: { roleId, name: name.trim() },
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `زیر-نقشی با نام «${name}» در این Role از قبل وجود دارد`,
        code: 'NAME_EXISTS',
      });
    }

    // ============ اعتبارسنجی Permissionها ============
    let validPermissions = [];
    let overrides = [];

    if (permissions && Array.isArray(permissions) && permissions.length > 0) {
      try {
        const check = await checkRestrictedPermissions(permissions, role.name);
        validPermissions = check.valid;

        if (check.restricted.length > 0) {
          // آیا همه اجازه override دارند؟
          const cannotOverride = check.restricted.filter((r) => !r.allowOverride);
          if (cannotOverride.length > 0) {
            return res.status(400).json({
              success: false,
              message: `برخی Permissionها قابل واگذاری به این Role نیستند: ${cannotOverride.map((r) => r.permission).join(', ')}`,
              code: 'RESTRICTED_PERMISSIONS_HARD',
              restricted: cannotOverride,
            });
          }

          // نیاز به تأیید صریح
          if (!forceOverride) {
            return res.status(400).json({
              success: false,
              message: 'برخی Permissionها به این Role محدود شده‌اند. برای ادامه، تأیید صریح لازم است.',
              code: 'RESTRICTED_PERMISSIONS_NEED_CONFIRM',
              restricted: check.restricted,
              hint: 'برای ادامه، forceOverride: true ارسال کنید',
            });
          }

          // تأیید صریح داده شد
          validPermissions = permissions; // همه را قبول کن
          overrides = check.restricted;
        }
      } catch (err) {
        if (err.code === 'INVALID_PERMISSIONS') {
          return res.status(400).json({
            success: false,
            message: `Permissionهای نامعتبر: ${err.invalidPermissions.join(', ')}`,
            code: 'INVALID_PERMISSIONS',
            invalidPermissions: err.invalidPermissions,
          });
        }
        throw err;
      }
    }

    // ============ ساخت ============
    const subRole = await SubRole.create({
      roleId,
      name: name.trim(),
      description: description?.trim() || null,
      permissions: validPermissions,
      isActive: true,
      sortOrder: parseInt(sortOrder, 10) || 100,
    });

    // ============ Audit Log ============
    await logAction({
      userId: req.user.id,
      action: overrides.length > 0 ? 'subrole.create_with_override' : 'subrole.create',
      entityType: 'SubRole',
      entityId: subRole.id,
      newValues: {
        roleName: role.name,
        name: subRole.name,
        permissions: validPermissions,
        overrides: overrides.length > 0 ? overrides : undefined,
        forceOverride: forceOverride === true,
      },
      req,
    });

    // اگر override داشتیم، لاگ جداگانه
    if (overrides.length > 0) {
      await logAction({
        userId: req.user.id,
        action: 'subrole.override_restriction',
        entityType: 'SubRole',
        entityId: subRole.id,
        newValues: {
          overriddenPermissions: overrides,
          targetRole: role.name,
        },
        req,
      });
    }

    res.status(201).json({
      success: true,
      message: overrides.length > 0
        ? `زیر-نقش ایجاد شد (با تأیید صریح ${overrides.length} مورد محدودیت)`
        : 'زیر-نقش با موفقیت ایجاد شد',
      data: subRole,
      overrides: overrides.length > 0 ? overrides : undefined,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی زیر-نقش
// @route   PUT /api/subroles/:id
// @access  admin, principal
exports.updateSubRole = async (req, res, next) => {
  try {
    const subRole = await SubRole.findByPk(req.params.id, {
      include: [{ model: Role, as: 'role' }],
    });
    if (!subRole) {
      return res.status(404).json({
        success: false,
        message: 'زیر-نقش یافت نشد',
        code: 'SUBROLE_NOT_FOUND',
      });
    }

    const { name, description, permissions, sortOrder, isActive, forceOverride } = req.body;

    // تغییر roleId مجاز نیست
    if (req.body.roleId !== undefined && req.body.roleId !== subRole.roleId) {
      return res.status(400).json({
        success: false,
        message: 'تغییر Role والد زیر-نقش مجاز نیست',
        code: 'ROLE_CHANGE_NOT_ALLOWED',
      });
    }

    const role = subRole.role;

    // یکتایی نام (اگر تغییر کرده)
    if (name !== undefined && name.trim() !== subRole.name) {
      const existing = await SubRole.findOne({
        where: { roleId: subRole.roleId, name: name.trim(), id: { [Op.ne]: subRole.id } },
      });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `زیر-نقشی با نام «${name}» در این Role از قبل وجود دارد`,
          code: 'NAME_EXISTS',
        });
      }
    }

    // اعتبارسنجی Permissionها (اگر تغییر کرده)
    let validPermissions = subRole.permissions || [];
    let overrides = [];

    if (permissions !== undefined) {
      if (!Array.isArray(permissions)) {
        return res.status(400).json({
          success: false,
          message: 'permissions باید آرایه باشد',
          code: 'INVALID_PERMISSIONS_TYPE',
        });
      }

      try {
        const check = await checkRestrictedPermissions(permissions, role.name);
        validPermissions = check.valid;

        if (check.restricted.length > 0) {
          const cannotOverride = check.restricted.filter((r) => !r.allowOverride);
          if (cannotOverride.length > 0) {
            return res.status(400).json({
              success: false,
              message: `برخی Permissionها قابل واگذاری به این Role نیستند: ${cannotOverride.map((r) => r.permission).join(', ')}`,
              code: 'RESTRICTED_PERMISSIONS_HARD',
              restricted: cannotOverride,
            });
          }

          if (!forceOverride) {
            return res.status(400).json({
              success: false,
              message: 'برخی Permissionها به این Role محدود شده‌اند. برای ادامه، تأیید صریح لازم است.',
              code: 'RESTRICTED_PERMISSIONS_NEED_CONFIRM',
              restricted: check.restricted,
              hint: 'برای ادامه، forceOverride: true ارسال کنید',
            });
          }

          validPermissions = permissions;
          overrides = check.restricted;
        }
      } catch (err) {
        if (err.code === 'INVALID_PERMISSIONS') {
          return res.status(400).json({
            success: false,
            message: `Permissionهای نامعتبر: ${err.invalidPermissions.join(', ')}`,
            code: 'INVALID_PERMISSIONS',
            invalidPermissions: err.invalidPermissions,
          });
        }
        throw err;
      }
    }

    // ============ اعمال تغییرات ============
    const oldValues = {
      name: subRole.name,
      permissions: subRole.permissions,
      isActive: subRole.isActive,
    };

    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (description !== undefined) updates.description = description?.trim() || null;
    if (permissions !== undefined) updates.permissions = validPermissions;
    if (sortOrder !== undefined) updates.sortOrder = parseInt(sortOrder, 10);
    if (isActive !== undefined) updates.isActive = isActive;

    await subRole.update(updates);

    // ============ Audit Log ============
    await logAction({
      userId: req.user.id,
      action: overrides.length > 0 ? 'subrole.update_with_override' : 'subrole.update',
      entityType: 'SubRole',
      entityId: subRole.id,
      oldValues,
      newValues: updates,
      req,
    });

    if (overrides.length > 0) {
      await logAction({
        userId: req.user.id,
        action: 'subrole.override_restriction',
        entityType: 'SubRole',
        entityId: subRole.id,
        newValues: {
          overriddenPermissions: overrides,
          targetRole: role.name,
        },
        req,
      });
    }

    res.json({
      success: true,
      message: overrides.length > 0
        ? `زیر-نقش به‌روزرسانی شد (با تأیید صریح ${overrides.length} مورد محدودیت)`
        : 'زیر-نقش با موفقیت به‌روزرسانی شد',
      data: subRole,
      overrides: overrides.length > 0 ? overrides : undefined,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف زیر-نقش
// @route   DELETE /api/subroles/:id
// @access  admin
exports.deleteSubRole = async (req, res, next) => {
  try {
    const subRole = await SubRole.findByPk(req.params.id, {
      include: [{ model: Role, as: 'role' }],
    });
    if (!subRole) {
      return res.status(404).json({
        success: false,
        message: 'زیر-نقش یافت نشد',
        code: 'SUBROLE_NOT_FOUND',
      });
    }

    // بررسی وابستگی
    const userRolesCount = await UserRole.count({
      where: { subRoleId: subRole.id, isActive: true },
    });
    if (userRolesCount > 0) {
      return res.status(400).json({
        success: false,
        message: `این زیر-نقش به ${userRolesCount} کاربر انتصاب یافته و قابل حذف نیست. ابتدا انتصاب‌ها را حذف یا غیرفعال کنید.`,
        code: 'SUBROLE_HAS_DEPENDENCIES',
      });
    }

    await logAction({
      userId: req.user.id,
      action: 'subrole.delete',
      entityType: 'SubRole',
      entityId: subRole.id,
      oldValues: {
        roleName: subRole.role?.name,
        name: subRole.name,
        permissions: subRole.permissions,
      },
      req,
    });

    await subRole.destroy();

    res.json({ success: true, message: 'زیر-نقش با موفقیت حذف شد' });
  } catch (error) {
    next(error);
  }
};