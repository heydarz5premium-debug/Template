const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Permission = sequelize.define('Permission', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    // نام فنی (مثال: grades.create, students.view.own)
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: { msg: 'نام Permission الزامی است' }
      }
    },
    // برچسب فارسی (مثال: ایجاد نمره)
    label: {
      type: DataTypes.STRING,
      allowNull: false
    },
    // دسته (grades, students, attendance, ...)
    category: {
      type: DataTypes.STRING,
      allowNull: false
    },
    // محدوده داده (all, own, children, my_classes, field, grade, workshop, course, building, semester, null)
    scope: {
      type: DataTypes.ENUM(
        'all',
        'own',
        'children',
        'my_classes',
        'field',
        'grade',
        'workshop',
        'course',
        'building',
        'semester'
      ),
      allowNull: true
    },
    // محدودیت: کدام Roleها می‌توانند این Permission را داشته باشند (null = بدون محدودیت)
    restrictedTo: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: true,
      defaultValue: null
    },
    // آیا مدیر ارشد می‌تواند محدودیت را با تأیید صریح بردارد؟
    allowOverride: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    // آیا این Permission حساس است؟ (برای UI)
    isSensitive: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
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
    tableName: 'permissions',
    timestamps: true,
    indexes: [
      { fields: ['name'], unique: true },
      { fields: ['category'] },
      { fields: ['isActive'] }
    ]
  });

  return Permission;
};