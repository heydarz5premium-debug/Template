const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ParentStudent = sequelize.define('ParentStudent', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    parentId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'parent_profiles',
        key: 'id'
      }
    },
    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'students',
        key: 'id'
      }
    },
    isPrimary: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
      // آیا این ولی، ولی اصلی است؟ (برای ارسال پیامک اول به او)
    },
    relation: {
      type: DataTypes.STRING,
      allowNull: true
      // نسبت خاص این رابطه (اگر با relation کلی ParentProfile فرق دارد)
      // مثال: در یک خانواده، پدر برای فرزند اول پدر است، برای فرزند دوم هم پدر
      // اما یک «قیم قانونی» می‌تواند همزمان برای دو دانش‌آموز قیم باشد
    },
    canPickup: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
      // آیا مجاز به تحویل گرفتن دانش‌آموز است؟
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'parent_students',
    timestamps: true,
    indexes: [
      // یک ولی نمی‌تواند دو بار به یک دانش‌آموز متصل شود
      { unique: true, fields: ['parentId', 'studentId'] },
      { fields: ['studentId'] }
    ]
  });

  return ParentStudent;
};