// seed_phase2.js — داده‌های پایه فاز ۲
// اجرا: npm run seed:phase2
// ایدمپوتنت: اجرای چندباره، داده تکراری نمی‌سازد

const { sequelize, Semester, Building, Location, Field, Period } = require('../models');

async function seedPhase2() {
  console.log('\n🌱 شروع seed فاز ۲...\n');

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

    // ============ ۲. ساختمان ============
    const [building, buildingCreated] = await Building.findOrCreate({
      where: { name: 'پردیس مرکزی' },
      defaults: {
        name: 'پردیس مرکزی',
        address: 'آذربایجان‌غربی | خوی | میدان شیخ‌نوایی',
        floors: 2,
        description: 'ساختمان اصلی هنرستان شهید رجایی',
        isActive: true
      }
    });
    console.log(buildingCreated ? '✅ ساختمان ایجاد شد:' : '⏭️  ساختمان موجود بود:', building.name);

    // ============ ۳. رشته‌ها ============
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

    // ============ ۴. زنگ‌ها ============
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

    // ============ ۵. مکان‌ها ============
    const locationsData = [
      // طبقه اول (کلاس‌های تئوری)
      { name: '201', code: 'R-201', type: 'کلاس', floor: 1, capacity: 30 },
      { name: '202', code: 'R-202', type: 'کلاس', floor: 1, capacity: 30 },
      { name: '203', code: 'R-203', type: 'کلاس', floor: 1, capacity: 30 },
      { name: '204', code: 'R-204', type: 'کلاس', floor: 1, capacity: 30 },
      { name: '205', code: 'R-205', type: 'کلاس', floor: 1, capacity: 30 },
      { name: '206', code: 'R-206', type: 'کلاس', floor: 1, capacity: 30 },
      { name: '207', code: 'R-207', type: 'کلاس', floor: 1, capacity: 30 },
      { name: '208', code: 'R-208', type: 'کلاس', floor: 1, capacity: 30 },
      { name: '209', code: 'R-209', type: 'کلاس', floor: 1, capacity: 30 },
      { name: '210', code: 'R-210', type: 'کلاس', floor: 1, capacity: 30 },
      { name: '211', code: 'R-211', type: 'کلاس', floor: 1, capacity: 30 },
      { name: '212', code: 'R-212', type: 'کلاس', floor: 1, capacity: 30 },
      // طبقه دوم (کلاس‌های تئوری)
      { name: '301', code: 'R-301', type: 'کلاس', floor: 2, capacity: 30 },
      { name: '302', code: 'R-302', type: 'کلاس', floor: 2, capacity: 30 },
      { name: '303', code: 'R-303', type: 'کلاس', floor: 2, capacity: 30 },
      { name: '304', code: 'R-304', type: 'کلاس', floor: 2, capacity: 30 },
      { name: '305', code: 'R-305', type: 'کلاس', floor: 2, capacity: 30 },
      { name: '306', code: 'R-306', type: 'کلاس', floor: 2, capacity: 30 },
      { name: '307', code: 'R-307', type: 'کلاس', floor: 2, capacity: 30 },
      { name: '308', code: 'R-308', type: 'کلاس', floor: 2, capacity: 30 },
      { name: '309', code: 'R-309', type: 'کلاس', floor: 2, capacity: 30 },
      { name: '310', code: 'R-310', type: 'کلاس', floor: 2, capacity: 30 },
      { name: '311', code: 'R-311', type: 'کلاس', floor: 2, capacity: 30 },
      { name: '312', code: 'R-312', type: 'کلاس', floor: 2, capacity: 30 },
      // کارگاه‌های مکانیک خودرو و صنایع فلزی
      { name: 'کارگاه سیستم مولد قدرت', type: 'کارگاه', floor: null, capacity: 20 },
      { name: 'کارگاه سرویس و نگهداری', type: 'کارگاه', floor: null, capacity: 20 },
      { name: 'کارگاه سیستم تعلیق و جلوبندی', type: 'کارگاه', floor: null, capacity: 20 },
      { name: 'کارگاه سیستم انتقال قدرت', type: 'کارگاه', floor: null, capacity: 20 },
      { name: 'کارگاه سیستم سوخت و جرقه', type: 'کارگاه', floor: null, capacity: 20 },
      { name: 'کارگاه سیستم برق خودرو', type: 'کارگاه', floor: null, capacity: 20 },
      { name: 'کارگاه نقشه‌کشی (سایت رایانه‌ای)', type: 'کارگاه', floor: null, capacity: 20 },
      // کارگاه‌های الکتروتکنیک و الکترونیک
      { name: 'کارگاه الکتروتکنیک 1', type: 'کارگاه', floor: null, capacity: 20 },
      { name: 'کارگاه الکتروتکنیک 2', type: 'کارگاه', floor: null, capacity: 20 },
      { name: 'کارگاه الکتروتکنیک 3', type: 'کارگاه', floor: null, capacity: 20 },
      // کارگاه‌های تأسیسات و ماشین‌ابزار
      { name: 'کارگاه تأسیسات 1', type: 'کارگاه', floor: null, capacity: 20 },
      { name: 'کارگاه تأسیسات 2', type: 'کارگاه', floor: null, capacity: 20 },
      { name: 'کارگاه تأسیسات 3', type: 'کارگاه', floor: null, capacity: 20 },
      // کارگاه‌های صنایع چوب و عمران
      { name: 'کارگاه صنایع چوب 1', type: 'کارگاه', floor: null, capacity: 20 },
      { name: 'کارگاه صنایع چوب 2', type: 'کارگاه', floor: null, capacity: 20 },
      { name: 'کارگاه صنایع چوب 3', type: 'کارگاه', floor: null, capacity: 20 },
      // ورزشی
      { name: 'سالن ورزشی', type: 'سالن ورزشی', floor: null, capacity: 100 },
      { name: 'زمین ورزشی', type: 'زمین ورزشی', floor: null, capacity: 100 },
    ];

    let locationsCreatedCount = 0;
    for (const locData of locationsData) {
      const [, created] = await Location.findOrCreate({
        where: { name: locData.name, buildingId: building.id },
        defaults: { ...locData, buildingId: building.id, isActive: true }
      });
      if (created) locationsCreatedCount++;
    }
    console.log(`✅ مکان‌ها: ${locationsCreatedCount} جدید، ${locationsData.length - locationsCreatedCount} از قبل موجود`);

    console.log('\n🎉 seed فاز ۲ با موفقیت تمام شد!\n');

    // خلاصه
    const totals = {
      semesters: await Semester.count(),
      buildings: await Building.count(),
      fields: await Field.count(),
      periods: await Period.count(),
      locations: await Location.count(),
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