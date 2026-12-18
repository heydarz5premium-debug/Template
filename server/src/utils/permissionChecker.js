// ============ permissionChecker.js ============
// توابع کمکی برای بررسی مجوزهای کاربر

/**
 * گرفتن همه Permissionهای یک UserRole
 * ترکیب basePermissions از Role + permissions از SubRole
 * @param {Object} userRole - UserRole با include Role و SubRole
 * @returns {string[]}
 */
function getAllPermissions(userRole) {
  if (!userRole) return [];

  const basePerms = userRole.role?.basePermissions || [];
  const subPerms = userRole.subRole?.permissions || [];

  const combined = [...basePerms, ...subPerms];
  return [...new Set(combined)];
}

/**
 * آیا کاربر این Permission را دارد؟
 * @param {Object} userRole - UserRole
 * @param {string} permissionName - مثال: 'grades.create'
 * @returns {boolean}
 */
function hasPermission(userRole, permissionName) {
  if (!userRole || !permissionName) return false;
  const perms = getAllPermissions(userRole);
  return perms.includes(permissionName);
}

/**
 * آیا کاربر حداقل یکی از Permissionها را دارد؟
 * @param {Object} userRole
 * @param {string[]} permissionNames
 * @returns {boolean}
 */
function hasAny(userRole, permissionNames) {
  if (!Array.isArray(permissionNames) || permissionNames.length === 0) return false;
  const perms = getAllPermissions(userRole);
  return permissionNames.some((p) => perms.includes(p));
}

/**
 * آیا کاربر همه Permissionها را دارد؟
 * @param {Object} userRole
 * @param {string[]} permissionNames
 * @returns {boolean}
 */
function hasAll(userRole, permissionNames) {
  if (!Array.isArray(permissionNames) || permissionNames.length === 0) return false;
  const perms = getAllPermissions(userRole);
  return permissionNames.every((p) => perms.includes(p));
}

/**
 * گرفتن scope یک Permission برای یک کاربر
 * @param {Object} permission - Permission model
 * @returns {string|null}
 */
function getPermissionScope(permission) {
  return permission?.scope || null;
}

module.exports = {
  getAllPermissions,
  hasPermission,
  hasAny,
  hasAll,
  getPermissionScope,
};