const {
  User, Student, Teacher, ParentProfile, ParentStudent
} = require('../models');
const { Op } = require('sequelize');

const ALL_ROLES = ['admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'];

// ============ include پایه ============
const buildInclude = () => [
  { model: Student, as: 'studentProfile', attributes: ['id', 'firstName', 'lastName', 'nationalId', 'grade'] },
  { model: Teacher, as: 'teacherProfile', attributes: ['id', 'firstName', 'lastName', 'nationalId', 'type'] },
  {
    model: ParentProfile,
    as: 'parentProfile',
    include: [
      {
        model: Student,
        as: 'children',
        through: { attributes: ['isPrimary', 'relation', 'canPickup'] },
        attributes: ['id', 'firstName', 'lastName', 'nationalId', 'grade']
      }
    ]
  }
];

// ============ ساخت پاسخ استاندارد ============
const userResponse = (user) => {
  const json = user.toJSON();
  json.availableRoles = user.getAllRoles();
  return json;
};

// @desc    دریافت همه کاربران
// @route   GET /api/users
exports.getAllUsers = async (req, res, next) => {
  try {
    const {
      role, additionalRole, isActive, search,
      hasParentProfile, hasTeacherProfile, hasStudentProfile
    } = req.query;

    const where = {};

    // فیلتر نقش اصلی
    if (role) where.role = role;

    // فیلتر بر اساس additionalRoles (کاربرانی که این نقش را به‌عنوان اضافی دارند)
    if (additionalRole) {
      where.additionalRoles = { [Op.contains]: [additionalRole] };
    }

    // فیلتر وضعیت
    if (isActive !== undefined) where.isActive = isActive === 'true';

    // جستجو
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { username: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { nationalId: { [Op.iLike]: `%${search}%` } }
      ];
    }

    // include بر اساس فیلتر
    const include = [];
    if (hasParentProfile === 'true') {
      include.push({ model: ParentProfile, as: 'parentProfile', required: true });
    }
    if (hasTeacherProfile === 'true') {
      include.push({ model: Teacher, as: 'teacherProfile', required: true });
    }
    if (hasStudentProfile === 'true') {
      include.push({ model: Student, as: 'studentProfile', required: true });
    }

    const users = await User.findAll({
      where,
      include,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      count: users.length,
      data: users.map(userResponse)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک کاربر
// @route   GET /api/users/:id
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, { include: buildInclude() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'کاربر یافت نشد' });
    }
    res.json({ success: true, data: userResponse(user) });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی پایه کاربر
// @route   PUT /api/users/:id
exports.updateUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'کاربر یافت نشد' });
    }

    // فیلدهای مجاز
    const allowed = ['name', 'email', 'phone', 'nationalId'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'هیچ فیلد قابل‌به‌روزرسانی‌ای ارسال نشده است'
      });
    }

    await user.update(updates);

    const full = await User.findByPk(user.id, { include: buildInclude() });
    res.json({
      success: true,
      message: 'اطلاعات کاربر به‌روزرسانی شد',
      data: userResponse(full)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    تنظیم نقش‌های کاربر (اصلی + اضافی)
// @route   PUT /api/users/:id/roles
// @access  Private (فقط admin)
exports.updateRoles = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'کاربر یافت نشد' });
    }

    const { role, additionalRoles } = req.body;

    if (!role && additionalRoles === undefined) {
      return res.status(400).json({
        success: false,
        message: 'حداقل یکی از role یا additionalRoles الزامی است'
      });
    }

    const updates = {};

    // تغییر نقش اصلی
    if (role !== undefined) {
      if (!ALL_ROLES.includes(role)) {
        return res.status(400).json({
          success: false,
          message: `نقش نامعتبر: ${role}`
        });
      }
      updates.role = role;
    }

    // تغییر نقش‌های اضافی
    if (additionalRoles !== undefined) {
      if (!Array.isArray(additionalRoles)) {
        return res.status(400).json({
          success: false,
          message: 'additionalRoles باید آرایه باشد'
        });
      }
      for (const r of additionalRoles) {
        if (!ALL_ROLES.includes(r)) {
          return res.status(400).json({
            success: false,
            message: `نقش نامعتبر: ${r}`
          });
        }
      }

      // نباید نقش اصلی را تکرار کند
      const effectiveRole = role !== undefined ? role : user.role;
      if (additionalRoles.includes(effectiveRole)) {
        return res.status(400).json({
          success: false,
          message: 'نقش اصلی نباید در additionalRoles تکرار شود'
        });
      }
      updates.additionalRoles = additionalRoles;
    }

    await user.update(updates);

    const full = await User.findByPk(user.id, { include: buildInclude() });
    res.json({
      success: true,
      message: 'نقش‌های کاربر به‌روزرسانی شد',
      data: userResponse(full)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    فعال/غیرفعال کردن کاربر
// @route   PUT /api/users/:id/status
// @access  Private (فقط admin)
exports.updateStatus = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'کاربر یافت نشد' });
    }

    if (req.body.isActive === undefined) {
      return res.status(400).json({ success: false, message: 'isActive الزامی است' });
    }

    // جلوگیری از غیرفعال‌کردن خود
    if (user.id === req.user.id && req.body.isActive === false) {
      return res.status(400).json({
        success: false,
        message: 'نمی‌توانید حساب خودتان را غیرفعال کنید'
      });
    }

    await user.update({ isActive: !!req.body.isActive });

    res.json({
      success: true,
      message: req.body.isActive ? 'کاربر فعال شد' : 'کاربر غیرفعال شد',
      data: { id: user.id, isActive: user.isActive }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    ساخت پروفایل ولی
// @route   POST /api/users/:id/parent-profile
exports.createParentProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'کاربر یافت نشد' });
    }

    // باید نقش parent داشته باشد
    const allRoles = user.getAllRoles();
    if (!allRoles.includes('parent')) {
      return res.status(400).json({
        success: false,
        message: 'برای ساخت پروفایل ولی، کاربر باید نقش parent داشته باشد. ابتدا با PUT /users/:id/roles این نقش را اضافه کنید.'
      });
    }

    // بررسی وجود قبلی
    const existing = await ParentProfile.findOne({ where: { userId: user.id } });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'این کاربر از قبل پروفایل ولی دارد. از PUT استفاده کنید.'
      });
    }

    const { relation, occupation, address, alternatePhone, notes } = req.body;

    const profile = await ParentProfile.create({
      userId: user.id,
      relation: relation || 'پدر',
      occupation,
      address,
      alternatePhone,
      notes
    });

    const full = await User.findByPk(user.id, { include: buildInclude() });
    res.status(201).json({
      success: true,
      message: 'پروفایل ولی ساخته شد',
      data: { profile, user: userResponse(full) }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی پروفایل ولی
// @route   PUT /api/users/:id/parent-profile
exports.updateParentProfile = async (req, res, next) => {
  try {
    const profile = await ParentProfile.findOne({ where: { userId: req.params.id } });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'پروفایل ولی یافت نشد' });
    }

    const allowed = ['relation', 'occupation', 'address', 'alternatePhone', 'notes', 'isActive'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'هیچ فیلدی برای به‌روزرسانی ارسال نشده' });
    }

    await profile.update(updates);

    res.json({
      success: true,
      message: 'پروفایل ولی به‌روزرسانی شد',
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

// @desc    اتصال دانش‌آموز به ولی
// @route   POST /api/users/:id/parent-children
exports.linkChild = async (req, res, next) => {
  try {
    const { studentId, isPrimary, relation, canPickup, notes } = req.body;

    if (!studentId) {
      return res.status(400).json({ success: false, message: 'studentId الزامی است' });
    }

    const profile = await ParentProfile.findOne({ where: { userId: req.params.id } });
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'پروفایل ولی برای این کاربر وجود ندارد. ابتدا POST /parent-profile را اجرا کنید.'
      });
    }

    const student = await Student.findByPk(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'دانش‌آموز یافت نشد' });
    }

    // بررسی اتصال تکراری
    const existing = await ParentStudent.findOne({
      where: { parentId: profile.id, studentId }
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'این دانش‌آموز از قبل به این ولی متصل است'
      });
    }

    const link = await ParentStudent.create({
      parentId: profile.id,
      studentId,
      isPrimary: isPrimary !== undefined ? !!isPrimary : true,
      relation,
      canPickup: canPickup !== undefined ? !!canPickup : true,
      notes
    });

    res.status(201).json({
      success: true,
      message: 'دانش‌آموز به ولی متصل شد',
      data: {
        ...link.toJSON(),
        student: {
          id: student.id,
          firstName: student.firstName,
          lastName: student.lastName,
          nationalId: student.nationalId,
          grade: student.grade
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    جدا کردن دانش‌آموز از ولی
// @route   DELETE /api/users/:id/parent-children/:studentId
exports.unlinkChild = async (req, res, next) => {
  try {
    const profile = await ParentProfile.findOne({ where: { userId: req.params.id } });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'پروفایل ولی یافت نشد' });
    }

    const link = await ParentStudent.findOne({
      where: { parentId: profile.id, studentId: req.params.studentId }
    });
    if (!link) {
      return res.status(404).json({ success: false, message: 'این اتصال وجود ندارد' });
    }

    await link.destroy();
    res.json({ success: true, message: 'اتصال جدا شد' });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف کاربر
// @route   DELETE /api/users/:id
// @access  Private (فقط admin)
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'کاربر یافت نشد' });
    }

    // جلوگیری از حذف خود
    if (user.id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'نمی‌توانید حساب خودتان را حذف کنید'
      });
    }

    await user.destroy();
    res.json({ success: true, message: 'کاربر حذف شد' });
  } catch (error) {
    next(error);
  }
};