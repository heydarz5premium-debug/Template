require('dotenv').config();
const { sequelize, Role, Permission, SubRole } = require('../models');
const permissionsData = require('./rbac_data/permissions');
const rolesData = require('./rbac_data/roles');
const subrolesData = require('./rbac_data/subroles');

async function seedRbac() {
  console.log('\n🌱 شروع Seed RBAC (Phase 2b)...\n');

  try {
    // ============ ۱. Permissions ============
    console.log('📌 درج Permissions...');
    let permCreated = 0, permSkipped = 0;
    for (const perm of permissionsData) {
      const [, created] = await Permission.findOrCreate({
        where: { name: perm.name },
        defaults: {
          name: perm.name,
          label: perm.label,
          category: perm.category,
          scope: perm.scope || null,
          restrictedTo: perm.restrictedTo || null,
          allowOverride: true,
          isSensitive: perm.isSensitive || false,
          isActive: true,
        },
      });
      if (created) permCreated++; else permSkipped++;
    }
    console.log(`  ✅ ${permCreated} جدید، ${permSkipped} از قبل موجود`);

    // ============ ۲. Roles ============
    console.log('\n📌 درج Roles...');
    const allPermissionNames = permissionsData.map((p) => p.name);
    let roleCreated = 0, roleSkipped = 0;

    for (const role of rolesData) {
      // اعتبارسنجی: همه basePermissions باید در permissionsData باشند
      const missing = role.basePermissions.filter(
        (p) => !allPermissionNames.includes(p)
      );
      if (missing.length > 0) {
        console.warn(`  ⚠️  Role «${role.name}»: ${missing.length} Permission ناموجود:`, missing.slice(0, 3).join(', '));
      }

      const [, created] = await Role.findOrCreate({
        where: { name: role.name },
        defaults: {
          name: role.name,
          label: role.label,
          description: role.description || null,
          basePermissions: role.basePermissions,
          isActive: true,
          sortOrder: role.sortOrder || 0,
        },
      });
      if (created) roleCreated++; else roleSkipped++;
    }
    console.log(`  ✅ ${roleCreated} جدید، ${roleSkipped} از قبل موجود`);

    // ============ ۳. SubRoles ============
    console.log('\n📌 درج SubRoles...');
    let subCreated = 0, subSkipped = 0, subErrors = 0;

    for (const sub of subrolesData) {
      // یافتن Role
      const role = await Role.findOne({ where: { name: sub.roleName } });
      if (!role) {
        console.error(`  ❌ Role «${sub.roleName}» یافت نشد — SubRole «${sub.name}» رد شد`);
        subErrors++;
        continue;
      }

      // تعیین permissions
      let effectivePerms;
      if (sub.permissions === 'ALL') {
        effectivePerms = allPermissionNames;
      } else {
        // اعتبارسنجی
        const missing = sub.permissions.filter(
          (p) => !allPermissionNames.includes(p)
        );
        if (missing.length > 0) {
          console.warn(`  ⚠️  SubRole «${sub.name}»: ${missing.length} Permission ناموجود:`, missing.slice(0, 3).join(', '));
        }
        effectivePerms = sub.permissions.filter((p) => allPermissionNames.includes(p));
      }

      const [, created] = await SubRole.findOrCreate({
        where: { roleId: role.id, name: sub.name },
        defaults: {
          roleId: role.id,
          name: sub.name,
          permissions: effectivePerms,
          isActive: true,
          sortOrder: sub.sortOrder || 0,
        },
      });
      if (created) subCreated++; else subSkipped++;
    }
    console.log(`  ✅ ${subCreated} جدید، ${subSkipped} از قبل موجود${subErrors > 0 ? `، ${subErrors} خطا` : ''}`);

    // ============ ۴. خلاصه ============
    console.log('\n📊 خلاصه داده‌های RBAC:');
    const counts = {
      permissions: await Permission.count(),
      roles: await Role.count(),
      subRoles: await SubRole.count(),
    };
    console.table(counts);

    // ============ ۵. نمایش SubRoleها به تفکیک Role ============
    console.log('\n📋 SubRoleها به تفکیک Role:');
    const allRoles = await Role.findAll({ order: [['sortOrder', 'ASC']] });
    for (const r of allRoles) {
      const subs = await SubRole.findAll({
        where: { roleId: r.id },
        order: [['sortOrder', 'ASC']],
      });
      console.log(`\n  ${r.label} (${r.name}) — ${subs.length} زیر-نقش:`);
      for (const s of subs) {
        console.log(`    • ${s.name} (${s.permissions.length} Permission)`);
      }
    }

    console.log('\n🎉 Seed RBAC با موفقیت تمام شد!\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ خطا در Seed RBAC:', error);
    process.exit(1);
  }
}

seedRbac();