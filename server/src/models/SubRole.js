const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const SubRole = sequelize.define('SubRole', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    roleId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'roles', key: 'id' },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE'
    },
    // نام فارسی (مثال: دبیر، هنرآموز، معاون آموزشی)
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'نام زیر-نقش الزامی است' }
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    // مجوزهای اضافی (بالای basePermissions از Role)
    permissions: {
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
    tableName: 'sub_roles',
    timestamps: true,
    indexes: [
      { fields: ['roleId', 'name'], unique: true },
      { fields: ['roleId', 'isActive', 'sortOrder'] }
    ]
  });

  return SubRole;
};