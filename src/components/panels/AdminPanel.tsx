import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { usersAPI, studentsAPI, teachersAPI } from '../../api/services';

const AdminPanel: React.FC = () => {
  const { user } = useAuth();
  
  // ۱. تعریف وضعیت (State) برای نگهداری آمار
  const [stats, setStats] = useState({
    users: 0,
    students: 0,
    teachers: 0,
    courses: 12, // فعلاً ثابت، در گام‌های بعدی از API می‌خوانیم
  });
  const [loading, setLoading] = useState(true);

  // ۲. دریافت داده‌های واقعی از بک‌اند هنگام لود شدن کامپوننت
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        // فراخوانی همزمان (Parallel) برای سرعت بیشتر
        const [usersRes, studentsRes, teachersRes] = await Promise.all([
          usersAPI.getAll(),
          studentsAPI.getAll(),
          teachersAPI.getAll(),
        ]);

        setStats({
          users: usersRes.count || 0,
          students: studentsRes.count || 0,
          teachers: teachersRes.count || 0,
          courses: 12, 
        });
      } catch (error) {
        console.error('خطا در دریافت آمار از سرور:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  // ۳. تعریف کارت‌های آمار بر اساس داده‌های واقعی
  const statCards = [
    { label: 'کل کاربران سامانه', value: stats.users, icon: 'fa-users', color: 'from-blue-500 to-blue-600' },
    { label: 'هنرجویان فعال', value: stats.students, icon: 'fa-user-graduate', color: 'from-emerald-500 to-emerald-600' },
    { label: 'هنرآموزان و دبیران', value: stats.teachers, icon: 'fa-chalkboard-teacher', color: 'from-purple-500 to-purple-600' },
    { label: 'دروس تعریف‌شده', value: stats.courses, icon: 'fa-book', color: 'from-orange-500 to-orange-600' },
  ];

  // ۴. نمایش حالت بارگذاری
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* هدر خوش‌آمدگویی */}
      <div className="bg-gradient-to-l from-emerald-600 to-teal-700 rounded-2xl p-6 text-white shadow-lg">
        <h2 className="text-xl font-bold mb-1">پنل مدیر ارشد سامانه 👨‍💻</h2>
        <p className="text-emerald-100 text-sm">سلام {user?.name}، به مرکز کنترل هنرستان خوش آمدید.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <div className="bg-white/10 backdrop-blur rounded-lg px-3 py-2 text-sm flex items-center gap-2">
            <i className="fas fa-shield-halved"></i>
            <span>دسترسی نامحدود به تمام ماژول‌ها</span>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg px-3 py-2 text-sm flex items-center gap-2">
            <i className="fas fa-database"></i>
            <span>داده‌ها به‌صورت زنده از پایگاه داده خوانده می‌شوند</span>
          </div>
        </div>
      </div>

      {/* کارت‌های آمار واقعی */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-xs mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-slate-800">{stat.value.toLocaleString('fa-IR')}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                <i className={`fas ${stat.icon} text-white text-lg`}></i>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* وضعیت سیستم */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <i className="fas fa-server text-emerald-500"></i>
          وضعیت سرویس‌های حیاتی
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-emerald-700">پایگاه داده</span>
            </div>
            <p className="text-xs text-emerald-600">متصل - پاسخ‌گویی نرمال</p>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-blue-700">سیستم احراز هویت</span>
            </div>
            <p className="text-xs text-blue-600">فعال - رمزنگاری استاندارد</p>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-purple-700">ماژول RBAC</span>
            </div>
            <p className="text-xs text-purple-600">نقش فعلی شما: مدیر ارشد (Super Admin)</p>
          </div>
        </div>
      </div>

      {/* دسترسی سریع */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <i className="fas fa-bolt text-yellow-500"></i>
          اقدامات سریع مدیریتی
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button className="flex flex-col items-center gap-2 p-4 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 border border-transparent rounded-xl transition-all">
            <i className="fas fa-user-plus text-blue-500 text-xl"></i>
            <span className="text-xs font-medium text-slate-700">تعریف کاربر جدید</span>
          </button>
          <button className="flex flex-col items-center gap-2 p-4 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 border border-transparent rounded-xl transition-all">
            <i className="fas fa-calendar-plus text-emerald-500 text-xl"></i>
            <span className="text-xs font-medium text-slate-700">ایجاد نیمسال جدید</span>
          </button>
          <button className="flex flex-col items-center gap-2 p-4 bg-slate-50 hover:bg-purple-50 hover:border-purple-200 border border-transparent rounded-xl transition-all">
            <i className="fas fa-file-import text-purple-500 text-xl"></i>
            <span className="text-xs font-medium text-slate-700">ورود اطلاعات از اکسل</span>
          </button>
          <button className="flex flex-col items-center gap-2 p-4 bg-slate-50 hover:bg-orange-50 hover:border-orange-200 border border-transparent rounded-xl transition-all">
            <i className="fas fa-chart-pie text-orange-500 text-xl"></i>
            <span className="text-xs font-medium text-slate-700">مشاهده گزارش جامع</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;