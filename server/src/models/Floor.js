const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Floor = sequelize.define('Floor', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    buildingId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'buildings',
        key: 'id'
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE'
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'نام طبقه الزامی است' },
        len: { args: [1, 50], msg: 'نام طبقه باید بین ۱ تا ۵۰ کاراکتر باشد' }
      }
    },
    floorNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
      // می‌تواند منفی، صفر، یا مثبت باشد:
      // -3, -2, -1 (زیرزمین)، 0 (همکف)، 1, 2, 3 (بالاتر از همکف)
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
      // اگر هنگام Create خالی باشد، در hook قبل از validate محاسبه می‌شود
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    tableName: 'floors',
    timestamps: true,
    indexes: [
      { fields: ['buildingId', 'floorNumber'], unique: true },
      { fields: ['buildingId', 'isActive', 'sortOrder'] }
    ],
    hooks: {
      beforeValidate: (floor) => {
        // اگر sortOrder خالی است، از floorNumber محاسبه کن
        if (floor.sortOrder === null || floor.sortOrder === undefined || floor.sortOrder === 0) {
          if (floor.floorNumber !== null && floor.floorNumber !== undefined) {
            floor.sortOrder = floor.floorNumber * 10;
          }
        }
      }
    }
  });

  return Floor;
};