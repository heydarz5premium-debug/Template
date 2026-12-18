const { GatePass, Student, User, Period } = require('../models');
const { Op } = require('sequelize');

const baseInclude = [
  { model: Student, as: 'student', attributes: ['id', 'firstName', 'lastName', 'nationalId'] },
  { model: Period, as: 'period', attributes: ['id', 'name', 'order'] },
  { model: User, as: 'authorizedBy', attributes: ['id', 'name'] },
  { model: User, as: 'recorder', attributes: ['id', 'name'] }
];

// @desc    دریافت همه GatePassها
// @route   GET /api/gate-passes
exports.getAllGatePasses = async (req, res, next) => {
  try {
    const { studentId, type, date, fromDate, toDate, search } = req.query;

    const where = {};
    if (studentId) where.studentId = studentId;
    if (type) where.type = type;
    if (date) where.date = date;

    if (fromDate || toDate) {
      where.date = where.date || {};
      if (fromDate) where.date[Op.gte] = fromDate;
      if (toDate) where.date[Op.lte] = toDate;
    }

    if (search) {
      where[Op.or] = [
        { studentName: { [Op.iLike]: `%${search}%` } },
        { authorizedByName: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const records = await GatePass.findAll({
      where,
      include: baseInclude,
      order: [['date', 'DESC'], ['createdAt', 'DESC']]
    });

    res.json({ success: true, count: records.length, data: records });
  } catch (error) {
    next(error);
  }
};

// @desc    GatePassهای یک دانش‌آموز
// @route   GET /api/gate-passes/student/:studentId
exports.getStudentGatePasses = async (req, res, next) => {
  try {
    const records = await GatePass.findAll({
      where: { studentId: req.params.studentId },
      include: baseInclude,
      order: [['date', 'DESC']]
    });

    res.json({ success: true, count: records.length, data: records });
  } catch (error) {
    next(error);
  }
};

// @desc    یک GatePass
// @route   GET /api/gate-passes/:id
exports.getGatePass = async (req, res, next) => {
  try {
    const record = await GatePass.findByPk(req.params.id, { include: baseInclude });
    if (!record) return res.status(404).json({ success: false, message: 'رکورد ورود/خروج یافت نشد' });
    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
};

// @desc    ساخت GatePass جدید
// @route   POST /api/gate-passes
exports.createGatePass = async (req, res, next) => {
  try {
    const {
      studentId, type, date,
      periodId, periodName, entryTime, exitTime,
      authorizedByName, authorizedByUserId, description
    } = req.body;

    // ⭐ اعتبارسنجی + خواندن studentName از DB
    if (!studentId || !type || !date || !authorizedByName) {
      return res.status(400).json({
        success: false,
        message: 'فیلدهای الزامی: studentId, type, date, authorizedByName'
      });
    }

    if (type === 'ورود' && !entryTime) {
      return res.status(400).json({ success: false, message: 'برای type=ورود، entryTime الزامی است' });
    }
    if (type === 'خروج' && !exitTime) {
      return res.status(400).json({ success: false, message: 'برای type=خروج، exitTime الزامی است' });
    }

    const student = await Student.findByPk(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'دانش‌آموز با این studentId یافت نشد'
      });
    }
    const studentName = `${student.firstName} ${student.lastName}`;

    const record = await GatePass.create({
      studentId,
      studentName, // ⭐ از DB
      type, date,
      periodId, periodName, entryTime, exitTime,
      authorizedByName, authorizedByUserId, description,
      recordedBy: req.user.id
    });

    const full = await GatePass.findByPk(record.id, { include: baseInclude });

    res.status(201).json({ success: true, message: 'رکورد ورود/خروج ثبت شد', data: full });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی
// @route   PUT /api/gate-passes/:id
exports.updateGatePass = async (req, res, next) => {
  try {
    const record = await GatePass.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'رکورد ورود/خروج یافت نشد' });

    let updateData = { ...req.body };

    // ⭐ اگر studentId عوض شده، نام را از DB بگیر
    if (updateData.studentId !== undefined && updateData.studentId !== record.studentId) {
      const student = await Student.findByPk(updateData.studentId);
      if (!student) {
        return res.status(404).json({ success: false, message: 'دانش‌آموز جدید یافت نشد' });
      }
      updateData.studentName = `${student.firstName} ${student.lastName}`;
    } else {
      delete updateData.studentName;
    }

    await record.update(updateData);
    const full = await GatePass.findByPk(record.id, { include: baseInclude });
    res.json({ success: true, message: 'رکورد ورود/خروج به‌روزرسانی شد', data: full });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف
// @route   DELETE /api/gate-passes/:id
exports.deleteGatePass = async (req, res, next) => {
  try {
    const record = await GatePass.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'رکورد ورود/خروج یافت نشد' });

    await record.destroy();
    res.json({ success: true, message: 'رکورد ورود/خروج حذف شد' });
  } catch (error) {
    next(error);
  }
};