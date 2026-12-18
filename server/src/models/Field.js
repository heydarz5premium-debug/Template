const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Field = sequelize.define('Field', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      // مثال: "الکتروتکنیک", "مکانیک خودرو", "حسابداری"
    },
    code: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true
      // کد رشته (اختیاری، مثل "210492" یا کد داخلی)
    },
    branch: {
      type: DataTypes.ENUM('صنعت', 'خدمات', 'کشاورزی', 'هنر'),
      allowNull: false
      // شاخه
    },
    group: {
      type: DataTypes.STRING,
      allowNull: false
      // گروه: "برق و رایانه", "مکانیک", "بازرگانی و امور اداری", ...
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
    tableName: 'fields',
    timestamps: true
  });

  return Field;
};