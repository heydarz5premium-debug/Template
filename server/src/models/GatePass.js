const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const GatePass = sequelize.define('GatePass', {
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

    type: {
      type: DataTypes.ENUM('ورود', 'خروج', 'تأخیر'),
      allowNull: false
    },

    date: {
      type: DataTypes.STRING,
      allowNull: false
      // مثال: "1404/07/08"
    },
    periodId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'periods', key: 'id' }
      // زنگ (اختیاری)
    },
    periodName: {
      type: DataTypes.STRING,
      allowNull: true
      // نام زنگ (متن آزاد، برای سازگاری با داده‌های قدیمی)
      // مثال: "دوم"
    },

    entryTime: {
      type: DataTypes.STRING,
      allowNull: true
      // ساعت ورود — مثال: "13:30"
    },
    exitTime: {
      type: DataTypes.STRING,
      allowNull: true
      // ساعت خروج — مثال: "10:00"
    },

    authorizedByName: {
      type: DataTypes.STRING,
      allowNull: false
      // نام شخصی که اجازه داده — مثال: "امین به‌نیا"
    },
    authorizedByUserId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'users', key: 'id' }
      // اگر آن شخص کاربر سیستم است
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: true
      // توضیحات — مثال: "جهت کار در امورات کارگاهی با دستور شفاهی سرپرست کارگاه"
    },

    recordedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'users', key: 'id' }
    }
  }, {
    tableName: 'gate_passes',
    timestamps: true,
    indexes: [
      { fields: ['studentId', 'date'] },
      { fields: ['date'] },
      { fields: ['type'] }
    ]
  });

  return GatePass;
};