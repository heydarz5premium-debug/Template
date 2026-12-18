import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { students, teachers, courses, workshops } from '../../data';

const AdminPanel: React.FC = () => {
  const { user } = useAuth();

  const stats = [
    { label: 'کل کاربران', value: '۱۵۶', icon: 'fa-users', color: 'from-blue-500 to-blue-600' },
    { label: 'دانش‌آموزان', value: students.length.toString(), icon: 'fa-user-graduate', color: 'from-emerald-500 to-emerald-600' },
    { label: 'اساتید', value: teachers.length.toString(), icon: 'fa-chalkboard-teacher', color: 'from-purple-500 to-purple-600' },
    { label: 'دروس', value: courses.length.toString(), icon: 'fa-book', color: 'from-orange-500 to-orange-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-l from-red-600 to-red-700 rounded-2xl p-6 text-white shadow-lg">
        <h2 className="text-xl font-bold mb-1">پنل مدیر سیستم 👨‍💻</h2>
        <p className="text-red-100 text-sm">سلام {user?.name}، به پنل مدیریت سیستم خوش آمدید</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <div className="bg-white/10 backdrop-blur rounded-lg px-3 py-2 text-sm">
            <i className="fas fa-shield-halved ml-1"></i>
            دسترسی کامل به تمام بخش‌ها
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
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

      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <i className="fas fa-server text-red-500"></i>
          وضعیت سیستم
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-emerald-700">سرور اصلی</span>
            </div>
            <p className="text-xs text-emerald-600">فعال - آپتایم ۹۹.۹٪</p>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-blue-700">پایگاه داده</span>
            </div>
            <p className="text-xs text-blue-600">فعال - ۲.۳ گیگابایت</p>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-purple-700">پشتیبان‌گیری</span>
            </div>
            <p className="text-xs text-purple-600">آخرین: ۲ ساعت پیش</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <i className="fas fa-cogs text-slate-500"></i>
          مدیریت سریع
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button className="flex flex-col items-center gap-2 p-4 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors">
            <i className="fas fa-user-plus text-blue-500 text-xl"></i>
            <span className="text-xs text-slate-700">افزودن کاربر</span>
          </button>
          <button className="flex flex-col items-center gap-2 p-4 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors">
            <i className="fas fa-database text-emerald-500 text-xl"></i>
            <span className="text-xs text-slate-700">پشتیبان‌گیری</span>
          </button>
          <button className="flex flex-col items-center gap-2 p-4 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors">
            <i className="fas fa-chart-line text-purple-500 text-xl"></i>
            <span className="text-xs text-slate-700">گزارش‌گیری</span>
          </button>
          <button className="flex flex-col items-center gap-2 p-4 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors">
            <i className="fas fa-sliders text-orange-500 text-xl"></i>
            <span className="text-xs text-slate-700">تنظیمات</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
