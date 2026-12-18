const {
  Schedule, Semester, Period, Course, Teacher,
  Location, Field
} = require('../models');
const { Op } = require('sequelize');
const dateUtils = require('../utils/dateUtils');

// ============ تابع کمکی: بررسی تعارض ============
/**
 * بررسی تعارض یک schedule با schedules موجود
 * @param {object} payload - { semesterId, dayOfWeek, periodId, weekParity, teacherId, coTeacherId, locationId, fieldId, gradeLevel }
 * @param {string|null} excludeId - UUID برای نادیده گرفتن خود رکورد (در update)
 * @returns {Promise<Array>} آرایه‌ای از تعارضات (خالی = بدون تعارض)
 */
// ============ تابع کمکی: بررسی تعارض ============
async function checkConflicts(payload, excludeId = null) {
  const {
    semesterId, dayOfWeek, periodId, weekParity,
    teacherId, coTeacherId, locationId, fieldId, gradeLevel
  } = payload;

  // ============ نرمال‌سازی برای مقایسه ایمن ============
  // حذف فاصله‌های اضافی و نرمال‌سازی یونیکد (NFC)
  const normStr = (s) => {
    if (s === null || s === undefined) return '';
    return String(s).trim().normalize('NFC');
  };
  // مقایسه UUID بدون حساسیت به case
  const eqId = (a, b) => {
    if (!a || !b) return false;
    return normStr(a).toLowerCase() === normStr(b).toLowerCase();
  };
  // مقایسه رشته با نرمال‌سازی
  const eqStr = (a, b) => normStr(a) === normStr(b);

  // ============ گرفتن همه برنامه‌های نیمسال ============
  // ⚠️ از WHERE ساده استفاده می‌کنیم (فقط semesterId) و فیلتر dayOfWeek/periodId را
  //    در JS انجام می‌دهیم تا از هرگونه مشکل Sequelize/PostgreSQL با ENUM فارسی جلوگیری شود
  const where = {};
  if (semesterId) where.semesterId = semesterId;
  if (excludeId) where.id = { [Op.ne]: excludeId };

  const allSchedules = await Schedule.findAll({
    where,
    include: [
      { model: Teacher, as: 'teacher', attributes: ['id', 'firstName', 'lastName'] },
      { model: Teacher, as: 'coTeacher', attributes: ['id', 'firstName', 'lastName'] },
      { model: Location, as: 'location', attributes: ['id', 'name'] },
      { model: Field, as: 'field', attributes: ['id', 'name'] },
      { model: Course, as: 'course', attributes: ['id', 'name'] },
      { model: Period, as: 'period', attributes: ['id', 'name'] },
      { model: Semester, as: 'semester', attributes: ['id', 'name'] }
    ]
  });

  // ============ فیلتر در JS ============
  const sameTime = allSchedules.filter((s) => {
    if (!eqStr(s.dayOfWeek, dayOfWeek)) return false;
    if (!eqId(s.periodId, periodId)) return false;
    return true;
  });

  // ============ همپوشانی weekParity ============
  const parityOverlaps = (a, b) => {
    if (a === 'both' || b === 'both') return true;
    return a === b;
  };

  // ============ تشخیص تعارضات ============
  const conflicts = [];

  for (const existing of sameTime) {
    if (!parityOverlaps(weekParity, existing.weekParity)) continue;

    // تعارض دبیر
    const teacherConflict =
      eqId(teacherId, existing.teacherId) ||
      eqId(teacherId, existing.coTeacherId) ||
      eqId(coTeacherId, existing.teacherId) ||
      eqId(coTeacherId, existing.coTeacherId);

    if (teacherConflict) {
      conflicts.push({
        type: 'teacher',
        message: 'دبیر در این زمان برنامه دیگری دارد',
        existing: {
          id: existing.id,
          course: existing.course?.name,
          dayOfWeek: existing.dayOfWeek,
          period: existing.period?.name,
          field: existing.field?.name,
          gradeLevel: existing.gradeLevel
        }
      });
    }

    // تعارض مکان
    if (eqId(locationId, existing.locationId)) {
      conflicts.push({
        type: 'location',
        message: 'مکان در این زمان اشغال است',
        existing: {
          id: existing.id,
          course: existing.course?.name,
          dayOfWeek: existing.dayOfWeek,
          period: existing.period?.name,
          field: existing.field?.name,
          gradeLevel: existing.gradeLevel
        }
      });
    }

    // تعارض کلاس (همان رشته + همان پایه)
    if (eqId(fieldId, existing.fieldId) && eqStr(gradeLevel, existing.gradeLevel)) {
      conflicts.push({
        type: 'class',
        message: 'این کلاس در این زمان درس دیگری دارد',
        existing: {
          id: existing.id,
          course: existing.course?.name,
          dayOfWeek: existing.dayOfWeek,
          period: existing.period?.name,
          field: existing.field?.name,
          gradeLevel: existing.gradeLevel
        }
      });
    }
  }

  return conflicts;
}

// ============ تابع کمکی: include کامل ============
const fullInclude = [
  { model: Semester, as: 'semester', attributes: ['id', 'name', 'academicYear', 'term'] },
  { model: Period, as: 'period', attributes: ['id', 'name', 'order', 'startTime', 'endTime'] },
  { model: Course, as: 'course', attributes: ['id', 'name', 'code', 'moduleCode'] },
  { model: Teacher, as: 'teacher', attributes: ['id', 'firstName', 'lastName'] },
  { model: Teacher, as: 'coTeacher', attributes: ['id', 'firstName', 'lastName'] },
  { model: Location, as: 'location', attributes: ['id', 'name', 'type'] },
  { model: Field, as: 'field', attributes: ['id', 'name', 'branch'] }
];

// @desc    دریافت همه برنامه‌ها
// @route   GET /api/schedules
// @access  Private (همه نقش‌ها)
exports.getAllSchedules = async (req, res, next) => {
  try {
    const { semesterId, dayOfWeek, weekParity, fieldId, gradeLevel, teacherId, locationId, courseId, isActive } = req.query;

    const where = {};
    if (semesterId) where.semesterId = semesterId;
    if (dayOfWeek) where.dayOfWeek = dayOfWeek;
    if (weekParity) where.weekParity = weekParity;
    if (fieldId) where.fieldId = fieldId;
    if (gradeLevel) where.gradeLevel = gradeLevel;
    if (courseId) where.courseId = courseId;
    if (isActive !== undefined) where.isActive = isActive === 'true';

    if (teacherId) {
      where[Op.or] = [
        { teacherId },
        { coTeacherId: teacherId }
      ];
    }
    if (locationId) where.locationId = locationId;

    const schedules = await Schedule.findAll({
      where,
      include: fullInclude,
      order: [
        ['dayOfWeek', 'ASC'],
        [{ model: Period, as: 'period' }, 'order', 'ASC']
      ]
    });

    res.json({
      success: true,
      count: schedules.length,
      data: schedules
    });
  } catch (error) {
    next(error);
  }
};

// @desc    برنامه کلاس (رشته + پایه)
// @route   GET /api/schedules/class/:fieldId/:gradeLevel
// @access  Private
exports.getClassSchedule = async (req, res, next) => {
  try {
    const { fieldId, gradeLevel } = req.params;
    const { semesterId } = req.query;

    const where = { fieldId, gradeLevel };
    if (semesterId) where.semesterId = semesterId;

    const schedules = await Schedule.findAll({
      where,
      include: fullInclude,
      order: [
        ['dayOfWeek', 'ASC'],
        [{ model: Period, as: 'period' }, 'order', 'ASC']
      ]
    });

    res.json({
      success: true,
      count: schedules.length,
      data: schedules
    });
  } catch (error) {
    next(error);
  }
};

// @desc    برنامه دبیر
// @route   GET /api/schedules/teacher/:teacherId
// @access  Private
exports.getTeacherSchedule = async (req, res, next) => {
  try {
    const { teacherId } = req.params;
    const { semesterId } = req.query;

    const where = {
      [Op.or]: [
        { teacherId },
        { coTeacherId: teacherId }
      ]
    };
    if (semesterId) where.semesterId = semesterId;

    const schedules = await Schedule.findAll({
      where,
      include: fullInclude,
      order: [
        ['dayOfWeek', 'ASC'],
        [{ model: Period, as: 'period' }, 'order', 'ASC']
      ]
    });

    res.json({
      success: true,
      count: schedules.length,
      data: schedules
    });
  } catch (error) {
    next(error);
  }
};

// @desc    برنامه مکان
// @route   GET /api/schedules/location/:locationId
// @access  Private
exports.getLocationSchedule = async (req, res, next) => {
  try {
    const { locationId } = req.params;
    const { semesterId } = req.query;

    const where = { locationId };
    if (semesterId) where.semesterId = semesterId;

    const schedules = await Schedule.findAll({
      where,
      include: fullInclude,
      order: [
        ['dayOfWeek', 'ASC'],
        [{ model: Period, as: 'period' }, 'order', 'ASC']
      ]
    });

    res.json({
      success: true,
      count: schedules.length,
      data: schedules
    });
  } catch (error) {
    next(error);
  }
};

// @desc    برنامه‌های یک روز خاص (با فیلتر weekParity اگر تاریخ داده شود)
// @route   GET /api/schedules/day/:dayOfWeek
// @access  Private
exports.getDaySchedule = async (req, res, next) => {
  try {
    const { dayOfWeek } = req.params;
    const { semesterId, date } = req.query;

    const where = { dayOfWeek };
    if (semesterId) where.semesterId = semesterId;

    let schedules = await Schedule.findAll({
      where,
      include: fullInclude,
      order: [[{ model: Period, as: 'period' }, 'order', 'ASC']]
    });

    // اگر تاریخ داده شد، فیلتر weekParity
    if (date) {
      const parsedDate = dateUtils.persianStringToDate(date);
      if (!parsedDate) {
        return res.status(400).json({
          success: false,
          message: 'فرمت تاریخ نامعتبر است. از YYYY/MM/DD استفاده کنید'
        });
      }

      schedules = schedules.filter((s) =>
        dateUtils.parityMatches(s.weekParity, parsedDate)
      );
    }

    res.json({
      success: true,
      count: schedules.length,
      data: schedules,
      meta: date ? {
        date,
        weekParity: dateUtils.getWeekParity(dateUtils.persianStringToDate(date))
      } : null
    });
  } catch (error) {
    next(error);
  }
};

// @desc    برنامه‌های یک تاریخ کامل (برای صفحه «برنامه امروز»)
// @route   GET /api/schedules/for-date
// @access  Private
exports.getSchedulesForDate = async (req, res, next) => {
  try {
    const { date, semesterId, fieldId, gradeLevel, teacherId } = req.query;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: 'پارامتر date الزامی است (مثال: 1404/07/15)'
      });
    }

    const parsedDate = dateUtils.persianStringToDate(date);
    if (!parsedDate) {
      return res.status(400).json({
        success: false,
        message: 'فرمت تاریخ نامعتبر است. از YYYY/MM/DD استفاده کنید'
      });
    }

    const dayOfWeek = dateUtils.getPersianDayName(parsedDate);
    const weekParity = dateUtils.getWeekParity(parsedDate);

    const where = { dayOfWeek, isActive: true };
    if (semesterId) where.semesterId = semesterId;
    if (fieldId) where.fieldId = fieldId;
    if (gradeLevel) where.gradeLevel = gradeLevel;
    if (teacherId) {
      where[Op.or] = [{ teacherId }, { coTeacherId: teacherId }];
    }

    let schedules = await Schedule.findAll({
      where,
      include: fullInclude,
      order: [[{ model: Period, as: 'period' }, 'order', 'ASC']]
    });

    schedules = schedules.filter((s) => dateUtils.parityMatches(s.weekParity, parsedDate));

    res.json({
      success: true,
      count: schedules.length,
      data: schedules,
      meta: {
        date,
        dayOfWeek,
        weekParity,
        saturdayOfWeek: dateUtils.formatPersianDate(dateUtils.getSaturdayOfWeek(parsedDate))
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    بررسی تعارض بدون ساخت
// @route   POST /api/schedules/check-conflict
// @access  Private (admin, principal, vice_principal)
exports.checkConflict = async (req, res, next) => {
  try {
    const conflicts = await checkConflicts(req.body);
    res.json({
      success: true,
      hasConflict: conflicts.length > 0,
      conflicts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک برنامه
// @route   GET /api/schedules/:id
// @access  Private
exports.getSchedule = async (req, res, next) => {
  try {
    const schedule = await Schedule.findByPk(req.params.id, { include: fullInclude });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'برنامه یافت نشد'
      });
    }

    res.json({
      success: true,
      data: schedule
    });
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد برنامه جدید
// @route   POST /api/schedules
// @access  Private (admin, principal, vice_principal)
exports.createSchedule = async (req, res, next) => {
  try {
    const {
      semesterId, dayOfWeek, periodId, weekParity,
      courseId, teacherId, coTeacherId, locationId, gradeLevel, fieldId, notes
    } = req.body;

    // ۱. تشخیص تعارض
    const conflicts = await checkConflicts({
      semesterId, dayOfWeek, periodId, weekParity: weekParity || 'both',
      teacherId, coTeacherId, locationId, fieldId, gradeLevel
    });

    if (conflicts.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'تعارض در برنامه وجود دارد',
        conflicts
      });
    }

    // ۲. ساخت
    const schedule = await Schedule.create({
      semesterId, dayOfWeek, periodId,
      weekParity: weekParity || 'both',
      courseId, teacherId, coTeacherId, locationId,
      gradeLevel, fieldId, notes
    });

    // ۳. بازگرداندن با include
    const full = await Schedule.findByPk(schedule.id, { include: fullInclude });

    res.status(201).json({
      success: true,
      message: 'برنامه با موفقیت ثبت شد',
      data: full
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی برنامه
// @route   PUT /api/schedules/:id
// @access  Private (admin, principal, vice_principal)
exports.updateSchedule = async (req, res, next) => {
  try {
    const schedule = await Schedule.findByPk(req.params.id);

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'برنامه یافت نشد'
      });
    }

    // ادغام مقادیر قدیمی و جدید برای بررسی تعارض
    const merged = {
      semesterId: req.body.semesterId !== undefined ? req.body.semesterId : schedule.semesterId,
      dayOfWeek: req.body.dayOfWeek !== undefined ? req.body.dayOfWeek : schedule.dayOfWeek,
      periodId: req.body.periodId !== undefined ? req.body.periodId : schedule.periodId,
      weekParity: req.body.weekParity !== undefined ? req.body.weekParity : schedule.weekParity,
      teacherId: req.body.teacherId !== undefined ? req.body.teacherId : schedule.teacherId,
      coTeacherId: req.body.coTeacherId !== undefined ? req.body.coTeacherId : schedule.coTeacherId,
      locationId: req.body.locationId !== undefined ? req.body.locationId : schedule.locationId,
      fieldId: req.body.fieldId !== undefined ? req.body.fieldId : schedule.fieldId,
      gradeLevel: req.body.gradeLevel !== undefined ? req.body.gradeLevel : schedule.gradeLevel
    };

    const conflicts = await checkConflicts(merged, schedule.id);

    if (conflicts.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'تعارض در برنامه وجود دارد',
        conflicts
      });
    }

    await schedule.update(req.body);

    const full = await Schedule.findByPk(schedule.id, { include: fullInclude });

    res.json({
      success: true,
      message: 'برنامه با موفقیت به‌روزرسانی شد',
      data: full
    });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف برنامه
// @route   DELETE /api/schedules/:id
// @access  Private (admin, principal, vice_principal)
exports.deleteSchedule = async (req, res, next) => {
  try {
    const schedule = await Schedule.findByPk(req.params.id);

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'برنامه یافت نشد'
      });
    }

    await schedule.destroy();

    res.json({
      success: true,
      message: 'برنامه با موفقیت حذف شد'
    });
  } catch (error) {
    next(error);
  }
};