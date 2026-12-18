import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types';

const roleLabels: Record<UserRole, string> = {
  admin: 'مدیر سیستم',
  principal: 'مدیر هنرستان',
  vice_principal: 'معاون',
  teacher: 'معلم',
  student: 'دانش‌آموز',
  parent: 'ولی دانش‌آموز',
};

const roleIcons: Record<UserRole, string> = {
  admin: 'fa-shield-halved',
  principal: 'fa-user-tie',
  vice_principal: 'fa-user-gear',
  teacher: 'fa-chalkboard-teacher',
  student: 'fa-user-graduate',
  parent: 'fa-people-roof',
};

const roleColors: Record<UserRole, string> = {
  admin: 'from-red-500 to-rose-600',
  principal: 'from-blue-500 to-indigo-600',
  vice_principal: 'from-purple-500 to-violet-600',
  teacher: 'from-emerald-500 to-teal-600',
  student: 'from-orange-500 to-amber-600',
  parent: 'from-cyan-500 to-sky-600',
};

const roleDescriptions: Record<UserRole, string> = {
  admin: 'مدیریت کامل سیستم، کاربران، تنظیمات و گزارش‌ها',
  principal: 'مدیریت هنرستان، نظارت بر آموزش و گزارش‌ها',
  vice_principal: 'نظارت بر آموزش، حضور و غیاب و انضباط',
  teacher: 'تدریس، ثبت نمرات، حضور و غیاب و تکالیف',
  student: 'مشاهده برنامه، نمرات، تکالیف و حضور',
  parent: 'مشاهده وضعیت تحصیلی و حضور فرزندان',
};

const RoleSelectionPage: React.FC = () => {
  const { pendingRoles, user, selectRole, logout, error } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

  const handleSelect = async (role: UserRole) => {
    setIsLoading(true);
    setSelectedRole(role);
    const success = await selectRole(role);
    setIsLoading(false);
    if (!success) {
      setSelectedRole(null);
    }
    // اگر success=true → App.tsx خودش داشبورد را نشان می‌دهد
  };

  const roles = pendingRoles || [];

  return (
    <div className="min-h-screen relative overflow-hidden" dir="rtl">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-emerald-900 to-slate-900">
        <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-3xl">
          <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl p-6 sm:p-8 border border-white/20">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-emerald-500/30">
                <i className="fas fa-user-tag text-white text-2xl"></i>
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">انتخاب نقش</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {user?.name ? `${user.name} عزیز، ` : ''}
                شما چند نقش در سیستم دارید. لطفاً انتخاب کنید با کدام نقش وارد شوید:
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-3 flex items-center gap-3 mb-4">
                <i className="fas fa-exclamation-circle text-red-500"></i>
                <span className="text-sm text-red-700">{error}</span>
              </div>
            )}

            {/* Roles Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {roles.map((role) => {
                const isThisLoading = isLoading && selectedRole === role;
                return (
                  <button
                    key={role}
                    onClick={() => handleSelect(role)}
                    disabled={isLoading}
                    className={`group bg-white border-2 rounded-2xl p-5 text-right transition-all hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed ${
                      selectedRole === role
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-slate-200 hover:border-emerald-500'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${roleColors[role]} flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform`}>
                        {isThisLoading ? (
                          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <i className={`fas ${roleIcons[role]} text-white text-xl`}></i>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-slate-800 mb-1">{roleLabels[role]}</h3>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          {roleDescriptions[role]}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            <div className="mt-8 text-center">
              <button
                onClick={logout}
                disabled={isLoading}
                className="text-sm text-slate-500 hover:text-slate-700 transition-colors disabled:opacity-50 inline-flex items-center gap-2"
              >
                <i className="fas fa-arrow-right"></i>
                انصراف و خروج
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleSelectionPage;