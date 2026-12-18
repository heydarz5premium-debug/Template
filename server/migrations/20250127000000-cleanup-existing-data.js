'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    console.log('🧹 شروع پاکسازی داده‌های تست...');

    // حذف به ترتیب وابستگی (از پایین به بالا)
    const tablesToClear = [
      'disciplinary_records',
      'schedules',
      'workshops',
      'attendances',
      'grades',
      'student_groups',
      'class_representatives',
      'gate_passes',
      'locations',
      'buildings',
    ];

    for (const table of tablesToClear) {
      try {
        await queryInterface.sequelize.query(`DELETE FROM "${table}"`);
        console.log(`  ✅ ${table} پاک شد`);
      } catch (err) {
        // اگر جدول وجود نداشت یا وابستگی داشت، ادامه بده
        console.log(`  ⏭️ ${table} پاک نشد: ${err.message.split('\n')[0]}`);
      }
    }

    console.log('✅ پاکسازی داده‌های تست تمام شد');
  },

  async down(queryInterface, Sequelize) {
    console.log('⚠️ Migration 00 (cleanup) قابل بازگشت نیست (داده‌ها حذف شده‌اند)');
  }
};