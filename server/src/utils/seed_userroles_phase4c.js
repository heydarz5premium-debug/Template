require('dotenv').config();
const { sequelize, User, Role, SubRole, UserRole, Student, Teacher, ParentProfile, ParentStudent } = require('../models');

// نگاشت: User.role → (Role.name, SubRole.name)
const MAPPING = {
  admin:           { roleName: 'admin',     subRoleName: 'مدیر ارشد' },
  principal:       { roleName: 'principal', subRoleName: 'مدیر هنرستان' },
  vice_principal:  { roleName: 'staff',     subRoleName: 'معاون آموزشی' },
  teacher:         { roleName: 'staff',     subRoleName: 'دبیر' },
  student:         { roleName: 'student',   subRoleName: 'هنرجو' },
  parent:          { roleName: 'parent',    subRoleName: 'والدین' },
};

// ⭐ تابع کمکی برای دریافت نام کامل
const getFullName = (user) => {
  if (user.firstName && user.lastName) {
    return `${user.firstName} ${user.lastName}`;
  }
  return user.name || 'نامشخص';
};

async function buildContext(roleName, user) {
  if (['admin', 'principal'].includes(roleName)) return null;
  
  if (roleName === 'staff') {
    const teacher = await Teacher.findOne({ where: { userId: user.id } });
    return teacher ? { teacherId: teacher.id } : null;
  }
  
  if (roleName === 'student') {
    const student = await Student.findOne({ where: { userId: user.id } });
    return student ? { studentId: student.id } : null;
  }
  
  if (roleName === 'parent') {
    const parentProfile = await ParentProfile.findOne({ where: { userId: user.id } });
    if (!parentProfile) return { childStudentIds: [] };
    
    const links = await ParentStudent.findAll({
      where: { parentId: parentProfile.id },
      attributes: ['studentId'],
    });
    return { childStudentIds: links.map((l) => l.studentId) };
  }
  
  return null;
}

async function seedUserRoles() {
  console.log('\n🌱 Seed UserRoles (Phase 4c)...\n');
  try {
    const users = await User.findAll();
    console.log(`📌 ${users.length} کاربر یافت شد\n`);

    let created = 0, skipped = 0, errors = 0;

    for (const user of users) {
      const mapping = MAPPING[user.role];
      if (!mapping) {
        console.warn(`  ⚠️  کاربر ${user.nationalId} (${getFullName(user)}): role «${user.role}» نگاشت ندارد`);
        errors++;
        continue;
      }

      const role = await Role.findOne({ where: { name: mapping.roleName } });
      if (!role) {
        console.error(`  ❌ Role «${mapping.roleName}» یافت نشد`);
        errors++;
        continue;
      }

      const subRole = await SubRole.findOne({
        where: { roleId: role.id, name: mapping.subRoleName },
      });
      if (!subRole) {
        console.error(`  ❌ SubRole «${mapping.subRoleName}» در Role «${role.name}» یافت نشد`);
        errors++;
        continue;
      }

      const existing = await UserRole.findOne({
        where: { userId: user.id, roleId: role.id, subRoleId: subRole.id, isActive: true },
      });

      if (existing) {
        console.log(`  ⏭️  ${user.nationalId} (${getFullName(user)}) → ${subRole.name}: از قبل موجود`);
        skipped++;
        continue;
      }

      const context = await buildContext(role.name, user);
      
      await UserRole.create({
        userId: user.id,
        roleId: role.id,
        subRoleId: subRole.id,
        context,
        isActive: true,
      });

      console.log(`  ✅ ${user.nationalId} (${getFullName(user)}) → ${role.label} / ${subRole.name}${context ? ` [context: ${JSON.stringify(context)}]` : ''}`);
      created++;
    }

    console.log(`\n📊 خلاصه: ${created} جدید، ${skipped} از قبل موجود${errors > 0 ? `, ${errors} خطا` : ''}`);
    
    const total = await UserRole.count();
    console.log(`\n📈 تعداد کل UserRoleها در DB: ${total}\n`);
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ خطا:', error);
    process.exit(1);
  }
}

seedUserRoles();