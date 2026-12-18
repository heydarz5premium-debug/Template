// ============ Helper: ساخت Permission ============
// name: نام فنی (grades.create, students.view.all, ...)
// label: برچسب فارسی
// category: دسته
// scope: null یا یکی از ۱۰ scope
// restrictedTo: null (بدون محدودیت) یا آرایه‌ای از Role.name
// isSensitive: آیا حساس است (برای UI)
const p = (name, label, category, scope = null, restrictedTo = null, isSensitive = false) => ({
  name,
  label,
  category,
  scope,
  restrictedTo,
  isSensitive,
});

// ============ مجموعه‌های restrictedTo ============
const R_STAFF = ['admin', 'principal', 'staff'];
const R_PRINC = ['admin', 'principal'];
const R_ADMIN = ['admin'];

module.exports = [
  // ═══════════ AUTH / PROFILE (۵) ═══════════
  p('auth.login', 'ورود به سامانه', 'auth'),
  p('auth.logout', 'خروج از سامانه', 'auth'),
  p('profile.view_own', 'مشاهده پروفایل خود', 'auth', 'own'),
  p('profile.edit_own', 'ویرایش پروفایل خود', 'auth', 'own'),
  p('profile.change_password', 'تغییر رمز عبور خود', 'auth', 'own'),

  // ═══════════ USERS (۸) ═══════════
  p('users.list', 'مشاهده لیست کاربران', 'users', null, R_ADMIN, true),
  p('users.view.all', 'مشاهده جزئیات کاربران', 'users', 'all', R_ADMIN, true),
  p('users.create', 'ایجاد کاربر', 'users', null, R_ADMIN, true),
  p('users.edit', 'ویرایش کاربر', 'users', null, R_ADMIN, true),
  p('users.delete', 'حذف کاربر', 'users', null, R_ADMIN, true),
  p('users.reset_password', 'بازنشانی رمز کاربر', 'users', null, R_ADMIN, true),
  p('users.change_status', 'فعال/غیرفعال کردن کاربر', 'users', null, R_ADMIN, true),
  p('users.manage_roles', 'مدیریت نقش‌های کاربر', 'users', null, R_ADMIN, true),

  // ═══════════ ROLES / SUBROLES (۶) ═══════════
  p('roles.list', 'مشاهده لیست نقش‌ها', 'roles', null, R_PRINC),
  p('roles.view.all', 'مشاهده جزئیات نقش‌ها', 'roles', 'all', R_PRINC),
  p('roles.create', 'ایجاد نقش', 'roles', null, R_ADMIN, true),
  p('roles.edit', 'ویرایش نقش', 'roles', null, R_ADMIN, true),
  p('roles.delete', 'حذف نقش', 'roles', null, R_ADMIN, true),
  p('subroles.manage', 'مدیریت زیر-نقش‌ها', 'roles', null, R_PRINC, true),

  // ═══════════ STUDENTS (۱۰) ═══════════
  p('students.list', 'مشاهده لیست دانش‌آموزان', 'students'),
  p('students.view.all', 'مشاهده جزئیات همه دانش‌آموزان', 'students', 'all', R_STAFF),
  p('students.view.my_classes', 'مشاهده دانش‌آموزان کلاس‌های من', 'students', 'my_classes'),
  p('students.view.own', 'مشاهده پروفایل خود', 'students', 'own'),
  p('students.view.children', 'مشاهده پروفایل فرزندان', 'students', 'children'),
  p('students.create', 'ایجاد دانش‌آموز', 'students', null, R_STAFF, true),
  p('students.edit', 'ویرایش دانش‌آموز', 'students', null, R_STAFF, true),
  p('students.delete', 'حذف دانش‌آموز', 'students', null, R_PRINC, true),
  p('students.export', 'خروجی Excel دانش‌آموزان', 'students', null, R_STAFF),
  p('students.import', 'ورود از Excel', 'students', null, R_STAFF),

  // ═══════════ TEACHERS (۶) ═══════════
  p('teachers.list', 'مشاهده لیست دبیران', 'teachers', null, R_STAFF),
  p('teachers.view.all', 'مشاهده جزئیات دبیران', 'teachers', 'all', R_STAFF),
  p('teachers.view.own', 'مشاهده پروفایل خود', 'teachers', 'own'),
  p('teachers.create', 'ایجاد دبیر', 'teachers', null, R_STAFF, true),
  p('teachers.edit', 'ویرایش دبیر', 'teachers', null, R_STAFF, true),
  p('teachers.delete', 'حذف دبیر', 'teachers', null, R_PRINC, true),

  // ═══════════ COURSES (۶) ═══════════
  p('courses.list', 'مشاهده لیست دروس', 'courses'),
  p('courses.view.all', 'مشاهده جزئیات دروس', 'courses', 'all'),
  p('courses.create', 'ایجاد درس', 'courses', null, R_STAFF, true),
  p('courses.edit', 'ویرایش درس', 'courses', null, R_STAFF, true),
  p('courses.delete', 'حذف درس', 'courses', null, R_PRINC, true),
  p('courses.assign_teacher', 'تخصیص دبیر به درس', 'courses', null, R_STAFF),

  // ═══════════ GRADES (۱۰) ═══════════
  p('grades.list', 'مشاهده لیست نمرات', 'grades'),
  p('grades.view.all', 'مشاهده همه نمرات', 'grades', 'all', R_STAFF),
  p('grades.view.my_classes', 'مشاهده نمرات درس‌های من', 'grades', 'my_classes'),
  p('grades.view.own', 'مشاهده نمرات خود', 'grades', 'own'),
  p('grades.view.children', 'مشاهده نمرات فرزندان', 'grades', 'children'),
  p('grades.create', 'ایجاد نمره', 'grades', null, R_STAFF, true),
  p('grades.edit', 'ویرایش نمره', 'grades', null, R_STAFF, true),
  p('grades.delete', 'حذف نمره', 'grades', null, R_PRINC, true),
  p('grades.bulk_create', 'ثبت گروهی نمرات', 'grades', null, R_STAFF, true),
  p('grades.export', 'خروجی نمرات', 'grades', null, R_STAFF),

  // ═══════════ ATTENDANCE (۱۲) ═══════════
  p('attendance.list', 'مشاهده لیست حضور و غیاب', 'attendance'),
  p('attendance.view.all', 'مشاهده همه حضور و غیاب‌ها', 'attendance', 'all', R_STAFF),
  p('attendance.view.my_classes', 'مشاهده حضور کلاس‌های من', 'attendance', 'my_classes'),
  p('attendance.view.own', 'مشاهده حضور خود', 'attendance', 'own'),
  p('attendance.view.children', 'مشاهده حضور فرزندان', 'attendance', 'children'),
  p('attendance.create', 'ثبت حضور', 'attendance', null, R_STAFF),
  p('attendance.edit', 'ویرایش حضور', 'attendance', null, R_STAFF),
  p('attendance.delete', 'حذف حضور', 'attendance', null, R_PRINC),
  p('attendance.bulk_record', 'ثبت گروهی حضور', 'attendance', null, R_STAFF),
  p('attendance.report', 'گزارش حضور و غیاب', 'attendance', null, R_STAFF),
  p('attendance.set_delay', 'تعیین دقایق تأخیر', 'attendance', null, R_STAFF),
  p('attendance.mark_virtual', 'علامت‌گذاری مجازی', 'attendance', null, R_STAFF),

  // ═══════════ DISCIPLINARY (۸) ═══════════
  p('disciplinary.list', 'مشاهده لیست موارد انضباطی', 'disciplinary', null, R_STAFF),
  p('disciplinary.view.all', 'مشاهده همه موارد انضباطی', 'disciplinary', 'all', R_STAFF),
  p('disciplinary.view.my_classes', 'مشاهده موارد انضباطی کلاس‌های من', 'disciplinary', 'my_classes'),
  p('disciplinary.view.children', 'مشاهده موارد انضباطی فرزندان', 'disciplinary', 'children'),
  p('disciplinary.create', 'ثبت مورد انضباطی', 'disciplinary', null, R_STAFF, true),
  p('disciplinary.edit', 'ویرایش مورد انضباطی', 'disciplinary', null, R_STAFF, true),
  p('disciplinary.delete', 'حذف مورد انضباطی', 'disciplinary', null, R_PRINC, true),
  p('disciplinary.notify_parent', 'اطلاع‌رسانی به والدین', 'disciplinary', null, R_STAFF),

  // ═══════════ GATE_PASSES (۶) ═══════════
  p('gate_passes.list', 'مشاهده لیست ورود/خروج', 'gate_passes', null, R_STAFF),
  p('gate_passes.view.all', 'مشاهده همه ورود/خروج‌ها', 'gate_passes', 'all', R_STAFF),
  p('gate_passes.view.own', 'مشاهده ورود/خروج خود', 'gate_passes', 'own'),
  p('gate_passes.view.children', 'مشاهده ورود/خروج فرزندان', 'gate_passes', 'children'),
  p('gate_passes.create', 'ثبت ورود/خروج', 'gate_passes', null, R_STAFF),
  p('gate_passes.delete', 'حذف ورود/خروج', 'gate_passes', null, R_PRINC),

  // ═══════════ SCHEDULES (۸) ═══════════
  p('schedules.list', 'مشاهده لیست برنامه‌ها', 'schedules'),
  p('schedules.view.all', 'مشاهده همه برنامه‌ها', 'schedules', 'all', R_STAFF),
  p('schedules.view.my_classes', 'مشاهده برنامه کلاس‌های من', 'schedules', 'my_classes'),
  p('schedules.view.own', 'مشاهده برنامه خود', 'schedules', 'own'),
  p('schedules.view.children', 'مشاهده برنامه فرزندان', 'schedules', 'children'),
  p('schedules.create', 'ایجاد برنامه', 'schedules', null, R_STAFF, true),
  p('schedules.edit', 'ویرایش برنامه', 'schedules', null, R_STAFF, true),
  p('schedules.delete', 'حذف برنامه', 'schedules', null, R_PRINC, true),

  // ═══════════ WORKSHOPS (۶) ═══════════
  p('workshops.list', 'مشاهده لیست کارگاه‌ها', 'workshops'),
  p('workshops.view.all', 'مشاهده جزئیات کارگاه‌ها', 'workshops', 'all'),
  p('workshops.create', 'ایجاد کارگاه', 'workshops', null, R_STAFF),
  p('workshops.edit', 'ویرایش کارگاه', 'workshops', null, R_STAFF),
  p('workshops.delete', 'حذف کارگاه', 'workshops', null, R_PRINC),
  p('workshops.manage_equipment', 'مدیریت تجهیزات کارگاه', 'workshops', null, R_STAFF),

  // ═══════════ SEMESTERS (۶) ═══════════
  p('semesters.list', 'مشاهده لیست نیمسال‌ها', 'semesters'),
  p('semesters.view.all', 'مشاهده جزئیات نیمسال‌ها', 'semesters', 'all'),
  p('semesters.create', 'ایجاد نیمسال', 'semesters', null, R_PRINC),
  p('semesters.edit', 'ویرایش نیمسال', 'semesters', null, R_PRINC),
  p('semesters.delete', 'حذف نیمسال', 'semesters', null, R_ADMIN),
  p('semesters.activate', 'فعال‌سازی نیمسال', 'semesters', null, R_PRINC, true),

  // ═══════════ FIELDS (۵) ═══════════
  p('fields.list', 'مشاهده لیست رشته‌ها', 'fields'),
  p('fields.view.all', 'مشاهده جزئیات رشته‌ها', 'fields', 'all'),
  p('fields.create', 'ایجاد رشته', 'fields', null, R_PRINC),
  p('fields.edit', 'ویرایش رشته', 'fields', null, R_PRINC),
  p('fields.delete', 'حذف رشته', 'fields', null, R_ADMIN),

  // ═══════════ CAMPUSES (۵) ═══════════
  p('campuses.list', 'مشاهده لیست پردیس‌ها', 'campuses'),
  p('campuses.view.all', 'مشاهده جزئیات پردیس‌ها', 'campuses', 'all'),
  p('campuses.create', 'ایجاد پردیس', 'campuses', null, R_PRINC),
  p('campuses.edit', 'ویرایش پردیس', 'campuses', null, R_PRINC),
  p('campuses.delete', 'حذف پردیس', 'campuses', null, R_ADMIN),

  // ═══════════ BUILDINGS (۵) ═══════════
  p('buildings.list', 'مشاهده لیست ساختمان‌ها', 'buildings'),
  p('buildings.view.all', 'مشاهده جزئیات ساختمان‌ها', 'buildings', 'all'),
  p('buildings.create', 'ایجاد ساختمان', 'buildings', null, R_STAFF),
  p('buildings.edit', 'ویرایش ساختمان', 'buildings', null, R_STAFF),
  p('buildings.delete', 'حذف ساختمان', 'buildings', null, R_PRINC),

  // ═══════════ FLOORS (۵) ═══════════
  p('floors.list', 'مشاهده لیست طبقات', 'floors'),
  p('floors.view.all', 'مشاهده جزئیات طبقات', 'floors', 'all'),
  p('floors.create', 'ایجاد طبقه', 'floors', null, R_STAFF),
  p('floors.edit', 'ویرایش طبقه', 'floors', null, R_STAFF),
  p('floors.delete', 'حذف طبقه', 'floors', null, R_PRINC),

  // ═══════════ LOCATIONS (۵) ═══════════
  p('locations.list', 'مشاهده لیست فضاها', 'locations'),
  p('locations.view.all', 'مشاهده جزئیات فضاها', 'locations', 'all'),
  p('locations.create', 'ایجاد فضا', 'locations', null, R_STAFF),
  p('locations.edit', 'ویرایش فضا', 'locations', null, R_STAFF),
  p('locations.delete', 'حذف فضا', 'locations', null, R_PRINC),

  // ═══════════ CLASS_REPRESENTATIVES (۴) ═══════════
  p('class_representatives.list', 'مشاهده لیست نمایندگان', 'class_representatives'),
  p('class_representatives.view.all', 'مشاهده جزئیات نمایندگان', 'class_representatives', 'all'),
  p('class_representatives.appoint', 'انتصاب نماینده', 'class_representatives', null, R_STAFF),
  p('class_representatives.terminate', 'خاتمه انتصاب', 'class_representatives', null, R_STAFF),

  // ═══════════ STUDENT_GROUPS (۵) ═══════════
  p('student_groups.list', 'مشاهده لیست گروه‌ها', 'student_groups'),
  p('student_groups.view.all', 'مشاهده جزئیات گروه‌ها', 'student_groups', 'all'),
  p('student_groups.create', 'ایجاد گروه', 'student_groups', null, R_STAFF),
  p('student_groups.edit', 'ویرایش گروه', 'student_groups', null, R_STAFF),
  p('student_groups.delete', 'حذف گروه', 'student_groups', null, R_PRINC),

  // ═══════════ SETTINGS (۲) ═══════════
  p('settings.view', 'مشاهده تنظیمات', 'settings', null, R_PRINC),
  p('settings.edit', 'ویرایش تنظیمات', 'settings', null, R_ADMIN, true),

  // ═══════════ REPORTS (۳) ═══════════
  p('reports.view.all', 'مشاهده همه گزارش‌ها', 'reports', 'all', R_STAFF),
  p('reports.view.my_classes', 'مشاهده گزارش‌های کلاس‌های من', 'reports', 'my_classes'),
  p('reports.export', 'خروجی گزارش‌ها', 'reports', null, R_STAFF),
];