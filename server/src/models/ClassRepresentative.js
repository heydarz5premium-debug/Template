const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ClassRepresentative = sequelize.define('ClassRepresentative', {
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

    role: {
      type: DataTypes.ENUM('نمایندۀ کلاس', 'جانشین نمایندۀ کلاس'),
      allowNull: false
    },

    // کلاس (پایه + رشته)
    gradeLevel: {
      type: DataTypes.ENUM('دهم', 'یازدهم', 'دوازدهم'),
      allowNull: false
    },
    fieldId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'fields', key: 'id' }
    },

    // نیمسال (برای تفکیک نمایندگان هر ترم)
    semesterId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'semesters', key: 'id' }
    },

    // دوره انتصاب
    startDate: {
      type: DataTypes.STRING,
      allowNull: false
      // مثال: "1404/07/01"
    },
    startTime: {
      type: DataTypes.STRING,
      allowNull: true
      // مثال: "08:00"
    },
    endDate: {
      type: DataTypes.STRING,
      allowNull: true
      // مثال: "1404/10/14" — null یعنی هنوز فعال است
    },
    endTime: {
      type: DataTypes.STRING,
      allowNull: true
    },

    // منصوب‌کننده
    appointedByName: {
      type: DataTypes.STRING,
      allowNull: true
      // مثال: "خلیل امامی"
    },
    appointedByTeacherId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'teachers', key: 'id' }
    },

    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
      // آیا این انتصاب فعلاً فعال است؟ (endDate = null)
    },

    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'class_representatives',
    timestamps: true,
    indexes: [
      { fields: ['studentId', 'semesterId'] },
      { fields: ['semesterId', 'gradeLevel', 'fieldId'] },
      { fields: ['isActive'] }
    ]
  });

  return ClassRepresentative;
};