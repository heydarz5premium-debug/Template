const { Permission, Role } = require('../models');
const { Op } = require('sequelize');

// @desc    دریافت همه Permissionها
// @route   GET /api/permissions
// @access  admin, principal
exports.getAllPermissions = async (req, res, next) => {
  try {
    const { category, scope, isSensitive, restrictedTo, search } = req.query;

    const where = { isActive: true };
    if (category) where.category = category;
    if (scope) where.scope = scope;
    if (isSensitive !== undefined) where.isSensitive = isSensitive === 'true';
    if (restrictedTo) {
      where.restrictedTo = { [Op.contains]: [restrictedTo] };
    }
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { label: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const permissions = await Permission.findAll({
      where,
      order: [
        ['category', 'ASC'],
        ['sortOrder', 'ASC'],
        ['name', 'ASC'],
      ],
    });

    res.json({ success: true, count: permissions.length, data: permissions });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت Permissionها به تفکیک دسته
// @route   GET /api/permissions/by-category
// @access  admin, principal
exports.getPermissionsByCategory = async (req, res, next) => {
  try {
    const permissions = await Permission.findAll({
      where: { isActive: true },
      order: [
        ['category', 'ASC'],
        ['sortOrder', 'ASC'],
        ['name', 'ASC'],
      ],
    });

    // گروه‌بندی بر اساس category
    const grouped = permissions.reduce((acc, p) => {
      if (!acc[p.category]) acc[p.category] = [];
      acc[p.category].push(p);
      return acc;
    }, {});

    // فهرست دسته‌ها
    const categories = Object.keys(grouped).map((cat) => ({
      name: cat,
      count: grouped[cat].length,
      permissions: grouped[cat],
    }));

    res.json({ success: true, count: categories.length, data: categories });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک Permission
// @route   GET /api/permissions/:id
// @access  admin, principal
exports.getPermission = async (req, res, next) => {
  try {
    const permission = await Permission.findByPk(req.params.id);
    if (!permission) {
      return res.status(404).json({
        success: false,
        message: 'Permission یافت نشد',
        code: 'PERMISSION_NOT_FOUND',
      });
    }

    // آمار استفاده: چند SubRole از این Permission استفاده می‌کند
    const subRolesUsingIt = await Permission.sequelize.models.SubRole.count({
      where: { permissions: { [Op.contains]: [permission.name] } },
    });

    // آمار استفاده در Roleها
    const rolesUsingIt = await Role.count({
      where: { basePermissions: { [Op.contains]: [permission.name] } },
    });

    res.json({
      success: true,
      data: {
        ...permission.toJSON(),
        stats: { subRoles: subRolesUsingIt, roles: rolesUsingIt },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت لیست دسته‌ها
// @route   GET /api/permissions/categories
// @access  admin, principal
exports.getCategories = async (req, res, next) => {
  try {
    const result = await Permission.findAll({
      attributes: [
        'category',
        [Permission.sequelize.fn('COUNT', Permission.sequelize.col('id')), 'count'],
      ],
      where: { isActive: true },
      group: ['category'],
      order: [['category', 'ASC']],
      raw: true,
    });

    res.json({ success: true, count: result.length, data: result });
  } catch (error) {
    next(error);
  }
};