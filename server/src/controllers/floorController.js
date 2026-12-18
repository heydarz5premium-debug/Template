const { Floor, Building, Location } = require('../models');
const { Op } = require('sequelize');

// @desc    دریافت همه طبقات
// @route   GET /api/floors
exports.getAllFloors = async (req, res, next) => {
  try {
    const { buildingId, isActive, search } = req.query;
    const where = {};
    if (buildingId) where.buildingId = buildingId;
    if (isActive !== undefined) where.isActive = isActive === 'true';
    if (search) where.name = { [Op.iLike]: `%${search}%` };

    const floors = await Floor.findAll({
      where,
      include: [{ model: Building, as: 'building', attributes: ['id', 'name', 'campusId'] }],
      order: [['buildingId', 'ASC'], ['sortOrder', 'ASC'], ['floorNumber', 'ASC']]
    });

    const withStats = await Promise.all(
      floors.map(async (f) => {
        const locationsCount = await Location.count({ where: { floorId: f.id } });
        return {
          ...f.toJSON(),
          stats: { locations: locationsCount }
        };
      })
    );

    res.json({ success: true, count: withStats.length, data: withStats });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک طبقه
// @route   GET /api/floors/:id
exports.getFloor = async (req, res, next) => {
  try {
    const floor = await Floor.findByPk(req.params.id, {
      include: [
        { model: Building, as: 'building', attributes: ['id', 'name', 'campusId', 'isActive'] }
      ]
    });
    if (!floor) {
      return res.status(404).json({
        success: false,
        message: 'طبقه یافت نشد',
        code: 'FLOOR_NOT_FOUND'
      });
    }

    const locationsCount = await Location.count({ where: { floorId: floor.id } });

    res.json({
      success: true,
      data: {
        ...floor.toJSON(),
        stats: { locations: locationsCount }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد طبقه
// @route   POST /api/floors
exports.createFloor = async (req, res, next) => {
  try {
    const { buildingId, name, floorNumber, sortOrder, description, isActive } = req.body;

    // اعتبارسنجی
    if (!buildingId) {
      return res.status(400).json({
        success: false,
        message: 'ساختمان الزامی است',
        code: 'BUILDING_REQUIRED'
      });
    }
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'نام طبقه الزامی است',
        code: 'NAME_REQUIRED'
      });
    }
    if (floorNumber === undefined || floorNumber === null) {
      return res.status(400).json({
        success: false,
        message: 'شماره طبقه الزامی است',
        code: 'FLOOR_NUMBER_REQUIRED'
      });
    }

    // بررسی ساختمان
    const building = await Building.findByPk(buildingId);
    if (!building) {
      return res.status(400).json({
        success: false,
        message: 'ساختمان انتخاب‌شده یافت نشد',
        code: 'BUILDING_NOT_FOUND'
      });
    }

    // Soft Block: ساختمان غیرفعال
    if (!building.isActive) {
      return res.status(400).json({
        success: false,
        message: 'ساختمان انتخاب‌شده غیرفعال است. ابتدا آن را فعال کنید.',
        code: 'BUILDING_INACTIVE'
      });
    }

    // بررسی یکتایی floorNumber
    const floorNum = parseInt(floorNumber, 10);
    const existing = await Floor.findOne({
      where: { buildingId, floorNumber: floorNum }
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `طبقه‌ای با شماره ${floorNum} در این ساختمان از قبل وجود دارد`,
        code: 'FLOOR_NUMBER_EXISTS'
      });
    }

    // sortOrder: اگر خالی باشد، از floorNumber * 10
    let finalSortOrder;
    if (sortOrder !== undefined && sortOrder !== null && sortOrder !== '') {
      finalSortOrder = parseInt(sortOrder, 10);
    } else {
      finalSortOrder = floorNum * 10;
    }

    const floor = await Floor.create({
      buildingId,
      name: name.trim(),
      floorNumber: floorNum,
      sortOrder: finalSortOrder,
      description: description?.trim() || null,
      isActive: isActive !== undefined ? isActive : true
    });

    res.status(201).json({
      success: true,
      message: 'طبقه با موفقیت ثبت شد',
      data: floor
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی طبقه
// @route   PUT /api/floors/:id
exports.updateFloor = async (req, res, next) => {
  try {
    const floor = await Floor.findByPk(req.params.id);
    if (!floor) {
      return res.status(404).json({
        success: false,
        message: 'طبقه یافت نشد',
        code: 'FLOOR_NOT_FOUND'
      });
    }

    // تغییر ساختمان در این فاز مجاز نیست
    if (req.body.buildingId !== undefined && req.body.buildingId !== floor.buildingId) {
      return res.status(400).json({
        success: false,
        message: 'تغییر ساختمان طبقه در این نسخه مجاز نیست. ابتدا فضاهای وابسته را مدیریت کنید.',
        code: 'BUILDING_CHANGE_NOT_ALLOWED'
      });
    }

    // بررسی یکتایی floorNumber (اگر تغییر کرده)
    if (req.body.floorNumber !== undefined && parseInt(req.body.floorNumber, 10) !== floor.floorNumber) {
      const newFloorNum = parseInt(req.body.floorNumber, 10);
      const existing = await Floor.findOne({
        where: {
          buildingId: floor.buildingId,
          floorNumber: newFloorNum,
          id: { [Op.ne]: floor.id }
        }
      });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `طبقه‌ای با شماره ${newFloorNum} در این ساختمان از قبل وجود دارد`,
          code: 'FLOOR_NUMBER_EXISTS'
        });
      }
      req.body.floorNumber = newFloorNum;
      // نکته: sortOrder تغییر نمی‌کند (طبق تصمیم Q12)
    }

    // Soft Block: فعال‌سازی در ساختمان غیرفعال
    if (req.body.isActive === true && !floor.isActive) {
      const building = await Building.findByPk(floor.buildingId);
      if (!building || !building.isActive) {
        return res.status(400).json({
          success: false,
          message: 'نمی‌توان طبقه را در ساختمان غیرفعال فعال کرد. ابتدا ساختمان را فعال کنید.',
          code: 'BUILDING_INACTIVE'
        });
      }
    }

    // نرمال‌سازی
    if (req.body.name !== undefined) req.body.name = req.body.name.trim();
    if (req.body.description !== undefined) req.body.description = req.body.description?.trim() || null;
    if (req.body.sortOrder !== undefined) req.body.sortOrder = parseInt(req.body.sortOrder, 10);

    await floor.update(req.body);

    res.json({
      success: true,
      message: 'طبقه با موفقیت به‌روزرسانی شد',
      data: floor
    });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف طبقه
// @route   DELETE /api/floors/:id
exports.deleteFloor = async (req, res, next) => {
  try {
    const floor = await Floor.findByPk(req.params.id);
    if (!floor) {
      return res.status(404).json({
        success: false,
        message: 'طبقه یافت نشد',
        code: 'FLOOR_NOT_FOUND'
      });
    }

    const locationsCount = await Location.count({ where: { floorId: floor.id } });
    if (locationsCount > 0) {
      return res.status(400).json({
        success: false,
        message: `این طبقه ${locationsCount} فضای وابسته دارد و قابل حذف نیست. ابتدا فضاها را حذف یا منتقل کنید.`,
        code: 'FLOOR_HAS_DEPENDENCIES'
      });
    }

    await floor.destroy();
    res.json({ success: true, message: 'طبقه با موفقیت حذف شد' });
  } catch (error) {
    next(error);
  }
};