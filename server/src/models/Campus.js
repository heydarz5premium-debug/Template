const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Campus = sequelize.define('Campus', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'نام پردیس الزامی است' },
        len: { args: [2, 100], msg: 'نام پردیس باید بین ۲ تا ۱۰۰ کاراکتر باشد' }
      }
    },
    code: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true
      // یکتایی سراسری (تک‌مدرسه‌ای)
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'آدرس پردیس الزامی است' }
      }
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
    tableName: 'campuses',
    timestamps: true,
    indexes: [
      { fields: ['code'], unique: true, where: { code: { [require('sequelize').Op.ne]: null } } },
      { fields: ['isActive', 'sortOrder'] }
    ]
  });

  return Campus;
};