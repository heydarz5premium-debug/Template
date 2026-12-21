const { Op } = require('sequelize'); // بهتر است Op در بالای فایل باشد
const { Teacher, User, Course, Workshop, UserRole } = require('../models');


// @desc    دریافت همه اساتید (فقط کسانی که حداقل یک نقش فعال دارند)
// @route   GET /api/teachers
// @access  Private
exports.getAllTeachers = async (req, res, next) => {
  try {
    const { status, type, search } = req.query;

    let where = {};
    if (status) where.status = status;
    if (type) where.type = type;
    
    if (search) {
      where[Op.or] = [
        { firstName: { [Op.iLike]: `%${search}%` } },
        { lastName: { [Op.iLike]: `%${search}%` } },
        { specialization: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const teachers = await Teacher.findAll({
      where,
      distinct: true, // جلوگیری از تکرار رکوردها در صورت داشتن چند نقش فعال
      include: [
        {
          model: User,
          as: 'user',
          required: true, // INNER JOIN: معلم حتماً باید کاربر مرتبط داشته باشد
          where: {
            isActive: true // حساب کاربری پایه باید فعال باشد
          },
          include: [
            {
              model: UserRole,
              as: 'userRoles',
              required: true, // INNER JOIN: کاربر حتماً باید حداقل یک نقش داشته باشد
              where: {
                isActive: true // و آن نقش باید فعال باشد
              }
            }
          ]
        },
        { model: Course, as: 'courses' },
        { model: Workshop, as: 'supervisedWorkshops' }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      count: teachers.length,
      data: teachers
    });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک استاد
// @route   GET /api/teachers/:id
// @access  Private
exports.getTeacher = async (req, res, next) => {
  try {
    const teacher = await Teacher.findByPk(req.params.id, {
      include: [
        { model: User, as: 'user' },
        { model: Course, as: 'courses' },
        { model: Workshop, as: 'supervisedWorkshops' }
      ]
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'استاد یافت نشد'
      });
    }

    res.json({
      success: true,
      data: teacher
    });
  } catch (error) {
    next(error);
  }
};

// @desc    ایجاد استاد جدید
// @route   POST /api/teachers
// @access  Private (admin, principal)
exports.createTeacher = async (req, res, next) => {
  try {
    const {
      firstName, lastName, nationalId, phone,
      specialization, type, workshop, experience, status
    } = req.body;

    // اعتبارسنجی نوع (اگر داده شده)
    const VALID_TYPES = [
      'دبیر', 'هنرآموز', 'استادکار',
      'مدیر', 'معاون', 'سرپرست', 'انباردار', 'سایر'
    ];
    if (type && !VALID_TYPES.includes(type)) {
      return res.status(400).json({
        success: false,
        message: `نوع نامعتبر: "${type}". مقادیر مجاز: ${VALID_TYPES.join('، ')}`
      });
    }

    const teacher = await Teacher.create({
      firstName,
      lastName,
      nationalId,
      phone,
      specialization,
      type: type || 'دبیر', // پیش‌فرض
      workshop,
      experience: experience || 0,
      status: status || 'فعال'
    });

    res.status(201).json({
      success: true,
      message: 'استاد با موفقیت ثبت شد',
      data: teacher
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی استاد
// @route   PUT /api/teachers/:id
// @access  Private (admin, principal)
exports.updateTeacher = async (req, res, next) => {
  try {
    const teacher = await Teacher.findByPk(req.params.id);

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'استاد یافت نشد'
      });
    }

    // اعتبارسنجی نوع (اگر در حال تغییر است)
    if (req.body.type !== undefined) {
      const VALID_TYPES = [
        'دبیر', 'هنرآموز', 'استادکار',
        'مدیر', 'معاون', 'سرپرست', 'انباردار', 'سایر'
      ];
      if (!VALID_TYPES.includes(req.body.type)) {
        return res.status(400).json({
          success: false,
          message: `نوع نامعتبر: "${req.body.type}". مقادیر مجاز: ${VALID_TYPES.join('، ')}`
        });
      }
    }

    await teacher.update(req.body);

    res.json({
      success: true,
      message: 'استاد با موفقیت به‌روزرسانی شد',
      data: teacher
    });
  } catch (error) {
    next(error);
  }
};

// @desc    حذف استاد
// @route   DELETE /api/teachers/:id
// @access  Private (admin)
exports.deleteTeacher = async (req, res, next) => {
  try {
    const teacher = await Teacher.findByPk(req.params.id);

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'استاد یافت نشد'
      });
    }

    await teacher.destroy();

    res.json({
      success: true,
      message: 'استاد با موفقیت حذف شد'
    });
  } catch (error) {
    next(error);
  }
};