const { Student, User, Attendance, Grade, Field } = require('../models');
const { Op } = require('sequelize');

// @desc    دریافت همه دانش‌آموزان
// @route   GET /api/students
// @access  Private (admin, principal, vice_principal, teacher)
exports.getAllStudents = async (req, res, next) => {
  try {
    const { field, fieldId, grade, status, search, withField } = req.query;

    let where = {};
    if (field) where.field = field;       // legacy ENUM
    if (fieldId) where.fieldId = fieldId; // new FK
    if (grade) where.grade = grade;
    if (status) where.status = status;

    if (search) {
      where[Op.or] = [
        { firstName: { [Op.iLike]: `%${search}%` } },
        { lastName: { [Op.iLike]: `%${search}%` } },
        { nationalId: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const include = [{ model: User, as: 'user' }];
    if (withField === 'true') {
      include.push({ model: Field, as: 'fieldInfo' });
    }

    const students = await Student.findAll({
      where,
      include,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک دانش‌آموز
// @route   GET /api/students/:id
// @access  Private
exports.getStudent = async (req, res, next) => {
  try {
    const student = await Student.findByPk(req.params.id, {
      include: [
        { model: User, as: 'user' },
        { model: Field, as: 'fieldInfo' },
        { model: Attendance, as: 'attendances' },
        { model: Grade, as: 'grades' }
      ]
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'دانش‌آموز یافت نشد'
      });
    }

    if (req.user.role === 'student' && student.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'دسترسی غیرمجاز'
      });
    }

    res.json({
      success: true,
      data: student
    });
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد دانش‌آموز جدید
// @route   POST /api/students
// @access  Private (admin, principal, vice_principal)
exports.createStudent = async (req, res, next) => {
  try {
    const {
      firstName, lastName, nationalId, phone,
      field, fieldId, grade, workshop, enrollmentDate, status
    } = req.body;

    // اگر fieldId داده شده، وجود آن را چک کن
    if (fieldId) {
      const exists = await Field.findByPk(fieldId);
      if (!exists) {
        return res.status(400).json({
          success: false,
          message: 'رشته (fieldId) انتخاب‌شده وجود ندارد'
        });
      }
    }

    const student = await Student.create({
      firstName,
      lastName,
      nationalId,
      phone,
      field,        // ممکن است null باشد (legacy)
      fieldId,      // جدید
      grade,
      workshop,
      enrollmentDate: enrollmentDate || new Date().toLocaleDateString('fa-IR'),
      status: status || 'فعال'
    });

    res.status(201).json({
      success: true,
      message: 'دانش‌آموز با موفقیت ثبت شد',
      data: student
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی دانش‌آموز
// @route   PUT /api/students/:id
// @access  Private (admin, principal, vice_principal)
exports.updateStudent = async (req, res, next) => {
  try {
    const student = await Student.findByPk(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'دانش‌آموز یافت نشد'
      });
    }

    // اگر fieldId در حال تغییر است، وجودش را چک کن
    if (req.body.fieldId !== undefined && req.body.fieldId !== null) {
      const exists = await Field.findByPk(req.body.fieldId);
      if (!exists) {
        return res.status(400).json({
          success: false,
          message: 'رشته (fieldId) انتخاب‌شده وجود ندارد'
        });
      }
    }

    await student.update(req.body);

    res.json({
      success: true,
      message: 'دانش‌آموز با موفقیت به‌روزرسانی شد',
      data: student
    });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف دانش‌آموز
// @route   DELETE /api/students/:id
// @access  Private (admin, principal)
exports.deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findByPk(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'دانش‌آموز یافت نشد'
      });
    }

    await student.destroy();

    res.json({
      success: true,
      message: 'دانش‌آموز با موفقیت حذف شد'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت دانش‌آموزان من (برای معلم)
// @route   GET /api/students/my-students
// @access  Private (teacher)
exports.getMyStudents = async (req, res, next) => {
  try {
    const students = await Student.findAll({
      where: { status: 'فعال' },
      order: [['field', 'ASC'], ['grade', 'ASC']]
    });

    res.json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    next(error);
  }
};