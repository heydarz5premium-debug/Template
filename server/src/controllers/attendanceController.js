const { Attendance, Student, Course, User, Period, Schedule } = require('../models');
const { Op } = require('sequelize');

const baseInclude = [
  { model: Student, as: 'student', attributes: ['id', 'firstName', 'lastName', 'nationalId'] },
  { model: Course, as: 'course', attributes: ['id', 'name', 'code'] },
  { model: Period, as: 'period', attributes: ['id', 'name', 'order'] },
  { model: Schedule, as: 'schedule', attributes: ['id', 'dayOfWeek', 'gradeLevel'] },
  { model: User, as: 'recorder', attributes: ['id', 'name'] }
];

// ============ تابع کمکی: ساخت داده Attendance ============
async function buildAttendanceData(input, userId) {
  const {
    studentId, date, course, courseName, courseId, status,
    periodId, scheduleId, delayMinutes, isVirtual
  } = input;

  const student = await Student.findByPk(studentId);
  if (!student) {
    const err = new Error('STUDENT_NOT_FOUND');
    err.code = 'STUDENT_NOT_FOUND';
    throw err;
  }
  const studentName = `${student.firstName} ${student.lastName}`;

  const data = {
    studentId,
    studentName, // ⭐ از DB
    date,
    course,
    courseName: courseName || course || 'نامشخص',
    courseId,
    status,
    recordedBy: userId
  };

  // فیلدهای جدید (اختیاری)
  if (periodId) data.periodId = periodId;
  if (scheduleId) data.scheduleId = scheduleId;
  if (delayMinutes !== undefined && delayMinutes !== null) {
    const dm = parseInt(delayMinutes, 10);
    if (isNaN(dm) || dm < 0 || dm > 180) {
      const err = new Error('DELAY_RANGE');
      err.code = 'DELAY_RANGE';
      throw err;
    }
    data.delayMinutes = dm;
  }
  if (isVirtual !== undefined) data.isVirtual = !!isVirtual;

  return data;
}

function handleAttendanceError(err, res) {
  if (err.code === 'STUDENT_NOT_FOUND') {
    return res.status(404).json({ success: false, message: 'دانش‌آموز با این studentId یافت نشد' });
  }
  if (err.code === 'DELAY_RANGE') {
    return res.status(400).json({ success: false, message: 'delayMinutes باید بین 0 تا 180 باشد' });
  }
  return null;
}

// @desc    دریافت همه حضور و غیاب‌ها
// @route   GET /api/attendance
exports.getAllAttendance = async (req, res, next) => {
  try {
    const {
      date, fromDate, toDate, studentId, courseId, course,
      status, periodId, scheduleId, isVirtual
    } = req.query;

    const where = {};
    if (studentId) where.studentId = studentId;
    if (courseId) where.courseId = courseId;
    if (course) where.courseName = course;
    if (status) where.status = status;
    if (periodId) where.periodId = periodId;
    if (scheduleId) where.scheduleId = scheduleId;
    if (isVirtual !== undefined) where.isVirtual = isVirtual === 'true';

    if (date) where.date = date;
    if (fromDate || toDate) {
      where.date = where.date || {};
      if (fromDate) where.date[Op.gte] = fromDate;
      if (toDate) where.date[Op.lte] = toDate;
    }

    const attendances = await Attendance.findAll({
      where,
      include: baseInclude,
      order: [['date', 'DESC'], ['createdAt', 'DESC']]
    });

    res.json({ success: true, count: attendances.length, data: attendances });
  } catch (error) {
    next(error);
  }
};

// @desc    حضور و غیاب یک دانش‌آموز
// @route   GET /api/attendance/student/:studentId
exports.getStudentAttendance = async (req, res, next) => {
  try {
    const { courseId, fromDate, toDate, status } = req.query;
    const where = { studentId: req.params.studentId };
    if (courseId) where.courseId = courseId;
    if (status) where.status = status;
    if (fromDate || toDate) {
      where.date = {};
      if (fromDate) where.date[Op.gte] = fromDate;
      if (toDate) where.date[Op.lte] = toDate;
    }

    const attendances = await Attendance.findAll({
      where,
      include: baseInclude,
      order: [['date', 'DESC']]
    });

    res.json({ success: true, count: attendances.length, data: attendances });
  } catch (error) {
    next(error);
  }
};

// @desc    حضور و غیاب یک تاریخ
// @route   GET /api/attendance/by-date?date=1404/07/08
exports.getDailyAttendance = async (req, res, next) => {
  try {
    const { date, courseId, periodId, status } = req.query;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: 'پارامتر date الزامی است (مثال: ?date=1404/07/08)'
      });
    }

    const where = { date };
    if (courseId) where.courseId = courseId;
    if (periodId) where.periodId = periodId;
    if (status) where.status = status;

    const attendances = await Attendance.findAll({
      where,
      include: baseInclude,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      count: attendances.length,
      data: attendances,
      meta: { date }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک رکورد
// @route   GET /api/attendance/:id
exports.getAttendance = async (req, res, next) => {
  try {
    const attendance = await Attendance.findByPk(req.params.id, { include: baseInclude });
    if (!attendance) {
      return res.status(404).json({ success: false, message: 'رکورد حضور و غیاب یافت نشد' });
    }
    res.json({ success: true, data: attendance });
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد رکورد
// @route   POST /api/attendance
exports.createAttendance = async (req, res, next) => {
  try {
    let data;
    try {
      data = await buildAttendanceData(req.body, req.user.id);
    } catch (err) {
      const handled = handleAttendanceError(err, res);
      if (handled) return handled;
      throw err;
    }

    const attendance = await Attendance.create(data);
    const full = await Attendance.findByPk(attendance.id, { include: baseInclude });

    res.status(201).json({ success: true, message: 'حضور و غیاب ثبت شد', data: full });
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد دسته‌ای
// @route   POST /api/attendance/bulk
exports.bulkCreateAttendance = async (req, res, next) => {
  try {
    const { records } = req.body;
    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ success: false, message: 'آرایه records الزامی است' });
    }

    const built = [];
    for (let i = 0; i < records.length; i++) {
      try {
        const data = await buildAttendanceData(records[i], req.user.id);
        built.push(data);
      } catch (err) {
        const handled = handleAttendanceError(err, res);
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

    const created = await Attendance.bulkCreate(built, { returning: true });

    res.status(201).json({
      success: true,
      message: `${created.length} رکورد ثبت شد`,
      data: created
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی
// @route   PUT /api/attendance/:id
exports.updateAttendance = async (req, res, next) => {
  try {
    const attendance = await Attendance.findByPk(req.params.id);
    if (!attendance) {
      return res.status(404).json({ success: false, message: 'رکورد یافت نشد' });
    }

    // اگر studentId عوض شده، نام را از DB بگیر
    if (req.body.studentId && req.body.studentId !== attendance.studentId) {
      const student = await Student.findByPk(req.body.studentId);
      if (!student) {
        return res.status(404).json({ success: false, message: 'دانش‌آموز جدید یافت نشد' });
      }
      req.body.studentName = `${student.firstName} ${student.lastName}`;
    } else {
      delete req.body.studentName;
    }

    // اعتبارسنجی delayMinutes
    if (req.body.delayMinutes !== undefined && req.body.delayMinutes !== null) {
      const dm = parseInt(req.body.delayMinutes, 10);
      if (isNaN(dm) || dm < 0 || dm > 180) {
        return res.status(400).json({ success: false, message: 'delayMinutes باید بین 0 تا 180 باشد' });
      }
      req.body.delayMinutes = dm;
    }

    await attendance.update(req.body);
    const full = await Attendance.findByPk(attendance.id, { include: baseInclude });

    res.json({ success: true, message: 'به‌روزرسانی شد', data: full });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف
// @route   DELETE /api/attendance/:id
exports.deleteAttendance = async (req, res, next) => {
  try {
    const attendance = await Attendance.findByPk(req.params.id);
    if (!attendance) {
      return res.status(404).json({ success: false, message: 'رکورد یافت نشد' });
    }
    await attendance.destroy();
    res.json({ success: true, message: 'حذف شد' });
  } catch (error) {
    next(error);
  }
};

// @desc    آمار حضور و غیاب
// @route   GET /api/attendance/stats
exports.getAttendanceStats = async (req, res, next) => {
  try {
    const { date, courseId, fromDate, toDate } = req.query;
    const where = {};
    if (date) where.date = date;
    if (courseId) where.courseId = courseId;
    if (fromDate || toDate) {
      where.date = where.date || {};
      if (fromDate) where.date[Op.gte] = fromDate;
      if (toDate) where.date[Op.lte] = toDate;
    }

    const attendances = await Attendance.findAll({ where });

    const stats = {
      total: attendances.length,
      present: attendances.filter((a) => a.status === 'حاضر').length,
      absent: attendances.filter((a) => a.status === 'غایب').length,
      late: attendances.filter((a) => a.status === 'تاخیر').length,
      leave: attendances.filter((a) => a.status === 'مرخصی').length,
      virtual: attendances.filter((a) => a.isVirtual).length,
      totalDelayMinutes: attendances
        .filter((a) => a.delayMinutes)
        .reduce((sum, a) => sum + a.delayMinutes, 0)
    };

    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};