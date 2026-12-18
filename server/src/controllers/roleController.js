const { Role, SubRole, UserRole, Permission } = require('../models');
const { Op } = require('sequelize');
const { logAction } = require('../utils/auditLogger');

// نقش‌های سیستمی که قابل حذف نیستند
const SYSTEM_ROLES = ['admin', 'principal', 'staff', 'student', 'parent'];

// @desc    دریافت همه نقش‌ها
// @route   GET /api/roles
// @access  admin, principal
exports.getAllRoles = async (req, res, next) => {
  try {
    const { isActive, search } = req.query;
    const where = {};
    if (isActive !== undefined) where.isActive = isActive === 'true';
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { label: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const roles = await Role.findAll({
      where,
      order: [['sortOrder', 'ASC'], ['label', 'ASC']],
    });

    const withStats = await Promise.all(
      roles.map(async (r) => {
        const [subRolesCount, userRolesCount] = await Promise.all([
          SubRole.count({ where: { roleId: r.id } }),
          UserRole.count({ where: { roleId: r.id, isActive: true } }),
        ]);
        return {
          ...r.toJSON(),
          stats: { subRoles: subRolesCount, users: userRolesCount },
        };
      })
    );

    res.json({ success: true, count: withStats.length, data: withStats });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک نقش
// @route   GET /api/roles/:id
// @access  admin, principal
exports.getRole = async (req, res, next) => {
  try {
    const role = await Role.findByPk(req.params.id, {
      include: [
        {
          model: SubRole,
          as: 'subRoles',
          attributes: ['id', 'name', 'isActive', 'sortOrder'],
          separate: true,
          order: [['sortOrder', 'ASC']],
        },
      ],
    });

    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'نقش یافت نشد',
        code: 'ROLE_NOT_FOUND',
      });
    }

    const [subRolesCount, userRolesCount] = await Promise.all([
      SubRole.count({ where: { roleId: role.id } }),
      UserRole.count({ where: { roleId: role.id, isActive: true } }),
    ]);

    // آمار Permissionهای موجود در basePermissions
    const basePermissionsList = await Permission.findAll({
      where: { name: { [Op.in]: role.basePermissions } },
      attributes: ['name', 'label', 'category'],
    });

    res.json({
      success: true,
      data: {
        ...role.toJSON(),
        basePermissionsDetails: basePermissionsList,
        stats: { subRoles: subRolesCount, users: userRolesCount },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد نقش
// @route   POST /api/roles
// @access  admin
exports.createRole = async (req, res, next) => {
  try {
    const { name, label, description, basePermissions, sortOrder } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'نام سیستمی نقش الزامی است',
        code: 'NAME_REQUIRED',
      });
    }
    if (!label || !label.trim()) {
      return res.status(400).json({
        success: false,
        message: 'برچسب فارسی الزامی است',
        code: 'LABEL_REQUIRED',
      });
    }

    // name باید slug انگلیسی باشد (فقط حروف کوچک، اعداد، و _)
    if (!/^[a-z][a-z0-9_]*$/.test(name)) {
      return res.status(400).json({
        success: false,
        message: 'نام سیستمی باید فقط شامل حروف کوچک انگلیسی، اعداد، و _ باشد و با حرف شروع شود',
        code: 'INVALID_NAME',
      });
    }

    // بررسی یکتایی
    const existing = await Role.findOne({ where: { name: name.trim() } });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `نقشی با نام سیستمی «${name}» از قبل وجود دارد`,
        code: 'NAME_EXISTS',
      });
    }

    // اعتبارسنجی basePermissions
    if (basePermissions && Array.isArray(basePermissions) && basePermissions.length > 0) {
      const validPermissions = await Permission.findAll({
        where: { name: { [Op.in]: basePermissions } },
        attributes: ['name'],
      });
      const validNames = validPermissions.map((p) => p.name);
      const invalid = basePermissions.filter((p) => !validNames.includes(p));
      if (invalid.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Permissionهای نامعتبر: ${invalid.join(', ')}`,
          code: 'INVALID_PERMISSIONS',
          invalidPermissions: invalid,
        });
      }
    }

    const role = await Role.create({
      name: name.trim(),
      label: label.trim(),
      description: description?.trim() || null,
      basePermissions: basePermissions || [],
      isActive: true,
      sortOrder: parseInt(sortOrder, 10) || 100,
    });

    // Audit Log
    await logAction({
      userId: req.user.id,
      action: 'role.create',
      entityType: 'Role',
      entityId: role.id,
      newValues: { name, label, basePermissions },
      req,
    });

    res.status(201).json({
      success: true,
      message: 'نقش با موفقیت ایجاد شد',
      data: role,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی نقش
// @route   PUT /api/roles/:id
// @access  admin
exports.updateRole = async (req, res, next) => {
  try {
    const role = await Role.findByPk(req.params.id);
    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'نقش یافت نشد',
        code: 'ROLE_NOT_FOUND',
      });
    }

    // تغییر name مجاز نیست (چون در کد استفاده می‌شود)
    if (req.body.name !== undefined && req.body.name !== role.name) {
      return res.status(400).json({
        success: false,
        message: 'نام سیستمی نقش قابل تغییر نیست',
        code: 'NAME_IMMUTABLE',
      });
    }

    // اعتبارسنجی basePermissions
    if (req.body.basePermissions !== undefined) {
      if (!Array.isArray(req.body.basePermissions)) {
        return res.status(400).json({
          success: false,
          message: 'basePermissions باید آرایه باشد',
          code: 'INVALID_PERMISSIONS_TYPE',
        });
      }
      const validPermissions = await Permission.findAll({
        where: { name: { [Op.in]: req.body.basePermissions } },
        attributes: ['name'],
      });
      const validNames = validPermissions.map((p) => p.name);
      const invalid = req.body.basePermissions.filter((p) => !validNames.includes(p));
      if (invalid.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Permissionهای نامعتبر: ${invalid.join(', ')}`,
          code: 'INVALID_PERMISSIONS',
          invalidPermissions: invalid,
        });
      }
    }

    const oldValues = {
      label: role.label,
      basePermissions: role.basePermissions,
      isActive: role.isActive,
    };

    const updates = {};
    if (req.body.label !== undefined) updates.label = req.body.label.trim();
    if (req.body.description !== undefined) updates.description = req.body.description?.trim() || null;
    if (req.body.basePermissions !== undefined) updates.basePermissions = req.body.basePermissions;
    if (req.body.isActive !== undefined) updates.isActive = req.body.isActive;
    if (req.body.sortOrder !== undefined) updates.sortOrder = parseInt(req.body.sortOrder, 10);

    await role.update(updates);

    // Audit Log
    await logAction({
      userId: req.user.id,
      action: 'role.update',
      entityType: 'Role',
      entityId: role.id,
      oldValues,
      newValues: updates,
      req,
    });

    res.json({
      success: true,
      message: 'نقش با موفقیت به‌روزرسانی شد',
      data: role,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف نقش
// @route   DELETE /api/roles/:id
// @access  admin
exports.deleteRole = async (req, res, next) => {
  try {
    const role = await Role.findByPk(req.params.id);
    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'نقش یافت نشد',
        code: 'ROLE_NOT_FOUND',
      });
    }

    // نقش‌های سیستمی قابل حذف نیستند
    if (SYSTEM_ROLES.includes(role.name)) {
      return res.status(400).json({
        success: false,
        message: `نقش سیستمی «${role.label}» قابل حذف نیست`,
        code: 'SYSTEM_ROLE_IMMUTABLE',
      });
    }

    // بررسی وابستگی
    const [subRolesCount, userRolesCount] = await Promise.all([
      SubRole.count({ where: { roleId: role.id } }),
      UserRole.count({ where: { roleId: role.id } }),
    ]);

    if (subRolesCount > 0 || userRolesCount > 0) {
      return res.status(400).json({
        success: false,
        message: `این نقش ${subRolesCount} زیر-نقش و ${userRolesCount} انتصاب کاربر دارد و قابل حذف نیست`,
        code: 'ROLE_HAS_DEPENDENCIES',
      });
    }

    await logAction({
      userId: req.user.id,
      action: 'role.delete',
      entityType: 'Role',
      entityId: role.id,
      oldValues: { name: role.name, label: role.label },
      req,
    });

    await role.destroy();

    res.json({ success: true, message: 'نقش با موفقیت حذف شد' });
  } catch (error) {
    next(error);
  }
};