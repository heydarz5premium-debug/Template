const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const StudentGroup = sequelize.define('StudentGroup', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'students', key: 'id' }
    },
    studentName: {
      type: DataTypes.STRING,
      allowNull: false
    },

    // کدام درس/کارگاه
    courseId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'courses', key: 'id' }
    },
    semesterId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'semesters', key: 'id' }
    },
    scheduleId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'schedules', key: 'id' }
      // اگر گروه‌بندی برای یک جلسه خاص است
    },

    // گروه
    groupName: {
      type: DataTypes.STRING,
      allowNull: false
      // مثال: "گروه 1", "گروه 2"
    },
    groupNumber: {
      type: DataTypes.INTEGER,
      allowNull: true
      // شماره گروه (برای مرتب‌سازی آسان)
    },

    // نقش در گروه
    role: {
      type: DataTypes.ENUM(
        'سرپرست تیم',
        'کارشناس فنی و عیب‌یاب',
        'مسئول ابزار و قطعات',
        'مجری تعمیرات',
        'مسئول ایمنی، بهداشت و مستندسازی',
        'عضو عادی'
      ),
      allowNull: false,
      defaultValue: 'عضو عادی'
    },

    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },

    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'student_groups',
    timestamps: true,
    indexes: [
      { fields: ['courseId', 'semesterId'] },
      { fields: ['groupName'] },
      { fields: ['studentId'] }
    ]
  });

  return StudentGroup;
};