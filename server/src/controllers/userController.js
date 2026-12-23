const {
  User, Student, Teacher, ParentProfile, ParentStudent, UserRole, Role, SubRole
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
        { firstName: { [Op.iLike]: `%${search}%` } },
        { lastName: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { nationalId: { [Op.iLike]: `%${search}%` } },
        { phone: { [Op.iLike]: `%${search}%` } }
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

// @desc    به‌روزرسانی پایه کاربر + ساخت خودکار پروفایل تخصصی در صورت نیاز
// @route   PUT /api/users/:id
exports.updateUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'کاربر یافت نشد' });
    }

    // فیلدهای مجاز
    const allowed = ['firstName', 'lastName', 'email', 'phone', 'nationalId'];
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

    // ⭐ ساخت خودکار پروفایل تخصصی بر اساس نقش فعلی کاربر
    const currentRole = user.role;
    
    if (currentRole === 'teacher') {
      const existingTeacher = await Teacher.findOne({ where: { userId: user.id } });
      if (!existingTeacher) {
        const nameParts = user.name.trim().split(' ');
        const firstName = nameParts[0] || user.name;
        const lastName = nameParts.slice(1).join(' ') || '';
        
        await Teacher.create({
          userId: user.id,
          firstName,
          lastName,
          nationalId: user.nationalId,
          phone: user.phone || null,
          specialization: 'تعیین نشده',
          type: 'دبیر',
          status: 'فعال',
        });
      }
    } else if (currentRole === 'student') {
      const existingStudent = await Student.findOne({ where: { userId: user.id } });
      if (!existingStudent) {
        const nameParts = user.name.trim().split(' ');
        const firstName = nameParts[0] || user.name;
        const lastName = nameParts.slice(1).join(' ') || '';
        
        await Student.create({
          userId: user.id,
          firstName,
          lastName,
          nationalId: user.nationalId,
          phone: user.phone || null,
          grade: 'دهم',
          enrollmentDate: new Date().toISOString().split('T')[0],
          status: 'فعال',
        });
      }
    } else if (currentRole === 'parent') {
      const existingParent = await ParentProfile.findOne({ where: { userId: user.id } });
      if (!existingParent) {
        await ParentProfile.create({
          userId: user.id,
          relation: 'پدر',
          isActive: true,
        });
      }
    }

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

// @desc    حذف کاربر + پاک‌سازی کامل پروفایل‌های وابسته
// @route   DELETE /api/users/:id
// @access  Private (فقط admin)
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      include: [
        { model: Student, as: 'studentProfile' },
        { model: Teacher, as: 'teacherProfile' },
        { model: ParentProfile, as: 'parentProfile' },
      ],
    });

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

    // ⭐ پاک‌سازی پروفایل‌های وابسته قبل از حذف کاربر
    // این کار برای جلوگیری از نقض constraint یونیک nationalId در جداول وابسته ضروری است
    const deletedProfiles = {
      student: false,
      teacher: false,
      parent: false,
    };

    try {
      if (user.studentProfile) {
        await user.studentProfile.destroy();
        deletedProfiles.student = true;
      }
      if (user.teacherProfile) {
        await user.teacherProfile.destroy();
        deletedProfiles.teacher = true;
      }
      if (user.parentProfile) {
        // حذف ابتدا اتصالات والد-هنرجو، سپس خود پروفایل
        const { ParentStudent } = require('../models');
        await ParentStudent.destroy({ where: { parentId: user.parentProfile.id } });
        await user.parentProfile.destroy();
        deletedProfiles.parent = true;
      }
    } catch (profileError) {
      console.error('خطا در حذف پروفایل‌های وابسته:', profileError.message);
      // ادامه می‌دهیم حتی اگر حذف پروفایل با خطا مواجه شود
    }

    // حذف خود کاربر (user_roles به صورت CASCADE خودکار پاک می‌شوند)
    await user.destroy();

    // ثبت در لاگ تغییرات
    const { logAction } = require('../utils/auditLogger');
    await logAction({
      userId: req.user.id,
      action: 'user.delete',
      entityType: 'User',
      entityId: user.id,
      oldValues: { 
        name: user.name, 
        nationalId: user.nationalId, 
        role: user.role,
        deletedProfiles 
      },
      req,
    });

    res.json({ 
      success: true, 
      message: 'کاربر و تمام پروفایل‌های وابسته با موفقیت حذف شدند',
      data: { deletedProfiles }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    ساخت کاربر جدید و تخصیص خودکار نقش + پروفایل تخصصی
// @route   POST /api/users
// @access  Private (فقط admin)
exports.createUser = async (req, res, next) => {
  try {
    // ⭐ پشتیبانی از هر دو فرمت: name (قدیمی) و firstName/lastName (جدید)
    let { firstName, lastName, name, nationalId, phone, email, role, password } = req.body;

    // تبدیل name به firstName و lastName (برای سازگاری با کدهای قدیمی)
    if (!firstName && !lastName && name) {
      const parts = name.trim().split(' ');
      firstName = parts[0] || name;
      lastName = parts.slice(1).join(' ') || '';
    }

    // اعتبارسنجی فیلدهای الزامی
    if (!firstName || !lastName || !nationalId || !role) {
      return res.status(400).json({ 
        success: false, 
        message: 'نام، نام خانوادگی، کد ملی و نقش الزامی هستند' 
      });
    }

    const existingUser = await User.findOne({ where: { nationalId } });
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: 'این کد ملی قبلاً در سامانه ثبت شده است' 
      });
    }

    // ۱. ساخت کاربر در جدول users
    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      nationalId,
      phone,
      email,
      role,
      password: password || nationalId,
      isActive: true,
    });

    // ۲. نگاشت نقش انتخابی فرانت‌اند به نام نقش در جدول roles
    const roleMapping = {
      admin: 'admin',
      principal: 'principal',
      vice_principal: 'staff', 
      teacher: 'staff', 
      student: 'student',
      parent: 'parent'
    };

    const dbRoleName = roleMapping[role] || 'staff';
    const dbRole = await Role.findOne({ where: { name: dbRoleName, isActive: true } });
    
    if (!dbRole) {
      return res.status(500).json({
        success: false,
        message: `نقش سیستمی '${dbRoleName}' یافت نشد. لطفاً ابتدا فرآیند Seed پایگاه داده را اجرا کنید.`
      });
    }

    // ۳. پیدا کردن زیرنقش پیش‌فرض
    let targetSubRole = await SubRole.findOne({ 
      where: { roleId: dbRole.id, isActive: true },
      order: [['sortOrder', 'ASC']] 
    });

    // ۴. ایجاد رکورد در جدول user_roles
    await UserRole.create({
      userId: user.id,
      roleId: dbRole.id,
      subRoleId: targetSubRole ? targetSubRole.id : null,
      isActive: true,
    });

    // ۵. ساخت خودکار پروفایل تخصصی بر اساس نقش
    if (role === 'teacher') {
      await Teacher.create({
        userId: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        nationalId,
        phone: phone || null,
        specialization: 'تعیین نشده',
        type: 'دبیر',
        status: 'فعال',
      });
    } else if (role === 'student') {
      await Student.create({
        userId: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        nationalId,
        phone: phone || null,
        grade: 'دهم',
        enrollmentDate: new Date().toISOString().split('T')[0],
        status: 'فعال',
      });
    } else if (role === 'parent') {
      await ParentProfile.create({
        userId: user.id,
        relation: 'پدر',
        isActive: true,
      });
    }

    // ۶. ثبت در لاگ تغییرات
    const { logAction } = require('../utils/auditLogger');
    await logAction({
      userId: req.user.id,
      action: 'user.create',
      entityType: 'User',
      entityId: user.id,
      newValues: { firstName, lastName, nationalId, role, assignedDbRole: dbRoleName },
      req,
    });

    // ۷. بازگرداندن اطلاعات کاربر به‌روز شده
    const fullUser = await User.findByPk(user.id, {
      include: [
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
      ]
    });

    res.status(201).json({
      success: true,
      message: 'کاربر با موفقیت ایجاد شد و پروفایل تخصصی او نیز ساخته شد.',
      data: userResponse(fullUser),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    ساخت پروفایل‌های گمشده برای همه کاربران (Sync)
// @route   POST /api/users/sync-profiles
// @access  Private (فقط admin)
exports.syncUserProfiles = async (req, res, next) => {
  try {
    const results = {
      teachersCreated: 0,
      studentsCreated: 0,
      parentsCreated: 0,
      errors: []
    };

    // ۱. ساخت پروفایل Teacher برای کاربرانی که نقش teacher دارند ولی پروفایل ندارند
    const teachersWithoutProfile = await User.findAll({
      where: { role: 'teacher' },
      include: [{ model: Teacher, as: 'teacherProfile', required: false }],
    });

    for (const user of teachersWithoutProfile) {
      if (!user.teacherProfile) {
        try {
          const nameParts = user.name.trim().split(' ');
          const firstName = nameParts[0] || user.name;
          const lastName = nameParts.slice(1).join(' ') || '';
          
          await Teacher.create({
            userId: user.id,
            firstName,
            lastName,
            nationalId: user.nationalId,
            phone: user.phone || null,
            specialization: 'تعیین نشده',
            type: 'دبیر',
            status: 'فعال',
          });
          results.teachersCreated++;
        } catch (err) {
          results.errors.push(`Teacher profile for user ${user.id}: ${err.message}`);
        }
      }
    }

    // ۲. ساخت پروفایل Student برای کاربرانی که نقش student دارند ولی پروفایل ندارند
    const studentsWithoutProfile = await User.findAll({
      where: { role: 'student' },
      include: [{ model: Student, as: 'studentProfile', required: false }],
    });

    for (const user of studentsWithoutProfile) {
      if (!user.studentProfile) {
        try {
          const nameParts = user.name.trim().split(' ');
          const firstName = nameParts[0] || user.name;
          const lastName = nameParts.slice(1).join(' ') || '';
          
          await Student.create({
            userId: user.id,
            firstName,
            lastName,
            nationalId: user.nationalId,
            phone: user.phone || null,
            grade: 'دهم',
            enrollmentDate: new Date().toISOString().split('T')[0],
            status: 'فعال',
          });
          results.studentsCreated++;
        } catch (err) {
          results.errors.push(`Student profile for user ${user.id}: ${err.message}`);
        }
      }
    }

    // ۳. ساخت پروفایل Parent برای کاربرانی که نقش parent دارند ولی پروفایل ندارند
    const parentsWithoutProfile = await User.findAll({
      where: { role: 'parent' },
      include: [{ model: ParentProfile, as: 'parentProfile', required: false }],
    });

    for (const user of parentsWithoutProfile) {
      if (!user.parentProfile) {
        try {
          await ParentProfile.create({
            userId: user.id,
            relation: 'پدر',
            isActive: true,
          });
          results.parentsCreated++;
        } catch (err) {
          results.errors.push(`Parent profile for user ${user.id}: ${err.message}`);
        }
      }
    }

    // ۴. ثبت در Audit Log
    const { logAction } = require('../utils/auditLogger');
    await logAction({
      userId: req.user.id,
      action: 'users.sync_profiles',
      entityType: 'User',
      entityId: null,
      newValues: results,
      req,
    });

    res.json({
      success: true,
      message: 'پروفایل‌های گمشده با موفقیت ساخته شدند',
      data: results
    });
  } catch (error) {
    next(error);
  }
};