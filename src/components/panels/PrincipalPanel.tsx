import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useSettings } from '../../contexts/SettingsContext';
import { students, teachers, courses, workshops, attendanceRecords, grades } from '../../data';

const PrincipalPanel: React.FC = () => {
  const { user } = useAuth();
  const { settings } = useSettings();
  
  const activeStudents = students.filter(s => s.status === 'فعال').length;
  const activeTeachers = teachers.filter(t => t.status === 'فعال').length;
  const activeCourses = courses.length;
  const activeWorkshops = workshops.filter(w => w.status === 'فعال').length;
  const attendanceRate = ((attendanceRecords.filter(a => a.status === 'حاضر').length / attendanceRecords.length) * 100).toFixed(0);
  const avgGrade = (grades.reduce((a, g) => a + g.total, 0) / grades.length).toFixed(1);

  const fieldStats = [
    { field: 'کامپیوتر', count: students.filter(s => s.field === 'کامپیوتر').length, color: 'from-blue-500 to-blue-600', icon: 'fa-laptop-code' },
    { field: 'برق', count: students.filter(s => s.field === 'برق').length, color: 'from-yellow-500 to-yellow-600', icon: 'fa-bolt' },
    { field: 'مکانیک', count: students.filter(s => s.field === 'مکانیک').length, color: 'from-green-500 to-green-600', icon: 'fa-cogs' },
    { field: 'عمران', count: students.filter(s => s.field === 'عمران').length, color: 'from-red-500 to-red-600', icon: 'fa-hard-hat' },
  ];

  const gradeDistribution = [
    { label: 'عالی', count: grades.filter(g => g.total >= 17).length, color: 'bg-emerald-500', percentage: ((grades.filter(g => g.total >= 17).length / grades.length) * 100).toFixed(0) },
    { label: 'خوب', count: grades.filter(g => g.total >= 14 && g.total < 17).length, color: 'bg-blue-500', percentage: ((grades.filter(g => g.total >= 14 && g.total < 17).length / grades.length) * 100).toFixed(0) },
    { label: 'قابل قبول', count: grades.filter(g => g.total >= 10 && g.total < 14).length, color: 'bg-yellow-500', percentage: ((grades.filter(g => g.total >= 10 && g.total < 14).length / grades.length) * 100).toFixed(0) },
    { label: 'مردود', count: grades.filter(g => g.total < 10).length, color: 'bg-red-500', percentage: ((grades.filter(g => g.total < 10).length / grades.length) * 100).toFixed(0) },
  ];

  const topStudents = [...grades].sort((a, b) => b.total - a.total).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-l from-blue-600 via-blue-700 to-indigo-800 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full -translate-x-32 -translate-y-32"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/5 rounded-full translate-x-48 translate-y-48"></div>
        
        <div className="relative z-10">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold mb-2 flex items-center gap-3">
                <span className="text-3xl">🏫</span>
                پنل مدیر هنرستان
              </h2>
              <p className="text-blue-100 text-sm">سلام {user?.name}، به {settings.schoolName} خوش آمدید</p>
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs text-blue-200">سال تحصیلی</p>
              <p className="text-lg font-bold">{settings.academicYear}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="flex items-center gap-2 mb-1">
                <i className="fas fa-user-graduate text-blue-200"></i>
                <span className="text-xs text-blue-200">دانش‌آموزان</span>
              </div>
              <p className="text-2xl font-bold">{activeStudents}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="flex items-center gap-2 mb-1">
                <i className="fas fa-chalkboard-teacher text-blue-200"></i>
                <span className="text-xs text-blue-200">اساتید</span>
              </div>
              <p className="text-2xl font-bold">{activeTeachers}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="flex items-center gap-2 mb-1">
                <i className="fas fa-percentage text-blue-200"></i>
                <span className="text-xs text-blue-200">حضور</span>
              </div>
              <p className="text-2xl font-bold">{attendanceRate}%</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="flex items-center gap-2 mb-1">
                <i className="fas fa-star text-blue-200"></i>
                <span className="text-xs text-blue-200">میانگین</span>
              </div>
              <p className="text-2xl font-bold">{avgGrade}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
              <i className="fas fa-user-graduate text-white text-lg"></i>
            </div>
            <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full font-medium">
              <i className="fas fa-arrow-up ml-1"></i>فعال
            </span>
          </div>
          <p className="text-3xl font-bold text-slate-800">{activeStudents}</p>
          <p className="text-sm text-slate-500 mt-1">دانش‌آموزان فعال</p>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
              <i className="fas fa-chalkboard-teacher text-white text-lg"></i>
            </div>
            <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full font-medium">
              <i className="fas fa-check ml-1"></i>فعال
            </span>
          </div>
          <p className="text-3xl font-bold text-slate-800">{activeTeachers}</p>
          <p className="text-sm text-slate-500 mt-1">اساتید فعال</p>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30">
              <i className="fas fa-book text-white text-lg"></i>
            </div>
            <span className="text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded-full font-medium">
              <i className="fas fa-book-open ml-1"></i>فعال
            </span>
          </div>
          <p className="text-3xl font-bold text-slate-800">{activeCourses}</p>
          <p className="text-sm text-slate-500 mt-1">دروس فعال</p>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30">
              <i className="fas fa-tools text-white text-lg"></i>
            </div>
            <span className="text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded-full font-medium">
              <i className="fas fa-check ml-1"></i>فعال
            </span>
          </div>
          <p className="text-3xl font-bold text-slate-800">{activeWorkshops}</p>
          <p className="text-sm text-slate-500 mt-1">کارگاه‌های فعال</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Field Distribution */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-5 flex items-center gap-2">
            <i className="fas fa-chart-pie text-blue-500"></i>
            توزیع رشته‌ها
          </h3>
          <div className="space-y-4">
            {fieldStats.map((stat, i) => (
              <div key={i} className="group">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                      <i className={`fas ${stat.icon} text-white text-xs`}></i>
                    </div>
                    <span className="text-sm font-medium text-slate-700">{stat.field}</span>
                  </div>
                  <span className="text-sm font-bold text-slate-800">{stat.count} نفر</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                  <div 
                    className={`h-full bg-gradient-to-l ${stat.color} rounded-full transition-all duration-500 group-hover:opacity-80`}
                    style={{ width: `${(stat.count / students.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Grade Distribution */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-5 flex items-center gap-2">
            <i className="fas fa-chart-bar text-emerald-500"></i>
            توزیع نمرات
          </h3>
          <div className="space-y-4">
            {gradeDistribution.map((dist, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-24 text-sm font-medium text-slate-700">{dist.label}</div>
                <div className="flex-1 bg-slate-100 rounded-full h-8 overflow-hidden relative">
                  <div 
                    className={`h-full ${dist.color} rounded-full transition-all duration-500 flex items-center justify-end px-3`}
                    style={{ width: `${dist.percentage}%` }}
                  >
                    <span className="text-white text-xs font-bold">{dist.percentage}%</span>
                  </div>
                </div>
                <div className="w-12 text-left text-sm font-bold text-slate-800">{dist.count}</div>
              </div>
            ))}
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">میانگین کل:</span>
              <span className="text-lg font-bold text-emerald-600">{avgGrade}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Top Students & Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Students */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-5 flex items-center gap-2">
            <i className="fas fa-trophy text-yellow-500"></i>
            برترین دانش‌آموزان
          </h3>
          <div className="space-y-3">
            {topStudents.map((student, i) => {
              const medals = ['🥇', '🥈', '🥉', '🏅', '🏅'];
              return (
                <div key={student.id} className="flex items-center justify-between p-3 bg-gradient-to-l from-slate-50 to-white rounded-lg hover:shadow-sm transition-shadow">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{medals[i]}</div>
                    <div>
                      <p className="font-medium text-slate-800 text-sm">{student.studentName}</p>
                      <p className="text-xs text-slate-500">{student.courseName}</p>
                    </div>
                  </div>
                  <div className="text-left">
                    <p className="text-lg font-bold text-emerald-600">{student.total}</p>
                    <p className="text-xs text-slate-500">معدل</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-5 flex items-center gap-2">
            <i className="fas fa-clock text-blue-500"></i>
            فعالیت‌های اخیر
          </h3>
          <div className="space-y-3">
            {[
              { text: 'ثبت نمره درس شبکه‌های کامپیوتری', time: '۲ ساعت پیش', icon: 'fa-star', color: 'text-yellow-500 bg-yellow-50' },
              { text: 'حضور و غیاب کلاس مدارهای الکترونیکی', time: '۳ ساعت پیش', icon: 'fa-clipboard-check', color: 'text-green-500 bg-green-50' },
              { text: 'ثبت‌نام دانش‌آموز جدید در رشته مکانیک', time: '۵ ساعت پیش', icon: 'fa-user-plus', color: 'text-blue-500 bg-blue-50' },
              { text: 'خرید تجهیزات جدید برای کارگاه الکترونیک', time: 'دیروز', icon: 'fa-shopping-cart', color: 'text-purple-500 bg-purple-50' },
              { text: 'برگزاری جلسه شورای هنرستان', time: '۲ روز پیش', icon: 'fa-users', color: 'text-orange-500 bg-orange-50' },
            ].map((activity, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                <div className={`w-9 h-9 rounded-lg ${activity.color} flex items-center justify-center flex-shrink-0`}>
                  <i className={`fas ${activity.icon} text-sm`}></i>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700">{activity.text}</p>
                  <p className="text-xs text-slate-400 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tasks & Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tasks */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-5 flex items-center gap-2">
            <i className="fas fa-tasks text-purple-500"></i>
            وظایف و اطلاعیه‌ها
          </h3>
          <div className="space-y-3">
            {[
              { text: 'برگزاری جلسه شورای هنرستان', time: 'فردا ساعت ۱۰', icon: 'fa-users', color: 'text-blue-500', priority: 'high' },
              { text: 'بررسی نمرات میان‌ترم', time: 'تا پایان هفته', icon: 'fa-clipboard-check', color: 'text-emerald-500', priority: 'medium' },
              { text: 'خرید تجهیزات کارگاه الکترونیک', time: 'در انتظار تأیید', icon: 'fa-shopping-cart', color: 'text-purple-500', priority: 'low' },
              { text: 'بازدید بازرس آموزش و پرورش', time: 'هفته آینده', icon: 'fa-eye', color: 'text-orange-500', priority: 'high' },
            ].map((task, i) => (
              <div key={i} className="flex items-start gap-3 p-3 border border-slate-200 rounded-lg hover:border-blue-300 transition-colors">
                <div className={`w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0`}>
                  <i className={`fas ${task.icon} ${task.color} text-sm`}></i>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700">{task.text}</p>
                  <p className="text-xs text-slate-500 mt-1">{task.time}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  task.priority === 'high' ? 'bg-red-100 text-red-700' :
                  task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-slate-100 text-slate-700'
                }`}>
                  {task.priority === 'high' ? 'فوری' : task.priority === 'medium' ? 'مهم' : 'عادی'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Workshop Status */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-5 flex items-center gap-2">
            <i className="fas fa-tools text-orange-500"></i>
            وضعیت کارگاه‌ها
          </h3>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-emerald-700">{workshops.filter(w => w.status === 'فعال').length}</p>
              <p className="text-xs text-emerald-600 mt-1">فعال</p>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-yellow-700">{workshops.filter(w => w.status === 'تعمیر').length}</p>
              <p className="text-xs text-yellow-600 mt-1">در حال تعمیر</p>
            </div>
          </div>
          <div className="space-y-2">
            {workshops.slice(0, 4).map((ws, i) => (
              <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{
                    backgroundColor: ws.status === 'فعال' ? '#10b981' : ws.status === 'تعمیر' ? '#f59e0b' : '#ef4444'
                  }}></div>
                  <span className="text-sm text-slate-700">{ws.name}</span>
                </div>
                <span className="text-xs text-slate-500">{ws.capacity} نفر</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient-to-l from-slate-50 to-white rounded-xl p-6 shadow-sm border border-slate-100">
        <h3 className="font-bold text-slate-800 mb-5 flex items-center gap-2">
          <i className="fas fa-bolt text-yellow-500"></i>
          دسترسی سریع
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button className="flex flex-col items-center gap-2 p-4 bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl transition-all hover:shadow-md group">
            <div className="w-12 h-12 bg-blue-100 group-hover:bg-blue-200 rounded-xl flex items-center justify-center transition-colors">
              <i className="fas fa-user-plus text-blue-600 text-xl"></i>
            </div>
            <span className="text-xs font-medium text-slate-700">ثبت‌نام دانش‌آموز</span>
          </button>
          <button className="flex flex-col items-center gap-2 p-4 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded-xl transition-all hover:shadow-md group">
            <div className="w-12 h-12 bg-emerald-100 group-hover:bg-emerald-200 rounded-xl flex items-center justify-center transition-colors">
              <i className="fas fa-chart-line text-emerald-600 text-xl"></i>
            </div>
            <span className="text-xs font-medium text-slate-700">گزارش‌گیری</span>
          </button>
          <button className="flex flex-col items-center gap-2 p-4 bg-white hover:bg-purple-50 border border-slate-200 hover:border-purple-300 rounded-xl transition-all hover:shadow-md group">
            <div className="w-12 h-12 bg-purple-100 group-hover:bg-purple-200 rounded-xl flex items-center justify-center transition-colors">
              <i className="fas fa-envelope text-purple-600 text-xl"></i>
            </div>
            <span className="text-xs font-medium text-slate-700">ارسال پیام</span>
          </button>
          <button className="flex flex-col items-center gap-2 p-4 bg-white hover:bg-orange-50 border border-slate-200 hover:border-orange-300 rounded-xl transition-all hover:shadow-md group">
            <div className="w-12 h-12 bg-orange-100 group-hover:bg-orange-200 rounded-xl flex items-center justify-center transition-colors">
              <i className="fas fa-cog text-orange-600 text-xl"></i>
            </div>
            <span className="text-xs font-medium text-slate-700">تنظیمات</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrincipalPanel;
