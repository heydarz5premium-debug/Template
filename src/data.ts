import { Student, Teacher, Course, Workshop, Attendance, Grade } from './types';

export const students: Student[] = [
  { id: '1', firstName: 'علی', lastName: 'محمدی', nationalId: '0012345678', phone: '09121234567', field: 'کامپیوتر', grade: 'یازدهم', workshop: 'شبکه', enrollmentDate: '1402/06/15', status: 'فعال' },
  { id: '2', firstName: 'محمد', lastName: 'رضایی', nationalId: '0023456789', phone: '09132345678', field: 'کامپیوتر', grade: 'دوازدهم', workshop: 'برنامه‌نویسی', enrollmentDate: '1401/06/15', status: 'فعال' },
  { id: '3', firstName: 'حسین', lastName: 'احمدی', nationalId: '0034567890', phone: '09143456789', field: 'برق', grade: 'یازدهم', workshop: 'الکترونیک', enrollmentDate: '1402/06/15', status: 'فعال' },
  { id: '4', firstName: 'رضا', lastName: 'کریمی', nationalId: '0045678901', phone: '09154567890', field: 'مکانیک', grade: 'دوازدهم', workshop: 'تراشکاری', enrollmentDate: '1401/06/15', status: 'فعال' },
  { id: '5', firstName: 'امیر', lastName: 'حسینی', nationalId: '0056789012', phone: '09165678901', field: 'برق', grade: 'یازدهم', workshop: 'تاسیسات', enrollmentDate: '1402/06/15', status: 'فعال' },
  { id: '6', firstName: 'سعید', lastName: 'نوری', nationalId: '0067890123', phone: '09176789012', field: 'مکانیک', grade: 'دهم', workshop: 'جوشکاری', enrollmentDate: '1403/06/15', status: 'فعال' },
  { id: '7', firstName: 'مهدی', lastName: 'صادقی', nationalId: '0078901234', phone: '09187890123', field: 'کامپیوتر', grade: 'دهم', workshop: 'سخت‌افزار', enrollmentDate: '1403/06/15', status: 'فعال' },
  { id: '8', firstName: 'جواد', lastName: 'عباسی', nationalId: '0089012345', phone: '09198901234', field: 'عمران', grade: 'یازدهم', workshop: 'نقشه‌کشی', enrollmentDate: '1402/06/15', status: 'غیرفعال' },
];

export const teachers: Teacher[] = [
  { id: '1', firstName: 'احمد', lastName: 'موسوی', nationalId: '1001234567', phone: '09121111111', specialization: 'شبکه و سخت‌افزار', workshop: 'شبکه', experience: 12, status: 'فعال' },
  { id: '2', firstName: 'محمدرضا', lastName: 'جعفری', nationalId: '1002345678', phone: '09132222222', specialization: 'برنامه‌نویسی', workshop: 'برنامه‌نویسی', experience: 8, status: 'فعال' },
  { id: '3', firstName: 'کاظم', lastName: 'باقری', nationalId: '1003456789', phone: '09143333333', specialization: 'الکترونیک', workshop: 'الکترونیک', experience: 15, status: 'فعال' },
  { id: '4', firstName: 'یوسف', lastName: 'نجفی', nationalId: '1004567890', phone: '09154444444', specialization: 'تراشکاری و CNC', workshop: 'تراشکاری', experience: 20, status: 'فعال' },
  { id: '5', firstName: 'علیرضا', lastName: 'فرهادی', nationalId: '1005678901', phone: '09165555555', specialization: 'تاسیسات الکتریکی', workshop: 'تاسیسات', experience: 10, status: 'فعال' },
  { id: '6', firstName: 'مجید', lastName: 'قاسمی', nationalId: '1006789012', phone: '09176666666', specialization: 'نقشه‌کشی صنعتی', workshop: 'نقشه‌کشی', experience: 18, status: 'غیرفعال' },
];

export const courses: Course[] = [
  { id: '1', name: 'شبکه‌های کامپیوتری', code: 'NET101', field: 'کامپیوتر', units: 3, workshop: 'شبکه', teacherName: 'احمد موسوی', schedule: 'شنبه 8-10' },
  { id: '2', name: 'برنامه‌نویسی پایتون', code: 'PRG101', field: 'کامپیوتر', units: 3, workshop: 'برنامه‌نویسی', teacherName: 'محمدرضا جعفری', schedule: 'یکشنبه 10-12' },
  { id: '3', name: 'مدارهای الکترونیکی', code: 'ELC101', field: 'برق', units: 3, workshop: 'الکترونیک', teacherName: 'کاظم باقری', schedule: 'دوشنبه 8-10' },
  { id: '4', name: 'تراشکاری پیشرفته', code: 'MCH101', field: 'مکانیک', units: 4, workshop: 'تراشکاری', teacherName: 'یوسف نجفی', schedule: 'سه‌شنبه 8-12' },
  { id: '5', name: 'تاسیسات الکتریکی', code: 'ELC102', field: 'برق', units: 3, workshop: 'تاسیسات', teacherName: 'علیرضا فرهادی', schedule: 'چهارشنبه 10-12' },
  { id: '6', name: 'نقشه‌کشی صنعتی', code: 'CIV101', field: 'عمران', units: 2, workshop: 'نقشه‌کشی', teacherName: 'مجید قاسمی', schedule: 'شنبه 14-16' },
  { id: '7', name: 'سخت‌افزار کامپیوتر', code: 'HWD101', field: 'کامپیوتر', units: 3, workshop: 'سخت‌افزار', teacherName: 'احمد موسوی', schedule: 'یکشنبه 8-10' },
  { id: '8', name: 'جوشکاری صنعتی', code: 'MCH102', field: 'مکانیک', units: 4, workshop: 'جوشکاری', teacherName: 'یوسف نجفی', schedule: 'دوشنبه 14-18' },
];

export const workshops: Workshop[] = [
  { id: '1', name: 'کارگاه شبکه', field: 'کامپیوتر', capacity: 25, equipment: ['کامپیوتر', 'سوییچ سیسکو', 'روتر', 'کابل‌کشی'], supervisorName: 'احمد موسوی', status: 'فعال' },
  { id: '2', name: 'کارگاه برنامه‌نویسی', field: 'کامپیوتر', capacity: 30, equipment: ['کامپیوتر', 'پروژکتور', 'وایت‌برد'], supervisorName: 'محمدرضا جعفری', status: 'فعال' },
  { id: '3', name: 'کارگاه الکترونیک', field: 'برق', capacity: 20, equipment: ['اسیلوسکوپ', 'مولتی‌متر', 'هیتر', 'هویه'], supervisorName: 'کاظم باقری', status: 'فعال' },
  { id: '4', name: 'کارگاه تراشکاری', field: 'مکانیک', capacity: 15, equipment: ['دستگاه تراش', 'فرز CNC', 'ابزار اندازه‌گیری'], supervisorName: 'یوسف نجفی', status: 'فعال' },
  { id: '5', name: 'کارگاه تاسیسات', field: 'برق', capacity: 20, equipment: ['تابلو برق', 'سیم و کابل', 'ابزار نصب'], supervisorName: 'علیرضا فرهادی', status: 'تعمیر' },
  { id: '6', name: 'کارگاه نقشه‌کشی', field: 'عمران', capacity: 25, equipment: ['کامپیوتر', 'اتوکد', 'میز نقشه‌کشی'], supervisorName: 'مجید قاسمی', status: 'غیرفعال' },
];

export const attendanceRecords: Attendance[] = [
  { id: '1', studentId: '1', studentName: 'علی محمدی', date: '1403/09/18', courseName: 'شبکه‌های کامپیوتری', status: 'حاضر' },
  { id: '2', studentId: '2', studentName: 'محمد رضایی', date: '1403/09/18', courseName: 'برنامه‌نویسی پایتون', status: 'حاضر' },
  { id: '3', studentId: '3', studentName: 'حسین احمدی', date: '1403/09/18', courseName: 'مدارهای الکترونیکی', status: 'غایب' },
  { id: '4', studentId: '4', studentName: 'رضا کریمی', date: '1403/09/18', courseName: 'تراشکاری پیشرفته', status: 'حاضر' },
  { id: '5', studentId: '5', studentName: 'امیر حسینی', date: '1403/09/18', courseName: 'تاسیسات الکتریکی', status: 'تاخیر' },
  { id: '6', studentId: '6', studentName: 'سعید نوری', date: '1403/09/18', courseName: 'جوشکاری صنعتی', status: 'حاضر' },
  { id: '7', studentId: '7', studentName: 'مهدی صادقی', date: '1403/09/18', courseName: 'سخت‌افزار کامپیوتر', status: 'حاضر' },
  { id: '8', studentId: '1', studentName: 'علی محمدی', date: '1403/09/17', courseName: 'سخت‌افزار کامپیوتر', status: 'حاضر' },
  { id: '9', studentId: '2', studentName: 'محمد رضایی', date: '1403/09/17', courseName: 'برنامه‌نویسی پایتون', status: 'مرخصی' },
  { id: '10', studentId: '3', studentName: 'حسین احمدی', date: '1403/09/17', courseName: 'مدارهای الکترونیکی', status: 'حاضر' },
];

export const grades: Grade[] = [
  { id: '1', studentId: '1', studentName: 'علی محمدی', courseName: 'شبکه‌های کامپیوتری', midterm: 17, final: 18, practical: 19, project: 18, total: 18 },
  { id: '2', studentId: '2', studentName: 'محمد رضایی', courseName: 'برنامه‌نویسی پایتون', midterm: 19, final: 18.5, practical: 20, project: 19, total: 19.1 },
  { id: '3', studentId: '3', studentName: 'حسین احمدی', courseName: 'مدارهای الکترونیکی', midterm: 15, final: 16, practical: 17, project: 16, total: 16 },
  { id: '4', studentId: '4', studentName: 'رضا کریمی', courseName: 'تراشکاری پیشرفته', midterm: 18, final: 17, practical: 19, project: 18, total: 18 },
  { id: '5', studentId: '5', studentName: 'امیر حسینی', courseName: 'تاسیسات الکتریکی', midterm: 14, final: 15, practical: 16, project: 15, total: 15 },
  { id: '6', studentId: '6', studentName: 'سعید نوری', courseName: 'جوشکاری صنعتی', midterm: 16, final: 17, practical: 18, project: 17, total: 17 },
  { id: '7', studentId: '7', studentName: 'مهدی صادقی', courseName: 'سخت‌افزار کامپیوتر', midterm: 18, final: 19, practical: 18, project: 19, total: 18.5 },
];

export const fields = ['کامپیوتر', 'برق', 'مکانیک', 'عمران'];
export const gradeLevels = ['دهم', 'یازدهم', 'دوازدهم'];
