const { Workshop, Teacher, Location, Field, Schedule, StudentGroup } = require('../models');
const { Op } = require('sequelize');

// ============ include پایه ============
const baseInclude = [
  { model: Teacher, as: 'supervisor', attributes: ['id', 'firstName', 'lastName', 'nationalId'] },
  { model: Location, as: 'location', attributes: ['id', 'name', 'type', 'buildingId'] },
  { model: Field, as: 'fieldInfo', attributes: ['id', 'name', 'branch', 'group'] }
];

// ============ اعتبارسنجی category ============
const VALID_CATEGORIES = [
  'مکانیک خودرو و صنایع فلزی',
  'الکتروتکنیک و الکترونیک',
  'تأسیسات و ماشین‌ابزار',
  'صنایع چوب و عمران',
  'سایر'
];

const VALID_STATUSES = ['فعال', 'تعمیر', 'غیرفعال'];

// @desc    دریافت همه کارگاه‌ها (با stats)
// @route   GET /api/workshops
exports.getAllWorkshops = async (req, res, next) => {
  try {
    const { field, fieldId, category, status, search } = req.query;

    const where = {};
    if (field) where.field = field;         // legacy
    if (fieldId) where.fieldId = fieldId;    // new FK
    if (category) where.category = category;
    if (status) where.status = status;

    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { supervisorName: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const workshops = await Workshop.findAll({
      where,
      include: baseInclude,
      order: [['name', 'ASC']]
    });

    // ⭐ افزودن stats (تعداد schedules در همان locationId)
    const withStats = await Promise.all(
      workshops.map(async (w) => {
        let schedulesCount = 0;
        if (w.locationId) {
          schedulesCount = await Schedule.count({ where: { locationId: w.locationId } });
        }
        return {
          ...w.toJSON(),
          stats: { schedules: schedulesCount }
        };
      })
    );

    res.json({
      success: true,
      count: withStats.length,
      data: withStats
    });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک کارگاه با آمار
// @route   GET /api/workshops/:id
exports.getWorkshop = async (req, res, next) => {
  try {
    const workshop = await Workshop.findByPk(req.params.id, { include: baseInclude });

    if (!workshop) {
      return res.status(404).json({
        success: false,
        message: 'کارگاه یافت نشد'
      });
    }

    let schedulesCount = 0;
    if (workshop.locationId) {
      schedulesCount = await Schedule.count({ where: { locationId: workshop.locationId } });
    }

    res.json({
      success: true,
      data: {
        ...workshop.toJSON(),
        stats: { schedules: schedulesCount }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد کارگاه جدید
// @route   POST /api/workshops
exports.createWorkshop = async (req, res, next) => {
  try {
    const {
      name, category, field, fieldId,
      capacity, equipment, locationId,
      supervisorName, supervisorId, status
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'نام کارگاه الزامی است'
      });
    }

    if (category && !VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `دسته نامعتبر: "${category}". مقادیر مجاز: ${VALID_CATEGORIES.join('، ')}`
      });
    }

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `وضعیت نامعتبر: "${status}". مقادیر مجاز: ${VALID_STATUSES.join('، ')}`
      });
    }

    // اعتبارسنجی fieldId
    if (fieldId) {
      const exists = await Field.findByPk(fieldId);
      if (!exists) {
        return res.status(400).json({
          success: false,
          message: 'رشته انتخاب‌شده وجود ندارد'
        });
      }
    }

    // اعتبارسنجی locationId
    if (locationId) {
      const exists = await Location.findByPk(locationId);
      if (!exists) {
        return res.status(400).json({
          success: false,
          message: 'مکان انتخاب‌شده وجود ندارد'
        });
      }
    }

    // اعتبارسنجی supervisorId
    if (supervisorId) {
      const exists = await Teacher.findByPk(supervisorId);
      if (!exists) {
        return res.status(400).json({
          success: false,
          message: 'سرپرست انتخاب‌شده وجود ندارد'
        });
      }
    }

    const workshop = await Workshop.create({
      name: name.trim(),
      category: category || null,
      field: field || null,
      fieldId: fieldId || null,
      capacity: capacity !== undefined && capacity !== null ? parseInt(capacity, 10) : null,
      equipment: Array.isArray(equipment) ? equipment : [],
      locationId: locationId || null,
      supervisorName: supervisorName || null,
      supervisorId: supervisorId || null,
      status: status || 'فعال'
    });

    const full = await Workshop.findByPk(workshop.id, { include: baseInclude });

    res.status(201).json({
      success: true,
      message: 'کارگاه با موفقیت ثبت شد',
      data: { ...full.toJSON(), stats: { schedules: 0 } }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی کارگاه
// @route   PUT /api/workshops/:id
exports.updateWorkshop = async (req, res, next) => {
  try {
    const workshop = await Workshop.findByPk(req.params.id);

    if (!workshop) {
      return res.status(404).json({
        success: false,
        message: 'کارگاه یافت نشد'
      });
    }

    if (req.body.category !== undefined && req.body.category !== null) {
      if (!VALID_CATEGORIES.includes(req.body.category)) {
        return res.status(400).json({
          success: false,
          message: `دسته نامعتبر: "${req.body.category}". مقادیر مجاز: ${VALID_CATEGORIES.join('، ')}`
        });
      }
    }

    if (req.body.status !== undefined) {
      if (!VALID_STATUSES.includes(req.body.status)) {
        return res.status(400).json({
          success: false,
          message: `وضعیت نامعتبر: "${req.body.status}". مقادیر مجاز: ${VALID_STATUSES.join('، ')}`
        });
      }
    }

    if (req.body.fieldId !== undefined && req.body.fieldId !== null) {
      const exists = await Field.findByPk(req.body.fieldId);
      if (!exists) {
        return res.status(400).json({
          success: false,
          message: 'رشته انتخاب‌شده وجود ندارد'
        });
      }
    }

    if (req.body.locationId !== undefined && req.body.locationId !== null) {
      const exists = await Location.findByPk(req.body.locationId);
      if (!exists) {
        return res.status(400).json({
          success: false,
          message: 'مکان انتخاب‌شده وجود ندارد'
        });
      }
    }

    if (req.body.supervisorId !== undefined && req.body.supervisorId !== null) {
      const exists = await Teacher.findByPk(req.body.supervisorId);
      if (!exists) {
        return res.status(400).json({
          success: false,
          message: 'سرپرست انتخاب‌شده وجود ندارد'
        });
      }
    }

    // نرمال‌سازی capacity
    if (req.body.capacity !== undefined && req.body.capacity !== null) {
      req.body.capacity = parseInt(req.body.capacity, 10);
    }

    // نرمال‌سازی equipment
    if (req.body.equipment !== undefined && !Array.isArray(req.body.equipment)) {
      return res.status(400).json({
        success: false,
        message: 'equipment باید آرایه باشد'
      });
    }

    await workshop.update(req.body);

    const full = await Workshop.findByPk(workshop.id, { include: baseInclude });
    let schedulesCount = 0;
    if (full.locationId) {
      schedulesCount = await Schedule.count({ where: { locationId: full.locationId } });
    }

    res.json({
      success: true,
      message: 'کارگاه با موفقیت به‌روزرسانی شد',
      data: { ...full.toJSON(), stats: { schedules: schedulesCount } }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف کارگاه
// @route   DELETE /api/workshops/:id
exports.deleteWorkshop = async (req, res, next) => {
  try {
    const workshop = await Workshop.findByPk(req.params.id);

    if (!workshop) {
      return res.status(404).json({
        success: false,
        message: 'کارگاه یافت نشد'
      });
    }

    // بررسی وابستگی (schedules در همان مکان + studentGroups در همان مکان)
    let schedulesCount = 0;
    if (workshop.locationId) {
      schedulesCount = await Schedule.count({ where: { locationId: workshop.locationId } });
    }

    if (schedulesCount > 0) {
      return res.status(400).json({
        success: false,
        message: `این کارگاه ${schedulesCount} برنامه هفتگی دارد و قابل حذف نیست. ابتدا برنامه‌های مرتبط را حذف کنید.`
      });
    }

    await workshop.destroy();

    res.json({
      success: true,
      message: 'کارگاه با موفقیت حذف شد'
    });
  } catch (error) {
    next(error);
  }
};