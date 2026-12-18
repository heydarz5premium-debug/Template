// ============ scopeApplier.js ============
// اعمال محدوده داده (Scope) روی کوئری بر اساس نقش کاربر
const { Op } = require('sequelize');

/**
 * اعمال scope روی یک where clause
 *
 * @param {Object} where - where clause (قابل تغییر)
 * @param {string} scopeType - 'all' | 'own' | 'children' | 'my_classes' | 'field' | 'grade' | 'workshop' | 'course' | 'building' | 'semester'
 * @param {Object} options - تنظیمات
 *   - user: User (با studentProfile/teacherProfile/parentProfile)
 *   - field: نام ستون (مثال: 'studentId')
 *   - params: پارامترهای scope (برای scopeهای پارامتری)
 *   - model: نام مدل (برای my_classes)
 * @returns {Object} where clause (تغییر یافته)
 */
async function applyScope(where, scopeType, options) {
  const { user, field, params, model } = options;

  if (!scopeType || scopeType === 'all') {
    return where; // بدون فیلتر
  }

  switch (scopeType) {
    case 'own': {
      // فقط رکورد خودم
      const ownId =
        user.studentProfile?.id ||
        user.teacherProfile?.id ||
        user.id;
      where[field] = ownId;
      return where;
    }

    case 'children': {
      // فقط فرزندان من
      const childrenIds = (user.parentProfile?.children || []).map((c) => c.id);
      if (childrenIds.length === 0) {
        where[field] = null; // هیچ فرزندی → هیچ رکوردی
      } else {
        where[field] = { [Op.in]: childrenIds };
      }
      return where;
    }

    case 'my_classes': {
      // کلاس‌های من (برای دبیر)
      if (!user.teacherProfile) {
        where[field] = null;
        return where;
      }

      const teacherId = user.teacherProfile.id;

      // پیدا کردن رشته/پایه‌هایی که این دبیر درس می‌دهد
      const { Schedule } = require('../models');
      const schedules = await Schedule.findAll({
        where: {
          [Op.or]: [{ teacherId }, { coTeacherId: teacherId }],
          isActive: true,
        },
        attributes: ['fieldId', 'gradeLevel'],
        raw: true,
      });

      if (schedules.length === 0) {
        where[field] = null;
        return where;
      }

      // برای Student: field = fieldId AND grade = gradeLevel
      if (model === 'Student') {
        where[Op.and] = [
          ...(where[Op.and] || []),
          {
            [Op.or]: schedules.map((s) => ({
              fieldId: s.fieldId,
              grade: s.gradeLevel,
            })),
          },
        ];
      }
      // برای Grade/Attendance: نیاز به کوئری پیچیده‌تر (Phase 8)
      else {
        // TODO در Phase 8: فیلتر بر اساس courseId درس‌های دبیر
        where[field] = { [Op.in]: [] };
      }
      return where;
    }

    case 'field': {
      // محدود به رشته‌های مشخص
      if (!Array.isArray(params) || params.length === 0) {
        where[field] = null;
      } else {
        where[field] = { [Op.in]: params };
      }
      return where;
    }

    case 'grade': {
      if (!Array.isArray(params) || params.length === 0) {
        where[field] = null;
      } else {
        where[field] = { [Op.in]: params };
      }
      return where;
    }

    case 'workshop': {
      if (!Array.isArray(params) || params.length === 0) {
        where[field] = null;
      } else {
        where[field] = { [Op.in]: params };
      }
      return where;
    }

    case 'course': {
      if (!Array.isArray(params) || params.length === 0) {
        where[field] = null;
      } else {
        where[field] = { [Op.in]: params };
      }
      return where;
    }

    case 'building': {
      if (!Array.isArray(params) || params.length === 0) {
        where[field] = null;
      } else {
        where[field] = { [Op.in]: params };
      }
      return where;
    }

    case 'semester': {
      if (!Array.isArray(params) || params.length === 0) {
        where[field] = null;
      } else {
        where[field] = { [Op.in]: params };
      }
      return where;
    }

    default: {
      // Unknown scope → deny
      where[field] = null;
      return where;
    }
  }
}

module.exports = { applyScope };