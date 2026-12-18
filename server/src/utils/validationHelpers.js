const { User, Teacher, Location, Campus, Building, Floor } = require('../models');
const { Op } = require('sequelize');

// ============ نقش‌های مجاز مسئول فضا ============
const ALLOWED_RESPONSIBLE_ROLES = ['admin', 'principal', 'vice_principal', 'teacher'];

// ============ بررسی یکتایی code در Scope مربوطه ============
async function checkLocationCodeUniqueness(
  { code, campusId, buildingId, floorId, parentLocationId },
  excludeId = null
) {
  if (!code) return { ok: true };

  const where = { code };
  if (excludeId) where.id = { [Op.ne]: excludeId };

  // تعیین scope دقیقاً مطابق ۴ Partial Unique Index
  if (parentLocationId) {
    // زیرفضا: (parentLocationId, code)
    where.parentLocationId = parentLocationId;
  } else if (floorId) {
    // طبقه: (floorId, code) + parentLocationId NULL
    where.floorId = floorId;
    where.parentLocationId = { [Op.is]: null };
  } else if (buildingId) {
    // ساختمان: (buildingId, code) + floorId NULL + parentLocationId NULL
    where.buildingId = buildingId;
    where.floorId = { [Op.is]: null };
    where.parentLocationId = { [Op.is]: null };
  } else if (campusId) {
    // پردیس: (campusId, code) + buildingId NULL + floorId NULL + parentLocationId NULL
    where.campusId = campusId;
    where.buildingId = { [Op.is]: null };
    where.floorId = { [Op.is]: null };
    where.parentLocationId = { [Op.is]: null };
  } else {
    return { ok: true };
  }

  const count = await Location.count({ where });
  return { ok: count === 0 };
}

// ============ بررسی چرخه در parentLocationId ============
async function checkCycle({ locationId, newParentId }) {
  if (!newParentId) return { ok: true };

  // self-reference
  if (locationId && locationId === newParentId) {
    return {
      ok: false,
      code: 'SELF_REFERENCE',
      message: 'فضا نمی‌تواند والد خودش باشد'
    };
  }

  // پیمایش زنجیره والد از newParentId به بالا
  let currentId = newParentId;
  const visited = new Set([newParentId]);
  let depth = 0;
  const MAX_DEPTH = 100;

  while (currentId && depth < MAX_DEPTH) {
    depth++;
    const current = await Location.findByPk(currentId, {
      attributes: ['id', 'parentLocationId']
    });

    if (!current) {
      // والد ناموجود — FK در DB جلویش را می‌گیرد
      return { ok: true };
    }

    // اگر به locationId رسیدیم → چرخه
    if (locationId && current.parentLocationId === locationId) {
      return {
        ok: false,
        code: 'CYCLE_DETECTED',
        message: 'ایجاد چرخه در سلسله‌مراتب فضاها ممنوع است'
      };
    }

    // اگر دیدار تکراری → چرخه موجود در داده
    if (current.parentLocationId && visited.has(current.parentLocationId)) {
      return {
        ok: false,
        code: 'CYCLE_DETECTED',
        message: 'سلسله‌مراتب والد دچار چرخه است'
      };
    }

    if (current.parentLocationId) {
      visited.add(current.parentLocationId);
    }
    currentId = current.parentLocationId;
  }

  if (depth >= MAX_DEPTH) {
    return {
      ok: false,
      code: 'MAX_DEPTH_EXCEEDED',
      message: 'عمق سلسله‌مراتب بیش از حد مجاز است'
    };
  }

  return { ok: true };
}

// ============ بررسی اعتبار مسئول فضا ============
async function isValidResponsiblePerson(userId) {
  if (!userId) return { ok: true };

  const user = await User.findByPk(userId, {
    include: [{ model: Teacher, as: 'teacherProfile', attributes: ['id', 'status'] }]
  });

  if (!user) {
    return { ok: false, code: 'RESPONSIBLE_NOT_FOUND', message: 'کاربر انتخاب‌شده یافت نشد' };
  }

  if (!user.isActive) {
    return { ok: false, code: 'RESPONSIBLE_INACTIVE', message: 'کاربر انتخاب‌شده غیرفعال است' };
  }

  const userRoles = [user.role, ...(user.additionalRoles || [])];
  const hasAllowedRole = userRoles.some((r) => ALLOWED_RESPONSIBLE_ROLES.includes(r));

  if (!hasAllowedRole) {
    return {
      ok: false,
      code: 'RESPONSIBLE_ROLE_NOT_ALLOWED',
      message: 'نقش کاربر انتخاب‌شده مجاز به مسئولیت فضا نیست'
    };
  }

  // اگر نقش teacher دارد و پروفایل معلم دارد، پروفایل باید فعال باشد
  if ((user.role === 'teacher' || userRoles.includes('teacher')) && user.teacherProfile) {
    if (user.teacherProfile.status !== 'فعال') {
      return {
        ok: false,
        code: 'RESPONSIBLE_TEACHER_INACTIVE',
        message: 'پروفایل معلم انتخاب‌شده غیرفعال است'
      };
    }
  }

  return { ok: true };
}

// ============ بررسی Soft Block و سازگاری روابط مکانی ============
async function checkSpatialRelationships({ campusId, buildingId, floorId, parentLocationId }) {
  // ۱. Campus الزامی و فعال
  if (!campusId) {
    return { ok: false, code: 'CAMPUS_REQUIRED', message: 'پردیس الزامی است' };
  }

  const campus = await Campus.findByPk(campusId);
  if (!campus) {
    return { ok: false, code: 'CAMPUS_NOT_FOUND', message: 'پردیس انتخاب‌شده یافت نشد' };
  }
  if (!campus.isActive) {
    return { ok: false, code: 'CAMPUS_INACTIVE', message: 'پردیس انتخاب‌شده غیرفعال است' };
  }

  // ۲. اگر floorId داده شده، buildingId الزامی است
  if (floorId && !buildingId) {
    return {
      ok: false,
      code: 'FLOOR_REQUIRES_BUILDING',
      message: 'برای انتخاب طبقه، ابتدا ساختمان را انتخاب کنید'
    };
  }

  // ۳. بررسی Building (اگر داده شده)
  if (buildingId) {
    const building = await Building.findByPk(buildingId);
    if (!building) {
      return { ok: false, code: 'BUILDING_NOT_FOUND', message: 'ساختمان انتخاب‌شده یافت نشد' };
    }
    if (!building.isActive) {
      return { ok: false, code: 'BUILDING_INACTIVE', message: 'ساختمان انتخاب‌شده غیرفعال است' };
    }
    if (building.campusId !== campusId) {
      return {
        ok: false,
        code: 'BUILDING_CAMPUS_MISMATCH',
        message: 'ساختمان انتخاب‌شده به این پردیس تعلق ندارد'
      };
    }
  }

  // ۴. بررسی Floor (اگر داده شده)
  if (floorId) {
    const floor = await Floor.findByPk(floorId);
    if (!floor) {
      return { ok: false, code: 'FLOOR_NOT_FOUND', message: 'طبقه انتخاب‌شده یافت نشد' };
    }
    if (!floor.isActive) {
      return { ok: false, code: 'FLOOR_INACTIVE', message: 'طبقه انتخاب‌شده غیرفعال است' };
    }
    if (floor.buildingId !== buildingId) {
      return {
        ok: false,
        code: 'FLOOR_BUILDING_MISMATCH',
        message: 'طبقه انتخاب‌شده به این ساختمان تعلق ندارد'
      };
    }
  }

  // ۵. بررسی Parent (اگر داده شده)
  if (parentLocationId) {
    const parent = await Location.findByPk(parentLocationId, {
      attributes: ['id', 'campusId', 'buildingId', 'floorId']
    });
    if (!parent) {
      return { ok: false, code: 'PARENT_NOT_FOUND', message: 'فضای والد یافت نشد' };
    }
    if (parent.campusId !== campusId) {
      return {
        ok: false,
        code: 'PARENT_CAMPUS_MISMATCH',
        message: 'فضای والد به این پردیس تعلق ندارد'
      };
    }
  }

  return { ok: true };
}

module.exports = {
  ALLOWED_RESPONSIBLE_ROLES,
  checkLocationCodeUniqueness,
  checkCycle,
  isValidResponsiblePerson,
  checkSpatialRelationships,
};