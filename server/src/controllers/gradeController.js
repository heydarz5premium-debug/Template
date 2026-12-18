const { Grade, Student, Course, User, Period, Schedule } = require('../models');
const { Op } = require('sequelize');

// ============ تابع کمکی: محاسبه total در حالت legacy ============
function calcLegacyTotal(midterm, final, practical, project) {
  const m = parseFloat(midterm) || 0;
  const f = parseFloat(final) || 0;
  const p = parseFloat(practical) || 0;
  const pr = parseFloat(project) || 0;
  return parseFloat(((m * 0.2) + (f * 0.3) + (p * 0.3) + (pr * 0.2)).toFixed(2));
}

// ============ تابع کمکی: ساخت داده Grade با تشخیص mode ============
async function buildGradeData(input, userId) {
  const {
    studentId, course, courseName, courseId,
    // legacy fields
    midterm, final, practical, project,
    // new fields
    type, value, date, periodId, scheduleId
  } = input;

  // ⭐ studentName از DB
  const student = await Student.findByPk(studentId);
  if (!student) {
    const err = new Error('STUDENT_NOT_FOUND');
    err.code = 'STUDENT_NOT_FOUND';
    throw err;
  }
  const studentName = `${student.firstName} ${student.lastName}`;

  const baseData = {
    studentId,
    studentName,
    course,
    courseName: courseName || course || 'نامشخص',
    courseId,
    recordedBy: userId
  };

  if (type) {
    // ============ حالت جدید ============
    if (value === undefined || value === null) {
      const err = new Error('VALUE_REQUIRED');
      err.code = 'VALUE_REQUIRED';
      throw err;
    }
    if (!date) {
      const err = new Error('DATE_REQUIRED');
      err.code = 'DATE_REQUIRED';
      throw err;
    }
    if (value < 0 || value > 20) {
      const err = new Error('VALUE_RANGE');
      err.code = 'VALUE_RANGE';
      throw err;
    }
    return {
      ...baseData,
      type,
      value: parseFloat(value),
      date,
      periodId: periodId || null,
      scheduleId: scheduleId || null
    };
  } else {
    // ============ حالت قدیمی ============
    if (midterm === undefined || final === undefined || practical === undefined || project === undefined) {
      const err = new Error('LEGACY_FIELDS_REQUIRED');
      err.code = 'LEGACY_FIELDS_REQUIRED';
      throw err;
    }
    return {
      ...baseData,
      midterm: parseFloat(midterm),
      final: parseFloat(final),
      practical: parseFloat(practical),
      project: parseFloat(project),
      total: calcLegacyTotal(midterm, final, practical, project)
    };
  }
}

// ============ هندلر خطاهای mode ============
function handleGradeError(err, res) {
  if (err.code === 'STUDENT_NOT_FOUND') {
    return res.status(404).json({ success: false, message: 'دانش‌آموز با این studentId یافت نشد' });
  }
  if (err.code === 'VALUE_REQUIRED') {
    return res.status(400).json({ success: false, message: 'در حالت type جدید، فیلد value الزامی است' });
  }
  if (err.code === 'DATE_REQUIRED') {
    return res.status(400).json({ success: false, message: 'در حالت type جدید، فیلد date الزامی است' });
  }
  if (err.code === 'VALUE_RANGE') {
    return res.status(400).json({ success: false, message: 'value باید بین 0 تا 20 باشد' });
  }
  if (err.code === 'LEGACY_FIELDS_REQUIRED') {
    return res.status(400).json({
      success: false,
      message: 'در حالت قدیمی، هر ۴ فیلد midterm, final, practical, project الزامی است'
    });
  }
  return null;
}

// ============ include پایه ============
const baseInclude = [
  { model: Student, as: 'student', attributes: ['id', 'firstName', 'lastName', 'nationalId'] },
  { model: Course, as: 'course', attributes: ['id', 'name', 'code'] },
  { model: Period, as: 'period', attributes: ['id', 'name', 'order'] },
  { model: Schedule, as: 'schedule', attributes: ['id', 'dayOfWeek', 'gradeLevel'] },
  { model: User, as: 'recorder', attributes: ['id', 'name'] }
];

// @desc    دریافت همه نمرات
// @route   GET /api/grades
exports.getAllGrades = async (req, res, next) => {
  try {
    const {
      studentId, courseId, course, type, date,
      periodId, scheduleId, fromDate, toDate, mode
    } = req.query;

    const where = {};
    if (studentId) where.studentId = studentId;
    if (courseId) where.courseId = courseId;
    if (course) where.courseName = course; // legacy
    if (type) where.type = type;
    if (periodId) where.periodId = periodId;
    if (scheduleId) where.scheduleId = scheduleId;

    if (date) where.date = date;
    if (fromDate || toDate) {
      where.date = where.date || {};
      if (fromDate) where.date[Op.gte] = fromDate;
      if (toDate) where.date[Op.lte] = toDate;
    }

    // mode=legacy | new
    if (mode === 'legacy') {
      where.type = null;
    } else if (mode === 'new') {
      where.type = { [Op.ne]: null };
    }

    const grades = await Grade.findAll({
      where,
      include: baseInclude,
      order: [['createdAt', 'DESC']]
    });

    res.json({ success: true, count: grades.length, data: grades });
  } catch (error) {
    next(error);
  }
};

// @desc    نمرات یک دانش‌آموز
// @route   GET /api/grades/student/:studentId
exports.getStudentGrades = async (req, res, next) => {
  try {
    const { courseId, type, mode } = req.query;
    const where = { studentId: req.params.studentId };
    if (courseId) where.courseId = courseId;
    if (type) where.type = type;
    if (mode === 'legacy') where.type = null;
    else if (mode === 'new') where.type = { [Op.ne]: null };

    const grades = await Grade.findAll({
      where,
      include: baseInclude,
      order: [['createdAt', 'DESC']]
    });

    res.json({ success: true, count: grades.length, data: grades });
  } catch (error) {
    next(error);
  }
};

// @desc    نمرات یک درس
// @route   GET /api/grades/course/:courseId
exports.getCourseGrades = async (req, res, next) => {
  try {
    const { studentId, type } = req.query;
    const where = { courseId: req.params.courseId };
    if (studentId) where.studentId = studentId;
    if (type) where.type = type;

    const grades = await Grade.findAll({
      where,
      include: baseInclude,
      order: [['studentName', 'ASC']]
    });

    res.json({ success: true, count: grades.length, data: grades });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک نمره
// @route   GET /api/grades/:id
exports.getGrade = async (req, res, next) => {
  try {
    const grade = await Grade.findByPk(req.params.id, { include: baseInclude });
    if (!grade) {
      return res.status(404).json({ success: false, message: 'نمره یافت نشد' });
    }
    res.json({ success: true, data: grade });
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد نمره
// @route   POST /api/grades
exports.createGrade = async (req, res, next) => {
  try {
    let data;
    try {
      data = await buildGradeData(req.body, req.user.id);
    } catch (err) {
      const handled = handleGradeError(err, res);
      if (handled) return handled;
      throw err;
    }

    const grade = await Grade.create(data);
    const full = await Grade.findByPk(grade.id, { include: baseInclude });

    res.status(201).json({ success: true, message: 'نمره ثبت شد', data: full });
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد دسته‌ای نمرات
// @route   POST /api/grades/bulk
exports.bulkCreateGrades = async (req, res, next) => {
  try {
    const { grades } = req.body;
    if (!Array.isArray(grades) || grades.length === 0) {
      return res.status(400).json({ success: false, message: 'آرایه grades الزامی است' });
    }

    const built = [];
    for (let i = 0; i < grades.length; i++) {
      try {
        const data = await buildGradeData(grades[i], req.user.id);
        built.push(data);
      } catch (err) {
        const handled = handleGradeError(err, res);
        if (handled) {
          return res.status(400).json({
            success: false,
            message: `خطا در آیتم ${i + 1}: ${handled.message}`,
            itemIndex: i
          });
        }
        throw err;
      }
    }

    const created = await Grade.bulkCreate(built, { returning: true });

    res.status(201).json({
      success: true,
      message: `${created.length} نمره ثبت شد`,
      data: created
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی نمره
// @route   PUT /api/grades/:id
exports.updateGrade = async (req, res, next) => {
  try {
    const grade = await Grade.findByPk(req.params.id);
    if (!grade) {
      return res.status(404).json({ success: false, message: 'نمره یافت نشد' });
    }

    // اگر studentId عوض شده، نام را از DB بگیر
    if (req.body.studentId && req.body.studentId !== grade.studentId) {
      const student = await Student.findByPk(req.body.studentId);
      if (!student) {
        return res.status(404).json({ success: false, message: 'دانش‌آموز جدید یافت نشد' });
      }
      req.body.studentName = `${student.firstName} ${student.lastName}`;
    } else {
      delete req.body.studentName; // ضد دستکاری
    }

    // محاسبه مجدد total اگر فیلدهای legacy تغییر کرده‌اند
    const hasLegacyChange =
      req.body.midterm !== undefined ||
      req.body.final !== undefined ||
      req.body.practical !== undefined ||
      req.body.project !== undefined;

    if (hasLegacyChange) {
      const midterm = req.body.midterm !== undefined ? req.body.midterm : grade.midterm;
      const final = req.body.final !== undefined ? req.body.final : grade.final;
      const practical = req.body.practical !== undefined ? req.body.practical : grade.practical;
      const project = req.body.project !== undefined ? req.body.project : grade.project;

      req.body.total = calcLegacyTotal(midterm, final, practical, project);
    }

    // اعتبارسنجی value اگر تغییر کرده
    if (req.body.value !== undefined) {
      if (req.body.value < 0 || req.body.value > 20) {
        return res.status(400).json({ success: false, message: 'value باید بین 0 تا 20 باشد' });
      }
    }

    await grade.update(req.body);
    const full = await Grade.findByPk(grade.id, { include: baseInclude });

    res.json({ success: true, message: 'نمره به‌روزرسانی شد', data: full });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف نمره
// @route   DELETE /api/grades/:id
exports.deleteGrade = async (req, res, next) => {
  try {
    const grade = await Grade.findByPk(req.params.id);
    if (!grade) {
      return res.status(404).json({ success: false, message: 'نمره یافت نشد' });
    }
    await grade.destroy();
    res.json({ success: true, message: 'نمره حذف شد' });
  } catch (error) {
    next(error);
  }
};

// @desc    آمار نمرات
// @route   GET /api/grades/stats
exports.getGradeStats = async (req, res, next) => {
  try {
    const { courseId, type, mode } = req.query;
    const where = {};
    if (courseId) where.courseId = courseId;
    if (type) where.type = type;
    if (mode === 'legacy') where.type = null;
    else if (mode === 'new') where.type = { [Op.ne]: null };

    const grades = await Grade.findAll({ where });

    // استفاده از total اگر موجود، وگرنه value
    const scores = grades
      .map((g) => (g.total !== null && g.total !== undefined ? g.total : g.value))
      .filter((v) => v !== null && v !== undefined && !isNaN(v));

    if (scores.length === 0) {
      return res.json({
        success: true,
        data: { average: 0, max: 0, min: 0, count: 0 }
      });
    }

    const stats = {
      average: parseFloat((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2)),
      max: Math.max(...scores),
      min: Math.min(...scores),
      count: scores.length,
      excellent: scores.filter((t) => t >= 17).length,
      good: scores.filter((t) => t >= 14 && t < 17).length,
      acceptable: scores.filter((t) => t >= 10 && t < 14).length,
      failed: scores.filter((t) => t < 10).length
    };

    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};