const { Semester, Schedule, ClassRepresentative, StudentGroup } = require('../models');
const { Op } = require('sequelize');

// @desc    دریافت همه نیمسال‌ها (با stats)
// @route   GET /api/semesters
exports.getAllSemesters = async (req, res, next) => {
  try {
    const { isActive, academicYear, term } = req.query;

    const where = {};
    if (isActive !== undefined) where.isActive = isActive === 'true';
    if (academicYear) where.academicYear = academicYear;
    if (term) where.term = term;

    const semesters = await Semester.findAll({
      where,
      order: [['academicYear', 'DESC'], ['term', 'ASC']]
    });

    // ⭐ افزودن stats
    const withStats = await Promise.all(
      semesters.map(async (s) => {
        const [schedules, representatives, groups] = await Promise.all([
          Schedule.count({ where: { semesterId: s.id } }),
          ClassRepresentative.count({ where: { semesterId: s.id } }),
          StudentGroup.count({ where: { semesterId: s.id } })
        ]);
        return {
          ...s.toJSON(),
          stats: {
            schedules,
            representatives,
            studentGroups: groups
          }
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

// @desc    دریافت نیمسال فعال جاری
// @route   GET /api/semesters/active
exports.getActiveSemester = async (req, res, next) => {
  try {
    const semester = await Semester.findOne({
      where: { isActive: true }
    });

    if (!semester) {
      return res.status(404).json({
        success: false,
        message: 'هیچ نیمسال فعالی وجود ندارد. لطفاً یک نیمسال را فعال کنید.'
      });
    }

    res.json({
      success: true,
      data: semester
    });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک نیمسال با آمار
// @route   GET /api/semesters/:id
exports.getSemester = async (req, res, next) => {
  try {
    const semester = await Semester.findByPk(req.params.id);

    if (!semester) {
      return res.status(404).json({
        success: false,
        message: 'نیمسال یافت نشد'
      });
    }

    const [schedulesCount, representativesCount, groupsCount] = await Promise.all([
      Schedule.count({ where: { semesterId: semester.id } }),
      ClassRepresentative.count({ where: { semesterId: semester.id } }),
      StudentGroup.count({ where: { semesterId: semester.id } })
    ]);

    res.json({
      success: true,
      data: {
        ...semester.toJSON(),
        stats: {
          schedules: schedulesCount,
          representatives: representativesCount,
          studentGroups: groupsCount
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد نیمسال جدید
// @route   POST /api/semesters
exports.createSemester = async (req, res, next) => {
  try {
    const { name, academicYear, term, startDate, endDate, isActive, description } = req.body;

    const existing = await Semester.findOne({
      where: { academicYear, term }
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `نیمسال ${term} سال ${academicYear} از قبل وجود دارد`
      });
    }

    if (isActive === true) {
      await Semester.update(
        { isActive: false },
        { where: { isActive: true } }
      );
    }

    const semester = await Semester.create({
      name,
      academicYear,
      term,
      startDate,
      endDate,
      isActive: isActive === true,
      description
    });

    res.status(201).json({
      success: true,
      message: 'نیمسال با موفقیت ثبت شد',
      data: semester
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی نیمسال
// @route   PUT /api/semesters/:id
exports.updateSemester = async (req, res, next) => {
  try {
    const semester = await Semester.findByPk(req.params.id);

    if (!semester) {
      return res.status(404).json({
        success: false,
        message: 'نیمسال یافت نشد'
      });
    }

    const newYear = req.body.academicYear !== undefined ? req.body.academicYear : semester.academicYear;
    const newTerm = req.body.term !== undefined ? req.body.term : semester.term;

    if (newYear !== semester.academicYear || newTerm !== semester.term) {
      const existing = await Semester.findOne({
        where: {
          academicYear: newYear,
          term: newTerm,
          id: { [Op.ne]: semester.id }
        }
      });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `نیمسال ${newTerm} سال ${newYear} از قبل وجود دارد`
        });
      }
    }

    if (req.body.isActive === true && !semester.isActive) {
      await Semester.update(
        { isActive: false },
        { where: { isActive: true, id: { [Op.ne]: semester.id } } }
      );
    }

    await semester.update(req.body);

    res.json({
      success: true,
      message: 'نیمسال با موفقیت به‌روزرسانی شد',
      data: semester
    });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف نیمسال
// @route   DELETE /api/semesters/:id
exports.deleteSemester = async (req, res, next) => {
  try {
    const semester = await Semester.findByPk(req.params.id);

    if (!semester) {
      return res.status(404).json({
        success: false,
        message: 'نیمسال یافت نشد'
      });
    }

    const [schedulesCount, representativesCount, groupsCount] = await Promise.all([
      Schedule.count({ where: { semesterId: semester.id } }),
      ClassRepresentative.count({ where: { semesterId: semester.id } }),
      StudentGroup.count({ where: { semesterId: semester.id } })
    ]);

    const totalDeps = schedulesCount + representativesCount + groupsCount;
    if (totalDeps > 0) {
      return res.status(400).json({
        success: false,
        message: `این نیمسال ${totalDeps} رکورد وابسته دارد (${schedulesCount} برنامه، ${representativesCount} نماینده، ${groupsCount} گروه) و قابل حذف نیست. ابتدا موارد وابسته را حذف کنید.`
      });
    }

    if (semester.isActive) {
      return res.status(400).json({
        success: false,
        message: 'این نیمسال فعال است. ابتدا نیمسال دیگری را فعال کنید و سپس این یکی را حذف کنید.'
      });
    }

    await semester.destroy();

    res.json({
      success: true,
      message: 'نیمسال با موفقیت حذف شد'
    });
  } catch (error) {
    next(error);
  }
};