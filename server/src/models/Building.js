const { DataTypes, Op } = require('sequelize');

module.exports = (sequelize) => {
  const Building = sequelize.define('Building', {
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
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'نام ساختمان الزامی است' },
        len: { args: [2, 100], msg: 'نام ساختمان باید بین ۲ تا ۱۰۰ کاراکتر باشد' }
      }
    },
    code: {
      type: DataTypes.STRING,
      allowNull: true
    },
    type: {
      type: DataTypes.ENUM(
        'آموزشی', 'کارگاهی', 'اداری', 'عمومی', 'ورزشی', 'خدماتی', 'سایر'
      ),
      allowNull: false,
      defaultValue: 'آموزشی'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    }
  }, {
    tableName: 'buildings',
    timestamps: true,
    indexes: [
      { fields: ['campusId', 'code'], unique: true, where: { code: { [Op.ne]: null } } },
      { fields: ['campusId', 'isActive', 'sortOrder'] },
      { fields: ['campusId', 'type'] }
    ]
  });

  return Building;
};