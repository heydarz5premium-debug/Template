const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Role = sequelize.define('Role', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    // کلید انگلیسی (برای استفاده در کد و JWT)
    // ⭐ حالا می‌تواند هر slug انگلیسی معتبر باشد (نه فقط ۵ مقدار ثابت)
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: { msg: 'نام سیستمی نقش الزامی است' },
        is: {
          args: /^[a-z][a-z0-9_]*$/,
          msg: 'نام سیستمی باید فقط شامل حروف کوچک انگلیسی، اعداد، و _ باشد و با حرف شروع شود'
        }
      }
    },
    // برچسب فارسی (برای نمایش)
    label: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'برچسب نقش الزامی است' }
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    // مجوزهای پایه که همه SubRoleهای این Role به ارث می‌برند
    basePermissions: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: []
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
    tableName: 'roles',
    timestamps: true,
    indexes: [
      { fields: ['name'], unique: true },
      { fields: ['isActive', 'sortOrder'] }
    ]
  });

  return Role;
};