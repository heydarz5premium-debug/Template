const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Attendance = sequelize.define('Attendance', {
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
    date: {
      type: DataTypes.STRING,
      allowNull: false
      // مثال: "1404/07/08"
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
    status: {
      type: DataTypes.ENUM('حاضر', 'غایب', 'تاخیر', 'مرخصی'),
      allowNull: false,
      defaultValue: 'حاضر'
    },

    // ============ فیلدهای جدید ============
    periodId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'periods',
        key: 'id'
      }
      // کدام زنگ
    },
    scheduleId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'schedules',
        key: 'id'
      }
      // ارتباط با برنامه هفتگی (برای رکوردهای دقیق)
    },
    delayMinutes: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: { min: 0, max: 180 }
      // دقایق تأخیر (وقتی status = 'تاخیر')
    },
    isVirtual: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
      // مجازی/حضوری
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
    tableName: 'attendances',
    timestamps: true,
    indexes: [
      { fields: ['studentId', 'date'] },
      { fields: ['courseId', 'date'] }
    ]
  });

  return Attendance;
};