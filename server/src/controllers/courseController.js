const { Course, Teacher, Field } = require('../models');

// @desc    دریافت همه دروس
// @route   GET /api/courses
exports.getAllCourses = async (req, res, next) => {
  try {
    const { field, fieldId, gradeLevel, moduleType, moduleCode, search } = req.query;

    let where = {};
    if (field) where.field = field;       // legacy
    if (fieldId) where.fieldId = fieldId; // جدید
    if (gradeLevel) where.gradeLevel = gradeLevel;
    if (moduleType) where.moduleType = moduleType;
    if (moduleCode) where.moduleCode = moduleCode;

    if (search) {
      const { Op } = require('sequelize');
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { code: { [Op.iLike]: `%${search}%` } },
        { moduleCode: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const courses = await Course.findAll({
      where,
      include: [
        { model: Teacher, as: 'teacher' },
        { model: Field, as: 'fieldInfo' }
      ],
      order: [['field', 'ASC'], ['gradeLevel', 'ASC']]
    });

    res.json({ success: true, count: courses.length, data: courses });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک درس
// @route   GET /api/courses/:id
exports.getCourse = async (req, res, next) => {
  try {
    const course = await Course.findByPk(req.params.id, {
      include: [
        { model: Teacher, as: 'teacher' },
        { model: Field, as: 'fieldInfo' }
      ]
    });
    if (!course) {
      return res.status(404).json({ success: false, message: 'درس یافت نشد' });
    }
    res.json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد درس
// @route   POST /api/courses
exports.createCourse = async (req, res, next) => {
  try {
    const {
      name, code, units,
      field, fieldId, gradeLevel, moduleType, moduleCode,
      workshop, teacherName, teacherId, schedule
    } = req.body;

    // اعتبارسنجی moduleType اگر داده شده
    const VALID_MODULE_TYPES = ['عمومی', 'تخصصی', 'کارگاهی', 'آزمایشگاهی', 'پودمانی'];
    if (moduleType && !VALID_MODULE_TYPES.includes(moduleType)) {
      return res.status(400).json({
        success: false,
        message: `نوع درس نامعتبر: "${moduleType}". مقادیر مجاز: ${VALID_MODULE_TYPES.join('، ')}`
      });
    }

    // اعتبارسنجی fieldId اگر داده شده
    if (fieldId) {
      const fieldExists = await Field.findByPk(fieldId);
      if (!fieldExists) {
        return res.status(400).json({
          success: false,
          message: 'رشته (fieldId) انتخاب‌شده وجود ندارد'
        });
      }
    }

    // اعتبارسنجی gradeLevel
    if (gradeLevel && !['دهم', 'یازدهم', 'دوازدهم'].includes(gradeLevel)) {
      return res.status(400).json({
        success: false,
        message: 'پایه تحصیلی نامعتبر است'
      });
    }

    const course = await Course.create({
      name, code, units,
      field, fieldId, gradeLevel, moduleType, moduleCode,
      workshop, teacherName, teacherId, schedule
    });

    res.status(201).json({
      success: true,
      message: 'درس با موفقیت ایجاد شد',
      data: course
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی درس
// @route   PUT /api/courses/:id
exports.updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'درس یافت نشد' });
    }

    // اعتبارسنجی moduleType اگر در حال تغییر است
    if (req.body.moduleType !== undefined) {
      const VALID_MODULE_TYPES = ['عمومی', 'تخصصی', 'کارگاهی', 'آزمایشگاهی', 'پودمانی'];
      if (!VALID_MODULE_TYPES.includes(req.body.moduleType)) {
        return res.status(400).json({
          success: false,
          message: `نوع درس نامعتبر: "${req.body.moduleType}". مقادیر مجاز: ${VALID_MODULE_TYPES.join('، ')}`
        });
      }
    }

    // اعتبارسنجی fieldId اگر در حال تغییر است
    if (req.body.fieldId !== undefined && req.body.fieldId !== null) {
      const fieldExists = await Field.findByPk(req.body.fieldId);
      if (!fieldExists) {
        return res.status(400).json({
          success: false,
          message: 'رشته (fieldId) انتخاب‌شده وجود ندارد'
        });
      }
    }

    await course.update(req.body);

    res.json({
      success: true,
      message: 'درس به‌روزرسانی شد',
      data: course
    });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف درس
// @route   DELETE /api/courses/:id
exports.deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'درس یافت نشد' });
    }
    await course.destroy();
    res.json({ success: true, message: 'درس حذف شد' });
  } catch (error) {
    next(error);
  }
};