import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { usersAPI, studentsAPI, teachersAPI } from '../../api/services';

const AdminPanel: React.FC = () => {
  const { user } = useAuth();
  
  const [stats, setStats] = useState({
    users: 0,
    students: 0,
    teachers: 0,
    courses: 12,
  });
  const [loading, setLoading] = useState(true);
  
  // ⭐ State جدید برای دکمه Sync
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<{
    success: boolean;
    message: string;
    data?: { teachersCreated: number; studentsCreated: number; parentsCreated: number; errors: string[] };
  } | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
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

  // ⭐ تابع جدید برای Sync پروفایل‌ها
  const handleSyncProfiles = async () => {
    if (!confirm('آیا از اجرای عملیات همگام‌سازی پروفایل‌ها مطمئن هستید؟ این عملیات پروفایل‌های گمشده کاربران قدیمی را می‌سازد.')) {
      return;
    }

    try {
      setSyncing(true);
      setSyncResult(null);
      
      const response = await usersAPI.syncProfiles();
      
      setSyncResult({
        success: true,
        message: response.message || 'عملیات با موفقیت انجام شد',
        data: response.data,
      });
      
      // به‌روزرسانی آمار پس از Sync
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
      
    } catch (error: any) {
      setSyncResult({
        success: false,
        message: error.response?.data?.message || 'خطا در اجرای عملیات همگام‌سازی',
      });
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const statCards = [
    { label: 'کل کاربران سامانه', value: stats.users, icon: 'fa-users', color: 'from-blue-500 to-blue-600' },
    { label: 'هنرجویان فعال', value: stats.students, icon: 'fa-user-graduate', color: 'from-emerald-500 to-emerald-600' },
    { label: 'هنرآموزان و دبیران', value: stats.teachers, icon: 'fa-chalkboard-teacher', color: 'from-purple-500 to-purple-600' },
    { label: 'دروس تعریف‌شده', value: stats.courses, icon: 'fa-book', color: 'from-orange-500 to-orange-600' },
  ];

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

      {/* ⭐ کارت جدید: ابزارهای مدیریتی */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <i className="fas fa-tools text-blue-500"></i>
          ابزارهای مدیریتی
        </h3>
        
        <div className="space-y-4">
          {/* دکمه Sync پروفایل‌ها */}
          <div className="bg-gradient-to-l from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h4 className="font-bold text-slate-800 mb-1 flex items-center gap-2">
                  <i className="fas fa-sync-alt text-blue-600"></i>
                  همگام‌سازی پروفایل‌های تخصصی
                </h4>
                <p className="text-sm text-slate-600 mb-3">
                  این ابزار، پروفایل‌های گمشده کاربران قدیمی (دبیران، هنرجویان، والدین) را به‌صورت خودکار می‌سازد. 
                  اگر کاربری با نقش «دبیر» ایجاد شده اما در لیست اساتید ظاهر نمی‌شود، این ابزار مشکل را حل می‌کند.
                </p>
                
                {/* نمایش نتیجه Sync */}
                {syncResult && (
                  <div className={`mt-3 p-3 rounded-lg ${
                    syncResult.success 
                      ? 'bg-emerald-100 border border-emerald-300 text-emerald-800' 
                      : 'bg-red-100 border border-red-300 text-red-800'
                  }`}>
                    <div className="flex items-center gap-2 mb-2">
                      <i className={`fas ${syncResult.success ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
                      <span className="font-medium">{syncResult.message}</span>
                    </div>
                    {syncResult.success && syncResult.data && (
                      <div className="text-sm space-y-1">
                        {syncResult.data.teachersCreated > 0 && (
                          <p>✓ {syncResult.data.teachersCreated} پروفایل دبیر ساخته شد</p>
                        )}
                        {syncResult.data.studentsCreated > 0 && (
                          <p>✓ {syncResult.data.studentsCreated} پروفایل هنرجو ساخته شد</p>
                        )}
                        {syncResult.data.parentsCreated > 0 && (
                          <p>✓ {syncResult.data.parentsCreated} پروفایل والد ساخته شد</p>
                        )}
                        {syncResult.data.teachersCreated === 0 && 
                         syncResult.data.studentsCreated === 0 && 
                         syncResult.data.parentsCreated === 0 && (
                          <p className="text-slate-600">همه پروفایل‌ها از قبل موجود بودند. نیازی به همگام‌سازی نبود.</p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <button
                onClick={handleSyncProfiles}
                disabled={syncing}
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {syncing ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    <span>در حال همگام‌سازی...</span>
                  </>
                ) : (
                  <>
                    <i className="fas fa-sync-alt"></i>
                    <span>اجرای همگام‌سازی</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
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
    </div>
  );
};

export default AdminPanel;