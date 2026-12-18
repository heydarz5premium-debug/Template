// فرمت هر زیر-نقش:
// { roleName, name, permissions, sortOrder }
// permissions می‌تواند آرایه باشد یا رشته 'ALL' (همه Permissionها)

module.exports = [
  // ═══════════ ADMIN (۱) ═══════════
  {
    roleName: 'admin',
    name: 'مدیر ارشد',
    permissions: 'ALL',
    sortOrder: 1,
  },

  // ═══════════ PRINCIPAL (۱) ═══════════
  {
    roleName: 'principal',
    name: 'مدیر هنرستان',
    permissions: [
      // دانش‌آموزان
      'students.list', 'students.view.all', 'students.create', 'students.edit',
      'students.delete', 'students.export', 'students.import',
      // دبیران
      'teachers.list', 'teachers.view.all', 'teachers.create', 'teachers.edit',
      'teachers.delete',
      // دروس
      'courses.list', 'courses.view.all', 'courses.create', 'courses.edit',
      'courses.delete', 'courses.assign_teacher',
      // نمرات
      'grades.list', 'grades.view.all', 'grades.create', 'grades.edit',
      'grades.delete', 'grades.bulk_create', 'grades.export',
      // حضور و غیاب
      'attendance.list', 'attendance.view.all', 'attendance.create',
      'attendance.edit', 'attendance.delete', 'attendance.bulk_record',
      'attendance.report', 'attendance.set_delay', 'attendance.mark_virtual',
      // انضباطی
      'disciplinary.list', 'disciplinary.view.all', 'disciplinary.create',
      'disciplinary.edit', 'disciplinary.delete', 'disciplinary.notify_parent',
      // ورود/خروج
      'gate_passes.list', 'gate_passes.view.all', 'gate_passes.create',
      'gate_passes.delete',
      // برنامه
      'schedules.list', 'schedules.view.all', 'schedules.create',
      'schedules.edit', 'schedules.delete',
      // کارگاه‌ها
      'workshops.list', 'workshops.view.all', 'workshops.create',
      'workshops.edit', 'workshops.delete', 'workshops.manage_equipment',
      // نیمسال
      'semesters.list', 'semesters.view.all', 'semesters.create',
      'semesters.edit', 'semesters.delete', 'semesters.activate',
      // رشته
      'fields.list', 'fields.view.all', 'fields.create', 'fields.edit',
      'fields.delete',
      // ساختار مکانی
      'campuses.list', 'campuses.view.all', 'campuses.create', 'campuses.edit',
      'campuses.delete',
      'buildings.list', 'buildings.view.all', 'buildings.create',
      'buildings.edit', 'buildings.delete',
      'floors.list', 'floors.view.all', 'floors.create', 'floors.edit',
      'floors.delete',
      'locations.list', 'locations.view.all', 'locations.create',
      'locations.edit', 'locations.delete',
      // نمایندگان
      'class_representatives.list', 'class_representatives.view.all',
      'class_representatives.appoint', 'class_representatives.terminate',
      // گروه‌ها
      'student_groups.list', 'student_groups.view.all',
      'student_groups.create', 'student_groups.edit', 'student_groups.delete',
      // گزارش‌ها
      'reports.view.all', 'reports.export',
    ],
    sortOrder: 1,
  },

  // ═══════════ STAFF (۱۲) ═══════════
  {
    roleName: 'staff',
    name: 'دبیر',
    permissions: [
      'students.list', 'students.view.my_classes',
      'courses.list', 'courses.view.all',
      'grades.list', 'grades.view.my_classes', 'grades.create', 'grades.edit',
      'grades.bulk_create', 'grades.export',
      'attendance.list', 'attendance.view.my_classes', 'attendance.create',
      'attendance.edit', 'attendance.bulk_record', 'attendance.report',
      'attendance.set_delay', 'attendance.mark_virtual',
      'schedules.list', 'schedules.view.my_classes',
      'reports.view.my_classes',
    ],
    sortOrder: 1,
  },
  {
    roleName: 'staff',
    name: 'هنرآموز',
    permissions: [
      'students.list', 'students.view.my_classes',
      'courses.list', 'courses.view.all',
      'workshops.list', 'workshops.view.all', 'workshops.manage_equipment',
      'grades.list', 'grades.view.my_classes', 'grades.create', 'grades.edit',
      'grades.bulk_create', 'grades.export',
      'attendance.list', 'attendance.view.my_classes', 'attendance.create',
      'attendance.edit', 'attendance.bulk_record', 'attendance.set_delay',
      'attendance.mark_virtual',
      'schedules.list', 'schedules.view.my_classes',
      'reports.view.my_classes',
    ],
    sortOrder: 2,
  },
  {
    roleName: 'staff',
    name: 'استادکار',
    permissions: [
      'students.list', 'students.view.my_classes',
      'workshops.list', 'workshops.view.all',
      'attendance.list', 'attendance.view.my_classes', 'attendance.create',
      'attendance.edit', 'attendance.bulk_record',
      'schedules.list', 'schedules.view.my_classes',
    ],
    sortOrder: 3,
  },
  {
    roleName: 'staff',
    name: 'سرپرست کارگاه',
    permissions: [
      'students.list', 'students.view.my_classes',
      'workshops.list', 'workshops.view.all', 'workshops.edit',
      'locations.list', 'locations.view.all',
      'attendance.list', 'attendance.view.my_classes', 'attendance.create',
      'attendance.edit',
      'disciplinary.list', 'disciplinary.create',
    ],
    sortOrder: 4,
  },
  {
    roleName: 'staff',
    name: 'انباردار',
    permissions: [
      'workshops.list',
      'locations.list', 'locations.view.all',
    ],
    sortOrder: 5,
  },
  {
    roleName: 'staff',
    name: 'معاون آموزشی',
    permissions: [
      'students.list', 'students.view.all',
      'teachers.list', 'teachers.view.all',
      'courses.list', 'courses.view.all', 'courses.assign_teacher',
      'grades.list', 'grades.view.all', 'grades.export',
      'attendance.list', 'attendance.view.all', 'attendance.report',
      'schedules.list', 'schedules.view.all',
      'semesters.list', 'semesters.view.all',
      'reports.view.all', 'reports.export',
    ],
    sortOrder: 6,
  },
  {
    roleName: 'staff',
    name: 'معاون پرورشی',
    permissions: [
      'students.list', 'students.view.all',
      'attendance.list', 'attendance.view.all',
      'disciplinary.list', 'disciplinary.view.all', 'disciplinary.create',
      'disciplinary.edit', 'disciplinary.notify_parent',
      'gate_passes.list', 'gate_passes.view.all',
      'reports.view.all',
    ],
    sortOrder: 7,
  },
  {
    roleName: 'staff',
    name: 'معاون فنی',
    permissions: [
      'workshops.list', 'workshops.view.all', 'workshops.edit',
      'workshops.manage_equipment',
      'locations.list', 'locations.view.all',
      'buildings.list', 'buildings.view.all',
      'floors.list', 'floors.view.all',
      'schedules.list', 'schedules.view.all',
    ],
    sortOrder: 8,
  },
  {
    roleName: 'staff',
    name: 'معاون اجرایی',
    permissions: [
      'students.list', 'students.view.all',
      'buildings.list', 'buildings.view.all',
      'locations.list', 'locations.view.all',
      'settings.view',
    ],
    sortOrder: 9,
  },
  {
    roleName: 'staff',
    name: 'معاون پژوهشی',
    permissions: [
      'workshops.list', 'workshops.view.all',
      'courses.list', 'courses.view.all',
      'reports.view.all',
    ],
    sortOrder: 10,
  },
  {
    roleName: 'staff',
    name: 'معاون دانشجویی',
    permissions: [
      'students.list', 'students.view.all',
      'attendance.list', 'attendance.view.all',
      'disciplinary.list', 'disciplinary.view.all',
      'class_representatives.list', 'class_representatives.view.all',
      'student_groups.list', 'student_groups.view.all',
    ],
    sortOrder: 11,
  },
  {
    roleName: 'staff',
    name: 'سایر',
    permissions: [],
    sortOrder: 12,
  },

  // ═══════════ STUDENT (۱) ═══════════
  {
    roleName: 'student',
    name: 'هنرجو',
    permissions: [
      'students.view.own',
      'courses.list',
      'grades.list', 'grades.view.own',
      'attendance.list', 'attendance.view.own',
      'schedules.list', 'schedules.view.own',
      'gate_passes.view.own',
    ],
    sortOrder: 1,
  },

  // ═══════════ PARENT (۱) ═══════════
  {
    roleName: 'parent',
    name: 'والدین',
    permissions: [
      'students.view.children',
      'grades.view.children',
      'attendance.view.children',
      'disciplinary.view.children',
      'gate_passes.view.children',
      'schedules.view.children',
    ],
    sortOrder: 1,
  },
];