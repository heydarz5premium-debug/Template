const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const DisciplinaryRecord = sequelize.define('DisciplinaryRecord', {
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

    // ============ گزارش‌دهنده ============
    reporterName: {
      type: DataTypes.STRING,
      allowNull: false
      // نام گزارش‌دهنده (متن آزاد)
    },
    reporterUserId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'users', key: 'id' }
      // اگر گزارش‌دهنده کاربر سیستم است
    },

    // ============ تخلف ============
    violationType: {
      type: DataTypes.STRING,
      allowNull: false
      // نوع تخلف (متن آزاد یا از لیست پیشنهادی)
      // نمونه‌ها: "شوخی خطرناک", "دزدی", "خوابیدن در کلاس", "توهین", "آسیب به اموال"
    },
    incidentDate: {
      type: DataTypes.STRING,
      allowNull: false
      // مثال: "1404/07/08"
    },
    incidentTime: {
      type: DataTypes.STRING,
      allowNull: true
      // مثال: "10:00"
    },
    locationName: {
      type: DataTypes.STRING,
      allowNull: true
      // نام مکان (متن آزاد) — مثال: "کارگاه سیستم مولد قدرت", "حیاط مدرسه"
    },
    locationId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'locations', key: 'id' }
      // اگر مکان در سیستم ثبت شده باشد
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false
      // شرح کامل واقعه
    },
    witnesses: {
      type: DataTypes.TEXT,
      allowNull: true
      // شاهدان (متن آزاد — با کاما جدا می‌شوند)
    },

    // ============ زنجیره اطلاع‌رسانی ============
    notifiedVicePrincipal: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
      // آیا به معاونت اطلاع داده شد؟
    },
    vicePrincipalName: {
      type: DataTypes.STRING,
      allowNull: true
      // نام معاونت (متن آزاد) — مثال: "معاون آموزشی"
    },
    vicePrincipalNotifiedAt: {
      type: DataTypes.STRING,
      allowNull: true
      // تاریخ/ساعت اطلاع — مثال: "1404/07/08 - 10:10"
    },

    notifiedParent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
      // آیا به والدین اطلاع داده شد؟
    },
    parentContact: {
      type: DataTypes.STRING,
      allowNull: true
      // نسبت + نام — مثال: "پدر - حمید کریمی"
    },
    parentNotifiedAt: {
      type: DataTypes.STRING,
      allowNull: true
      // تاریخ/ساعت اطلاع — مثال: "1404/07/08 - 11:00"
    },

    // ============ وضعیت پیگیری ============
    status: {
      type: DataTypes.ENUM('ثبت شده', 'در حال بررسی', 'رسیدگی شده', 'بایگانی'),
      defaultValue: 'ثبت شده'
    },
    resolutionNotes: {
      type: DataTypes.TEXT,
      allowNull: true
      // نتیجه رسیدگی
    },

    recordedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'users', key: 'id' }
      // چه کسی این رکورد را در سیستم ثبت کرد
    }
  }, {
    tableName: 'disciplinary_records',
    timestamps: true,
    indexes: [
      { fields: ['studentId', 'incidentDate'] },
      { fields: ['status'] },
      { fields: ['incidentDate'] }
    ]
  });

  return DisciplinaryRecord;
};