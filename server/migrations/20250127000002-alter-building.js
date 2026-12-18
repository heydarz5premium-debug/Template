'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // ۱. حذف Constraint یکتایی name (اگر وجود دارد)
    try {
      await queryInterface.sequelize.query(`
        DO $$
        DECLARE cname text;
        BEGIN
          SELECT constraint_name INTO cname
          FROM information_schema.table_constraints
          WHERE table_name = 'buildings'
            AND constraint_type = 'UNIQUE'
            AND constraint_name LIKE '%name%'
          LIMIT 1;
          IF cname IS NOT NULL THEN
            EXECUTE 'ALTER TABLE "buildings" DROP CONSTRAINT ' || quote_ident(cname);
          END IF;
        END $$;
      `);
      console.log('  ✅ Constraint unique روی name حذف شد');
    } catch (err) {
      console.log('  ⏭️ Constraint unique پیدا نشد یا از قبل حذف شده');
    }

    // ۲. حذف ستون‌های قدیمی
    await queryInterface.removeColumn('buildings', 'address');
    await queryInterface.removeColumn('buildings', 'floors');

    // ۳. افزودن ستون‌های جدید
    // چون جدول خالی است (پس از cleanup)، campusId می‌تواند NOT NULL باشد
    await queryInterface.addColumn('buildings', 'campusId', {
      type: Sequelize.UUID,
      allowNull: true,  // موقتاً nullable — بعداً با raw SQL به NOT NULL تبدیل می‌شود
      references: { model: 'campuses', key: 'id' },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE'
    });

    await queryInterface.addColumn('buildings', 'code', {
      type: Sequelize.STRING,
      allowNull: true
    });

    await queryInterface.addColumn('buildings', 'type', {
      type: Sequelize.ENUM('آموزشی', 'کارگاهی', 'اداری', 'عمومی', 'ورزشی', 'خدماتی', 'سایر'),
      allowNull: false,
      defaultValue: 'آموزشی'
    });

    await queryInterface.addColumn('buildings', 'sortOrder', {
      type: Sequelize.INTEGER,
      defaultValue: 0,
      allowNull: false
    });

    // ۴. چون جدول خالی است، می‌توان campusId را NOT NULL کرد
    await queryInterface.sequelize.query(`
      ALTER TABLE "buildings" ALTER COLUMN "campusId" SET NOT NULL
    `);

    // ۵. ساخت Indexها
    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX "buildings_campus_id_code_unique"
      ON "buildings" ("campusId", "code")
      WHERE "code" IS NOT NULL
    `);

    await queryInterface.addIndex('buildings', ['campusId', 'isActive', 'sortOrder'], {
      name: 'buildings_campus_active_sort'
    });

    await queryInterface.addIndex('buildings', ['campusId', 'type'], {
      name: 'buildings_campus_type'
    });

    console.log('✅ جدول buildings اصلاح شد');
  },

  async down(queryInterface, Sequelize) {
    // حذف Indexها
    try { await queryInterface.removeIndex('buildings', 'buildings_campus_type'); } catch (e) {}
    try { await queryInterface.removeIndex('buildings', 'buildings_campus_active_sort'); } catch (e) {}
    await queryInterface.sequelize.query('DROP INDEX IF EXISTS "buildings_campus_id_code_unique"');

    // حذف ستون‌های جدید
    await queryInterface.removeColumn('buildings', 'sortOrder');
    await queryInterface.removeColumn('buildings', 'type');
    await queryInterface.removeColumn('buildings', 'code');
    await queryInterface.removeColumn('buildings', 'campusId');

    // بازگرداندن ستون‌های قدیمی
    await queryInterface.addColumn('buildings', 'floors', {
      type: Sequelize.INTEGER,
      allowNull: true,
      defaultValue: 1
    });
    await queryInterface.addColumn('buildings', 'address', {
      type: Sequelize.STRING,
      allowNull: true
    });

    // حذف ENUM type (اگر کسی از آن استفاده نمی‌کند)
    try {
      await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_buildings_type"');
    } catch (e) {}

    console.log('✅ جدول buildings به حالت قبل بازگشت');
  }
};