require('dotenv').config();
const { sequelize, User } = require('../models');

const USERS = [
  { nationalId: '2801234567', name: 'مدیر سیستم', role: 'admin' },
  { nationalId: '2802345678', name: 'محمد احمدی', role: 'principal' },
  { nationalId: '2803456789', name: 'علی رضایی', role: 'vice_principal' },
  { nationalId: '2804567890', name: 'احمد موسوی', role: 'teacher' },
  { nationalId: '2805678901', name: 'علی محمدی', role: 'student' },
  { nationalId: '2806789012', name: 'حسن محمدی', role: 'parent' }
];

async function seedPhase1b() {
  console.log('\n🌱 شروع Seed کاربران (Phase 1b)...\n');

  try {
    for (const u of USERS) {
      const [user, created] = await User.findOrCreate({
        where: { nationalId: u.nationalId },
        defaults: {
          nationalId: u.nationalId,
          password: u.nationalId, // رمز = کد ملی
          name: u.name,
          role: u.role,
          isActive: true
        }
      });
      if (created) {
        console.log(`  ✅ ${u.role}: ${u.name} (${u.nationalId})`);
      } else {
        console.log(`  ⏭️  ${u.role}: از قبل موجود (${u.nationalId})`);
      }
    }

    console.log('\n📊 خلاصه:');
    console.table({ users: await User.count() });

    console.log('\n🔑 اطلاعات ورود:');
    console.log('┌────────────┬──────────────┬──────────────┐');
    console.log('│ نقش        │ کد ملی       │ رمز          │');
    console.log('├────────────┼──────────────┼──────────────┤');
    for (const u of USERS) {
      console.log(`│ ${u.role.padEnd(10)} │ ${u.nationalId} │ ${u.nationalId} │`);
    }
    console.log('└────────────┴──────────────┴──────────────┘\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ خطا در Seed:', error);
    process.exit(1);
  }
}

seedPhase1b();