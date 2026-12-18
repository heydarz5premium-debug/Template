require('dotenv').config();
const { sequelize, User, Student, Teacher, Course, Workshop, Attendance, Grade, Setting } = require('../models');

const seedData = async () => {
  try {
    console.log('🔄 شروع seed کردن دیتابیس...');
    
    // Sync دیتابیس
    await sequelize.sync({ force: true });
    console.log('✅ جداول دیتابیس ایجاد شدند');

    // ایجاد کاربران (با individualHooks برای رمزنگاری رمزهای عبور)
    const users = await User.bulkCreate([
      { username: 'admin', password: 'admin123', name: 'مدیر سیستم', email: 'admin@honarestan.ir', phone: '09121234567', role: 'admin' },
      { username: 'principal', password: 'principal123', name: 'محمد احمدی', email: 'principal@honarestan.ir', phone: '09122345678', nationalId: '1234567890', role: 'principal' },
      { username: 'vice', password: 'vice123', name: 'علی رضایی', email: 'vice@honarestan.ir', phone: '09123456789', nationalId: '2345678901', role: 'vice_principal' },
      { username: 'teacher', password: 'teacher123', name: 'احمد موسوی', email: 'teacher@honarestan.ir', phone: '09124567890', nationalId: '3456789012', role: 'teacher' },
      { username: 'student', password: 'student123', name: 'علی محمدی', email: 'student@honarestan.ir', phone: '09125678901', nationalId: '0012345678', role: 'student' },
      { username: 'parent', password: 'parent123', name: 'حسن محمدی', email: 'parent@honarestan.ir', phone: '09126789012', nationalId: '4567890123', role: 'parent', relatedId: null }
    ], { individualHooks: true });
    console.log(`✅ ${users.length} کاربر ایجاد شد`);

    // ایجاد دانش‌آموزان
    const students = await Student.bulkCreate([
      { firstName: 'علی', lastName: 'محمدی', nationalId: '0012345678', phone: '09121234567', field: 'کامپیوتر', grade: 'یازدهم', workshop: 'شبکه', enrollmentDate: '1402/06/15', status: 'فعال', userId: users[4].id },
      { firstName: 'محمد', lastName: 'رضایی', nationalId: '0023456789', phone: '09132345678', field: 'کامپیوتر', grade: 'دوازدهم', workshop: 'برنامه‌نویسی', enrollmentDate: '1401/06/15', status: 'فعال' },
      { firstName: 'حسین', lastName: 'احمدی', nationalId: '0034567890', phone: '09143456789', field: 'برق', grade: 'یازدهم', workshop: 'الکترونیک', enrollmentDate: '1402/06/15', status: 'فعال' },
      { firstName: 'رضا', lastName: 'کریمی', nationalId: '0045678901', phone: '09154567890', field: 'مکانیک', grade: 'دوازدهم', workshop: 'تراشکاری', enrollmentDate: '1401/06/15', status: 'فعال' },
      { firstName: 'امیر', lastName: 'حسینی', nationalId: '0056789012', phone: '09165678901', field: 'برق', grade: 'یازدهم', workshop: 'تاسیسات', enrollmentDate: '1402/06/15', status: 'فعال' },
      { firstName: 'سعید', lastName: 'نوری', nationalId: '0067890123', phone: '09176789012', field: 'مکانیک', grade: 'دهم', workshop: 'جوشکاری', enrollmentDate: '1403/06/15', status: 'فعال' },
      { firstName: 'مهدی', lastName: 'صادقی', nationalId: '0078901234', phone: '09187890123', field: 'کامپیوتر', grade: 'دهم', workshop: 'سخت‌افزار', enrollmentDate: '1403/06/15', status: 'فعال' },
      { firstName: 'جواد', lastName: 'عباسی', nationalId: '0089012345', phone: '09198901234', field: 'عمران', grade: 'یازدهم', workshop: 'نقشه‌کشی', enrollmentDate: '1402/06/15', status: 'غیرفعال' }
    ]);
    console.log(`✅ ${students.length} دانش‌آموز ایجاد شد`);

    // ایجاد اساتید
    const teachers = await Teacher.bulkCreate([
      { firstName: 'احمد', lastName: 'موسوی', nationalId: '1001234567', phone: '09121111111', specialization: 'شبکه و سخت‌افزار', workshop: 'شبکه', experience: 12, status: 'فعال', userId: users[3].id },
      { firstName: 'محمدرضا', lastName: 'جعفری', nationalId: '1002345678', phone: '09132222222', specialization: 'برنامه‌نویسی', workshop: 'برنامه‌نویسی', experience: 8, status: 'فعال' },
      { firstName: 'کاظم', lastName: 'باقری', nationalId: '1003456789', phone: '09143333333', specialization: 'الکترونیک', workshop: 'الکترونیک', experience: 15, status: 'فعال' },
      { firstName: 'یوسف', lastName: 'نجفی', nationalId: '1004567890', phone: '09154444444', specialization: 'تراشکاری و CNC', workshop: 'تراشکاری', experience: 20, status: 'فعال' },
      { firstName: 'علیرضا', lastName: 'فرهادی', nationalId: '1005678901', phone: '09165555555', specialization: 'تاسیسات الکتریکی', workshop: 'تاسیسات', experience: 10, status: 'فعال' },
      { firstName: 'مجید', lastName: 'قاسمی', nationalId: '1006789012', phone: '09176666666', specialization: 'نقشه‌کشی صنعتی', workshop: 'نقشه‌کشی', experience: 18, status: 'غیرفعال' }
    ]);
    console.log(`✅ ${teachers.length} استاد ایجاد شد`);

    // ایجاد دروس
    const courses = await Course.bulkCreate([
      { name: 'شبکه‌های کامپیوتری', code: 'NET101', field: 'کامپیوتر', units: 3, workshop: 'شبکه', teacherName: 'احمد موسوی', teacherId: teachers[0].id, schedule: 'شنبه 8-10' },
      { name: 'برنامه‌نویسی پایتون', code: 'PRG101', field: 'کامپیوتر', units: 3, workshop: 'برنامه‌نویسی', teacherName: 'محمدرضا جعفری', teacherId: teachers[1].id, schedule: 'یکشنبه 10-12' },
      { name: 'مدارهای الکترونیکی', code: 'ELC101', field: 'برق', units: 3, workshop: 'الکترونیک', teacherName: 'کاظم باقری', teacherId: teachers[2].id, schedule: 'دوشنبه 8-10' },
      { name: 'تراشکاری پیشرفته', code: 'MCH101', field: 'مکانیک', units: 4, workshop: 'تراشکاری', teacherName: 'یوسف نجفی', teacherId: teachers[3].id, schedule: 'سه‌شنبه 8-12' },
      { name: 'تاسیسات الکتریکی', code: 'ELC102', field: 'برق', units: 3, workshop: 'تاسیسات', teacherName: 'علیرضا فرهادی', teacherId: teachers[4].id, schedule: 'چهارشنبه 10-12' },
      { name: 'نقشه‌کشی صنعتی', code: 'CIV101', field: 'عمران', units: 2, workshop: 'نقشه‌کشی', teacherName: 'مجید قاسمی', teacherId: teachers[5].id, schedule: 'شنبه 14-16' },
      { name: 'سخت‌افزار کامپیوتر', code: 'HWD101', field: 'کامپیوتر', units: 3, workshop: 'سخت‌افزار', teacherName: 'احمد موسوی', teacherId: teachers[0].id, schedule: 'یکشنبه 8-10' },
      { name: 'جوشکاری صنعتی', code: 'MCH102', field: 'مکانیک', units: 4, workshop: 'جوشکاری', teacherName: 'یوسف نجفی', teacherId: teachers[3].id, schedule: 'دوشنبه 14-18' }
    ]);
    console.log(`✅ ${courses.length} درس ایجاد شد`);

    // ایجاد کارگاه‌ها
    const workshops = await Workshop.bulkCreate([
      { name: 'کارگاه شبکه', field: 'کامپیوتر', capacity: 25, equipment: ['کامپیوتر', 'سوییچ سیسکو', 'روتر', 'کابل‌کشی'], supervisorName: 'احمد موسوی', supervisorId: teachers[0].id, status: 'فعال' },
      { name: 'کارگاه برنامه‌نویسی', field: 'کامپیوتر', capacity: 30, equipment: ['کامپیوتر', 'پروژکتور', 'وایت‌برد'], supervisorName: 'محمدرضا جعفری', supervisorId: teachers[1].id, status: 'فعال' },
      { name: 'کارگاه الکترونیک', field: 'برق', capacity: 20, equipment: ['اسیلوسکوپ', 'مولتی‌متر', 'هیتر', 'هویه'], supervisorName: 'کاظم باقری', supervisorId: teachers[2].id, status: 'فعال' },
      { name: 'کارگاه تراشکاری', field: 'مکانیک', capacity: 15, equipment: ['دستگاه تراش', 'فرز CNC', 'ابزار اندازه‌گیری'], supervisorName: 'یوسف نجفی', supervisorId: teachers[3].id, status: 'فعال' },
      { name: 'کارگاه تاسیسات', field: 'برق', capacity: 20, equipment: ['تابلو برق', 'سیم و کابل', 'ابزار نصب'], supervisorName: 'علیرضا فرهادی', supervisorId: teachers[4].id, status: 'تعمیر' },
      { name: 'کارگاه نقشه‌کشی', field: 'عمران', capacity: 25, equipment: ['کامپیوتر', 'اتوکد', 'میز نقشه‌کشی'], supervisorName: 'مجید قاسمی', supervisorId: teachers[5].id, status: 'غیرفعال' }
    ]);
    console.log(`✅ ${workshops.length} کارگاه ایجاد شد`);

    // ایجاد حضور و غیاب
    const attendances = await Attendance.bulkCreate([
      { studentId: students[0].id, studentName: 'علی محمدی', date: '1403/09/18', courseName: 'شبکه‌های کامپیوتری', courseId: courses[0].id, status: 'حاضر', recordedBy: users[3].id },
      { studentId: students[1].id, studentName: 'محمد رضایی', date: '1403/09/18', courseName: 'برنامه‌نویسی پایتون', courseId: courses[1].id, status: 'حاضر', recordedBy: users[3].id },
      { studentId: students[2].id, studentName: 'حسین احمدی', date: '1403/09/18', courseName: 'مدارهای الکترونیکی', courseId: courses[2].id, status: 'غایب', recordedBy: users[3].id },
      { studentId: students[3].id, studentName: 'رضا کریمی', date: '1403/09/18', courseName: 'تراشکاری پیشرفته', courseId: courses[3].id, status: 'حاضر', recordedBy: users[3].id },
      { studentId: students[4].id, studentName: 'امیر حسینی', date: '1403/09/18', courseName: 'تاسیسات الکتریکی', courseId: courses[4].id, status: 'تاخیر', recordedBy: users[3].id },
      { studentId: students[5].id, studentName: 'سعید نوری', date: '1403/09/18', courseName: 'جوشکاری صنعتی', courseId: courses[7].id, status: 'حاضر', recordedBy: users[3].id },
      { studentId: students[6].id, studentName: 'مهدی صادقی', date: '1403/09/18', courseName: 'سخت‌افزار کامپیوتر', courseId: courses[6].id, status: 'حاضر', recordedBy: users[3].id }
    ]);
    console.log(`✅ ${attendances.length} رکورد حضور و غیاب ایجاد شد`);

    // ایجاد نمرات
    const grades = await Grade.bulkCreate([
      { studentId: students[0].id, studentName: 'علی محمدی', courseName: 'شبکه‌های کامپیوتری', courseId: courses[0].id, midterm: 17, final: 18, practical: 19, project: 18, total: 18, recordedBy: users[3].id },
      { studentId: students[1].id, studentName: 'محمد رضایی', courseName: 'برنامه‌نویسی پایتون', courseId: courses[1].id, midterm: 19, final: 18.5, practical: 20, project: 19, total: 19.1, recordedBy: users[3].id },
      { studentId: students[2].id, studentName: 'حسین احمدی', courseName: 'مدارهای الکترونیکی', courseId: courses[2].id, midterm: 15, final: 16, practical: 17, project: 16, total: 16, recordedBy: users[3].id },
      { studentId: students[3].id, studentName: 'رضا کریمی', courseName: 'تراشکاری پیشرفته', courseId: courses[3].id, midterm: 18, final: 17, practical: 19, project: 18, total: 18, recordedBy: users[3].id },
      { studentId: students[4].id, studentName: 'امیر حسینی', courseName: 'تاسیسات الکتریکی', courseId: courses[4].id, midterm: 14, final: 15, practical: 16, project: 15, total: 15, recordedBy: users[3].id },
      { studentId: students[5].id, studentName: 'سعید نوری', courseName: 'جوشکاری صنعتی', courseId: courses[7].id, midterm: 16, final: 17, practical: 18, project: 17, total: 17, recordedBy: users[3].id },
      { studentId: students[6].id, studentName: 'مهدی صادقی', courseName: 'سخت‌افزار کامپیوتر', courseId: courses[6].id, midterm: 18, final: 19, practical: 18, project: 19, total: 18.5, recordedBy: users[3].id }
    ]);
    console.log(`✅ ${grades.length} نمره ایجاد شد`);

    // ایجاد تنظیمات پیش‌فرض
    await Setting.bulkCreate([
      { key: 'schoolName', value: 'هنرستان فنی و حرفه‌ای شهید باهنر', description: 'نام هنرستان' },
      { key: 'schoolCode', value: '12345', description: 'کد هنرستان' },
      { key: 'province', value: 'تهران', description: 'استان' },
      { key: 'district', value: 'منطقه ۶', description: 'ناحیه/منطقه' },
      { key: 'principal', value: 'محمد احمدی', description: 'نام مدیر' },
      { key: 'phone', value: '021-12345678', description: 'شماره تلفن' },
      { key: 'address', value: 'تهران، خیابان ولیعصر، پلاک ۱۲۳', description: 'آدرس' },
      { key: 'academicYear', value: '1403-1404', description: 'سال تحصیلی' }
    ]);
    console.log('✅ 8 تنظیم پیش‌فرض ایجاد شد');

    console.log('\n🎉 Seed کردن دیتابیس با موفقیت انجام شد!');
    console.log('\n📋 اطلاعات ورود:');
    console.log('   Admin:     admin / admin123');
    console.log('   Principal: principal / principal123');
    console.log('   Vice:      vice / vice123');
    console.log('   Teacher:   teacher / teacher123');
    console.log('   Student:   student / student123');
    console.log('   Parent:    parent / parent123');

    process.exit(0);
  } catch (error) {
    console.error('❌ خطا در seed کردن:', error);
    process.exit(1);
  }
};

seedData();
