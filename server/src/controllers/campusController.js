const { Campus, Building, Location } = require('../models');
const { Op } = require('sequelize');

// ============ Helper: بررسی یکتایی code ============
async function isCodeAvailable(code, excludeId = null) {
  if (!code) return true;
  const where = { code };
  if (excludeId) where.id = { [Op.ne]: excludeId };
  const count = await Campus.count({ where });
  return count === 0;
}

// @desc    دریافت همه پردیس‌ها
// @route   GET /api/campuses
exports.getAllCampuses = async (req, res, next) => {
  try {
    const { isActive, search } = req.query;
    const where = {};
    if (isActive !== undefined) where.isActive = isActive === 'true';
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { code: { [Op.iLike]: `%${search}%` } },
        { address: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const campuses = await Campus.findAll({
      where,
      order: [['sortOrder', 'ASC'], ['name', 'ASC']]
    });

    // افزودن stats سبک
    const withStats = await Promise.all(
      campuses.map(async (c) => {
        const [buildingsCount, locationsCount] = await Promise.all([
          Building.count({ where: { campusId: c.id } }),
          Location.count({ where: { campusId: c.id } })
        ]);
        return {
          ...c.toJSON(),
          stats: { buildings: buildingsCount, locations: locationsCount }
        };
      })
    );

    res.json({ success: true, count: withStats.length, data: withStats });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک پردیس
// @route   GET /api/campuses/:id
exports.getCampus = async (req, res, next) => {
  try {
    const campus = await Campus.findByPk(req.params.id, {
      include: [
        {
          model: Building,
          as: 'buildings',
          attributes: ['id', 'name', 'type', 'isActive', 'sortOrder'],
          separate: true,
          order: [['sortOrder', 'ASC'], ['name', 'ASC']]
        }
      ]
    });

    if (!campus) {
      return res.status(404).json({
        success: false,
        message: 'پردیس یافت نشد',
        code: 'CAMPUS_NOT_FOUND'
      });
    }

    const [buildingsCount, locationsCount] = await Promise.all([
      Building.count({ where: { campusId: campus.id } }),
      Location.count({ where: { campusId: campus.id } })
    ]);

    res.json({
      success: true,
      data: {
        ...campus.toJSON(),
        stats: { buildings: buildingsCount, locations: locationsCount }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد پردیس
// @route   POST /api/campuses
exports.createCampus = async (req, res, next) => {
  try {
    const { name, code, address, description, isActive, sortOrder } = req.body;

    // اعتبارسنجی
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'نام پردیس الزامی است',
        code: 'NAME_REQUIRED'
      });
    }
    if (!address || !address.trim()) {
      return res.status(400).json({
        success: false,
        message: 'آدرس پردیس الزامی است',
        code: 'ADDRESS_REQUIRED'
      });
    }

    if (code && code.trim()) {
      const available = await isCodeAvailable(code.trim());
      if (!available) {
        return res.status(400).json({
          success: false,
          message: `پردیسی با کد «${code}» از قبل وجود دارد`,
          code: 'CODE_EXISTS'
        });
      }
    }

    const campus = await Campus.create({
      name: name.trim(),
      code: code?.trim() || null,
      address: address.trim(),
      description: description?.trim() || null,
      isActive: isActive !== undefined ? isActive : true,
      sortOrder: sortOrder !== undefined ? parseInt(sortOrder, 10) : 0
    });

    res.status(201).json({
      success: true,
      message: 'پردیس با موفقیت ثبت شد',
      data: campus
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی پردیس
// @route   PUT /api/campuses/:id
exports.updateCampus = async (req, res, next) => {
  try {
    const campus = await Campus.findByPk(req.params.id);
    if (!campus) {
      return res.status(404).json({
        success: false,
        message: 'پردیس یافت نشد',
        code: 'CAMPUS_NOT_FOUND'
      });
    }

    // بررسی یکتایی code (اگر تغییر کرده)
    if (req.body.code !== undefined && req.body.code !== campus.code) {
      if (req.body.code && req.body.code.trim()) {
        const available = await isCodeAvailable(req.body.code.trim(), campus.id);
        if (!available) {
          return res.status(400).json({
            success: false,
            message: `پردیسی با کد «${req.body.code}» از قبل وجود دارد`,
            code: 'CODE_EXISTS'
          });
        }
      }
      req.body.code = req.body.code?.trim() || null;
    }

    // نرمال‌سازی
    if (req.body.name !== undefined) req.body.name = req.body.name.trim();
    if (req.body.address !== undefined) req.body.address = req.body.address.trim();
    if (req.body.description !== undefined) req.body.description = req.body.description?.trim() || null;
    if (req.body.sortOrder !== undefined) req.body.sortOrder = parseInt(req.body.sortOrder, 10);

    await campus.update(req.body);

    res.json({
      success: true,
      message: 'پردیس با موفقیت به‌روزرسانی شد',
      data: campus
    });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف پردیس
// @route   DELETE /api/campuses/:id
exports.deleteCampus = async (req, res, next) => {
  try {
    const campus = await Campus.findByPk(req.params.id);
    if (!campus) {
      return res.status(404).json({
        success: false,
        message: 'پردیس یافت نشد',
        code: 'CAMPUS_NOT_FOUND'
      });
    }

    // بررسی وابستگی‌ها
    const buildingsCount = await Building.count({ where: { campusId: campus.id } });
    const locationsCount = await Location.count({ where: { campusId: campus.id } });

    if (buildingsCount > 0 || locationsCount > 0) {
      return res.status(400).json({
        success: false,
        message: `این پردیس ${buildingsCount} ساختمان و ${locationsCount} فضای وابسته دارد و قابل حذف نیست. ابتدا موارد وابسته را حذف کنید.`,
        code: 'CAMPUS_HAS_DEPENDENCIES'
      });
    }

    await campus.destroy();
    res.json({ success: true, message: 'پردیس با موفقیت حذف شد' });
  } catch (error) {
    next(error);
  }
};