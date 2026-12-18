const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Student = sequelize.define('Student', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    firstName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    nationalId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true
    },
    // رشته — ENUM قدیمی، DEPRECATED
    // در آینده از fieldId استفاده کنید
    field: {
      type: DataTypes.ENUM('کامپیوتر', 'برق', 'مکانیک', 'عمران'),
      allowNull: true
    },
    // رشته دقیق — FK به جدول fields (جدید)
    fieldId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'fields',
        key: 'id'
      }
    },
    grade: {
      type: DataTypes.ENUM('دهم', 'یازدهم', 'دوازدهم'),
      allowNull: false
    },
    workshop: {
      type: DataTypes.STRING,
      allowNull: true
    },
    enrollmentDate: {
      type: DataTypes.STRING,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('فعال', 'غیرفعال', 'فارغ‌التحصیل'),
      defaultValue: 'فعال'
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    }
  }, {
    tableName: 'students',
    timestamps: true
  });

  return Student;
};