const { Field, Student, Course, Schedule, Workshop, ClassRepresentative } = require('../models');
const { Op } = require('sequelize');

// @desc    دریافت همه رشته‌ها (با stats)
// @route   GET /api/fields
exports.getAllFields = async (req, res, next) => {
  try {
    const { branch, group, isActive, search } = req.query;

    const where = {};
    if (branch) where.branch = branch;
    if (group) where.group = group;
    if (isActive !== undefined) where.isActive = isActive === 'true';

    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { code: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const fields = await Field.findAll({
      where,
      order: [['branch', 'ASC'], ['group', 'ASC'], ['name', 'ASC']]
    });

    // ⭐ افزودن stats
    const withStats = await Promise.all(
      fields.map(async (f) => {
        const [students, courses, schedules, workshops, representatives] = await Promise.all([
          Student.count({ where: { fieldId: f.id } }),
          Course.count({ where: { fieldId: f.id } }),
          Schedule.count({ where: { fieldId: f.id } }),
          Workshop.count({ where: { fieldId: f.id } }),
          ClassRepresentative.count({ where: { fieldId: f.id } })
        ]);
        return {
          ...f.toJSON(),
          stats: { students, courses, schedules, workshops, representatives }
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

// @desc    دریافت لیست یکتای شاخه‌ها
// @route   GET /api/fields/branches
exports.getBranches = async (req, res, next) => {
  try {
    const branches = await Field.findAll({
      attributes: ['branch'],
      group: ['branch'],
      order: [['branch', 'ASC']],
      raw: true
    });

    const list = branches.map((b) => b.branch);

    res.json({
      success: true,
      count: list.length,
      data: list
    });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت لیست یکتای گروه‌ها
// @route   GET /api/fields/groups
exports.getGroups = async (req, res, next) => {
  try {
    const { branch } = req.query;

    const where = {};
    if (branch) where.branch = branch;

    const groups = await Field.findAll({
      attributes: ['group', 'branch'],
      where,
      group: ['group', 'branch'],
      order: [['branch', 'ASC'], ['group', 'ASC']],
      raw: true
    });

    res.json({
      success: true,
      count: groups.length,
      data: groups
    });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک رشته با آمار
// @route   GET /api/fields/:id
exports.getField = async (req, res, next) => {
  try {
    const field = await Field.findByPk(req.params.id);

    if (!field) {
      return res.status(404).json({
        success: false,
        message: 'رشته یافت نشد'
      });
    }

    const [studentsCount, coursesCount, schedulesCount, workshopsCount, representativesCount] = await Promise.all([
      Student.count({ where: { fieldId: field.id } }),
      Course.count({ where: { fieldId: field.id } }),
      Schedule.count({ where: { fieldId: field.id } }),
      Workshop.count({ where: { fieldId: field.id } }),
      ClassRepresentative.count({ where: { fieldId: field.id } })
    ]);

    res.json({
      success: true,
      data: {
        ...field.toJSON(),
        stats: {
          students: studentsCount,
          courses: coursesCount,
          schedules: schedulesCount,
          workshops: workshopsCount,
          representatives: representativesCount
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد رشته جدید
// @route   POST /api/fields
exports.createField = async (req, res, next) => {
  try {
    const { name, code, branch, group, description, isActive } = req.body;

    const existingByName = await Field.findOne({ where: { name } });
    if (existingByName) {
      return res.status(400).json({
        success: false,
        message: `رشته‌ای با نام «${name}» از قبل وجود دارد`
      });
    }

    if (code) {
      const existingByCode = await Field.findOne({ where: { code } });
      if (existingByCode) {
        return res.status(400).json({
          success: false,
          message: `رشته‌ای با کد «${code}» از قبل وجود دارد`
        });
      }
    }

    const field = await Field.create({
      name,
      code,
      branch,
      group,
      description,
      isActive: isActive !== undefined ? isActive : true
    });

    res.status(201).json({
      success: true,
      message: 'رشته با موفقیت ثبت شد',
      data: field
    });
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد دسته‌ای رشته‌ها
// @route   POST /api/fields/bulk
exports.bulkCreateFields = async (req, res, next) => {
  try {
    const { fields } = req.body;

    if (!Array.isArray(fields) || fields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'آرایه fields الزامی است و نباید خالی باشد'
      });
    }

    const created = await Field.bulkCreate(fields, {
      validate: true,
      returning: true
    });

    res.status(201).json({
      success: true,
      message: `${created.length} رشته با موفقیت ثبت شد`,
      count: created.length,
      data: created
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی رشته
// @route   PUT /api/fields/:id
exports.updateField = async (req, res, next) => {
  try {
    const field = await Field.findByPk(req.params.id);

    if (!field) {
      return res.status(404).json({
        success: false,
        message: 'رشته یافت نشد'
      });
    }

    if (req.body.name !== undefined && req.body.name !== field.name) {
      const existing = await Field.findOne({
        where: { name: req.body.name, id: { [Op.ne]: field.id } }
      });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `رشته‌ای با نام «${req.body.name}» از قبل وجود دارد`
        });
      }
    }

    if (req.body.code !== undefined && req.body.code !== field.code) {
      const existing = await Field.findOne({
        where: { code: req.body.code, id: { [Op.ne]: field.id } }
      });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `رشته‌ای با کد «${req.body.code}» از قبل وجود دارد`
        });
      }
    }

    await field.update(req.body);

    res.json({
      success: true,
      message: 'رشته با موفقیت به‌روزرسانی شد',
      data: field
    });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف رشته
// @route   DELETE /api/fields/:id
exports.deleteField = async (req, res, next) => {
  try {
    const field = await Field.findByPk(req.params.id);

    if (!field) {
      return res.status(404).json({
        success: false,
        message: 'رشته یافت نشد'
      });
    }

    const [studentsCount, coursesCount, schedulesCount, workshopsCount, representativesCount] = await Promise.all([
      Student.count({ where: { fieldId: field.id } }),
      Course.count({ where: { fieldId: field.id } }),
      Schedule.count({ where: { fieldId: field.id } }),
      Workshop.count({ where: { fieldId: field.id } }),
      ClassRepresentative.count({ where: { fieldId: field.id } })
    ]);

    const totalDeps = studentsCount + coursesCount + schedulesCount + workshopsCount + representativesCount;
    if (totalDeps > 0) {
      return res.status(400).json({
        success: false,
        message: `این رشته ${totalDeps} رکورد وابسته دارد (${studentsCount} دانش‌آموز، ${coursesCount} درس، ${schedulesCount} برنامه، ${workshopsCount} کارگاه، ${representativesCount} نماینده) و قابل حذف نیست.`
      });
    }

    await field.destroy();

    res.json({
      success: true,
      message: 'رشته با موفقیت حذف شد'
    });
  } catch (error) {
    next(error);
  }
};