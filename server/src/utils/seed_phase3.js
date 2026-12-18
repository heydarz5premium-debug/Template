require('dotenv').config();
const { sequelize, Campus, Building, Floor, Location } = require('../models');

async function seedPhase3() {
  console.log('\n🌱 شروع Seed فاز ۴.۷.۵c...\n');

  try {
    // ============================================
    // ۱. Campus
    // ============================================
    const [campus, campusCreated] = await Campus.findOrCreate({
      where: { code: 'C-01' },
      defaults: {
        name: 'پردیس شیخ‌نوایی',
        code: 'C-01',
        address: 'آذربایجان‌غربی | خوی | میدان شیخ‌نوایی',
        description: 'پردیس اصلی هنرستان شهید رجایی',
        isActive: true,
        sortOrder: 0
      }
    });
    console.log(campusCreated ? '✅ Campus ایجاد شد:' : '⏭️  Campus موجود بود:', campus.name);

    // ============================================
    // ۲. Buildings (۹ ساختمان)
    // ============================================
    const buildingsData = [
      { code: 'B-01', name: 'ساختمان آموزشی شماره ۱', type: 'آموزشی', sortOrder: 1 },
      { code: 'B-02', name: 'کارگاه مکانیک خودرو و صنایع فلزی', type: 'کارگاهی', sortOrder: 2 },
      { code: 'B-03', name: 'کارگاه الکتروتکنیک و الکترونیک', type: 'کارگاهی', sortOrder: 3 },
      { code: 'B-04', name: 'کارگاه تأسیسات و ماشین‌ابزار', type: 'کارگاهی', sortOrder: 4 },
      { code: 'B-05', name: 'کارگاه صنایع چوب و عمران', type: 'کارگاهی', sortOrder: 5 },
      { code: 'B-06', name: 'ساختمان اداری', type: 'اداری', sortOrder: 6 },
      { code: 'B-07', name: 'ساختمان عمومی', type: 'عمومی', sortOrder: 7 },
      { code: 'B-08', name: 'مجموعه ورزشی', type: 'ورزشی', sortOrder: 8 },
      { code: 'B-09', name: 'مجموعه خدماتی', type: 'خدماتی', sortOrder: 9 }
    ];

    const buildings = {};
    let buildingsCreatedCount = 0;

    for (const data of buildingsData) {
      const [building, created] = await Building.findOrCreate({
        where: { campusId: campus.id, code: data.code },
        defaults: { campusId: campus.id, ...data, isActive: true }
      });
      buildings[data.code] = building;
      if (created) buildingsCreatedCount++;
    }
    console.log(`✅ Buildings: ${buildingsCreatedCount} جدید، ${buildingsData.length - buildingsCreatedCount} از قبل موجود`);

    // ============================================
    // ۳. Floors (۴ طبقه)
    // ============================================
    const floorsData = [
      { buildingCode: 'B-01', name: 'طبقه اول', floorNumber: 1 },
      { buildingCode: 'B-01', name: 'طبقه دوم', floorNumber: 2 },
      { buildingCode: 'B-06', name: 'همکف', floorNumber: 0 },
      { buildingCode: 'B-07', name: 'همکف', floorNumber: 0 }
    ];

    const floors = {};
    let floorsCreatedCount = 0;

    for (const data of floorsData) {
      const building = buildings[data.buildingCode];
      const [floor, created] = await Floor.findOrCreate({
        where: { buildingId: building.id, floorNumber: data.floorNumber },
        defaults: {
          buildingId: building.id,
          name: data.name,
          floorNumber: data.floorNumber,
          sortOrder: data.floorNumber * 10,
          isActive: true
        }
      });
      floors[`${data.buildingCode}_${data.floorNumber}`] = floor;
      if (created) floorsCreatedCount++;
    }
    console.log(`✅ Floors: ${floorsCreatedCount} جدید، ${floorsData.length - floorsCreatedCount} از قبل موجود`);

    // ============================================
    // ۴. Locations (۷۰ فضا)
    // ============================================
    const locationsData = [];

    // ۴-۱. کلاس‌های آموزشی (۲۴ کلاس)
    for (let i = 1; i <= 12; i++) {
      locationsData.push({
        scope: 'floor', floorKey: 'B-01_1', buildingCode: 'B-01',
        name: `کلاس ${200 + i}`, code: `R-${200 + i}`,
        type: 'کلاس', capacity: 30, sortOrder: i
      });
    }
    for (let i = 1; i <= 12; i++) {
      locationsData.push({
        scope: 'floor', floorKey: 'B-01_2', buildingCode: 'B-01',
        name: `کلاس ${300 + i}`, code: `R-${300 + i}`,
        type: 'کلاس', capacity: 30, sortOrder: i
      });
    }

    // ۴-۲. مکانیک خودرو (۷ کارگاه)
    const mechWorkshops = [
      'کارگاه سیستم مولد قدرت',
      'کارگاه سرویس و نگهداری',
      'کارگاه سیستم تعلیق و جلوبندی',
      'کارگاه سیستم انتقال قدرت',
      'کارگاه سیستم سوخت‌رسانی و جرقه',
      'کارگاه سیستم برق خودرو',
      'کارگاه نقشه‌کشی (سایت رایانه‌ای)'
    ];
    mechWorkshops.forEach((name, i) => {
      locationsData.push({
        scope: 'building', buildingCode: 'B-02',
        name, code: `W-MCH-${String(i + 1).padStart(2, '0')}`,
        type: 'کارگاه', capacity: 20, sortOrder: i + 1
      });
    });

    // ۴-۳. الکتروتکنیک و الکترونیک (۶ کارگاه)
    for (let i = 1; i <= 3; i++) {
      locationsData.push({
        scope: 'building', buildingCode: 'B-03',
        name: `کارگاه الکتروتکنیک ${i}`, code: `W-ELT-${String(i).padStart(2, '0')}`,
        type: 'کارگاه', capacity: 20, sortOrder: i
      });
    }
    for (let i = 1; i <= 3; i++) {
      locationsData.push({
        scope: 'building', buildingCode: 'B-03',
        name: `کارگاه الکترونیک ${i}`, code: `W-ELN-${String(i).padStart(2, '0')}`,
        type: 'کارگاه', capacity: 20, sortOrder: 3 + i
      });
    }

    // ۴-۴. تأسیسات و ماشین‌ابزار (۶ کارگاه)
    for (let i = 1; i <= 3; i++) {
      locationsData.push({
        scope: 'building', buildingCode: 'B-04',
        name: `کارگاه تأسیسات ${i}`, code: `W-TAS-${String(i).padStart(2, '0')}`,
        type: 'کارگاه', capacity: 20, sortOrder: i
      });
    }
    for (let i = 1; i <= 3; i++) {
      locationsData.push({
        scope: 'building', buildingCode: 'B-04',
        name: `کارگاه ماشین‌ابزار ${i}`, code: `W-MTZ-${String(i).padStart(2, '0')}`,
        type: 'کارگاه', capacity: 20, sortOrder: 3 + i
      });
    }

    // ۴-۵. صنایع چوب و عمران (۶ کارگاه)
    for (let i = 1; i <= 3; i++) {
      locationsData.push({
        scope: 'building', buildingCode: 'B-05',
        name: `کارگاه صنایع چوب ${i}`, code: `W-CHB-${String(i).padStart(2, '0')}`,
        type: 'کارگاه', capacity: 20, sortOrder: i
      });
    }
    for (let i = 1; i <= 3; i++) {
      locationsData.push({
        scope: 'building', buildingCode: 'B-05',
        name: `کارگاه عمران ${i}`, code: `W-OMR-${String(i).padStart(2, '0')}`,
        type: 'کارگاه', capacity: 20, sortOrder: 3 + i
      });
    }

    // ۴-۶. اداری (۷ فضا)
    const adminLocations = [
      { name: 'دفتر مدیریت', code: 'A-01', type: 'دفتر' },
      { name: 'دفتر معاونت آموزشی', code: 'A-02', type: 'دفتر' },
      { name: 'دفتر معاونت فنی', code: 'A-03', type: 'دفتر' },
      { name: 'دفتر معاونت اجرایی', code: 'A-04', type: 'دفتر' },
      { name: 'دفترخانه', code: 'A-05', type: 'دفتر' },
      { name: 'سالن کنفرانس و جلسات', code: 'A-06', type: 'سالن اجتماعات' },
      { name: 'بایگانی اسناد', code: 'A-07', type: 'دفتر' }
    ];
    adminLocations.forEach((loc, i) => {
      locationsData.push({
        scope: 'floor', floorKey: 'B-06_0', buildingCode: 'B-06',
        name: loc.name, code: loc.code, type: loc.type,
        capacity: 10, sortOrder: i + 1
      });
    });

    // ۴-۷. عمومی (۵ فضا)
    const publicLocations = [
      { name: 'سالن امتحانات', code: 'P-01', type: 'سالن امتحانات', capacity: 100 },
      { name: 'سالن اجتماعات', code: 'P-02', type: 'سالن اجتماعات', capacity: 200 },
      { name: 'کتابخانه و سالن مطالعه', code: 'P-03', type: 'کتابخانه', capacity: 50 },
      { name: 'نمازخانه', code: 'P-04', type: 'نمازخانه', capacity: 80 },
      { name: 'بوفه و سالن غذاخوری', code: 'P-05', type: 'بوفه', capacity: 60 }
    ];
    publicLocations.forEach((loc, i) => {
      locationsData.push({
        scope: 'floor', floorKey: 'B-07_0', buildingCode: 'B-07',
        name: loc.name, code: loc.code, type: loc.type,
        capacity: loc.capacity, sortOrder: i + 1
      });
    });

    // ۴-۸. ورزشی (۲ فضا)
    locationsData.push({
      scope: 'building', buildingCode: 'B-08',
      name: 'سالن ورزشی سرپوشیده', code: 'S-01',
      type: 'سالن ورزشی', capacity: 100, sortOrder: 1
    });
    locationsData.push({
      scope: 'building', buildingCode: 'B-08',
      name: 'زمین ورزشی روباز', code: 'S-02',
      type: 'زمین ورزشی', capacity: 100, sortOrder: 2
    });

    // ۴-۹. خدماتی (۷ فضا)
    const serviceLocations = [
      { name: 'انبار مرکزی', code: 'SV-01', type: 'انبار' },
      { name: 'انبار تجهیزات و ابزارآلات', code: 'SV-02', type: 'انبار' },
      { name: 'اتاق تأسیسات', code: 'SV-03', type: 'سایر' },
      { name: 'اتاق سرور و تجهیزات شبکه', code: 'SV-04', type: 'اتاق سرور' },
      { name: 'اتاق نگهبانی و حراست', code: 'SV-05', type: 'اتاق نگهبانی' },
      { name: 'پارکینگ', code: 'SV-06', type: 'پارکینگ' },
      { name: 'سرویس‌های بهداشتی', code: 'SV-07', type: 'سرویس بهداشتی' }
    ];
    serviceLocations.forEach((loc, i) => {
      locationsData.push({
        scope: 'building', buildingCode: 'B-09',
        name: loc.name, code: loc.code, type: loc.type,
        capacity: null, sortOrder: i + 1
      });
    });

    // ============================================
    // ایجاد Locationها
    // ============================================
    let locationsCreatedCount = 0;

    for (const data of locationsData) {
      const building = buildings[data.buildingCode];

      const where = { code: data.code };
      const defaults = {
        campusId: campus.id,
        buildingId: building.id,
        name: data.name,
        code: data.code,
        type: data.type,
        capacity: data.capacity,
        status: 'فعال',
        sortOrder: data.sortOrder,
        equipment: []
      };

      if (data.scope === 'floor') {
        const floor = floors[data.floorKey];
        where.floorId = floor.id;
        where.parentLocationId = null;
        defaults.floorId = floor.id;
      } else if (data.scope === 'building') {
        where.buildingId = building.id;
        where.floorId = null;
        where.parentLocationId = null;
      }

      const [, created] = await Location.findOrCreate({ where, defaults });
      if (created) locationsCreatedCount++;
    }

    console.log(`✅ Locations: ${locationsCreatedCount} جدید، ${locationsData.length - locationsCreatedCount} از قبل موجود`);

    // ============================================
    // خلاصه
    // ============================================
    console.log('\n🎉 Seed فاز ۴.۷.۵c با موفقیت تمام شد!\n');

    const totals = {
      campuses: await Campus.count(),
      buildings: await Building.count(),
      floors: await Floor.count(),
      locations: await Location.count()
    };

    console.log('📊 خلاصه داده‌های موجود در دیتابیس:');
    console.table(totals);

    process.exit(0);
  } catch (error) {
    console.error('\n❌ خطا در Seed فاز ۴.۷.۵c:', error);
    process.exit(1);
  }
}

seedPhase3();