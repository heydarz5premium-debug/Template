const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Period = sequelize.define('Period', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      // مثال: "زنگ اول", "زنگ دوم"
    },
    order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1 },
      // ترتیب (1, 2, 3, 4) — برای مرتب‌سازی
    },
    startTime: {
      type: DataTypes.STRING,
      allowNull: false,
      // مثال: "08:00"
    },
    endTime: {
      type: DataTypes.STRING,
      allowNull: false,
      // مثال: "09:30"
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    tableName: 'periods',
    timestamps: true,
    indexes: [
      { fields: ['order'] }
    ]
  });

  return Period;
};