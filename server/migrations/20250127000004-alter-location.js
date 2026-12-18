'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // ۱. حذف ستون‌های قدیمی
    await queryInterface.removeColumn('locations', 'floor');
    await queryInterface.removeColumn('locations', 'isActive');

    // ۲. افزودن ستون‌های جدید
    await queryInterface.addColumn('locations', 'campusId', {
      type: Sequelize.UUID,
      allowNull: true,  // موقتاً، سپس NOT NULL
      references: { model: 'campuses', key: 'id' },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE'
    });

    await queryInterface.addColumn('locations', 'floorId', {
      type: Sequelize.UUID,
      allowNull: true,
      references: { model: 'floors', key: 'id' },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE'
    });

    await queryInterface.addColumn('locations', 'parentLocationId', {
      type: Sequelize.UUID,
      allowNull: true,
      references: { model: 'locations', key: 'id' },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE'
    });

    await queryInterface.addColumn('locations', 'equipment', {
      type: Sequelize.ARRAY(Sequelize.STRING),
      defaultValue: []
    });

    await queryInterface.addColumn('locations', 'responsiblePersonId', {
      type: Sequelize.UUID,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE'
    });

    await queryInterface.addColumn('locations', 'status', {
      type: Sequelize.ENUM('فعال', 'غیرفعال', 'در حال تعمیر'),
      allowNull: false,
      defaultValue: 'فعال'
    });

    await queryInterface.addColumn('locations', 'area', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true
    });

    await queryInterface.addColumn('locations', 'sortOrder', {
      type: Sequelize.INTEGER,
      defaultValue: 0,
      allowNull: false
    });

    // ۳. campusId را NOT NULL کن (جدول خالی است)
    await queryInterface.sequelize.query(`
      ALTER TABLE "locations" ALTER COLUMN "campusId" SET NOT NULL
    `);

    // ۴. گسترش ENUM نوع مکان (type)
    // در PostgreSQL، ALTER TYPE ... ADD VALUE هر مقدار را یکی یکی اضافه می‌کند
    const newTypeValues = [
      'سالن اجتماعات', 'سالن امتحانات', 'کتابخانه', 'نمازخانه',
      'بوفه', 'انبار', 'اتاق سرور', 'اتاق نگهبانی',
      'پارکینگ', 'سرویس بهداشتی'
    ];

    for (const val of newTypeValues) {
      try {
        await queryInterface.sequelize.query(
          `ALTER TYPE "enum_locations_type" ADD VALUE IF NOT EXISTS '${val}'`
        );
      } catch (err) {
        console.log(`  ⏭️ ENUM value «${val}» قبلاً موجود بود یا خطا: ${err.message.split('\n')[0]}`);
      }
    }
    console.log('  ✅ ENUM type گسترش یافت (۱۰ مقدار جدید)');

    // ۵. ساخت Indexهای عادی
    await queryInterface.addIndex('locations', ['campusId', 'buildingId', 'floorId'], {
      name: 'locations_campus_building_floor'
    });

    await queryInterface.addIndex('locations', ['parentLocationId'], {
      name: 'locations_parent'
    });

    await queryInterface.addIndex('locations', ['type', 'status'], {
      name: 'locations_type_status'
    });

    await queryInterface.addIndex('locations', ['responsiblePersonId'], {
      name: 'locations_responsible'
    });

    // ۶. ساخت ۴ Partial Unique Index (با raw SQL، چون Sequelize پشتیبانی کاملی ندارد)
    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX "uniq_location_code_by_building"
      ON "locations" ("buildingId", "code")
      WHERE "buildingId" IS NOT NULL
        AND "floorId" IS NULL
        AND "parentLocationId" IS NULL
        AND "code" IS NOT NULL
    `);

    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX "uniq_location_code_by_floor"
      ON "locations" ("floorId", "code")
      WHERE "floorId" IS NOT NULL
        AND "parentLocationId" IS NULL
        AND "code" IS NOT NULL
    `);

    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX "uniq_location_code_by_campus"
      ON "locations" ("campusId", "code")
      WHERE "buildingId" IS NULL
        AND "floorId" IS NULL
        AND "parentLocationId" IS NULL
        AND "code" IS NOT NULL
    `);

    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX "uniq_location_code_by_parent"
      ON "locations" ("parentLocationId", "code")
      WHERE "parentLocationId" IS NOT NULL
        AND "code" IS NOT NULL
    `);

    console.log('✅ جدول locations اصلاح شد (۸ index، ۳ FK جدید)');
  },

  async down(queryInterface, Sequelize) {
    // حذف Indexها
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS "uniq_location_code_by_parent"');
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS "uniq_location_code_by_campus"');
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS "uniq_location_code_by_floor"');
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS "uniq_location_code_by_building"');

    try { await queryInterface.removeIndex('locations', 'locations_responsible'); } catch (e) {}
    try { await queryInterface.removeIndex('locations', 'locations_type_status'); } catch (e) {}
    try { await queryInterface.removeIndex('locations', 'locations_parent'); } catch (e) {}
    try { await queryInterface.removeIndex('locations', 'locations_campus_building_floor'); } catch (e) {}

    // حذف ستون‌های جدید
    await queryInterface.removeColumn('locations', 'sortOrder');
    await queryInterface.removeColumn('locations', 'area');
    await queryInterface.removeColumn('locations', 'status');
    await queryInterface.removeColumn('locations', 'responsiblePersonId');
    await queryInterface.removeColumn('locations', 'equipment');
    await queryInterface.removeColumn('locations', 'parentLocationId');
    await queryInterface.removeColumn('locations', 'floorId');
    await queryInterface.removeColumn('locations', 'campusId');

    // بازگرداندن ستون‌های قدیمی
    await queryInterface.addColumn('locations', 'floor', {
      type: Sequelize.INTEGER,
      allowNull: true
    });
    await queryInterface.addColumn('locations', 'isActive', {
      type: Sequelize.BOOLEAN,
      defaultValue: true
    });

    // حذف ENUM status
    try {
      await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_locations_status"');
    } catch (e) {}

    console.log('✅ جدول locations به حالت قبل بازگشت');
  }
};