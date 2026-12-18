'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('campuses', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      code: {
        type: Sequelize.STRING,
        allowNull: true
      },
      address: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        allowNull: false
      },
      sortOrder: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // Unique index on code (partial: only non-null)
    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX "campuses_code_unique"
      ON "campuses" ("code")
      WHERE "code" IS NOT NULL
    `);

    // Search index
    await queryInterface.addIndex('campuses', ['isActive', 'sortOrder'], {
      name: 'campuses_is_active_sort_order'
    });

    console.log('✅ جدول campuses ساخته شد');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('campuses');
    console.log('✅ جدول campuses حذف شد');
  }
};