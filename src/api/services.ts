// API Services - ارتباط با Backend
import api from './axios';
import {
  User, UserRole, Student, Teacher, Course,
  Workshop, WorkshopCategory, WorkshopStatus,
  Attendance, Grade,
  Semester, SemesterTerm,
  Field, FieldBranch,
  Campus,
  Building, BuildingType,
  Floor,
  Location, LocationType, LocationStatus,
} from '../types';

// ============= Auth API =============
export const authAPI = {
  login: async (nationalId: string, password: string) => {
    const response = await api.post('/auth/login', { nationalId, password });
    return response.data;
  },
  register: async (userData: any) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },
  selectRole: async (role: any) => {
    const response = await api.post('/auth/select-role', { role });
    return response.data;
  },
  switchRole: async (role: any) => {
    const response = await api.post('/auth/switch-role', { role });
    return response.data;
  },
  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },
  refresh: async () => {
    const response = await api.post('/auth/refresh');
    return response.data;
  },
  getMe: async (config?: Record<string, unknown>) => {
    const response = await api.get('/auth/me', config);
    return response.data;
  },
  changePassword: async (currentPassword: string, newPassword: string) => {
    const response = await api.put('/auth/change-password', { currentPassword, newPassword });
    return response.data;
  },
};

// ============= Users API =============
export const usersAPI = {
  getAll: async (params?: {
    role?: UserRole; additionalRole?: UserRole; isActive?: boolean; search?: string;
    hasParentProfile?: boolean; hasTeacherProfile?: boolean; hasStudentProfile?: boolean;
  }) => {
    const response = await api.get('/users', { params });
    return response.data;
  },
  create: async (data: { 
    firstName: string; lastName: string; nationalId: string; phone?: string; email?: string; role: string; password?: string 
  }) => {
    const response = await api.post('/users', data);
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },
  update: async (id: string, data: { firstName?: string; lastName?: string; email?: string; phone?: string; nationalId?: string }) => {
    const response = await api.put(`/users/${id}`, data);
    return response.data;
  },
  updateRoles: async (id: string, data: { role?: UserRole; additionalRoles?: UserRole[] }) => {
    const response = await api.put(`/users/${id}/roles`, data);
    return response.data;
  },
  updateStatus: async (id: string, isActive: boolean) => {
    const response = await api.put(`/users/${id}/status`, { isActive });
    return response.data;
  },
  createParentProfile: async (id: string, data: { relation?: string; occupation?: string; address?: string; alternatePhone?: string; notes?: string; }) => {
    const response = await api.post(`/users/${id}/parent-profile`, data);
    return response.data;
  },
  updateParentProfile: async (id: string, data: { relation?: string; occupation?: string; address?: string; alternatePhone?: string; notes?: string; isActive?: boolean; }) => {
    const response = await api.put(`/users/${id}/parent-profile`, data);
    return response.data;
  },
  linkChild: async (id: string, data: { studentId: string; isPrimary?: boolean; relation?: string; canPickup?: boolean; notes?: string; }) => {
    const response = await api.post(`/users/${id}/parent-children`, data);
    return response.data;
  },
  unlinkChild: async (id: string, studentId: string) => {
    const response = await api.delete(`/users/${id}/parent-children/${studentId}`);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },
  syncProfiles: async () => {
    const response = await api.post('/users/sync-profiles');
    return response.data;
  },
};

// ============= Semesters API =============
export const semestersAPI = {
  getAll: async (params?: { isActive?: boolean; academicYear?: string; term?: SemesterTerm; }) => {
    const response = await api.get('/semesters', { params });
    return response.data;
  },
  getActive: async () => {
    const response = await api.get('/semesters/active');
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/semesters/${id}`);
    return response.data;
  },
  create: async (data: { name: string; academicYear: string; term: SemesterTerm; startDate: string; endDate: string; isActive?: boolean; description?: string; }) => {
    const response = await api.post('/semesters', data);
    return response.data;
  },
  update: async (id: string, data: { name?: string; academicYear?: string; term?: SemesterTerm; startDate?: string; endDate?: string; isActive?: boolean; description?: string; }) => {
    const response = await api.put(`/semesters/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/semesters/${id}`);
    return response.data;
  },
};

// ============= Fields API =============
export const fieldsAPI = {
  getAll: async (params?: { branch?: FieldBranch; group?: string; isActive?: boolean; search?: string; }) => {
    const response = await api.get('/fields', { params });
    return response.data;
  },
  getBranches: async () => {
    const response = await api.get('/fields/branches');
    return response.data;
  },
  getGroups: async (branch?: string) => {
    const response = await api.get('/fields/groups', { params: branch ? { branch } : {} });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/fields/${id}`);
    return response.data;
  },
  create: async (data: { name: string; code?: string | null; branch: FieldBranch; group: string; description?: string; isActive?: boolean; }) => {
    const response = await api.post('/fields', data);
    return response.data;
  },
  update: async (id: string, data: { name?: string; code?: string | null; branch?: FieldBranch; group?: string; description?: string; isActive?: boolean; }) => {
    const response = await api.put(`/fields/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/fields/${id}`);
    return response.data;
  },
};

// ============= Campuses API (فاز 4.7.5) — جدید =============
export const campusesAPI = {
  getAll: async (params?: { isActive?: boolean; search?: string; }) => {
    const response = await api.get('/campuses', { params });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/campuses/${id}`);
    return response.data;
  },
  create: async (data: {
    name: string;
    code?: string | null;
    address: string;
    description?: string;
    isActive?: boolean;
    sortOrder?: number;
  }) => {
    const response = await api.post('/campuses', data);
    return response.data;
  },
  update: async (id: string, data: {
    name?: string;
    code?: string | null;
    address?: string;
    description?: string;
    isActive?: boolean;
    sortOrder?: number;
  }) => {
    const response = await api.put(`/campuses/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/campuses/${id}`);
    return response.data;
  },
};

// ============= Buildings API (فاز 4.7.5) — اصلاح‌شده =============
export const buildingsAPI = {
  getAll: async (params?: {
    campusId?: string;
    type?: BuildingType;
    isActive?: boolean;
    search?: string;
  }) => {
    const response = await api.get('/buildings', { params });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/buildings/${id}`);
    return response.data;
  },
  create: async (data: {
    campusId: string;
    name: string;
    code?: string | null;
    type: BuildingType;
    description?: string;
    isActive?: boolean;
    sortOrder?: number;
  }) => {
    const response = await api.post('/buildings', data);
    return response.data;
  },
  update: async (id: string, data: {
    campusId?: string;
    name?: string;
    code?: string | null;
    type?: BuildingType;
    description?: string;
    isActive?: boolean;
    sortOrder?: number;
  }) => {
    const response = await api.put(`/buildings/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/buildings/${id}`);
    return response.data;
  },
};

// ============= Floors API (فاز 4.7.5) — جدید =============
export const floorsAPI = {
  getAll: async (params?: {
    buildingId?: string;
    isActive?: boolean;
    search?: string;
  }) => {
    const response = await api.get('/floors', { params });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/floors/${id}`);
    return response.data;
  },
  create: async (data: {
    buildingId: string;
    name: string;
    floorNumber: number;
    sortOrder?: number;
    description?: string;
    isActive?: boolean;
  }) => {
    const response = await api.post('/floors', data);
    return response.data;
  },
  update: async (id: string, data: {
    buildingId?: string;
    name?: string;
    floorNumber?: number;
    sortOrder?: number;
    description?: string;
    isActive?: boolean;
  }) => {
    const response = await api.put(`/floors/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/floors/${id}`);
    return response.data;
  },
};

// ============= Locations API (فاز 4.7.5) — اصلاح‌شده =============
export const locationsAPI = {
  getAll: async (params?: {
    campusId?: string;
    buildingId?: string;
    floorId?: string;
    parentLocationId?: string;
    type?: LocationType;
    status?: LocationStatus;
    search?: string;
  }) => {
    const response = await api.get('/locations', { params });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/locations/${id}`);
    return response.data;
  },
  create: async (data: {
    campusId: string;
    buildingId?: string | null;
    floorId?: string | null;
    parentLocationId?: string | null;
    name: string;
    code?: string | null;
    type: LocationType;
    area?: number | null;
    capacity?: number | null;
    equipment?: string[];
    responsiblePersonId?: string | null;
    status?: LocationStatus;
    sortOrder?: number;
    description?: string;
  }) => {
    const response = await api.post('/locations', data);
    return response.data;
  },
  update: async (id: string, data: {
    campusId?: string;
    buildingId?: string | null;
    floorId?: string | null;
    parentLocationId?: string | null;
    name?: string;
    code?: string | null;
    type?: LocationType;
    area?: number | null;
    capacity?: number | null;
    equipment?: string[];
    responsiblePersonId?: string | null;
    status?: LocationStatus;
    sortOrder?: number;
    description?: string;
  }) => {
    const response = await api.put(`/locations/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/locations/${id}`);
    return response.data;
  },
};

// ============= Students API =============
export const studentsAPI = {
  getAll: async (params?: { field?: string; grade?: string; status?: string; search?: string }) => {
    const response = await api.get('/students', { params });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/students/${id}`);
    return response.data;
  },
  create: async (student: Omit<Student, 'id'>) => {
    const response = await api.post('/students', student);
    return response.data;
  },
  update: async (id: string, student: Partial<Student>) => {
    const response = await api.put(`/students/${id}`, student);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/students/${id}`);
    return response.data;
  },
};

// ============= Teachers API =============
export const teachersAPI = {
  getAll: async (params?: { status?: string; search?: string; type?: string }) => {
    const response = await api.get('/teachers', { params });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/teachers/${id}`);
    return response.data;
  },
  create: async (teacher: Omit<Teacher, 'id'>) => {
    const response = await api.post('/teachers', teacher);
    return response.data;
  },
  update: async (id: string, teacher: Partial<Teacher>) => {
    const response = await api.put(`/teachers/${id}`, teacher);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/teachers/${id}`);
    return response.data;
  },
};

// ============= Courses API =============
export const coursesAPI = {
  getAll: async (params?: { field?: string; search?: string }) => {
    const response = await api.get('/courses', { params });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/courses/${id}`);
    return response.data;
  },
  create: async (course: Omit<Course, 'id'>) => {
    const response = await api.post('/courses', course);
    return response.data;
  },
  update: async (id: string, course: Partial<Course>) => {
    const response = await api.put(`/courses/${id}`, course);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/courses/${id}`);
    return response.data;
  },
};

// ============= Workshops API =============
export const workshopsAPI = {
  getAll: async (params?: {
    field?: string;
    fieldId?: string;
    category?: WorkshopCategory;
    status?: WorkshopStatus;
    search?: string;
  }) => {
    const response = await api.get('/workshops', { params });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/workshops/${id}`);
    return response.data;
  },
  create: async (data: {
    name: string;
    category?: WorkshopCategory | null;
    field?: string | null;
    fieldId?: string | null;
    capacity?: number | null;
    equipment?: string[];
    locationId?: string | null;
    supervisorName?: string | null;
    supervisorId?: string | null;
    status?: WorkshopStatus;
  }) => {
    const response = await api.post('/workshops', data);
    return response.data;
  },
  update: async (id: string, data: {
    name?: string;
    category?: WorkshopCategory | null;
    field?: string | null;
    fieldId?: string | null;
    capacity?: number | null;
    equipment?: string[];
    locationId?: string | null;
    supervisorName?: string | null;
    supervisorId?: string | null;
    status?: WorkshopStatus;
  }) => {
    const response = await api.put(`/workshops/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/workshops/${id}`);
    return response.data;
  },
};

// ============= Attendance API =============
export const attendanceAPI = {
  getAll: async (params?: { date?: string; studentId?: string; courseId?: string; status?: string }) => {
    const response = await api.get('/attendance', { params });
    return response.data;
  },
  getStats: async (date?: string) => {
    const response = await api.get('/attendance/stats', { params: { date } });
    return response.data;
  },
  create: async (attendance: Omit<Attendance, 'id'>) => {
    const response = await api.post('/attendance', attendance);
    return response.data;
  },
  bulkCreate: async (records: Omit<Attendance, 'id'>[]) => {
    const response = await api.post('/attendance/bulk', { records });
    return response.data;
  },
  update: async (id: string, attendance: Partial<Attendance>) => {
    const response = await api.put(`/attendance/${id}`, attendance);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/attendance/${id}`);
    return response.data;
  },
};

// ============= Grades API =============
export const gradesAPI = {
  getAll: async (params?: { studentId?: string; courseId?: string; course?: string }) => {
    const response = await api.get('/grades', { params });
    return response.data;
  },
  getStats: async () => {
    const response = await api.get('/grades/stats');
    return response.data;
  },
  create: async (grade: Omit<Grade, 'id' | 'total'>) => {
    const response = await api.post('/grades', grade);
    return response.data;
  },
  bulkCreate: async (grades: Omit<Grade, 'id' | 'total'>[]) => {
    const response = await api.post('/grades/bulk', { grades });
    return response.data;
  },
  update: async (id: string, grade: Partial<Grade>) => {
    const response = await api.put(`/grades/${id}`, grade);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/grades/${id}`);
    return response.data;
  },
};

// ============= Settings API =============
export const settingsAPI = {
  getAll: async () => {
    const response = await api.get('/settings');
    return response.data;
  },
  getByKey: async (key: string) => {
    const response = await api.get(`/settings/${key}`);
    return response.data;
  },
  update: async (settings: Record<string, string>) => {
    const response = await api.put('/settings', settings);
    return response.data;
  },
  updateByKey: async (key: string, value: string) => {
    const response = await api.put(`/settings/${key}`, { value });
    return response.data;
  },
};

// ============= Schedules API =============
export const schedulesAPI = {
  getAll: async (params?: { semesterId?: string; fieldId?: string; gradeLevel?: string; teacherId?: string; locationId?: string }) => {
    const response = await api.get('/schedules', { params });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/schedules/${id}`);
    return response.data;
  },
  create: async (data: {
    semesterId: string;
    dayOfWeek: string;
    periodId: string;
    weekParity?: 'both' | 'even' | 'odd';
    courseId: string;
    teacherId: string;
    coTeacherId?: string | null;
    locationId: string;
    gradeLevel: string;
    fieldId: string;
    notes?: string;
  }) => {
    const response = await api.post('/schedules', data);
    return response.data;
  },
  update: async (id: string, data: any) => {
    const response = await api.put(`/schedules/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/schedules/${id}`);
    return response.data;
  },
};

// ============= Periods API =============
export const periodsAPI = {
  getAll: async (params?: { isActive?: boolean }) => {
    const response = await api.get('/periods', { params });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/periods/${id}`);
    return response.data;
  },
  create: async (data: { name: string; order: number; startTime: string; endTime: string; isActive?: boolean }) => {
    const response = await api.post('/periods', data);
    return response.data;
  },
  update: async (id: string, data: { name?: string; order?: number; startTime?: string; endTime?: string; isActive?: boolean }) => {
    const response = await api.put(`/periods/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/periods/${id}`);
    return response.data;
  },
};

// ============= UserRoles API =============
export const userRolesAPI = {
  getAll: async (params?: { userId?: string; roleId?: string; isActive?: boolean }) => {
    const response = await api.get('/userroles', { params });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/userroles/${id}`);
    return response.data;
  },
  create: async (data: {
    userId: string;
    roleId: string;
    subRoleId?: string | null;
    context?: any;
    startDate?: string | null;
    endDate?: string | null;
    isActive?: boolean;
    notes?: string;
  }) => {
    const response = await api.post('/userroles', data);
    return response.data;
  },
  update: async (id: string, data: any) => {
    const response = await api.put(`/userroles/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/userroles/${id}`);
    return response.data;
  },
};

// ============= SubRoles API =============
export const subRolesAPI = {
  getAll: async (params?: { roleId?: string; isActive?: boolean }) => {
    const response = await api.get('/subroles', { params });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/subroles/${id}`);
    return response.data;
  },
  create: async (data: {
    roleId: string;
    name: string;
    description?: string;
    permissions?: string[];
    isActive?: boolean;
    sortOrder?: number;
  }) => {
    const response = await api.post('/subroles', data);
    return response.data;
  },
  update: async (id: string, data: any) => {
    const response = await api.put(`/subroles/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/subroles/${id}`);
    return response.data;
  },
};

// ============= Roles API =============
export const rolesAPI = {
  getAll: async (params?: { isActive?: boolean }) => {
    const response = await api.get('/roles', { params });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/roles/${id}`);
    return response.data;
  },
};

// ============= Permissions API =============
export const permissionsAPI = {
  getAll: async (params?: { category?: string; isActive?: boolean }) => {
    const response = await api.get('/permissions', { params });
    return response.data;
  },
};

// ============= AuditLogs API =============
export const auditLogsAPI = {
  getAll: async (params?: { userId?: string; entityType?: string; action?: string; limit?: number }) => {
    const response = await api.get('/audit-logs', { params });
    return response.data;
  },
};