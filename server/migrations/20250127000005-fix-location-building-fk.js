'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    console.log('🔧 شروع اصلاح FK locations.buildingId...');

    // حذف FK قدیمی (CASCADE)
    try {
      await queryInterface.removeConstraint('locations', 'locations_buildingId_fkey');
      console.log('  ✅ FK قدیمی حذف شد');
    } catch (err) {
      console.log('  ⏭️ FK قدیمی پیدا نشد:', err.message.split('\n')[0]);
    }

    // ساخت FK جدید (RESTRICT)
    await queryInterface.addConstraint('locations', {
      fields: ['buildingId'],
      type: 'foreign key',
      name: 'locations_buildingId_fkey',
      references: {
        table: 'buildings',
        field: 'id'
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE'
    });

    console.log('✅ FK locations.buildingId به RESTRICT تغییر کرد');
  },

  async down(queryInterface, Sequelize) {
    // بازگشت به CASCADE
    try {
      await queryInterface.removeConstraint('locations', 'locations_buildingId_fkey');
    } catch (err) {
      // ignore
    }

    await queryInterface.addConstraint('locations', {
      fields: ['buildingId'],
      type: 'foreign key',
      name: 'locations_buildingId_fkey',
      references: {
        table: 'buildings',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });

    console.log('✅ FK به CASCADE بازگشت');
  }
};