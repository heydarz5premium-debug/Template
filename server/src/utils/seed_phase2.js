// seed_phase2.js — داده‌های پایه فاز ۲
// شامل: نیمسال، رشته‌ها، زنگ‌ها
// (ساختمان و مکان‌ها در seed_phase3.js ساخته می‌شوند)

const { sequelize, Semester, Field, Period } = require('../models');

async function seedPhase2() {
  console.log('\n🌱 شروع seed فاز ۲ (نیمسال، رشته‌ها، زنگ‌ها)...\n');
  try {
    // ============ ۱. نیمسال ============
    const [semester, semesterCreated] = await Semester.findOrCreate({
      where: {
        academicYear: '1404-1405',
        term: 'اول'
      },
      defaults: {
        name: 'نیمسال اول 1404-1405',
        academicYear: '1404-1405',
        term: 'اول',
        startDate: '1404/07/01',
        endDate: '1404/10/30',
        isActive: true,
        description: 'نیمسال اول سال تحصیلی 1404-1405'
      }
    });
    console.log(semesterCreated ? '✅ نیمسال ایجاد شد:' : '⏭️  نیمسال موجود بود:', semester.name);

    // ============ ۲. رشته‌ها ============
    const fieldsData = [
      // صنعت
      { name: 'الکتروتکنیک', branch: 'صنعت', group: 'برق و رایانه' },
      { name: 'مکانیک موتورهای دریایی', branch: 'صنعت', group: 'تعمیر و نگهداری ماشین‌آلات' },
      { name: 'ساختمان', branch: 'صنعت', group: 'معماری و ساختمان' },
      { name: 'صنایع فلزی', branch: 'صنعت', group: 'مکانیک' },
      { name: 'مکانیک خودرو', branch: 'صنعت', group: 'مکانیک' },
      // خدمات
      { name: 'حسابداری', branch: 'خدمات', group: 'بازرگانی و امور اداری' },
      { name: 'تربیت کودک', branch: 'خدمات', group: 'بهداشت و سلامت' },
      { name: 'تربیت بدنی', branch: 'خدمات', group: 'بهداشت و سلامت' },
      { name: 'حمل و نقل', branch: 'خدمات', group: 'خدمات' },
      { name: 'ناوبری', branch: 'خدمات', group: 'خدمات' },
      { name: 'مدیریت خانواده', branch: 'خدمات', group: 'مدیریت خانواده' },
      // کشاورزی
      { name: 'امور باغی', branch: 'کشاورزی', group: 'کشاورزی و غذا' },
      // هنر
      { name: 'فتوگرافیک', branch: 'هنر', group: 'هنر' },
    ];

    let fieldsCreatedCount = 0;
    for (const fieldData of fieldsData) {
      const [, created] = await Field.findOrCreate({
        where: { name: fieldData.name },
        defaults: { ...fieldData, isActive: true }
      });
      if (created) fieldsCreatedCount++;
    }
    console.log(`✅ رشته‌ها: ${fieldsCreatedCount} جدید، ${fieldsData.length - fieldsCreatedCount} از قبل موجود`);

    // ============ ۳. زنگ‌ها ============
    const periodsData = [
      { name: 'زنگ اول', order: 1, startTime: '08:00', endTime: '09:30' },
      { name: 'زنگ دوم', order: 2, startTime: '09:40', endTime: '11:10' },
      { name: 'زنگ سوم', order: 3, startTime: '11:20', endTime: '12:50' },
      { name: 'زنگ چهارم', order: 4, startTime: '13:00', endTime: '14:30' },
    ];

    let periodsCreatedCount = 0;
    for (const periodData of periodsData) {
      const [, created] = await Period.findOrCreate({
        where: { order: periodData.order },
        defaults: { ...periodData, isActive: true }
      });
      if (created) periodsCreatedCount++;
    }
    console.log(`✅ زنگ‌ها: ${periodsCreatedCount} جدید، ${periodsData.length - periodsCreatedCount} از قبل موجود`);

    console.log('\n🎉 seed فاز ۲ با موفقیت تمام شد!\n');

    // خلاصه
    const totals = {
      semesters: await Semester.count(),
      fields: await Field.count(),
      periods: await Period.count(),
    };
    console.log('📊 خلاصه داده‌های موجود در دیتابیس:');
    console.table(totals);

    process.exit(0);
  } catch (error) {
    console.error('\n❌ خطا در seed فاز ۲:', error);
    process.exit(1);
  }
}

seedPhase2();