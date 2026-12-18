const { Location, Campus, Building, Floor, User, Schedule, DisciplinaryRecord, Workshop } = require('../models');
const { Op } = require('sequelize');
const {
  checkLocationCodeUniqueness,
  checkCycle,
  isValidResponsiblePerson,
  checkSpatialRelationships,
} = require('../utils/validationHelpers');

// ============ اعتبارسنجی ENUM type ============
const VALID_TYPES = [
  'کلاس', 'کارگاه', 'آزمایشگاه',
  'سالن ورزشی', 'زمین ورزشی', 'دفتر',
  'سالن اجتماعات', 'سالن امتحانات', 'کتابخانه',
  'نمازخانه', 'بوفه', 'انبار',
  'اتاق سرور', 'اتاق نگهبانی', 'پارکینگ',
  'سرویس بهداشتی', 'سایر'
];

const VALID_STATUSES = ['فعال', 'غیرفعال', 'در حال تعمیر'];

// ============ include پایه ============
const BASE_INCLUDE = [
  { model: Campus, as: 'campus', attributes: ['id', 'name', 'code', 'isActive'] },
  { model: Building, as: 'building', attributes: ['id', 'name', 'type', 'isActive'] },
  { model: Floor, as: 'floor', attributes: ['id', 'name', 'floorNumber'] },
  {
    model: Location,
    as: 'parentLocation',
    attributes: ['id', 'name', 'code']
  },
  {
    model: User,
    as: 'responsiblePerson',
    attributes: ['id', 'name', 'role', 'isActive']
  },
];

// ============ Helper: محاسبه effectiveStatus ============
function computeEffectiveIsActive(location) {
  if (!location) return false;
  if (location.status !== 'فعال') return false;
  if (!location.campus || !location.campus.isActive) return false;
  if (location.building && !location.building.isActive) return false;
  if (location.floor && !location.floor.isActive) return false;
  return true;
}

// @desc    دریافت همه فضاها
// @route   GET /api/locations
exports.getAllLocations = async (req, res, next) => {
  try {
    const { campusId, buildingId, floorId, parentLocationId, type, status, search } = req.query;

    const where = {};
    if (campusId) where.campusId = campusId;
    if (buildingId) where.buildingId = buildingId;
    if (floorId) where.floorId = floorId;
    if (parentLocationId) where.parentLocationId = parentLocationId;
    if (type) where.type = type;
    if (status) where.status = status;

    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { code: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const locations = await Location.findAll({
      where,
      include: BASE_INCLUDE,
      order: [['sortOrder', 'ASC'], ['name', 'ASC']]
    });

    const withStats = await Promise.all(
      locations.map(async (loc) => {
        const [childrenCount, schedulesCount, workshopsCount, disciplinaryCount] =
          await Promise.all([
            Location.count({ where: { parentLocationId: loc.id } }),
            Schedule.count({ where: { locationId: loc.id } }),
            Workshop.count({ where: { locationId: loc.id } }),
            DisciplinaryRecord.count({ where: { locationId: loc.id } })
          ]);

        const json = loc.toJSON();
        return {
          ...json,
          effectiveIsActive: computeEffectiveIsActive(json),
          stats: {
            children: childrenCount,
            schedules: schedulesCount,
            workshops: workshopsCount,
            disciplinaryRecords: disciplinaryCount
          }
        };
      })
    );

    res.json({ success: true, count: withStats.length, data: withStats });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک فضا
// @route   GET /api/locations/:id
exports.getLocation = async (req, res, next) => {
  try {
    const location = await Location.findByPk(req.params.id, {
      include: [
        ...BASE_INCLUDE,
        {
          model: Location,
          as: 'children',
          attributes: ['id', 'name', 'code', 'type', 'status'],
          separate: true,
          order: [['sortOrder', 'ASC'], ['name', 'ASC']]
        }
      ]
    });

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'فضا یافت نشد',
        code: 'LOCATION_NOT_FOUND'
      });
    }

    const [childrenCount, schedulesCount, workshopsCount, disciplinaryCount] =
      await Promise.all([
        Location.count({ where: { parentLocationId: location.id } }),
        Schedule.count({ where: { locationId: location.id } }),
        Workshop.count({ where: { locationId: location.id } }),
        DisciplinaryRecord.count({ where: { locationId: location.id } })
      ]);

    const json = location.toJSON();
    res.json({
      success: true,
      data: {
        ...json,
        effectiveIsActive: computeEffectiveIsActive(json),
        stats: {
          children: childrenCount,
          schedules: schedulesCount,
          workshops: workshopsCount,
          disciplinaryRecords: disciplinaryCount
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد فضا
// @route   POST /api/locations
exports.createLocation = async (req, res, next) => {
  try {
    const {
      campusId, buildingId, floorId, parentLocationId,
      name, code, type, area, capacity, equipment,
      responsiblePersonId, status, sortOrder, description
    } = req.body;

    // ۱. اعتبارسنجی پایه
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false, message: 'نام فضا الزامی است', code: 'NAME_REQUIRED'
      });
    }
    if (!type) {
      return res.status(400).json({
        success: false, message: 'نوع فضا الزامی است', code: 'TYPE_REQUIRED'
      });
    }
    if (!VALID_TYPES.includes(type)) {
      return res.status(400).json({
        success: false,
        message: `نوع فضا نامعتبر است. مقادیر مجاز: ${VALID_TYPES.join('، ')}`,
        code: 'INVALID_TYPE'
      });
    }
    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `وضعیت نامعتبر است. مقادیر مجاز: ${VALID_STATUSES.join('، ')}`,
        code: 'INVALID_STATUS'
      });
    }

    // ۲. بررسی روابط مکانی + Soft Block
    const spatialCheck = await checkSpatialRelationships({
      campusId, buildingId: buildingId || null, floorId: floorId || null,
      parentLocationId: parentLocationId || null
    });
    if (!spatialCheck.ok) {
      return res.status(spatialCheck.code === 'CAMPUS_NOT_FOUND' ? 400 : 400).json({
        success: false, message: spatialCheck.message, code: spatialCheck.code
      });
    }

    // ۳. بررسی یکتایی code
    if (code && code.trim()) {
      const codeCheck = await checkLocationCodeUniqueness({
        code: code.trim(), campusId,
        buildingId: buildingId || null,
        floorId: floorId || null,
        parentLocationId: parentLocationId || null
      });
      if (!codeCheck.ok) {
        return res.status(400).json({
          success: false,
          message: `فضایی با کد «${code}» در این محدوده از قبل وجود دارد`,
          code: 'CODE_EXISTS'
        });
      }
    }

    // ۴. بررسی چرخه (اگر parent داده شده)
    if (parentLocationId) {
      const cycleCheck = await checkCycle({ locationId: null, newParentId: parentLocationId });
      if (!cycleCheck.ok) {
        return res.status(400).json({
          success: false, message: cycleCheck.message, code: cycleCheck.code
        });
      }
    }

    // ۵. بررسی مسئول فضا
    if (responsiblePersonId) {
      const respCheck = await isValidResponsiblePerson(responsiblePersonId);
      if (!respCheck.ok) {
        return res.status(400).json({
          success: false, message: respCheck.message, code: respCheck.code
        });
      }
    }

    // ۶. ساخت
    const location = await Location.create({
      campusId,
      buildingId: buildingId || null,
      floorId: floorId || null,
      parentLocationId: parentLocationId || null,
      name: name.trim(),
      code: code?.trim() || null,
      type,
      area: area !== undefined && area !== null ? parseFloat(area) : null,
      capacity: capacity !== undefined && capacity !== null ? parseInt(capacity, 10) : null,
      equipment: Array.isArray(equipment) ? equipment : [],
      responsiblePersonId: responsiblePersonId || null,
      status: status || 'فعال',
      sortOrder: sortOrder !== undefined ? parseInt(sortOrder, 10) : 0,
      description: description?.trim() || null
    });

    res.status(201).json({
      success: true,
      message: 'فضا با موفقیت ثبت شد',
      data: location
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی فضا
// @route   PUT /api/locations/:id
exports.updateLocation = async (req, res, next) => {
  try {
    const location = await Location.findByPk(req.params.id);
    if (!location) {
      return res.status(404).json({
        success: false, message: 'فضا یافت نشد', code: 'LOCATION_NOT_FOUND'
      });
    }

    // مقادیر merged برای اعتبارسنجی
    const merged = {
      campusId: req.body.campusId !== undefined ? req.body.campusId : location.campusId,
      buildingId: req.body.buildingId !== undefined ? req.body.buildingId : location.buildingId,
      floorId: req.body.floorId !== undefined ? req.body.floorId : location.floorId,
      parentLocationId: req.body.parentLocationId !== undefined ? req.body.parentLocationId : location.parentLocationId,
    };

    // ۱. بررسی نوع (اگر تغییر کرده)
    if (req.body.type !== undefined && !VALID_TYPES.includes(req.body.type)) {
      return res.status(400).json({
        success: false,
        message: `نوع فضا نامعتبر است. مقادیر مجاز: ${VALID_TYPES.join('، ')}`,
        code: 'INVALID_TYPE'
      });
    }

    // ۲. بررسی وضعیت (اگر تغییر کرده)
    if (req.body.status !== undefined && !VALID_STATUSES.includes(req.body.status)) {
      return res.status(400).json({
        success: false,
        message: `وضعیت نامعتبر است. مقادیر مجاز: ${VALID_STATUSES.join('، ')}`,
        code: 'INVALID_STATUS'
      });
    }

    // ۳. بررسی روابط مکانی + Soft Block
    const spatialCheck = await checkSpatialRelationships(merged);
    if (!spatialCheck.ok) {
      return res.status(400).json({
        success: false, message: spatialCheck.message, code: spatialCheck.code
      });
    }

    // ۴. بررسی چرخه (اگر parent در حال تغییر است)
    if (req.body.parentLocationId !== undefined && req.body.parentLocationId !== location.parentLocationId) {
      const cycleCheck = await checkCycle({
        locationId: location.id,
        newParentId: req.body.parentLocationId || null
      });
      if (!cycleCheck.ok) {
        return res.status(400).json({
          success: false, message: cycleCheck.message, code: cycleCheck.code
        });
      }
    }

    // ۵. بررسی یکتایی code (اگر تغییر کرده)
    if (req.body.code !== undefined && req.body.code !== location.code) {
      if (req.body.code && req.body.code.trim()) {
        const codeCheck = await checkLocationCodeUniqueness(
          {
            code: req.body.code.trim(),
            campusId: merged.campusId,
            buildingId: merged.buildingId,
            floorId: merged.floorId,
            parentLocationId: merged.parentLocationId
          },
          location.id
        );
        if (!codeCheck.ok) {
          return res.status(400).json({
            success: false,
            message: `فضایی با کد «${req.body.code}» در این محدوده از قبل وجود دارد`,
            code: 'CODE_EXISTS'
          });
        }
      }
      req.body.code = req.body.code?.trim() || null;
    }

    // ۶. بررسی مسئول فضا (اگر تغییر کرده)
    if (req.body.responsiblePersonId !== undefined && req.body.responsiblePersonId !== location.responsiblePersonId) {
      if (req.body.responsiblePersonId) {
        const respCheck = await isValidResponsiblePerson(req.body.responsiblePersonId);
        if (!respCheck.ok) {
          return res.status(400).json({
            success: false, message: respCheck.message, code: respCheck.code
          });
        }
      }
    }

    // ۷. نرمال‌سازی
    if (req.body.name !== undefined) req.body.name = req.body.name.trim();
    if (req.body.description !== undefined) req.body.description = req.body.description?.trim() || null;
    if (req.body.sortOrder !== undefined) req.body.sortOrder = parseInt(req.body.sortOrder, 10);
    if (req.body.area !== undefined && req.body.area !== null) req.body.area = parseFloat(req.body.area);
    if (req.body.capacity !== undefined && req.body.capacity !== null) req.body.capacity = parseInt(req.body.capacity, 10);
    if (req.body.equipment !== undefined && !Array.isArray(req.body.equipment)) {
      return res.status(400).json({
        success: false, message: 'equipment باید آرایه باشد', code: 'INVALID_EQUIPMENT'
      });
    }

    await location.update(req.body);

    res.json({
      success: true,
      message: 'فضا با موفقیت به‌روزرسانی شد',
      data: location
    });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف فضا
// @route   DELETE /api/locations/:id
exports.deleteLocation = async (req, res, next) => {
  try {
    const location = await Location.findByPk(req.params.id);
    if (!location) {
      return res.status(404).json({
        success: false, message: 'فضا یافت نشد', code: 'LOCATION_NOT_FOUND'
      });
    }

    // بررسی وابستگی‌ها
    const childrenCount = await Location.count({ where: { parentLocationId: location.id } });
    if (childrenCount > 0) {
      return res.status(400).json({
        success: false,
        message: `این فضا ${childrenCount} زیرفضای وابسته دارد و قابل حذف نیست. ابتدا زیرفضاها را حذف یا منتقل کنید.`,
        code: 'LOCATION_HAS_CHILDREN'
      });
    }

    const schedulesCount = await Schedule.count({ where: { locationId: location.id } });
    if (schedulesCount > 0) {
      return res.status(400).json({
        success: false,
        message: `این فضا ${schedulesCount} برنامه هفتگی دارد و قابل حذف نیست. ابتدا برنامه‌های مرتبط را حذف کنید.`,
        code: 'LOCATION_HAS_SCHEDULES'
      });
    }

    // Workshop و DisciplinaryRecord با SET NULL خودکار مدیریت می‌شوند
    await location.destroy();

    res.json({ success: true, message: 'فضا با موفقیت حذف شد' });
  } catch (error) {
    next(error);
  }
};