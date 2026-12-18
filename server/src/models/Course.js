const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Course = sequelize.define('Course', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    code: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    field: {
      type: DataTypes.STRING,
      allowNull: true
    },
    // رشته دقیق — FK (جدید)
    fieldId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'fields',
        key: 'id'
      }
    },
    units: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    workshop: {
      type: DataTypes.STRING,
      allowNull: true
    },
    teacherName: {
      type: DataTypes.STRING,
      allowNull: true
    },
    teacherId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'teachers',
        key: 'id'
      }
    },
    schedule: {
      type: DataTypes.STRING,
      allowNull: true
      // DEPRECATED — از جدول schedules استفاده کنید
    },
    // ============ فیلدهای جدید ============
    moduleType: {
      type: DataTypes.ENUM(
        'عمومی',
        'تخصصی',
        'کارگاهی',
        'آزمایشگاهی',
        'پودمانی'
      ),
      allowNull: true
    },
    moduleCode: {
      type: DataTypes.STRING,
      allowNull: true
      // کد درس/پودمان (مثل 210492)
    },
    gradeLevel: {
      type: DataTypes.ENUM('دهم', 'یازدهم', 'دوازدهم'),
      allowNull: true
    }
  }, {
    tableName: 'courses',
    timestamps: true
  });

  return Course;
};