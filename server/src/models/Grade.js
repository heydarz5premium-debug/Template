const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Grade = sequelize.define('Grade', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'students',
        key: 'id'
      }
    },
    studentName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    courseName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    courseId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'courses',
        key: 'id'
      }
    },

    // ============ فیلدهای جدید (سبک سناریو) ============
    type: {
      type: DataTypes.ENUM('کلاسی', 'پودمانی', 'مستمر', 'پایانی'),
      allowNull: true
      // وقتی مقدار داشته باشد، این رکورد از سبک جدید است
    },
    value: {
      type: DataTypes.FLOAT,
      allowNull: true,
      validate: { min: 0, max: 20 }
    },
    date: {
      type: DataTypes.STRING,
      allowNull: true
      // مثال: "1404/07/08"
    },
    periodId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'periods',
        key: 'id'
      }
    },
    scheduleId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'schedules',
        key: 'id'
      }
    },

    // ============ فیلدهای قدیمی (DEPRECATED — nullable شدند) ============
    midterm: {
      type: DataTypes.FLOAT,
      allowNull: true,
      validate: { min: 0, max: 20 }
    },
    final: {
      type: DataTypes.FLOAT,
      allowNull: true,
      validate: { min: 0, max: 20 }
    },
    practical: {
      type: DataTypes.FLOAT,
      allowNull: true,
      validate: { min: 0, max: 20 }
    },
    project: {
      type: DataTypes.FLOAT,
      allowNull: true,
      validate: { min: 0, max: 20 }
    },
    total: {
      type: DataTypes.FLOAT,
      allowNull: true,
      validate: { min: 0, max: 20 }
    },

    recordedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    }
  }, {
    tableName: 'grades',
    timestamps: true,
    indexes: [
      { fields: ['studentId', 'courseId'] },
      { fields: ['type'] },
      { fields: ['date'] }
    ]
  });

  return Grade;
};