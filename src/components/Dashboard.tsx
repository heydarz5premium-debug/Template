import React from 'react';
import { students, teachers, courses, workshops, attendanceRecords, grades } from '../data';

const Dashboard: React.FC = () => {
  const activeStudents = students.filter(s => s.status === 'فعال').length;
  const activeTeachers = teachers.filter(t => t.status === 'فعال').length;
  const activeWorkshops = workshops.filter(w => w.status === 'فعال').length;
  const presentToday = attendanceRecords.filter(a => a.status === 'حاضر' && a.date === '1403/09/18').length;
  const avgGrade = (grades.reduce((acc, g) => acc + g.total, 0) / grades.length).toFixed(1);

  const stats = [
    { label: 'دانش‌آموزان فعال', value: activeStudents, icon: 'fa-user-graduate', color: 'from-blue-500 to-blue-600', bg: 'bg-blue-50' },
    { label: 'اساتید فعال', value: activeTeachers, icon: 'fa-chalkboard-teacher', color: 'from-emerald-500 to-emerald-600', bg: 'bg-emerald-50' },
    { label: 'دروس فعال', value: courses.length, icon: 'fa-book', color: 'from-purple-500 to-purple-600', bg: 'bg-purple-50' },
    { label: 'کارگاه‌های فعال', value: activeWorkshops, icon: 'fa-tools', color: 'from-orange-500 to-orange-600', bg: 'bg-orange-50' },
  ];

  const fieldStats = [
    { field: 'کامپیوتر', count: students.filter(s => s.field === 'کامپیوتر').length, color: 'bg-blue-500' },
    { field: 'برق', count: students.filter(s => s.field === 'برق').length, color: 'bg-yellow-500' },
    { field: 'مکانیک', count: students.filter(s => s.field === 'مکانیک').length, color: 'bg-green-500' },
    { field: 'عمران', count: students.filter(s => s.field === 'عمران').length, color: 'bg-red-500' },
  ];

  const recentActivities = [
    { text: 'ثبت نمره درس شبکه‌های کامپیوتری', time: '۲ ساعت پیش', icon: 'fa-star', color: 'text-yellow-500' },
    { text: 'حضور و غیاب کلاس مدارهای الکترونیکی', time: '۳ ساعت پیش', icon: 'fa-clipboard-check', color: 'text-green-500' },
    { text: 'ثبت‌نام دانش‌آموز جدید در رشته مکانیک', time: '۵ ساعت پیش', icon: 'fa-user-plus', color: 'text-blue-500' },
    { text: 'خرید تجهیزات جدید برای کارگاه الکترونیک', time: 'دیروز', icon: 'fa-shopping-cart', color: 'text-purple-500' },
    { text: 'برگزاری جلسه شورای هنرستان', time: '۲ روز پیش', icon: 'fa-users', color: 'text-orange-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-l from-emerald-600 to-teal-700 rounded-2xl p-6 text-white shadow-lg">
        <h2 className="text-xl font-bold mb-1">سلام، مدیر سیستم 👋</h2>
        <p className="text-emerald-100 text-sm">به سامانه مدیریت هنرستان فنی و حرفه‌ای شهید باهنر خوش آمدید</p>
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          <div className="bg-white/10 backdrop-blur rounded-lg px-3 py-2">
            <span className="text-emerald-200">حضور امروز:</span>
            <span className="mr-1 font-bold">{presentToday} نفر</span>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg px-3 py-2">
            <span className="text-emerald-200">میانگین نمرات:</span>
            <span className="mr-1 font-bold">{avgGrade}</span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-xs mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                <i className={`fas ${stat.icon} text-white text-lg`}></i>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Field Distribution */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <i className="fas fa-chart-pie text-emerald-500"></i>
            توزیع رشته‌ها
          </h3>
          <div className="space-y-3">
            {fieldStats.map((fs, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">{fs.field}</span>
                  <span className="font-bold text-slate-800">{fs.count} نفر</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5">
                  <div
                    className={`${fs.color} h-2.5 rounded-full transition-all duration-500`}
                    style={{ width: `${(fs.count / students.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <i className="fas fa-clock text-blue-500"></i>
            فعالیت‌های اخیر
          </h3>
          <div className="space-y-3">
            {recentActivities.map((activity, i) => (
              <div key={i} className="flex items-start gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                <div className={`w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0`}>
                  <i className={`fas ${activity.icon} ${activity.color} text-xs`}></i>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700 truncate">{activity.text}</p>
                  <p className="text-xs text-slate-400">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Workshop Status */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <i className="fas fa-tools text-orange-500"></i>
            وضعیت کارگاه‌ها
          </h3>
          <div className="space-y-3">
            {workshops.map((ws, i) => (
              <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{
                    backgroundColor: ws.status === 'فعال' ? '#10b981' : ws.status === 'تعمیر' ? '#f59e0b' : '#ef4444'
                  }}></div>
                  <span className="text-sm text-slate-700">{ws.name}</span>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  ws.status === 'فعال' ? 'bg-emerald-100 text-emerald-700' :
                  ws.status === 'تعمیر' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>{ws.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Students */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <i className="fas fa-trophy text-yellow-500"></i>
          برترین دانش‌آموزان
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-right py-3 px-2 text-slate-500 font-medium">رتبه</th>
                <th className="text-right py-3 px-2 text-slate-500 font-medium">نام</th>
                <th className="text-right py-3 px-2 text-slate-500 font-medium">رشته</th>
                <th className="text-right py-3 px-2 text-slate-500 font-medium">معدل</th>
              </tr>
            </thead>
            <tbody>
              {[...grades].sort((a, b) => b.total - a.total).slice(0, 5).map((g, i) => (
                <tr key={g.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="py-3 px-2">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      i === 0 ? 'bg-yellow-100 text-yellow-700' :
                      i === 1 ? 'bg-slate-200 text-slate-700' :
                      i === 2 ? 'bg-orange-100 text-orange-700' :
                      'bg-slate-100 text-slate-600'
                    }`}>{i + 1}</span>
                  </td>
                  <td className="py-3 px-2 font-medium text-slate-800">{g.studentName}</td>
                  <td className="py-3 px-2 text-slate-600">{students.find(s => s.id === g.studentId)?.field}</td>
                  <td className="py-3 px-2">
                    <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full text-xs font-bold">{g.total}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
