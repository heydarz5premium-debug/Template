const { UserRole, User, Role, SubRole, Student, Teacher, ParentProfile } = require('../models');
const { Op } = require('sequelize');
const { logAction } = require('../utils/auditLogger');

// ============ Helper: بارگذاری کامل UserRole ============
const FULL_INCLUDE = [
  { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'nationalId', 'isActive'] },
  { model: Role, as: 'role', attributes: ['id', 'name', 'label'] },
  { model: SubRole, as: 'subRole', attributes: ['id', 'name'] }
];

// ============ Helper: بررسی انتصاب تکراری ============
async function findConflict({ userId, roleId, subRoleId, excludeId }) {
  const where = { userId, roleId, subRoleId, isActive: true };
  if (excludeId) where.id = { [Op.ne]: excludeId };
  return UserRole.findOne({ where });
}

// ============ Helper: بررسی مجوز انتصاب ============
async function checkAssignPermission(req, targetRoleName) {
  // فقط admin می‌تواند نقش admin یا principal را انتصاب دهد
  if (['admin', 'principal'].includes(targetRoleName) && req.activeRole !== 'admin') {
    return {
      ok: false,
      message: `فقط مدیر ارشد می‌تواند نقش «${targetRoleName}» را انتصاب دهد`,
      code: 'INSUFFICIENT_PRIVILEGE',
    };
  }
  return { ok: true };
}

// ============ Helper: اعتبارسنجی context ============
async function validateContext(roleName, context, targetUser) {
  // admin, principal → no context
  if (['admin', 'principal'].includes(roleName)) {
    return { ok: true, context: null };
  }

  // staff → optional teacherId
  if (roleName === 'staff') {
    if (!context || !context.teacherId) {
      // خودکار از teacherProfile
      const teacherProfile = await Teacher.findOne({ where: { userId: targetUser.id } });
      return {
        ok: true,
        context: teacherProfile ? { teacherId: teacherProfile.id } : null,
      };
    }
    return { ok: true, context: { teacherId: context.teacherId } };
  }

  // student → optional studentId
  if (roleName === 'student') {
    if (!context || !context.studentId) {
      const studentProfile = await Student.findOne({ where: { userId: targetUser.id } });
      return {
        ok: true,
        context: studentProfile ? { studentId: studentProfile.id } : null,
      };
    }
    return { ok: true, context: { studentId: context.studentId } };
  }

  // parent → childStudentIds الزامی
  if (roleName === 'parent') {
    if (!context || !Array.isArray(context.childStudentIds) || context.childStudentIds.length === 0) {
      return {
        ok: false,
        message: 'برای والدین، childStudentIds در context الزامی است',
        code: 'PARENT_CONTEXT_REQUIRED',
      };
    }
    return {
      ok: true,
      context: { childStudentIds: context.childStudentIds },
    };
  }

  return { ok: true, context: context || null };
}

// @desc    لیست همه UserRoleها
// @route   GET /api/user-roles (یا /api/userroles بسته به روت شما)
// @access  admin, principal
exports.getAllUserRoles = async (req, res, next) => {
  try {
    const { userId, roleId, subRoleId, isActive, search } = req.query;
    const { Op } = require('sequelize');
    const { UserRole, Role, SubRole, User } = require('../models');

    const where = {};
    if (userId) where.userId = userId;
    if (roleId) where.roleId = roleId;
    if (subRoleId) where.subRoleId = subRoleId;
    if (isActive !== undefined) where.isActive = isActive === 'true';

    // ⭐ تعریف صریح include ها برای اطمینان از دریافت role و subRole
    const include = [
      { model: Role, as: 'role' },
      { model: SubRole, as: 'subRole' },
      { 
        model: User, 
        as: 'user',
        attributes: ['id', 'firstName', 'lastName', 'nationalId', 'phone', 'email', 'role', 'isActive']
      }
    ];

    // ⭐ اصلاح شرط جستجو: استفاده از firstName و lastName به جای name
    if (search) {
      include[2].where = {
        [Op.or]: [
          { firstName: { [Op.iLike]: `%${search}%` } },
          { lastName: { [Op.iLike]: `%${search}%` } },
          { nationalId: { [Op.iLike]: `%${search}%` } },
        ],
      };
    }

    const userRoles = await UserRole.findAll({
      where,
      include,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      count: userRoles.length,
      data: userRoles
    });
  } catch (error) {
    next(error);
  }
};

// @desc    لیست UserRoleهای یک کاربر
// @route   GET /api/userroles/by-user/:userId
// @access  admin, principal
exports.getByUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.userId, {
      attributes: ['id', 'nationalId', 'name', 'isActive', 'role'],
    });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'کاربر یافت نشد',
        code: 'USER_NOT_FOUND',
      });
    }

    const userRoles = await UserRole.findAll({
      where: { userId: user.id },
      include: FULL_INCLUDE.slice(1), // بدون User چون داریم
      order: [['isActive', 'DESC'], ['createdAt', 'DESC']],
    });

    res.json({ success: true, user, count: userRoles.length, data: userRoles });
  } catch (error) {
    next(error);
  }
};

// @desc    لیست کاربران یک SubRole
// @route   GET /api/userroles/by-subrole/:subRoleId
// @access  admin, principal
exports.getBySubRole = async (req, res, next) => {
  try {
    const subRole = await SubRole.findByPk(req.params.subRoleId, {
      include: [{ model: Role, as: 'role', attributes: ['id', 'name', 'label'] }],
    });
    if (!subRole) {
      return res.status(404).json({
        success: false,
        message: 'زیر-نقش یافت نشد',
        code: 'SUBROLE_NOT_FOUND',
      });
    }

    const userRoles = await UserRole.findAll({
      where: { subRoleId: subRole.id, isActive: true },
      include: [FULL_INCLUDE[0]], // فقط User
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      subRole: { id: subRole.id, name: subRole.name, role: subRole.role },
      count: userRoles.length,
      data: userRoles,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    یک UserRole
// @route   GET /api/userroles/:id
// @access  admin, principal
exports.getOne = async (req, res, next) => {
  try {
    const userRole = await UserRole.findByPk(req.params.id, { include: FULL_INCLUDE });
    if (!userRole) {
      return res.status(404).json({
        success: false,
        message: 'UserRole یافت نشد',
        code: 'USERROLE_NOT_FOUND',
      });
    }
    res.json({ success: true, data: userRole });
  } catch (error) {
    next(error);
  }
};

// @desc    انتصاب SubRole به کاربر
// @route   POST /api/userroles
// @access  admin, principal
exports.createUserRole = async (req, res, next) => {
  try {
    const { userId, nationalId, subRoleId, context, startDate, endDate, notes } = req.body;

    // ============ ۱. پیدا کردن کاربر ============
    let targetUser = null;
    if (userId) {
      targetUser = await User.findByPk(userId);
    } else if (nationalId) {
      targetUser = await User.findOne({ where: { nationalId } });
    }
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'کاربر یافت نشد',
        code: 'USER_NOT_FOUND',
      });
    }
    if (!targetUser.isActive) {
      return res.status(400).json({
        success: false,
        message: 'نمی‌توان به کاربر غیرفعال نقش داد',
        code: 'USER_INACTIVE',
      });
    }

    // ============ ۲. پیدا کردن SubRole ============
    if (!subRoleId) {
      return res.status(400).json({
        success: false,
        message: 'subRoleId الزامی است',
        code: 'SUBROLE_ID_REQUIRED',
      });
    }
    const subRole = await SubRole.findByPk(subRoleId, {
      include: [{ model: Role, as: 'role' }],
    });
    if (!subRole) {
      return res.status(404).json({
        success: false,
        message: 'زیر-نقش یافت نشد',
        code: 'SUBROLE_NOT_FOUND',
      });
    }
    if (!subRole.isActive) {
      return res.status(400).json({
        success: false,
        message: 'زیر-نقش غیرفعال است',
        code: 'SUBROLE_INACTIVE',
      });
    }

    const role = subRole.role;

    // ============ ۳. بررسی مجوز انتصاب ============
    const permCheck = await checkAssignPermission(req, role.name);
    if (!permCheck.ok) {
      return res.status(403).json({
        success: false,
        message: permCheck.message,
        code: permCheck.code,
      });
    }

    // ============ ۴. بررسی انتصاب تکراری ============
    const existing = await findConflict({
      userId: targetUser.id,
      roleId: role.id,
      subRoleId: subRole.id,
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'این کاربر از قبل این زیر-نقش را دارد',
        code: 'USERROLE_EXISTS',
        existingUserRoleId: existing.id,
      });
    }

    // ============ ۵. اعتبارسنجی context ============
    const ctxCheck = await validateContext(role.name, context, targetUser);
    if (!ctxCheck.ok) {
      return res.status(400).json({
        success: false,
        message: ctxCheck.message,
        code: ctxCheck.code,
      });
    }

    // ============ ۶. ساخت UserRole ============
    const userRole = await UserRole.create({
      userId: targetUser.id,
      roleId: role.id,
      subRoleId: subRole.id,
      context: ctxCheck.context,
      startDate: startDate || null,
      endDate: endDate || null,
      isActive: true,
      notes: notes?.trim() || null,
    });

    // ============ ۷. Audit ============
    await logAction({
      userId: req.user.id,
      action: 'userrole.create',
      entityType: 'UserRole',
      entityId: userRole.id,
      newValues: {
        targetUserNationalId: targetUser.nationalId,
        targetUserName: `${targetUser.firstName} ${targetUser.lastName}`.trim(),
        roleName: role.name,
        subRoleName: subRole.name,
        context: ctxCheck.context,
      },
      req,
    });

    const full = await UserRole.findByPk(userRole.id, { include: FULL_INCLUDE });

    res.status(201).json({
      success: true,
      message: `نقش «${subRole.name}» با موفقیت به کاربر انتصاب یافت`,
      data: full,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی UserRole (context / dates / notes)
// @route   PUT /api/userroles/:id
// @access  admin, principal
exports.updateUserRole = async (req, res, next) => {
  try {
    const userRole = await UserRole.findByPk(req.params.id, {
      include: [
        { model: User, as: 'user' },
        { model: Role, as: 'role' },
        { model: SubRole, as: 'subRole' },
      ],
    });
    if (!userRole) {
      return res.status(404).json({
        success: false,
        message: 'UserRole یافت نشد',
        code: 'USERROLE_NOT_FOUND',
      });
    }

    const { context, startDate, endDate, notes, isActive } = req.body;

    // تغییر userId/roleId/subRoleId مجاز نیست
    if (
      (req.body.userId !== undefined && req.body.userId !== userRole.userId) ||
      (req.body.roleId !== undefined && req.body.roleId !== userRole.roleId) ||
      (req.body.subRoleId !== undefined && req.body.subRoleId !== userRole.subRoleId)
    ) {
      return res.status(400).json({
        success: false,
        message: 'شناسه کاربر/نقش/زیر-نقش قابل تغییر نیست. برای تغییر، رکورد را حذف و مجدداً ایجاد کنید',
        code: 'IMMUTABLE_FIELDS',
      });
    }

    // اعتبارسنجی context (اگر داده شده)
    let newContext = userRole.context;
    if (context !== undefined) {
      const ctxCheck = await validateContext(userRole.role.name, context, userRole.user);
      if (!ctxCheck.ok) {
        return res.status(400).json({
          success: false,
          message: ctxCheck.message,
          code: ctxCheck.code,
        });
      }
      newContext = ctxCheck.context;
    }

    const oldValues = {
      context: userRole.context,
      startDate: userRole.startDate,
      endDate: userRole.endDate,
      isActive: userRole.isActive,
    };

    const updates = {};
    if (context !== undefined) updates.context = newContext;
    if (startDate !== undefined) updates.startDate = startDate || null;
    if (endDate !== undefined) updates.endDate = endDate || null;
    if (notes !== undefined) updates.notes = notes?.trim() || null;
    if (isActive !== undefined) updates.isActive = isActive;

    await userRole.update(updates);

    await logAction({
      userId: req.user.id,
      action: 'userrole.update',
      entityType: 'UserRole',
      entityId: userRole.id,
      oldValues,
      newValues: updates,
      req,
    });

    const full = await UserRole.findByPk(userRole.id, { include: FULL_INCLUDE });
    res.json({
      success: true,
      message: 'UserRole با موفقیت به‌روزرسانی شد',
      data: full,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    غیرفعال‌سازی UserRole (soft delete)
// @route   PUT /api/userroles/:id/deactivate
// @access  admin, principal
exports.deactivateUserRole = async (req, res, next) => {
  try {
    const userRole = await UserRole.findByPk(req.params.id, {
      include: [
        { model: User, as: 'user' },
        { model: Role, as: 'role' },
        { model: SubRole, as: 'subRole' },
      ],
    });
    if (!userRole) {
      return res.status(404).json({
        success: false,
        message: 'UserRole یافت نشد',
        code: 'USERROLE_NOT_FOUND',
      });
    }
    if (!userRole.isActive) {
      return res.status(400).json({
        success: false,
        message: 'این UserRole از قبل غیرفعال است',
        code: 'ALREADY_INACTIVE',
      });
    }

    const { endDate } = req.body;
    const finalEndDate = endDate || new Date().toISOString().split('T')[0];

    await userRole.update({
      isActive: false,
      endDate: finalEndDate,
    });

    await logAction({
      userId: req.user.id,
      action: 'userrole.deactivate',
      entityType: 'UserRole',
      entityId: userRole.id,
      oldValues: { isActive: true, endDate: userRole.endDate },
      newValues: { isActive: false, endDate: finalEndDate },
      req,
    });

    res.json({
      success: true,
      message: `نقش «${userRole.subRole?.name}» غیرفعال شد`,
      data: userRole,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف UserRole (hard delete)
// @route   DELETE /api/userroles/:id
// @access  admin only
exports.deleteUserRole = async (req, res, next) => {
  try {
    const userRole = await UserRole.findByPk(req.params.id, {
      include: [
        { model: User, as: 'user' },
        { model: Role, as: 'role' },
        { model: SubRole, as: 'subRole' },
      ],
    });
    if (!userRole) {
      return res.status(404).json({
        success: false,
        message: 'UserRole یافت نشد',
        code: 'USERROLE_NOT_FOUND',
      });
    }

    // فقط admin می‌تواند حذف کند (even principal نمی‌تواند)
    if (req.activeRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'فقط مدیر ارشد می‌تواند انتصاب را حذف کند',
        code: 'INSUFFICIENT_PRIVILEGE',
      });
    }

    // نمی‌توان آخرین نقش admin را حذف کرد
    if (userRole.role?.name === 'admin') {
      const adminCount = await UserRole.count({
        where: { roleId: userRole.roleId, isActive: true },
      });
      if (adminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: 'نمی‌توان آخرین انتصاب نقش «مدیر ارشد» را حذف کرد',
          code: 'LAST_ADMIN_PROTECTION',
        });
      }
    }

    await logAction({
      userId: req.user.id,
      action: 'userrole.delete',
      entityType: 'UserRole',
      entityId: userRole.id,
      oldValues: {
        targetUserNationalId: userRole.user?.nationalId,
        roleName: userRole.role?.name,
        subRoleName: userRole.subRole?.name,
      },
      req,
    });

    await userRole.destroy();
    res.json({ success: true, message: 'UserRole با موفقیت حذف شد' });
  } catch (error) {
    next(error);
  }
};

// ============ Helper: انتصاب خودکار (برای ClassRepresentative) ============
/**
 * برای استفاده توسط ClassRepresentativeController
 * @param {Object} options
 *   - userId: UUID
 *   - subRoleId: UUID
 *   - context: Object
 *   - startDate, endDate
 *   - notes
 *   - actorUserId: کسی که انتصاب کرد
 * @returns {Promise<UserRole>}
 */
exports.autoAssign = async ({ userId, subRoleId, context, startDate, endDate, notes, actorUserId }) => {
  const subRole = await SubRole.findByPk(subRoleId, {
    include: [{ model: Role, as: 'role' }],
  });
  if (!subRole) throw new Error('SUBROLE_NOT_FOUND');

  const existing = await findConflict({
    userId,
    roleId: subRole.roleId,
    subRoleId,
  });
  if (existing) return existing;

  const userRole = await UserRole.create({
    userId,
    roleId: subRole.roleId,
    subRoleId,
    context: context || null,
    startDate: startDate || null,
    endDate: endDate || null,
    isActive: true,
    notes: notes || 'انتصاب خودکار',
  });

  await logAction({
    userId: actorUserId,
    action: 'userrole.auto_assign',
    entityType: 'UserRole',
    entityId: userRole.id,
    newValues: { userId, subRoleName: subRole.name, context },
  });

  return userRole;
};

/**
 * غیرفعال‌سازی خودکار (برای خاتمه انتصاب)
 */
exports.autoDeactivate = async ({ userId, subRoleId, endDate, actorUserId }) => {
  const userRole = await UserRole.findOne({
    where: { userId, subRoleId, isActive: true },
  });
  if (!userRole) return null;

  await userRole.update({ isActive: false, endDate: endDate || new Date().toISOString().split('T')[0] });

  await logAction({
    userId: actorUserId,
    action: 'userrole.auto_deactivate',
    entityType: 'UserRole',
    entityId: userRole.id,
    newValues: { userId, subRoleId, endDate },
  });

  return userRole;
};