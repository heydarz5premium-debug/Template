const { DisciplinaryRecord, Student, User, Location } = require('../models');
const { Op } = require('sequelize');

const baseInclude = [
  { model: Student, as: 'student', attributes: ['id', 'firstName', 'lastName', 'nationalId'] },
  { model: User, as: 'reporterUser', attributes: ['id', 'name'] },
  { model: User, as: 'recorder', attributes: ['id', 'name'] },
  { model: Location, as: 'location', attributes: ['id', 'name', 'type'] }
];

// @desc    دریافت همه موارد انضباطی
// @route   GET /api/disciplinary
exports.getAllRecords = async (req, res, next) => {
  try {
    const { studentId, status, violationType, fromDate, toDate, search } = req.query;

    const where = {};
    if (studentId) where.studentId = studentId;
    if (status) where.status = status;
    if (violationType) where.violationType = { [Op.iLike]: `%${violationType}%` };

    if (fromDate || toDate) {
      where.incidentDate = {};
      if (fromDate) where.incidentDate[Op.gte] = fromDate;
      if (toDate) where.incidentDate[Op.lte] = toDate;
    }

    if (search) {
      where[Op.or] = [
        { studentName: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
        { violationType: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const records = await DisciplinaryRecord.findAll({
      where,
      include: baseInclude,
      order: [['incidentDate', 'DESC'], ['createdAt', 'DESC']]
    });

    res.json({ success: true, count: records.length, data: records });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک مورد
// @route   GET /api/disciplinary/:id
exports.getRecord = async (req, res, next) => {
  try {
    const record = await DisciplinaryRecord.findByPk(req.params.id, { include: baseInclude });
    if (!record) return res.status(404).json({ success: false, message: 'مورد انضباطی یافت نشد' });
    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
};

// @desc    ساخت مورد جدید
// @route   POST /api/disciplinary
exports.createRecord = async (req, res, next) => {
  try {
    const {
      studentId, reporterName, reporterUserId,
      violationType, incidentDate, incidentTime,
      locationName, locationId, description, witnesses
    } = req.body;

    // ⭐ اعتبارسنجی + خواندن studentName از DB
    if (!studentId || !reporterName || !violationType || !incidentDate || !description) {
      return res.status(400).json({
        success: false,
        message: 'فیلدهای الزامی: studentId, reporterName, violationType, incidentDate, description'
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

    const record = await DisciplinaryRecord.create({
      studentId,
      studentName, // ⭐ از DB
      reporterName, reporterUserId,
      violationType, incidentDate, incidentTime,
      locationName, locationId, description, witnesses,
      recordedBy: req.user.id
    });

    const full = await DisciplinaryRecord.findByPk(record.id, { include: baseInclude });

    res.status(201).json({ success: true, message: 'مورد انضباطی ثبت شد', data: full });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی مورد
// @route   PUT /api/disciplinary/:id
exports.updateRecord = async (req, res, next) => {
  try {
    const record = await DisciplinaryRecord.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'مورد انضباطی یافت نشد' });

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

    const full = await DisciplinaryRecord.findByPk(record.id, { include: baseInclude });
    res.json({ success: true, message: 'مورد انضباطی به‌روزرسانی شد', data: full });
  } catch (error) {
    next(error);
  }
};

// @desc    اطلاع به معاونت
// @route   PUT /api/disciplinary/:id/notify-vice-principal
exports.notifyVicePrincipal = async (req, res, next) => {
  try {
    const record = await DisciplinaryRecord.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'مورد انضباطی یافت نشد' });

    const { vicePrincipalName } = req.body;
    if (!vicePrincipalName) {
      return res.status(400).json({ success: false, message: 'نام معاونت (vicePrincipalName) الزامی است' });
    }

    const now = new Date();
    const timestamp = `${now.toLocaleDateString('fa-IR')} - ${now.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}`;

    await record.update({
      notifiedVicePrincipal: true,
      vicePrincipalName,
      vicePrincipalNotifiedAt: timestamp
    });

    res.json({ success: true, message: 'اطلاع‌رسانی به معاونت ثبت شد', data: record });
  } catch (error) {
    next(error);
  }
};

// @desc    اطلاع به والدین
// @route   PUT /api/disciplinary/:id/notify-parent
exports.notifyParent = async (req, res, next) => {
  try {
    const record = await DisciplinaryRecord.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'مورد انضباطی یافت نشد' });

    const { parentContact } = req.body;
    if (!parentContact) {
      return res.status(400).json({ success: false, message: 'مشخصات والدین (parentContact) الزامی است' });
    }

    const now = new Date();
    const timestamp = `${now.toLocaleDateString('fa-IR')} - ${now.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}`;

    await record.update({
      notifiedParent: true,
      parentContact,
      parentNotifiedAt: timestamp
    });

    res.json({ success: true, message: 'اطلاع‌رسانی به والدین ثبت شد', data: record });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف مورد
// @route   DELETE /api/disciplinary/:id
exports.deleteRecord = async (req, res, next) => {
  try {
    const record = await DisciplinaryRecord.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'مورد انضباطی یافت نشد' });

    await record.destroy();
    res.json({ success: true, message: 'مورد انضباطی حذف شد' });
  } catch (error) {
    next(error);
  }
};