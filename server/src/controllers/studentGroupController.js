const { StudentGroup, Student, Course, Semester, Schedule } = require('../models');
const { Op } = require('sequelize');
const { matchEnumValue } = require('../utils/persianUtils');

const baseInclude = [
  { model: Student, as: 'student', attributes: ['id', 'firstName', 'lastName', 'nationalId'] },
  { model: Course, as: 'course', attributes: ['id', 'name', 'code'] },
  { model: Semester, as: 'semester', attributes: ['id', 'name', 'academicYear', 'term'] },
  { model: Schedule, as: 'schedule', attributes: ['id', 'dayOfWeek', 'gradeLevel'] }
];

const VALID_ROLES = [
  'سرپرست تیم',
  'کارشناس فنی و عیب‌یاب',
  'مسئول ابزار و قطعات',
  'مجری تعمیرات',
  'مسئول ایمنی، بهداشت و مستندسازی',
  'عضو عادی'
];

// @desc    دریافت همه عضویت‌ها
// @route   GET /api/student-groups
exports.getAll = async (req, res, next) => {
  try {
    const { studentId, courseId, semesterId, groupName, isActive, search } = req.query;

    const where = {};
    if (studentId) where.studentId = studentId;
    if (courseId) where.courseId = courseId;
    if (semesterId) where.semesterId = semesterId;
    if (groupName) where.groupName = groupName;
    if (isActive !== undefined) where.isActive = isActive === 'true';

    if (search) {
      where.studentName = { [Op.iLike]: `%${search}%` };
    }

    const records = await StudentGroup.findAll({
      where,
      include: baseInclude,
      order: [['groupNumber', 'ASC'], ['role', 'ASC'], ['createdAt', 'DESC']]
    });

    res.json({ success: true, count: records.length, data: records });
  } catch (error) {
    next(error);
  }
};

// @desc    اعضای یک گروه خاص
// @route   GET /api/student-groups/group/:courseId/:semesterId/:groupName
exports.getGroupMembers = async (req, res, next) => {
  try {
    const { courseId, semesterId, groupName } = req.params;

    const records = await StudentGroup.findAll({
      where: { courseId, semesterId, groupName, isActive: true },
      include: baseInclude,
      order: [['role', 'ASC']]
    });

    res.json({ success: true, count: records.length, data: records });
  } catch (error) {
    next(error);
  }
};

// @desc    گروه‌های یک درس-نیمسال
// @route   GET /api/student-groups/course/:courseId/:semesterId
exports.getGroupsByCourse = async (req, res, next) => {
  try {
    const { courseId, semesterId } = req.params;

    const records = await StudentGroup.findAll({
      where: { courseId, semesterId, isActive: true },
      attributes: ['groupName', 'groupNumber'],
      raw: true
    });

    const groupsMap = new Map();
    for (const r of records) {
      const key = r.groupName;
      if (!groupsMap.has(key)) {
        groupsMap.set(key, { groupName: r.groupName, groupNumber: r.groupNumber, memberCount: 0 });
      }
      groupsMap.get(key).memberCount++;
    }

    const groups = Array.from(groupsMap.values()).sort((a, b) =>
      (a.groupNumber || 0) - (b.groupNumber || 0)
    );

    res.json({ success: true, count: groups.length, data: groups });
  } catch (error) {
    next(error);
  }
};

// @desc    یک عضویت
// @route   GET /api/student-groups/:id
exports.getOne = async (req, res, next) => {
  try {
    const record = await StudentGroup.findByPk(req.params.id, { include: baseInclude });
    if (!record) return res.status(404).json({ success: false, message: 'عضویت یافت نشد' });
    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
};

// @desc    افزودن دانش‌آموز به گروه
// @route   POST /api/student-groups
exports.create = async (req, res, next) => {
  try {
    const {
      studentId, courseId, semesterId, scheduleId,
      groupName, groupNumber, role, notes
    } = req.body;

    // ⭐ studentName از DB خوانده می‌شود، نه از کلاینت
    if (!studentId || !courseId || !semesterId || !groupName) {
      return res.status(400).json({
        success: false,
        message: 'فیلدهای الزامی: studentId, courseId, semesterId, groupName'
      });
    }

    const student = await Student.findByPk(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'دانش‌آموز با این studentId یافت نشد'
      });
    }
    const studentName = `${student.firstName} ${student.lastName}`;

    // نرمال‌سازی role
    let normalizedRole = 'عضو عادی';
    if (role) {
      const matched = matchEnumValue(role, VALID_ROLES);
      if (!matched) {
        return res.status(400).json({
          success: false,
          message: `نقش نامعتبر: "${role}". مقادیر مجاز: ${VALID_ROLES.join('، ')}`
        });
      }
      normalizedRole = matched;
    }

    // بررسی عضویت تکراری
    const existing = await StudentGroup.findOne({
      where: { studentId, courseId, semesterId, isActive: true }
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `این دانش‌آموز از قبل در گروه «${existing.groupName}» این درس-نیمسال عضو است`
      });
    }

    // بررسی تعارض نقش
    if (normalizedRole !== 'عضو عادی') {
      const roleConflict = await StudentGroup.findOne({
        where: { courseId, semesterId, groupName, role: normalizedRole, isActive: true }
      });
      if (roleConflict) {
        return res.status(400).json({
          success: false,
          message: `در گروه «${groupName}»، نقش «${normalizedRole}» قبلاً به ${roleConflict.studentName} داده شده است`
        });
      }
    }

    const record = await StudentGroup.create({
      studentId,
      studentName, // ⭐ از DB
      courseId, semesterId, scheduleId,
      groupName, groupNumber,
      role: normalizedRole,
      isActive: true,
      notes
    });

    const full = await StudentGroup.findByPk(record.id, { include: baseInclude });

    res.status(201).json({ success: true, message: 'عضویت ثبت شد', data: full });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی
// @route   PUT /api/student-groups/:id
exports.update = async (req, res, next) => {
  try {
    const record = await StudentGroup.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'عضویت یافت نشد' });

    let updateData = { ...req.body };

    // ⭐ اگر studentId عوض شده، نام را از DB بگیر
    if (updateData.studentId !== undefined && updateData.studentId !== record.studentId) {
      const student = await Student.findByPk(updateData.studentId);
      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'دانش‌آموز جدید یافت نشد'
        });
      }
      updateData.studentName = `${student.firstName} ${student.lastName}`;
    } else {
      // اگر studentId عوض نشده، studentName را نادیده بگیر (ضد دستکاری)
      delete updateData.studentName;
    }

    // نرمال‌سازی role اگر داده شده
    if (updateData.role !== undefined) {
      const matched = matchEnumValue(updateData.role, VALID_ROLES);
      if (!matched) {
        return res.status(400).json({
          success: false,
          message: `نقش نامعتبر: "${updateData.role}". مقادیر مجاز: ${VALID_ROLES.join('، ')}`
        });
      }
      updateData.role = matched;

      if (matched !== 'عضو عادی' && matched !== record.role) {
        const roleConflict = await StudentGroup.findOne({
          where: {
            courseId: record.courseId,
            semesterId: record.semesterId,
            groupName: record.groupName,
            role: matched,
            isActive: true,
            id: { [Op.ne]: record.id }
          }
        });
        if (roleConflict) {
          return res.status(400).json({
            success: false,
            message: `در گروه «${record.groupName}»، نقش «${matched}» قبلاً به ${roleConflict.studentName} داده شده است`
          });
        }
      }
    }

    await record.update(updateData);
    const full = await StudentGroup.findByPk(record.id, { include: baseInclude });
    res.json({ success: true, message: 'عضویت به‌روزرسانی شد', data: full });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف
// @route   DELETE /api/student-groups/:id
exports.deleteRecord = async (req, res, next) => {
  try {
    const record = await StudentGroup.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'عضویت یافت نشد' });

    await record.destroy();
    res.json({ success: true, message: 'عضویت حذف شد' });
  } catch (error) {
    next(error);
  }
};