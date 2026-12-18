'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // ============ ۱. پاک‌سازی داده وابسته ============
    const safeDelete = async (table) => {
      try {
        await queryInterface.sequelize.query(`DELETE FROM "${table}"`);
        console.log(`  ✅ ${table} پاک شد`);
      } catch (e) {
        console.log(`  ⏭️  ${table}: ${e.message.split('\n')[0]}`);
      }
    };

    // ابتدا FKهای nullable را NULL کن
    await queryInterface.sequelize.query('UPDATE "locations" SET "responsiblePersonId" = NULL')
      .catch(() => console.log('  ⏭️  locations.responsiblePersonId NULL شد'));

    // جداول وابسته به users را پاک کن (به ترتیب وابستگی)
    await safeDelete('audit_logs');
    await safeDelete('user_roles');
    await safeDelete('parent_students');
    await safeDelete('parent_profiles');
    await safeDelete('attendances');
    await safeDelete('grades');
    await safeDelete('disciplinary_records');
    await safeDelete('gate_passes');
    await safeDelete('class_representatives');
    await safeDelete('student_groups');
    await safeDelete('students');
    await safeDelete('teachers');

    // حالا users را پاک کن
    await queryInterface.sequelize.query('DELETE FROM "users"');
    console.log('  ✅ users پاک شد');

    // ============ ۲. حذف ستون‌های قدیمی ============
    await queryInterface.removeColumn('users', 'username');
    console.log('  ✅ ستون username حذف شد');

    await queryInterface.removeColumn('users', 'relatedId');
    console.log('  ✅ ستون relatedId حذف شد');

    // ============ ۳. nationalId را NOT NULL + UNIQUE کن ============
    await queryInterface.changeColumn('users', 'nationalId', {
      type: Sequelize.STRING,
      allowNull: false
    });

    await queryInterface.addConstraint('users', {
      fields: ['nationalId'],
      type: 'unique',
      name: 'users_nationalid_unique'
    });
    console.log('  ✅ nationalId به NOT NULL + UNIQUE تبدیل شد');

    console.log('✅ جدول users برای nationalId آماده است');
  },

  async down(queryInterface, Sequelize) {
    // بازگرداندن username
    await queryInterface.addColumn('users', 'username', {
      type: Sequelize.STRING, allowNull: true
    });
    await queryInterface.addColumn('users', 'relatedId', {
      type: Sequelize.UUID, allowNull: true
    });

    // حذف constraint nationalId
    try {
      await queryInterface.removeConstraint('users', 'users_nationalid_unique');
    } catch (e) {}

    await queryInterface.changeColumn('users', 'nationalId', {
      type: Sequelize.STRING, allowNull: true
    });
  }
};