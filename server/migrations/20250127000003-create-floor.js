'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('floors', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      buildingId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'buildings', key: 'id' },
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE'
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      floorNumber: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      sortOrder: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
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
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    await queryInterface.addIndex('floors', ['buildingId', 'floorNumber'], {
      name: 'floors_building_floor_unique',
      unique: true
    });

    await queryInterface.addIndex('floors', ['buildingId', 'isActive', 'sortOrder'], {
      name: 'floors_building_active_sort'
    });

    console.log('✅ جدول floors ساخته شد');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('floors');
    console.log('✅ جدول floors حذف شد');
  }
};