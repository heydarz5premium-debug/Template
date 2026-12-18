const { Building, Campus, Floor, Location } = require('../models');
const { Op } = require('sequelize');
const VALID_TYPES = [
  'آموزشی', 'کارگاهی', 'اداری', 'عمومی', 'ورزشی', 'خدماتی', 'سایر'
];

// ============ Helper: بررسی یکتایی code در محدوده Campus ============
async function isCodeAvailable(code, campusId, excludeId = null) {
  if (!code) return true;
  const where = { code, campusId };
  if (excludeId) where.id = { [Op.ne]: excludeId };
  const count = await Building.count({ where });
  return count === 0;
}

// ============ Helper: بررسی Soft Block ============
// اگر Campus غیرفعال است، ایجاد/فعال‌سازی Building جدید ممنوع
async function checkCampusActive(campusId) {
  const campus = await Campus.findByPk(campusId);
  if (!campus) {
    return { ok: false, status: 400, message: 'پردیس انتخاب‌شده یافت نشد', code: 'CAMPUS_NOT_FOUND' };
  }
  if (!campus.isActive) {
    return {
      ok: false,
      status: 400,
      message: 'پردیس انتخاب‌شده غیرفعال است. ابتدا آن را فعال کنید.',
      code: 'CAMPUS_INACTIVE'
    };
  }
  return { ok: true, campus };
}

// ============ Helper: محاسبه effectiveIsActive ============
// وضعیت مؤثر: Building.isActive && Campus.isActive
async function computeEffectiveStatus(building) {
  const campus = await Campus.findByPk(building.campusId, { attributes: ['isActive'] });
  return building.isActive && (campus?.isActive || false);
}

// @desc    دریافت همه ساختمان‌ها
// @route   GET /api/buildings
exports.getAllBuildings = async (req, res, next) => {
  try {
    const { campusId, type, isActive, search } = req.query;
    const where = {};
    if (campusId) where.campusId = campusId;
    if (type) where.type = type;
    if (isActive !== undefined) where.isActive = isActive === 'true';
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { code: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const buildings = await Building.findAll({
      where,
      include: [
        { model: Campus, as: 'campus', attributes: ['id', 'name', 'code', 'isActive'] }
      ],
      order: [['campusId', 'ASC'], ['sortOrder', 'ASC'], ['name', 'ASC']]
    });

    const withStats = await Promise.all(
      buildings.map(async (b) => {
        const [floorsCount, locationsCount] = await Promise.all([
          Floor.count({ where: { buildingId: b.id } }),
          Location.count({ where: { buildingId: b.id } })
        ]);
        return {
          ...b.toJSON(),
          effectiveIsActive: b.isActive && (b.campus?.isActive || false),
          stats: { floors: floorsCount, locations: locationsCount }
        };
      })
    );

    res.json({ success: true, count: withStats.length, data: withStats });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک ساختمان
// @route   GET /api/buildings/:id
exports.getBuilding = async (req, res, next) => {
  try {
    const building = await Building.findByPk(req.params.id, {
      include: [
        { model: Campus, as: 'campus', attributes: ['id', 'name', 'code', 'isActive'] },
        {
          model: Floor,
          as: 'floors',
          attributes: ['id', 'name', 'floorNumber', 'sortOrder', 'isActive'],
          separate: true,
          order: [['sortOrder', 'ASC'], ['floorNumber', 'ASC']]
        }
      ]
    });

    if (!building) {
      return res.status(404).json({
        success: false,
        message: 'ساختمان یافت نشد',
        code: 'BUILDING_NOT_FOUND'
      });
    }

    const [floorsCount, locationsCount] = await Promise.all([
      Floor.count({ where: { buildingId: building.id } }),
      Location.count({ where: { buildingId: building.id } })
    ]);

    res.json({
      success: true,
      data: {
        ...building.toJSON(),
        effectiveIsActive: building.isActive && (building.campus?.isActive || false),
        stats: { floors: floorsCount, locations: locationsCount }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد ساختمان
// @route   POST /api/buildings
exports.createBuilding = async (req, res, next) => {
  try {
    const { campusId, name, code, type, description, isActive, sortOrder } = req.body;

    // اعتبارسنجی
    if (!campusId) {
      return res.status(400).json({
        success: false,
        message: 'پردیس الزامی است',
        code: 'CAMPUS_REQUIRED'
      });
    }
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'نام ساختمان الزامی است',
        code: 'NAME_REQUIRED'
      });
    }
    if (!type) {
      return res.status(400).json({
        success: false,
        message: 'نوع ساختمان الزامی است',
        code: 'TYPE_REQUIRED'
      });
    }
    if (!VALID_TYPES.includes(type)) {
      return res.status(400).json({
        success: false,
        message: `نوع ساختمان نامعتبر است. مقادیر مجاز: ${VALID_TYPES.join('، ')}`,
        code: 'INVALID_TYPE'
      });
    }

    // Soft Block: Campus باید فعال باشد
    const campusCheck = await checkCampusActive(campusId);
    if (!campusCheck.ok) {
      return res.status(campusCheck.status).json({
        success: false,
        message: campusCheck.message,
        code: campusCheck.code
      });
    }

    // بررسی یکتایی code در همان Campus
    if (code && code.trim()) {
      const available = await isCodeAvailable(code.trim(), campusId);
      if (!available) {
        return res.status(400).json({
          success: false,
          message: `ساختمانی با کد «${code}» در این پردیس از قبل وجود دارد`,
          code: 'CODE_EXISTS'
        });
      }
    }

    const building = await Building.create({
      campusId,
      name: name.trim(),
      code: code?.trim() || null,
      type,
      description: description?.trim() || null,
      isActive: isActive !== undefined ? isActive : true,
      sortOrder: sortOrder !== undefined ? parseInt(sortOrder, 10) : 0
    });

    res.status(201).json({
      success: true,
      message: 'ساختمان با موفقیت ثبت شد',
      data: building
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی ساختمان
// @route   PUT /api/buildings/:id
exports.updateBuilding = async (req, res, next) => {
  try {
    const building = await Building.findByPk(req.params.id);
    if (!building) {
      return res.status(404).json({
        success: false,
        message: 'ساختمان یافت نشد',
        code: 'BUILDING_NOT_FOUND'
      });
    }

    // تغییر campusId در این فاز مجاز نیست
    if (req.body.campusId !== undefined && req.body.campusId !== building.campusId) {
      return res.status(400).json({
        success: false,
        message: 'تغییر پردیس ساختمان در این نسخه مجاز نیست. ابتدا طبقات و فضاهای وابسته را مدیریت کنید.',
        code: 'CAMPUS_CHANGE_NOT_ALLOWED'
      });
    }
    // اعتبارسنجی type (اگر تغییر کرده)
    if (req.body.type !== undefined && !VALID_TYPES.includes(req.body.type)) {
      return res.status(400).json({
        success: false,
        message: `نوع ساختمان نامعتبر است. مقادیر مجاز: ${VALID_TYPES.join('، ')}`,
        code: 'INVALID_TYPE'
      });
    }

    // Soft Block: فعال‌سازی در Campus غیرفعال
    if (req.body.isActive === true && !building.isActive) {
      const campus = await Campus.findByPk(building.campusId);
      if (!campus || !campus.isActive) {
        return res.status(400).json({
          success: false,
          message: 'نمی‌توان ساختمان را در پردیس غیرفعال فعال کرد. ابتدا پردیس را فعال کنید.',
          code: 'CAMPUS_INACTIVE'
        });
      }
    }

    // بررسی یکتایی code (اگر تغییر کرده)
    if (req.body.code !== undefined && req.body.code !== building.code) {
      if (req.body.code && req.body.code.trim()) {
        const available = await isCodeAvailable(req.body.code.trim(), building.campusId, building.id);
        if (!available) {
          return res.status(400).json({
            success: false,
            message: `ساختمانی با کد «${req.body.code}» در این پردیس از قبل وجود دارد`,
            code: 'CODE_EXISTS'
          });
        }
      }
      req.body.code = req.body.code?.trim() || null;
    }

    // نرمال‌سازی
    if (req.body.name !== undefined) req.body.name = req.body.name.trim();
    if (req.body.description !== undefined) req.body.description = req.body.description?.trim() || null;
    if (req.body.sortOrder !== undefined) req.body.sortOrder = parseInt(req.body.sortOrder, 10);

    await building.update(req.body);

    res.json({
      success: true,
      message: 'ساختمان با موفقیت به‌روزرسانی شد',
      data: building
    });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف ساختمان
// @route   DELETE /api/buildings/:id
exports.deleteBuilding = async (req, res, next) => {
  try {
    const building = await Building.findByPk(req.params.id);
    if (!building) {
      return res.status(404).json({
        success: false,
        message: 'ساختمان یافت نشد',
        code: 'BUILDING_NOT_FOUND'
      });
    }

    // بررسی وابستگی‌ها
    const floorsCount = await Floor.count({ where: { buildingId: building.id } });
    const locationsCount = await Location.count({ where: { buildingId: building.id } });

    if (floorsCount > 0 || locationsCount > 0) {
      return res.status(400).json({
        success: false,
        message: `این ساختمان ${floorsCount} طبقه و ${locationsCount} فضای وابسته دارد و قابل حذف نیست. ابتدا موارد وابسته را حذف کنید.`,
        code: 'BUILDING_HAS_DEPENDENCIES'
      });
    }

    await building.destroy();
    res.json({ success: true, message: 'ساختمان با موفقیت حذف شد' });
  } catch (error) {
    next(error);
  }
};