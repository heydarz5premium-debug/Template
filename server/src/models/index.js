const { sequelize } = require('../config/database');

// ============ Import Models ============
const User = require('./User')(sequelize);
const Student = require('./Student')(sequelize);
const Teacher = require('./Teacher')(sequelize);
const Course = require('./Course')(sequelize);
const Workshop = require('./Workshop')(sequelize);
const Attendance = require('./Attendance')(sequelize);
const Grade = require('./Grade')(sequelize);
const Setting = require('./Setting')(sequelize);

// ساختار مکانی
const Semester = require('./Semester')(sequelize);
const Campus = require('./Campus')(sequelize);
const Building = require('./Building')(sequelize);
const Floor = require('./Floor')(sequelize);
const Location = require('./Location')(sequelize);
const Field = require('./Field')(sequelize);

// برنامه هفتگی
const Period = require('./Period')(sequelize);
const Schedule = require('./Schedule')(sequelize);

// انضباطی، ورود/خروج، نماینده، گروه
const DisciplinaryRecord = require('./DisciplinaryRecord')(sequelize);
const GatePass = require('./GatePass')(sequelize);
const ClassRepresentative = require('./ClassRepresentative')(sequelize);
const StudentGroup = require('./StudentGroup')(sequelize);

// چندنقشی
const ParentProfile = require('./ParentProfile')(sequelize);
const ParentStudent = require('./ParentStudent')(sequelize);

// ⭐ RBAC جدید (Phase 1a)
const Role = require('./Role')(sequelize);
const Permission = require('./Permission')(sequelize);
const SubRole = require('./SubRole')(sequelize);
const UserRole = require('./UserRole')(sequelize);
const AuditLog = require('./AuditLog')(sequelize);

// ============ User / Student / Teacher ============
User.hasOne(Student, { foreignKey: 'userId', as: 'studentProfile' });
Student.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(Teacher, { foreignKey: 'userId', as: 'teacherProfile' });
Teacher.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// ============ Course <-> Teacher ============
Teacher.hasMany(Course, { foreignKey: 'teacherId', as: 'courses' });
Course.belongsTo(Teacher, { foreignKey: 'teacherId', as: 'teacher' });

// ============ Workshop <-> Teacher ============
Teacher.hasMany(Workshop, { foreignKey: 'supervisorId', as: 'supervisedWorkshops' });
Workshop.belongsTo(Teacher, { foreignKey: 'supervisorId', as: 'supervisor' });

// ============ Attendance ============
Student.hasMany(Attendance, { foreignKey: 'studentId', as: 'attendances' });
Attendance.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Course.hasMany(Attendance, { foreignKey: 'courseId', as: 'attendances' });
Attendance.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

User.hasMany(Attendance, { foreignKey: 'recordedBy', as: 'recordedAttendances' });
Attendance.belongsTo(User, { foreignKey: 'recordedBy', as: 'recorder' });

// ============ Grade ============
Student.hasMany(Grade, { foreignKey: 'studentId', as: 'grades' });
Grade.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Course.hasMany(Grade, { foreignKey: 'courseId', as: 'grades' });
Grade.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

User.hasMany(Grade, { foreignKey: 'recordedBy', as: 'recordedGrades' });
Grade.belongsTo(User, { foreignKey: 'recordedBy', as: 'recorder' });

// ============ Campus → Building, Location ============
Campus.hasMany(Building, { foreignKey: 'campusId', as: 'buildings' });
Building.belongsTo(Campus, { foreignKey: 'campusId', as: 'campus' });

Campus.hasMany(Location, { foreignKey: 'campusId', as: 'locations' });
Location.belongsTo(Campus, { foreignKey: 'campusId', as: 'campus' });

// ============ Building → Floor, Location ============
Building.hasMany(Floor, { foreignKey: 'buildingId', as: 'floors' });
Floor.belongsTo(Building, { foreignKey: 'buildingId', as: 'building' });

Building.hasMany(Location, { foreignKey: 'buildingId', as: 'locations' });
Location.belongsTo(Building, { foreignKey: 'buildingId', as: 'building' });

// ============ Floor → Location ============
Floor.hasMany(Location, { foreignKey: 'floorId', as: 'locations' });
Location.belongsTo(Floor, { foreignKey: 'floorId', as: 'floor' });

// ============ Location (self) ============
Location.hasMany(Location, { foreignKey: 'parentLocationId', as: 'children' });
Location.belongsTo(Location, { foreignKey: 'parentLocationId', as: 'parentLocation' });

// ============ User ↔ Location (responsible) ============
User.hasMany(Location, { foreignKey: 'responsiblePersonId', as: 'responsibleLocations' });
Location.belongsTo(User, { foreignKey: 'responsiblePersonId', as: 'responsiblePerson' });

// ============ Schedule ============
Semester.hasMany(Schedule, { foreignKey: 'semesterId', as: 'schedules' });
Schedule.belongsTo(Semester, { foreignKey: 'semesterId', as: 'semester' });

Period.hasMany(Schedule, { foreignKey: 'periodId', as: 'schedules' });
Schedule.belongsTo(Period, { foreignKey: 'periodId', as: 'period' });

Course.hasMany(Schedule, { foreignKey: 'courseId', as: 'schedules' });
Schedule.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Teacher.hasMany(Schedule, { foreignKey: 'teacherId', as: 'primarySchedules' });
Schedule.belongsTo(Teacher, { foreignKey: 'teacherId', as: 'teacher' });

Teacher.hasMany(Schedule, { foreignKey: 'coTeacherId', as: 'coTaughtSchedules' });
Schedule.belongsTo(Teacher, { foreignKey: 'coTeacherId', as: 'coTeacher' });

Location.hasMany(Schedule, { foreignKey: 'locationId', as: 'schedules' });
Schedule.belongsTo(Location, { foreignKey: 'locationId', as: 'location' });

Field.hasMany(Schedule, { foreignKey: 'fieldId', as: 'schedules' });
Schedule.belongsTo(Field, { foreignKey: 'fieldId', as: 'field' });

// ============ Field ↔ Student, Course ============
Field.hasMany(Student, { foreignKey: 'fieldId', as: 'students' });
Student.belongsTo(Field, { foreignKey: 'fieldId', as: 'fieldInfo' });

Field.hasMany(Course, { foreignKey: 'fieldId', as: 'courses' });
Course.belongsTo(Field, { foreignKey: 'fieldId', as: 'fieldInfo' });

// ============ Period ↔ Grade, Attendance ============
Period.hasMany(Grade, { foreignKey: 'periodId', as: 'grades' });
Grade.belongsTo(Period, { foreignKey: 'periodId', as: 'period' });

Schedule.hasMany(Grade, { foreignKey: 'scheduleId', as: 'grades' });
Grade.belongsTo(Schedule, { foreignKey: 'scheduleId', as: 'schedule' });

Period.hasMany(Attendance, { foreignKey: 'periodId', as: 'attendances' });
Attendance.belongsTo(Period, { foreignKey: 'periodId', as: 'period' });

Schedule.hasMany(Attendance, { foreignKey: 'scheduleId', as: 'attendances' });
Attendance.belongsTo(Schedule, { foreignKey: 'scheduleId', as: 'schedule' });

// ============ DisciplinaryRecord ============
Student.hasMany(DisciplinaryRecord, { foreignKey: 'studentId', as: 'disciplinaryRecords' });
DisciplinaryRecord.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

User.hasMany(DisciplinaryRecord, { foreignKey: 'reporterUserId', as: 'reportedDisciplinaryRecords' });
DisciplinaryRecord.belongsTo(User, { foreignKey: 'reporterUserId', as: 'reporterUser' });

Location.hasMany(DisciplinaryRecord, { foreignKey: 'locationId', as: 'disciplinaryRecords' });
DisciplinaryRecord.belongsTo(Location, { foreignKey: 'locationId', as: 'location' });

User.hasMany(DisciplinaryRecord, { foreignKey: 'recordedBy', as: 'recordedDisciplinaryRecords' });
DisciplinaryRecord.belongsTo(User, { foreignKey: 'recordedBy', as: 'recorder' });

// ============ GatePass ============
Student.hasMany(GatePass, { foreignKey: 'studentId', as: 'gatePasses' });
GatePass.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Period.hasMany(GatePass, { foreignKey: 'periodId', as: 'gatePasses' });
GatePass.belongsTo(Period, { foreignKey: 'periodId', as: 'period' });

User.hasMany(GatePass, { foreignKey: 'authorizedByUserId', as: 'authorizedGatePasses' });
GatePass.belongsTo(User, { foreignKey: 'authorizedByUserId', as: 'authorizedBy' });

User.hasMany(GatePass, { foreignKey: 'recordedBy', as: 'recordedGatePasses' });
GatePass.belongsTo(User, { foreignKey: 'recordedBy', as: 'recorder' });

// ============ ClassRepresentative ============
Student.hasMany(ClassRepresentative, { foreignKey: 'studentId', as: 'representativeRecords' });
ClassRepresentative.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Field.hasMany(ClassRepresentative, { foreignKey: 'fieldId', as: 'representatives' });
ClassRepresentative.belongsTo(Field, { foreignKey: 'fieldId', as: 'field' });

Semester.hasMany(ClassRepresentative, { foreignKey: 'semesterId', as: 'representatives' });
ClassRepresentative.belongsTo(Semester, { foreignKey: 'semesterId', as: 'semester' });

Teacher.hasMany(ClassRepresentative, { foreignKey: 'appointedByTeacherId', as: 'appointedRepresentatives' });
ClassRepresentative.belongsTo(Teacher, { foreignKey: 'appointedByTeacherId', as: 'appointedBy' });

// ============ StudentGroup ============
Student.hasMany(StudentGroup, { foreignKey: 'studentId', as: 'groupMemberships' });
StudentGroup.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Course.hasMany(StudentGroup, { foreignKey: 'courseId', as: 'studentGroups' });
StudentGroup.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Semester.hasMany(StudentGroup, { foreignKey: 'semesterId', as: 'studentGroups' });
StudentGroup.belongsTo(Semester, { foreignKey: 'semesterId', as: 'semester' });

Schedule.hasMany(StudentGroup, { foreignKey: 'scheduleId', as: 'studentGroups' });
StudentGroup.belongsTo(Schedule, { foreignKey: 'scheduleId', as: 'schedule' });

// ============ Workshop ↔ Location, Field ============
Location.hasMany(Workshop, { foreignKey: 'locationId', as: 'workshops' });
Workshop.belongsTo(Location, { foreignKey: 'locationId', as: 'location' });

Field.hasMany(Workshop, { foreignKey: 'fieldId', as: 'workshops' });
Workshop.belongsTo(Field, { foreignKey: 'fieldId', as: 'fieldInfo' });

// ============ ParentProfile ↔ User, Student ============
User.hasOne(ParentProfile, { foreignKey: 'userId', as: 'parentProfile' });
ParentProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });

ParentProfile.belongsToMany(Student, {
  through: ParentStudent,
  foreignKey: 'parentId',
  otherKey: 'studentId',
  as: 'children'
});
Student.belongsToMany(ParentProfile, {
  through: ParentStudent,
  foreignKey: 'studentId',
  otherKey: 'parentId',
  as: 'parents'
});

ParentProfile.hasMany(ParentStudent, { foreignKey: 'parentId', as: 'parentStudents' });
ParentStudent.belongsTo(ParentProfile, { foreignKey: 'parentId', as: 'parent' });

Student.hasMany(ParentStudent, { foreignKey: 'studentId', as: 'parentStudents' });
ParentStudent.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

// ============ ⭐ RBAC جدید (Phase 1a) ============

// Role → SubRole
Role.hasMany(SubRole, { foreignKey: 'roleId', as: 'subRoles' });
SubRole.belongsTo(Role, { foreignKey: 'roleId', as: 'role' });

// User ↔ UserRole
User.hasMany(UserRole, { foreignKey: 'userId', as: 'userRoles' });
UserRole.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Role ↔ UserRole
Role.hasMany(UserRole, { foreignKey: 'roleId', as: 'userRoles' });
UserRole.belongsTo(Role, { foreignKey: 'roleId', as: 'role' });

// SubRole ↔ UserRole
SubRole.hasMany(UserRole, { foreignKey: 'subRoleId', as: 'userRoles' });
UserRole.belongsTo(SubRole, { foreignKey: 'subRoleId', as: 'subRole' });

// User ↔ AuditLog
User.hasMany(AuditLog, { foreignKey: 'userId', as: 'auditLogs' });
AuditLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// ============ Export ============
module.exports = {
  sequelize,
  // پایه
  User, Student, Teacher, Course, Workshop, Attendance, Grade, Setting,
  // ساختار مکانی
  Semester,
  Campus, Building, Floor, Location, Field,
  // برنامه هفتگی
  Period, Schedule,
  // انضباطی/ورود/نماینده/گروه
  DisciplinaryRecord, GatePass, ClassRepresentative, StudentGroup,
  // چندنقشی
  ParentProfile, ParentStudent,
  // ⭐ RBAC جدید
  Role, Permission, SubRole, UserRole, AuditLog,
};