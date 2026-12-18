const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Schedule = sequelize.define('Schedule', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    semesterId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'semesters', key: 'id' }
    },
    dayOfWeek: {
      type: DataTypes.ENUM(
        'شنبه', 'یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'
      ),
      allowNull: false
    },
    periodId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'periods', key: 'id' }
    },
    weekParity: {
      type: DataTypes.ENUM('both', 'even', 'odd'),
      allowNull: false,
      defaultValue: 'both',
      // both = هر هفته، even = هفته‌های زوج، odd = هفته‌های فرد
      // (ملاک زوج/فرد: تاریخ روز شنبه همان هفته — طبق تأیید کاربر)
    },
    courseId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'courses', key: 'id' }
    },
    teacherId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'teachers', key: 'id' }
      // دبیر اصلی
    },
    coTeacherId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'teachers', key: 'id' }
      // دبیر دوم (اختیاری — برای درس‌های دو-دبیره)
    },
    locationId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'locations', key: 'id' }
    },
    gradeLevel: {
      type: DataTypes.ENUM('دهم', 'یازدهم', 'دوازدهم'),
      allowNull: false
    },
    fieldId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'fields', key: 'id' }
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    tableName: 'schedules',
    timestamps: true,
    indexes: [
      // برای کوئری سریع "چه چیزی در این زمان اتفاق می‌افتد؟"
      { fields: ['semesterId', 'dayOfWeek', 'periodId'] },
      // برای کوئری سریع "برنامه این کلاس چیست؟"
      { fields: ['fieldId', 'gradeLevel'] },
      // برای کوئری "برنامه این دبیر چیست؟"
      { fields: ['teacherId'] },
      { fields: ['coTeacherId'] },
      // برای کوئری "چه کسی در این مکان است؟"
      { fields: ['locationId'] }
    ]
  });

  return Schedule;
};