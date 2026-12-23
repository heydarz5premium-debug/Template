const jwt = require('jsonwebtoken');
const {
  User, Student, Teacher, ParentProfile,
  UserRole, Role, SubRole,
} = require('../models');
const { getAllPermissions } = require('../utils/permissionChecker');

// ============ تنظیمات کوکی ============
const ACCESS_COOKIE_NAME = 'accessToken';
const REFRESH_COOKIE_NAME = 'refreshToken';
const SELECTION_COOKIE_NAME = 'selectionToken';
const ACCESS_MAX_AGE = 15 * 60 * 1000;
const REFRESH_MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const SELECTION_MAX_AGE = 5 * 60 * 1000;

const getBaseCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
});

// ============ Helper: بارگذاری کامل UserRole ============
async function loadUserRoleFull(userRoleId) {
  return UserRole.findByPk(userRoleId, {
    include: [
      { model: Role, as: 'role' },
      { model: SubRole, as: 'subRole' },
    ],
  });
}

async function loadAllUserRolesForUser(userId) {
  return UserRole.findAll({
    where: { userId, isActive: true },
    include: [
      { model: Role, as: 'role' },
      { model: SubRole, as: 'subRole' },
    ],
    order: [
      [{ model: Role, as: 'role' }, 'sortOrder', 'ASC'],
      [{ model: SubRole, as: 'subRole' }, 'sortOrder', 'ASC'],
    ],
  });
}

// ============ Helper: ساخت JWT payload ============
const generateTokens = (user, userRole) => {
  if (!userRole) {
    throw new Error('userRole is required to generate tokens');
  }
  const role = userRole.role;
  const subRole = userRole.subRole;
  const permissions = getAllPermissions(userRole);

  // Legacy role string (for backward compat with frontend/middleware fallback)
  const legacyRoleString = user.role; // از User.role می‌آید
  const legacyAvailableRoles = user.getAllRoles();

  const payload = {
    id: user.id,
    // ⭐ جدید
    activeRoleId: userRole.id,
    roleName: role?.name,
    subRoleName: subRole?.name || null,
    // legacy (برای سازگاری)
    activeRole: legacyRoleString,
    availableRoles: legacyAvailableRoles,
  };

  const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  });
  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  });
  return { accessToken, refreshToken };
};

const generateSelectionToken = (user) => {
  return jwt.sign(
    { id: user.id, purpose: 'role-selection' },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: '5m' }
  );
};

// ============ Helper: تنظیم / پاک‌سازی کوکی‌ها ============
const setAuthCookies = (res, accessToken, refreshToken) => {
  const base = getBaseCookieOptions();
  res.cookie(ACCESS_COOKIE_NAME, accessToken, { ...base, maxAge: ACCESS_MAX_AGE });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, { ...base, maxAge: REFRESH_MAX_AGE });
};

const clearAuthCookies = (res) => {
  const base = getBaseCookieOptions();
  res.clearCookie(ACCESS_COOKIE_NAME, base);
  res.clearCookie(REFRESH_COOKIE_NAME, base);
};

const setSelectionCookie = (res, token) => {
  const base = getBaseCookieOptions();
  res.cookie(SELECTION_COOKIE_NAME, token, { ...base, maxAge: SELECTION_MAX_AGE });
};

const clearSelectionCookie = (res) => {
  const base = getBaseCookieOptions();
  res.clearCookie(SELECTION_COOKIE_NAME, base);
};

// ============ Helper: ساخت UserRole Detail ============
const buildUserRoleDetail = (userRole) => {
  const role = userRole.role;
  const subRole = userRole.subRole;
  return {
    id: userRole.id,
    roleName: role?.name,
    roleLabel: role?.label,
    subRoleId: subRole?.id || null,
    subRoleName: subRole?.name || null,
    permissions: getAllPermissions(userRole),
    context: userRole.context || null,
    startDate: userRole.startDate,
    endDate: userRole.endDate,
  };
};

// ============ Helper: ساخت پاسخ user ============
const buildUserResponse = (user, activeUserRole, allUserRoles) => {
  const userJson = user.toJSON();

  // ⭐ Legacy (برای سازگاری با Frontend فعلی)
  const legacyRole = user.role;
  const legacyAvailable = user.getAllRoles();

  userJson.role = legacyRole;
  userJson.activeRole = legacyRole;
  userJson.availableRoles = legacyAvailable;

  // ⭐ جدید (Active Role Details)
  userJson.activeRoleDetails = activeUserRole
    ? buildUserRoleDetail(activeUserRole)
    : null;

  // ⭐ جدید (همه UserRoleها)
  userJson.availableRolesDetailed = Array.isArray(allUserRoles)
    ? allUserRoles.map(buildUserRoleDetail)
    : [];

  return userJson;
};

// ============ ثبت‌نام ============
exports.register = async (req, res, next) => {
  try {
    const { nationalId, password, name, email, phone, role } = req.body;

    // بررسی وجود
    const existingUser = await User.findOne({ where: { nationalId } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'این کد ملی قبلاً ثبت شده است',
      });
    }

    const user = await User.create({
      nationalId,
      password,
      firstName: name.split(' ')[0] || name,
      lastName: name.split(' ').slice(1).join(' ') || '',
      email,
      phone,
      role: role || 'student',
      additionalRoles: [],
    });

    // ثبت‌نام از طریق endpoint → نیاز به انتصاب نقش توسط admin
    return res.status(201).json({
      success: true,
      message: 'ثبت‌نام با موفقیت انجام شد. لطفاً منتظر تأیید و انتصاب نقش توسط مدیر باشید.',
      data: {
        user: user.toJSON(),
        requiresRoleAssignment: true,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============ ورود ============
exports.login = async (req, res, next) => {
  try {
    const { nationalId, password } = req.body;

    const user = await User.findOne({ where: { nationalId } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'کد ملی یا رمز عبور اشتباه است',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'حساب کاربری شما غیرفعال است',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'کد ملی یا رمز عبور اشتباه است',
      });
    }

    // ⭐ بارگذاری UserRoleها
    const allUserRoles = await loadAllUserRolesForUser(user.id);

    if (allUserRoles.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'هیچ نقشی برای شما تعریف نشده است. لطفاً با مدیر سیستم تماس بگیرید.',
        code: 'NO_ROLES_ASSIGNED',
      });
    }

    // ============ تک‌نقشی: مستقیم توکن ============
    if (allUserRoles.length === 1) {
      const activeUserRole = allUserRoles[0];
      const { accessToken, refreshToken } = generateTokens(user, activeUserRole);
      setAuthCookies(res, accessToken, refreshToken);

      return res.json({
        success: true,
        message: 'ورود با موفقیت انجام شد',
        data: {
          user: buildUserResponse(user, activeUserRole, allUserRoles),
          requiresRoleSelection: false,
        },
      });
    }

    // ============ چندنقشی: نیاز به انتخاب ============
    const selectionToken = generateSelectionToken(user);
    setSelectionCookie(res, selectionToken);

    // Legacy + Detailed
    const legacyRoles = allUserRoles.map(
      (ur) => ur.role?.name === 'staff' ? user.role : ur.role?.name
    );

    return res.json({
      success: true,
      message: 'لطفاً نقش خود را انتخاب کنید',
      data: {
        requiresRoleSelection: true,
        // legacy
        roles: legacyRoles,
        // ⭐ جدید
        rolesDetailed: allUserRoles.map(buildUserRoleDetail),
        selectionToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============ انتخاب نقش (پس از لاگین چندنقشی) ============
exports.selectRole = async (req, res, next) => {
  try {
    const { userRoleId, role, selectionToken: bodyToken } = req.body;
    const selectionToken = req.cookies[SELECTION_COOKIE_NAME] || bodyToken;

    if (!selectionToken) {
      return res.status(401).json({
        success: false,
        message: 'توکن انتخاب نقش یافت نشد. لطفاً دوباره وارد شوید.',
      });
    }
    if (!userRoleId && !role) {
      return res.status(400).json({
        success: false,
        message: 'userRoleId یا role الزامی است',
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(selectionToken, process.env.JWT_ACCESS_SECRET);
    } catch (err) {
      clearSelectionCookie(res);
      return res.status(401).json({
        success: false,
        message: 'توکن انتخاب نقش نامعتبر یا منقضی شده است',
      });
    }

    if (decoded.purpose !== 'role-selection') {
      return res.status(400).json({
        success: false,
        message: 'توکن ارسال‌شده برای این عملیات معتبر نیست',
      });
    }

    const user = await User.findByPk(decoded.id);
    if (!user || !user.isActive) {
      clearSelectionCookie(res);
      return res.status(401).json({
        success: false,
        message: 'کاربر یافت نشد یا غیرفعال است',
      });
    }

    const allUserRoles = await loadAllUserRolesForUser(user.id);

    // ⭐ پیدا کردن UserRole مورد نظر
    let activeUserRole = null;
    if (userRoleId) {
      activeUserRole = allUserRoles.find((ur) => ur.id === userRoleId);
    } else if (role) {
      // legacy: اولین UserRole که role.name با role داده‌شده می‌خواند
      activeUserRole = allUserRoles.find(
        (ur) => ur.role?.name === role || (ur.role?.name === 'staff' && role === 'teacher')
      );
    }

    if (!activeUserRole) {
      return res.status(403).json({
        success: false,
        message: 'نقش انتخاب‌شده در حساب شما وجود ندارد',
      });
    }

    clearSelectionCookie(res);

    const { accessToken, refreshToken } = generateTokens(user, activeUserRole);
    setAuthCookies(res, accessToken, refreshToken);

    res.json({
      success: true,
      message: 'ورود با موفقیت انجام شد',
      data: {
        user: buildUserResponse(user, activeUserRole, allUserRoles),
        requiresRoleSelection: false,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============ سوییچ نقش (در حال لاگین) ============
exports.switchRole = async (req, res, next) => {
  try {
    const { userRoleId, role } = req.body;

    if (!userRoleId && !role) {
      return res.status(400).json({
        success: false,
        message: 'userRoleId یا role الزامی است',
      });
    }

    const user = await User.findByPk(req.user.id);
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'کاربر یافت نشد یا غیرفعال است',
      });
    }

    const allUserRoles = await loadAllUserRolesForUser(user.id);

    let targetUserRole = null;
    if (userRoleId) {
      targetUserRole = allUserRoles.find((ur) => ur.id === userRoleId);
    } else if (role) {
      targetUserRole = allUserRoles.find(
        (ur) => ur.role?.name === role || (ur.role?.name === 'staff' && role === 'teacher')
      );
    }

    if (!targetUserRole) {
      return res.status(403).json({
        success: false,
        message: 'نقش انتخاب‌شده در حساب شما وجود ندارد',
      });
    }

    // اگر همان نقش فعلی است
    if (req.userRole && targetUserRole.id === req.userRole.id) {
      return res.json({
        success: true,
        message: 'شما از قبل با این نقش وارد شده‌اید',
        data: {
          activeRoleDetails: buildUserRoleDetail(targetUserRole),
          availableRolesDetailed: allUserRoles.map(buildUserRoleDetail),
        },
      });
    }

    const { accessToken, refreshToken } = generateTokens(user, targetUserRole);
    setAuthCookies(res, accessToken, refreshToken);

    res.json({
      success: true,
      message: `نقش به «${targetUserRole.subRole?.name || targetUserRole.role?.label}» تغییر کرد`,
      data: {
        activeRoleDetails: buildUserRoleDetail(targetUserRole),
        availableRolesDetailed: allUserRoles.map(buildUserRoleDetail),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============ تجدید توکن ============
exports.refreshToken = async (req, res, next) => {
  try {
    const refreshToken = req.cookies && req.cookies[REFRESH_COOKIE_NAME];
    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'توکن تازه‌سازی یافت نشد',
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      clearAuthCookies(res);
      return res.status(401).json({
        success: false,
        message: 'توکن تازه‌سازی نامعتبر یا منقضی شده است',
      });
    }

    const user = await User.findByPk(decoded.id);
    if (!user || !user.isActive) {
      clearAuthCookies(res);
      return res.status(401).json({
        success: false,
        message: 'کاربر یافت نشد یا غیرفعال است',
      });
    }

    // ⭐ حفظ activeRoleId قبلی
    let activeUserRole = null;
    if (decoded.activeRoleId) {
      activeUserRole = await loadUserRoleFull(decoded.activeRoleId);
    }

    // اگر UserRole حذف یا غیرفعال شده، به اولین UserRole فعال برگرد
    if (!activeUserRole || !activeUserRole.isActive || activeUserRole.userId !== user.id) {
      const allUserRoles = await loadAllUserRolesForUser(user.id);
      if (allUserRoles.length === 0) {
        clearAuthCookies(res);
        return res.status(403).json({
          success: false,
          message: 'هیچ نقش فعالی برای شما باقی نمانده است',
          code: 'NO_ACTIVE_ROLES',
        });
      }
      activeUserRole = allUserRoles[0];
    }

    const tokens = generateTokens(user, activeUserRole);
    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);

    res.json({
      success: true,
      message: 'توکن با موفقیت تازه‌سازی شد',
      data: {
        activeRoleDetails: buildUserRoleDetail(activeUserRole),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============ خروج ============
exports.logout = (req, res) => {
  clearAuthCookies(res);
  clearSelectionCookie(res);
  res.json({
    success: true,
    message: 'خروج با موفقیت انجام شد',
  });
};

// ============ دریافت کاربر جاری ============
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [
        { model: Student, as: 'studentProfile' },
        { model: Teacher, as: 'teacherProfile' },
        {
          model: ParentProfile,
          as: 'parentProfile',
          include: [
            {
              model: Student,
              as: 'children',
              through: { attributes: ['isPrimary', 'relation', 'canPickup'] },
            },
          ],
        },
      ],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'کاربر یافت نشد',
      });
    }

    // بارگذاری UserRoleها
    const allUserRoles = await loadAllUserRolesForUser(user.id);

    // activeUserRole از middleware
    let activeUserRole = req.userRole;
    if (!activeUserRole && allUserRoles.length > 0) {
      activeUserRole = allUserRoles[0];
    }

    res.json({
      success: true,
      data: buildUserResponse(user, activeUserRole, allUserRoles),
    });
  } catch (error) {
    next(error);
  }
};

// ============ تغییر رمز ============
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findByPk(req.user.id);

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'رمز عبور فعلی اشتباه است',
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'رمز عبور با موفقیت تغییر یافت',
    });
  } catch (error) {
    next(error);
  }
};