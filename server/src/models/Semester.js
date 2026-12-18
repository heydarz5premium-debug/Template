const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Semester = sequelize.define('Semester', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      // مثال: "نیمسال اول 1404-1405"
    },
    academicYear: {
      type: DataTypes.STRING,
      allowNull: false,
      // مثال: "1404-1405"
    },
    term: {
      type: DataTypes.ENUM('اول', 'دوم', 'تابستان'),
      allowNull: false,
      defaultValue: 'اول'
    },
    startDate: {
      type: DataTypes.STRING,
      allowNull: false,
      // مثال: "1404/07/01" (تاریخ شمسی به‌صورت رشته)
    },
    endDate: {
      type: DataTypes.STRING,
      allowNull: false,
      // مثال: "1404/10/30"
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      // فقط یک نیمسال در هر زمان باید active باشد
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'semesters',
    timestamps: true
  });

  return Semester;
};