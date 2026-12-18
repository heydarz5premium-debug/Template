const { Period, Schedule } = require('../models');
const { Op } = require('sequelize');

// @desc    دریافت همه زنگ‌ها
// @route   GET /api/periods
// @access  Private (admin, principal, vice_principal, teacher, student, parent)
exports.getAllPeriods = async (req, res, next) => {
  try {
    const { isActive } = req.query;

    let where = {};
    if (isActive !== undefined) where.isActive = isActive === 'true';

    const periods = await Period.findAll({
      where,
      order: [['order', 'ASC']]
    });

    res.json({
      success: true,
      count: periods.length,
      data: periods
    });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک زنگ
// @route   GET /api/periods/:id
// @access  Private
exports.getPeriod = async (req, res, next) => {
  try {
    const period = await Period.findByPk(req.params.id);

    if (!period) {
      return res.status(404).json({
        success: false,
        message: 'زنگ یافت نشد'
      });
    }

    res.json({
      success: true,
      data: period
    });
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد زنگ جدید
// @route   POST /api/periods
// @access  Private (admin, principal, vice_principal)
exports.createPeriod = async (req, res, next) => {
  try {
    const { name, order, startTime, endTime, isActive } = req.body;

    // بررسی یکتایی order
    const existing = await Period.findOne({ where: { order } });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `زنگی با ترتیب ${order} از قبل وجود دارد`
      });
    }

    // بررسی صحت زمان
    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (!timeRegex.test(startTime) || !timeRegex.test(endTime)) {
      return res.status(400).json({
        success: false,
        message: 'فرمت زمان باید HH:MM باشد (مثال: 08:00)'
      });
    }

    if (startTime >= endTime) {
      return res.status(400).json({
        success: false,
        message: 'زمان شروع باید قبل از زمان پایان باشد'
      });
    }

    const period = await Period.create({
      name,
      order,
      startTime,
      endTime,
      isActive: isActive !== undefined ? isActive : true
    });

    res.status(201).json({
      success: true,
      message: 'زنگ با موفقیت ثبت شد',
      data: period
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی زنگ
// @route   PUT /api/periods/:id
// @access  Private (admin, principal, vice_principal)
exports.updatePeriod = async (req, res, next) => {
  try {
    const period = await Period.findByPk(req.params.id);

    if (!period) {
      return res.status(404).json({
        success: false,
        message: 'زنگ یافت نشد'
      });
    }

    // اگر order در حال تغییر است، یکتایی را بررسی کن
    if (req.body.order !== undefined && req.body.order !== period.order) {
      const existing = await Period.findOne({
        where: { order: req.body.order, id: { [Op.ne]: period.id } }
      });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `زنگی با ترتیب ${req.body.order} از قبل وجود دارد`
        });
      }
    }

    // اگر زمان‌ها در حال تغییرند، اعتبارسنجی کن
    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (req.body.startTime !== undefined && !timeRegex.test(req.body.startTime)) {
      return res.status(400).json({
        success: false,
        message: 'فرمت startTime باید HH:MM باشد'
      });
    }
    if (req.body.endTime !== undefined && !timeRegex.test(req.body.endTime)) {
      return res.status(400).json({
        success: false,
        message: 'فرمت endTime باید HH:MM باشد'
      });
    }

    const newStart = req.body.startTime !== undefined ? req.body.startTime : period.startTime;
    const newEnd = req.body.endTime !== undefined ? req.body.endTime : period.endTime;
    if (newStart >= newEnd) {
      return res.status(400).json({
        success: false,
        message: 'زمان شروع باید قبل از زمان پایان باشد'
      });
    }

    await period.update(req.body);

    res.json({
      success: true,
      message: 'زنگ با موفقیت به‌روزرسانی شد',
      data: period
    });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف زنگ
// @route   DELETE /api/periods/:id
// @access  Private (admin, principal)
exports.deletePeriod = async (req, res, next) => {
  try {
    const period = await Period.findByPk(req.params.id);

    if (!period) {
      return res.status(404).json({
        success: false,
        message: 'زنگ یافت نشد'
      });
    }

    // بررسی وابستگی — اگر در برنامه هفتگی استفاده شده، حذف نکن
    const usageCount = await Schedule.count({ where: { periodId: period.id } });
    if (usageCount > 0) {
      return res.status(400).json({
        success: false,
        message: `این زنگ در ${usageCount} برنامه هفتگی استفاده شده و قابل حذف نیست. ابتدا برنامه‌های مرتبط را حذف کنید.`
      });
    }

    await period.destroy();

    res.json({
      success: true,
      message: 'زنگ با موفقیت حذف شد'
    });
  } catch (error) {
    next(error);
  }
};