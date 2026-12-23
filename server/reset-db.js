/**
 * اسکریپت بازنشانی کامل دیتابیس
 * 
 * نحوه اجرا:
 *   npm run reset-db
 */

require('dotenv').config();
const { sequelize } = require('./src/models');

async function resetDatabase() {
  console.log('\n========================================');
  console.log('🔄 شروع بازنشانی کامل دیتابیس');
  console.log('========================================\n');

  try {
    // ۱. پاک‌سازی کامل دیتابیس
    console.log('🗑️  [۱/۶] در حال پاک‌سازی تمام جداول...');
    await sequelize.sync({ force: true });
    console.log('✅ جداول با موفقیت پاک‌سازی و بازسازی شدند\n');

    // ۲. اجرای seed ها به ترتیب (هر کدام در پروسس جداگانه)
    const seeds = [
      { name: 'seed_rbac.js', label: 'نقش‌ها، زیرنقش‌ها، مجوزها' },
      { name: 'seed_phase1b.js', label: 'کاربران پایه' },
      { name: 'seed_phase3.js', label: 'پردیس‌ها، ساختمان‌ها، طبقات، فضاها' },
      { name: 'seed_phase2.js', label: 'رشته‌ها، دروس، نیمسال‌ها، زنگ‌ها' },
      { name: 'seed_userroles_phase4c.js', label: 'تخصیص نقش‌ها به کاربران' },
    ];

    for (let i = 0; i < seeds.length; i++) {
      const seed = seeds[i];
      console.log(`🌱 [${i + 2}/۶] اجرای ${seed.name} (${seed.label})...`);
      
      try {
        // استفاده از require برای اجرای seed در پروسس فعلی
        // چون seed فایل‌ها در انتهای خودشان تابع را صدا می‌زنند و process.exit(0) می‌کنند
        // باید از child_process استفاده کنیم
        const { execSync } = require('child_process');
        execSync(`node src/utils/${seed.name}`, {
          stdio: 'inherit',
          cwd: process.cwd(),
        });
        console.log(`✅ ${seed.name} اجرا شد\n`);
      } catch (seedError) {
        console.error(`❌ خطا در اجرای ${seed.name}`);
        throw seedError;
      }
    }

    console.log('========================================');
    console.log('✅✅✅ دیتابیس با موفقیت بازنشانی شد! ✅✅✅');
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌❌❌ خطا در بازنشانی دیتابیس ❌❌❌\n');
    console.error('جزئیات خطا:', error.message);
    process.exit(1);
  }
}

resetDatabase();