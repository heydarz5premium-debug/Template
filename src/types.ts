export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  nationalId: string;
  phone: string;
  field: string;
  grade: string;
  workshop: string;
  enrollmentDate: string;
  status: 'فعال' | 'غیرفعال' | 'فارغ‌التحصیل';
  avatar?: string;
}

export interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  nationalId: string;
  phone: string;
  specialization: string;
  workshop: string;
  experience: number;
  status: 'فعال' | 'غیرفعال';
}

export interface Course {
  id: string;
  name: string;
  code: string;
  field: string;
  units: number;
  workshop: string;
  teacherName: string;
  schedule: string;
}

// ============ Workshop (فاز 4.7) ============
export type WorkshopCategory =
  | 'مکانیک خودرو و صنایع فلزی'
  | 'الکتروتکنیک و الکترونیک'
  | 'تأسیسات و ماشین‌ابزار'
  | 'صنایع چوب و عمران'
  | 'سایر';

export type WorkshopStatus = 'فعال' | 'تعمیر' | 'غیرفعال';

export interface Workshop {
  id: string;
  name: string;
  field?: string | null;
  supervisorName?: string | null;
  category?: WorkshopCategory | null;
  fieldId?: string | null;
  fieldInfo?: { id: string; name: string; branch?: string; group?: string } | null;
  locationId?: string | null;
  location?: { id: string; name: string; type?: string } | null;
  supervisorId?: string | null;
  supervisor?: { id: string; firstName: string; lastName: string; nationalId?: string } | null;
  capacity?: number | null;
  equipment: string[];
  status: WorkshopStatus;
  createdAt?: string;
  updatedAt?: string;
  stats?: { schedules: number };
}

export interface Attendance {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  courseName: string;
  status: 'حاضر' | 'غایب' | 'تاخیر' | 'مرخصی';
}

export interface Grade {
  id: string;
  studentId: string;
  studentName: string;
  courseName: string;
  midterm: number;
  final: number;
  practical: number;
  project: number;
  total: number;
}

// ============ Semester ============
export type SemesterTerm = 'اول' | 'دوم' | 'تابستان';

export interface Semester {
  id: string;
  name: string;
  academicYear: string;
  term: SemesterTerm;
  startDate: string;
  endDate: string;
  isActive: boolean;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
  stats?: {
    schedules: number;
    representatives: number;
    studentGroups: number;
  };
}

// ============ Field ============
export type FieldBranch = 'صنعت' | 'خدمات' | 'کشاورزی' | 'هنر';

export interface Field {
  id: string;
  name: string;
  code: string | null;
  branch: FieldBranch;
  group: string;
  description?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  stats?: {
    students: number;
    courses: number;
    schedules: number;
    workshops: number;
    representatives: number;
  };
}

// ============ Campus (فاز 4.7.5) — جدید ============
export interface Campus {
  id: string;
  name: string;
  code: string | null;
  address: string;
  description?: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
  stats?: {
    buildings: number;
    locations: number;
  };
}

// ============ Building (فاز 4.7.5) — اصلاح‌شده ============
export type BuildingType =
  | 'آموزشی'
  | 'کارگاهی'
  | 'اداری'
  | 'عمومی'
  | 'ورزشی'
  | 'خدماتی'
  | 'سایر';

export interface Building {
  id: string;
  campusId: string;
  campus?: { id: string; name: string; code: string | null; isActive: boolean };
  name: string;
  code: string | null;
  type: BuildingType;
  description?: string | null;
  isActive: boolean;
  sortOrder: number;
  effectiveIsActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  stats?: {
    floors: number;
    locations: number;
  };
}

// ============ Floor (فاز 4.7.5) — جدید ============
export interface Floor {
  id: string;
  buildingId: string;
  building?: {
    id: string;
    name: string;
    campusId: string;
    isActive?: boolean;
  };
  name: string;
  floorNumber: number;
  sortOrder: number;
  description?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  stats?: {
    locations: number;
  };
}

// ============ Location (فاز 4.7.5) — اصلاح‌شده ============
export type LocationType =
  | 'کلاس'
  | 'کارگاه'
  | 'آزمایشگاه'
  | 'سالن ورزشی'
  | 'زمین ورزشی'
  | 'دفتر'
  | 'سالن اجتماعات'
  | 'سالن امتحانات'
  | 'کتابخانه'
  | 'نمازخانه'
  | 'بوفه'
  | 'انبار'
  | 'اتاق سرور'
  | 'اتاق نگهبانی'
  | 'پارکینگ'
  | 'سرویس بهداشتی'
  | 'سایر';

export type LocationStatus = 'فعال' | 'غیرفعال' | 'در حال تعمیر';

export interface Location {
  id: string;
  campusId: string;
  campus?: { id: string; name: string; code: string | null; isActive: boolean };
  buildingId: string | null;
  building?: { id: string; name: string; type: string; isActive: boolean } | null;
  floorId: string | null;
  floor?: { id: string; name: string; floorNumber: number } | null;
  parentLocationId: string | null;
  parentLocation?: { id: string; name: string; code: string | null } | null;
  name: string;
  code: string | null;
  type: LocationType;
  area: number | null;
  capacity: number | null;
  equipment: string[];
  responsiblePersonId: string | null;
  responsiblePerson?: { id: string; name: string; role: string; isActive: boolean } | null;
  status: LocationStatus;
  sortOrder: number;
  description?: string | null;
  effectiveIsActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  stats?: {
    children: number;
    schedules: number;
    workshops: number;
    disciplinaryRecords: number;
  };
}

// ============ User ============
export type UserRole = 'admin' | 'principal' | 'vice_principal' | 'teacher' | 'student' | 'parent';

export interface User {
  id: string;
  // ⭐ فیلدهای جدید: نام و نام خانوادگی جدا
  firstName: string;
  lastName: string;
  
  // فیلدهای موجود (حفظ شده)
  username?: string;
  password?: string;
  role?: UserRole;
  additionalRoles?: UserRole[];
  activeRole?: UserRole;
  availableRoles?: UserRole[];
  nationalId: string;
  email?: string;
  phone?: string;
  relatedId?: string;
  isActive?: boolean;
  
  // ⭐ فیلد مجازی برای سازگاری با کدهای قدیمی
  name?: string;
  
  // پروفایل‌های تخصصی
  studentProfile?: any;
  teacherProfile?: any;
  parentProfile?: any;
  
  // فیلدهای زمانی
  createdAt?: string;
  updatedAt?: string;
}

// ============ PageType ============
export type PageType =
  | 'dashboard'
  | 'students'
  | 'teachers'
  | 'semesters'
  | 'fields'
  | 'courses'
  | 'schedule'
  | 'campuses'          // ⭐ جدید
  | 'buildings'
  | 'floors'            // ⭐ جدید
  | 'locations'
  | 'space-overview'    // ⭐ جدید
  | 'workshops'
  | 'grades'
  | 'attendance'
  | 'representatives'
  | 'disciplinary'
  | 'gate-passes'
  | 'student-groups'
  | 'reports'
  | 'messages'
  | 'assignments'
  | 'settings'
  | 'profile';