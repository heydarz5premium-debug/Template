// ============ auditLogger.js ============
// ثبت عملیات حساس در audit_logs
const { AuditLog } = require('../models');

/**
 * ثبت یک Audit Log
 * @param {Object} options
 *   - userId: UUID (کاربر عامل)
 *   - action: string (مثال: 'role.create')
 *   - entityType: string (مثال: 'Role')
 *   - entityId: UUID
 *   - oldValues: object
 *   - newValues: object
 *   - req: express request (برای IP و User-Agent)
 * @returns {Promise<AuditLog>}
 */
async function logAction(options) {
  try {
    const { userId, action, entityType, entityId, oldValues, newValues, req } = options;

    const ipAddress =
      req?.ip ||
      req?.headers?.['x-forwarded-for']?.split(',')[0] ||
      null;
    const userAgent = req?.headers?.['user-agent'] || null;

    return await AuditLog.create({
      userId: userId || null,
      action,
      entityType: entityType || null,
      entityId: entityId || null,
      oldValues: oldValues || null,
      newValues: newValues || null,
      ipAddress,
      userAgent,
    });
  } catch (error) {
    // لاگ کردن خطا در AuditLog نباید کل عملیات را fail کند
    console.error('AuditLog error:', error.message);
    return null;
  }
}

module.exports = { logAction };