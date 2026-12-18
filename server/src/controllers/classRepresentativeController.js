const { ClassRepresentative, Student, Field, Semester, Teacher } = require('../models');
const { Op } = require('sequelize');

const baseInclude = [
  { model: Student, as: 'student', attributes: ['id', 'firstName', 'lastName', 'nationalId'] },
  { model: Field, as: 'field', attributes: ['id', 'name', 'branch'] },
  { model: Semester, as: 'semester', attributes: ['id', 'name', 'academicYear', 'term'] },
  { model: Teacher, as: 'appointedBy', attributes: ['id', 'firstName', 'lastName'] }
];

// تابع کمکی: امروز به فرمت شمسی (تقریبی — فقط برای ذخیره)
function todayPersian() {
  const now = new Date();
  // استفاده از toLocaleDateString برای شمسی
  try {
    return now.toLocaleDateString('fa-IR').replace(/[۰-۹]/g, (d) =>
      '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString()
    );
  } catch {
    return now.toISOString().split('T')[0];
  }
}

// @desc    دریافت همه انتصاب‌ها
// @route   GET /api/class-representatives
// @access  Private (admin, principal, vice_principal, teacher, student, parent)
exports.getAll = async (req, res, next) => {
  try {
    const { fieldId, gradeLevel, semesterId, role, isActive, search } = req.query;

    const where = {};
    if (fieldId) where.fieldId = fieldId;
    if (gradeLevel) where.gradeLevel = gradeLevel;
    if (semesterId) where.semesterId = semesterId;
    if (role) where.role = role;
    if (isActive !== undefined) where.isActive = isActive === 'true';

    if (search) {
      where.studentName = { [Op.iLike]: `%${search}%` };
    }

    const records = await ClassRepresentative.findAll({
      where,
      include: baseInclude,
      order: [['startDate', 'DESC'], ['createdAt', 'DESC']]
    });

    res.json({ success: true, count: records.length, data: records });
  } catch (error) {
    next(error);
  }
};

// @desc    نماینده‌های فعلی یک کلاس
// @route   GET /api/class-representatives/current
// @access  Private
// ⚠️ قبل از /:id
exports.getCurrent = async (req, res, next) => {
  try {
    const { fieldId, gradeLevel, semesterId } = req.query;

    if (!fieldId || !gradeLevel || !semesterId) {
      return res.status(400).json({
        success: false,
        message: 'پارامترهای fieldId, gradeLevel, semesterId الزامی هستند'
      });
    }

    const records = await ClassRepresentative.findAll({
      where: { fieldId, gradeLevel, semesterId, isActive: true },
      include: baseInclude,
      order: [['role', 'ASC']] // نمایندۀ کلاس قبل از جانشین
    });

    res.json({ success: true, count: records.length, data: records });
  } catch (error) {
    next(error);
  }
};

// @desc    تاریخچه یک دانش‌آموز
// @route   GET /api/class-representatives/student/:studentId
// @access  Private
exports.getStudentHistory = async (req, res, next) => {
  try {
    const records = await ClassRepresentative.findAll({
      where: { studentId: req.params.studentId },
      include: baseInclude,
      order: [['startDate', 'DESC']]
    });

    res.json({ success: true, count: records.length, data: records });
  } catch (error) {
    next(error);
  }
};

// @desc    یک انتصاب
// @route   GET /api/class-representatives/:id
exports.getOne = async (req, res, next) => {
  try {
    const record = await ClassRepresentative.findByPk(req.params.id, { include: baseInclude });
    if (!record) return res.status(404).json({ success: false, message: 'انتصاب یافت نشد' });
    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
};

// @desc    انتصاب نماینده جدید (با غیرفعال‌سازی خودکار قبلی)
// @route   POST /api/class-representatives
// @access  Private (admin, principal, vice_principal)
exports.appoint = async (req, res, next) => {
  try {
    const {
      studentId, studentName, role,
      gradeLevel, fieldId, semesterId,
      startDate, startTime,
      appointedByName, appointedByTeacherId,
      notes
    } = req.body;

    if (!studentId || !studentName || !role || !gradeLevel || !fieldId || !semesterId || !startDate) {
      return res.status(400).json({
        success: false,
        message: 'فیلدهای الزامی: studentId, studentName, role, gradeLevel, fieldId, semesterId, startDate'
      });
    }

    // بررسی: آیا این دانش‌آموز الان نماینده فعالی برای این کلاس-نقش است؟
    const existingForStudent = await ClassRepresentative.findOne({
      where: {
        studentId, role, gradeLevel, fieldId, semesterId, isActive: true
      }
    });
    if (existingForStudent) {
      return res.status(400).json({
        success: false,
        message: `این دانش‌آموز از قبل به‌عنوان ${role} این کلاس فعال است`
      });
    }

    // غیرفعال‌سازی نماینده قبلی همان نقش در همان کلاس-نیمسال
    const previous = await ClassRepresentative.findOne({
      where: { role, gradeLevel, fieldId, semesterId, isActive: true }
    });

    if (previous) {
      await previous.update({
        isActive: false,
        endDate: startDate,
        endTime: startTime || null
      });
    }

    // ساخت انتصاب جدید
    const record = await ClassRepresentative.create({
      studentId, studentName, role,
      gradeLevel, fieldId, semesterId,
      startDate, startTime,
      appointedByName, appointedByTeacherId,
      isActive: true,
      notes
    });

    const full = await ClassRepresentative.findByPk(record.id, { include: baseInclude });

    res.status(201).json({
      success: true,
      message: 'انتصاب با موفقیت ثبت شد',
      data: full,
      meta: {
        previousDeactivated: previous ? {
          id: previous.id,
          studentName: previous.studentName,
          endDate: startDate
        } : null
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی
// @route   PUT /api/class-representatives/:id
// @access  Private (admin, principal, vice_principal)
exports.update = async (req, res, next) => {
  try {
    const record = await ClassRepresentative.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'انتصاب یافت نشد' });

    await record.update(req.body);
    const full = await ClassRepresentative.findByPk(record.id, { include: baseInclude });
    res.json({ success: true, message: 'انتصاب به‌روزرسانی شد', data: full });
  } catch (error) {
    next(error);
  }
};

// @desc    خاتمه انتصاب (پایان دستی)
// @route   PUT /api/class-representatives/:id/terminate
// @access  Private (admin, principal, vice_principal)
exports.terminate = async (req, res, next) => {
  try {
    const record = await ClassRepresentative.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'انتصاب یافت نشد' });

    if (!record.isActive) {
      return res.status(400).json({ success: false, message: 'این انتصاب از قبل غیرفعال است' });
    }

    const { endDate, endTime } = req.body;

    await record.update({
      isActive: false,
      endDate: endDate || todayPersian(),
      endTime: endTime || null
    });

    res.json({ success: true, message: 'انتصاب خاتمه یافت', data: record });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف
// @route   DELETE /api/class-representatives/:id
// @access  Private (admin, principal)
exports.deleteRecord = async (req, res, next) => {
  try {
    const record = await ClassRepresentative.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'انتصاب یافت نشد' });

    await record.destroy();
    res.json({ success: true, message: 'انتصاب حذف شد' });
  } catch (error) {
    next(error);
  }
};