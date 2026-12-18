const { DataTypes, Op } = require('sequelize');

module.exports = (sequelize) => {
  const Location = sequelize.define('Location', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    campusId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'campuses', key: 'id' },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE'
    },
    buildingId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'buildings', key: 'id' },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE'
    },
    floorId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'floors', key: 'id' },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE'
    },
    parentLocationId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'locations', key: 'id' },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE'
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'نام فضا الزامی است' },
        len: { args: [1, 150], msg: 'نام فضا باید بین ۱ تا ۱۵۰ کاراکتر باشد' }
      }
    },
    code: {
      type: DataTypes.STRING,
      allowNull: true
    },
    type: {
      type: DataTypes.ENUM(
        'کلاس', 'کارگاه', 'آزمایشگاه',
        'سالن ورزشی', 'زمین ورزشی', 'دفتر',
        'سالن اجتماعات', 'سالن امتحانات', 'کتابخانه',
        'نمازخانه', 'بوفه', 'انبار',
        'اتاق سرور', 'اتاق نگهبانی', 'پارکینگ',
        'سرویس بهداشتی', 'سایر'
      ),
      allowNull: false,
      defaultValue: 'کلاس'
    },
    area: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    capacity: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    equipment: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: []
    },
    responsiblePersonId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE'
    },
    status: {
      type: DataTypes.ENUM('فعال', 'غیرفعال', 'در حال تعمیر'),
      allowNull: false,
      defaultValue: 'فعال'
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'locations',
    timestamps: true,
    indexes: [
      // جستجوهای رایج
      { fields: ['campusId', 'buildingId', 'floorId'] },
      { fields: ['parentLocationId'] },
      { fields: ['type', 'status'] },
      { fields: ['responsiblePersonId'] },
      // ۴ Partial Unique Index برای code
      {
        name: 'uniq_location_code_by_building',
        fields: ['buildingId', 'code'],
        unique: true,
        where: {
          buildingId: { [Op.ne]: null },
          floorId: { [Op.eq]: null },
          parentLocationId: { [Op.eq]: null },
          code: { [Op.ne]: null }
        }
      },
      {
        name: 'uniq_location_code_by_floor',
        fields: ['floorId', 'code'],
        unique: true,
        where: {
          floorId: { [Op.ne]: null },
          parentLocationId: { [Op.eq]: null },
          code: { [Op.ne]: null }
        }
      },
      {
        name: 'uniq_location_code_by_campus',
        fields: ['campusId', 'code'],
        unique: true,
        where: {
          buildingId: { [Op.eq]: null },
          floorId: { [Op.eq]: null },
          parentLocationId: { [Op.eq]: null },
          code: { [Op.ne]: null }
        }
      },
      {
        name: 'uniq_location_code_by_parent',
        fields: ['parentLocationId', 'code'],
        unique: true,
        where: {
          parentLocationId: { [Op.ne]: null },
          code: { [Op.ne]: null }
        }
      }
    ]
  });

  return Location;
};