import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useSettings } from '../../contexts/SettingsContext';
import { UserRole } from '../../types';

interface LoginPageProps {
  onSwitchToRegister: () => void;
}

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

const demoAccounts = [
  { role: 'admin' as UserRole, username: '2801234567', password: '2801234567' },
  { role: 'principal' as UserRole, username: '2802345678', password: '2802345678' },
  { role: 'vice_principal' as UserRole, username: '2803456789', password: '2803456789' },
  { role: 'teacher' as UserRole, username: '2804567890', password: '2804567890' },
  { role: 'student' as UserRole, username: '2805678901', password: '2805678901' },
  { role: 'parent' as UserRole, username: '2806789012', password: '2806789012' },
];

const LoginPage: React.FC<LoginPageProps> = ({ onSwitchToRegister }) => {
  const { login } = useAuth();
  const { settings } = useSettings();
  const [nationalId, setNationalId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole | ''>('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!nationalId || !password) {
      setError('لطفاً کد ملی و رمز عبور را وارد کنید');
      setIsLoading(false);
      return;
    }

    if (!/^\d{10}$/.test(nationalId)) {
      setError('کد ملی باید دقیقاً ۱۰ رقم باشد');
      setIsLoading(false);
      return;
    }

    const result = await login(nationalId, password);
    if (!result.success) {
      setError('کد ملی یا رمز عبور اشتباه است');
    }
    setIsLoading(false);
  };

  const handleDemoLogin = async (demo: typeof demoAccounts[0]) => {
    setNationalId(demo.username);
    setPassword(demo.password);
    setSelectedRole(demo.role);
    setIsLoading(true);
    await login(demo.username, demo.password);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen relative overflow-hidden" dir="rtl">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-emerald-900 to-slate-900">
        <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '1s' }}
        ></div>
        <div
          className="absolute top-1/2 left-1/2 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '2s' }}
        ></div>

        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)`,
            backgroundSize: '50px 50px',
          }}
        ></div>
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          {/* Right Side - Branding */}
          <div className="text-white space-y-5 hidden lg:block">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-xl rounded-xl px-5 py-3 border border-white/20 shadow-xl">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/50">
                  <i className="fas fa-graduation-cap text-white text-xl"></i>
                </div>
                <div>
                  <h2 className="font-bold text-base">سامانه مدیریت آموزشی</h2>
                  <p className="text-xs text-emerald-200">نسخه ۲.۰ پرو</p>
                </div>
              </div>

              <h1 className="text-4xl font-black leading-tight">{settings.schoolName}</h1>

              <p className="text-slate-300 text-sm leading-relaxed max-w-lg">
                سامانه جامع مدیریت آموزشی با قابلیت‌های پیشرفته برای مدیران، اساتید، دانش‌آموزان و اولیا
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: 'fa-shield-halved', title: 'امنیت بالا', desc: 'رمزنگاری پیشرفته' },
                { icon: 'fa-bolt', title: 'سرعت بالا', desc: 'عملکرد بهینه' },
                { icon: 'fa-mobile-screen', title: 'ریسپانسیو', desc: 'سازگار با همه دستگاه‌ها' },
                { icon: 'fa-chart-line', title: 'گزارشات', desc: 'آمار و تحلیل دقیق' },
              ].map((feature, i) => (
                <div
                  key={i}
                  className="bg-white/5 backdrop-blur-sm rounded-lg p-3 border border-white/10 hover:bg-white/10 transition-all"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-lg flex items-center justify-center flex-shrink-0">
                      <i className={`fas ${feature.icon} text-white text-xs`}></i>
                    </div>
                    <div>
                      <h3 className="font-bold text-xs">{feature.title}</h3>
                      <p className="text-[10px] text-slate-400">{feature.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Demo Accounts */}
            <div className="bg-white/5 backdrop-blur-xl rounded-xl p-4 border border-white/10">
              <p className="text-xs text-slate-300 mb-3 flex items-center gap-2">
                <i className="fas fa-info-circle text-emerald-400"></i>
                حساب‌های آزمایشی (کلیک کنید — کد ملی = رمز):
              </p>
              <div className="grid grid-cols-2 gap-2">
                {demoAccounts.map((demo) => (
                  <button
                    key={demo.role}
                    onClick={() => handleDemoLogin(demo)}
                    disabled={isLoading}
                    className="flex items-center gap-2 bg-white/5 hover:bg-white/15 border border-white/10 hover:border-white/30 rounded-lg px-3 py-2 transition-all text-right group disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div
                      className={`w-8 h-8 rounded-lg bg-gradient-to-br ${roleColors[demo.role]} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform shadow-lg`}
                    >
                      <i className={`fas ${roleIcons[demo.role]} text-white text-xs`}></i>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-white truncate">{roleLabels[demo.role]}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{demo.username}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Left Side - Login Form */}
          <div className="w-full max-w-md mx-auto">
            <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl p-6 border border-white/20">
              <div className="text-center mb-5">
                <div
                  className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xl shadow-emerald-500/30 animate-bounce"
                  style={{ animationDuration: '3s' }}
                >
                  <i className="fas fa-graduation-cap text-white text-2xl"></i>
                </div>
                <h2 className="text-xl font-bold text-slate-800 mb-1">ورود به سامانه</h2>
                <p className="text-xs text-slate-500">خوش آمدید! لطفاً وارد حساب خود شوید</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* NationalId */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1.5 block">کد ملی</label>
                  <div className="relative group">
                    <i className="fas fa-id-card absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors"></i>
                    <input
                      type="text"
                      value={nationalId}
                      onChange={(e) => setNationalId(e.target.value)}
                      placeholder="کد ملی ۱۰ رقمی خود را وارد کنید"
                      maxLength={10}
                      dir="ltr"
                      disabled={isLoading}
                      className="w-full pr-10 pl-4 py-2.5 border-2 border-slate-200 rounded-xl text-sm text-center font-mono focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1.5 block">رمز عبور</label>
                  <div className="relative group">
                    <i className="fas fa-lock absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors"></i>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="رمز عبور خود را وارد کنید"
                      disabled={isLoading}
                      className="w-full pr-10 pl-10 py-2.5 border-2 border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={isLoading}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-50"
                    >
                      <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                    </button>
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div className="bg-red-50 border-2 border-red-200 rounded-xl p-3 flex items-center gap-3 animate-shake">
                    <div className="w-7 h-7 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <i className="fas fa-exclamation-circle text-red-500 text-sm"></i>
                    </div>
                    <span className="text-sm text-red-700 font-medium">{error}</span>
                  </div>
                )}

                {/* Note */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-2.5 flex items-start gap-2">
                  <i className="fas fa-info-circle text-blue-500 text-xs mt-0.5"></i>
                  <p className="text-[11px] text-blue-700 leading-relaxed">
                    نام کاربری شما کد ملی ۱۰ رقمی است. در اولین ورود، رمز عبور همان کد ملی است.
                  </p>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-l from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white py-3 rounded-xl font-bold text-sm shadow-xl shadow-emerald-500/30 hover:shadow-2xl hover:shadow-emerald-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group"
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {isLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>در حال ورود...</span>
                      </>
                    ) : (
                      <>
                        <i className="fas fa-sign-in-alt"></i>
                        <span>ورود به سامانه</span>
                      </>
                    )}
                  </span>
                </button>
              </form>

              {/* Register Link */}
              <div className="mt-5 text-center">
                <p className="text-xs text-slate-600">
                  حساب کاربری ندارید؟
                  <button
                    onClick={onSwitchToRegister}
                    disabled={isLoading}
                    className="text-emerald-600 hover:text-emerald-700 font-bold mr-1 transition-colors disabled:opacity-50"
                  >
                    ثبت‌نام کنید
                  </button>
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-200">
                <div className="flex items-center justify-center gap-3 text-[10px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <i className="fas fa-shield-halved text-emerald-500"></i>
                    امن
                  </span>
                  <span className="flex items-center gap-1">
                    <i className="fas fa-lock text-emerald-500"></i>
                    رمزنگاری شده
                  </span>
                  <span className="flex items-center gap-1">
                    <i className="fas fa-check-circle text-emerald-500"></i>
                    تأیید شده
                  </span>
                </div>
              </div>
            </div>

            {/* Mobile Demo Accounts */}
            <div className="lg:hidden mt-4 bg-white/95 backdrop-blur-xl rounded-xl p-4 border border-white/20">
              <p className="text-xs text-slate-700 mb-2 flex items-center gap-2 font-semibold">
                <i className="fas fa-info-circle text-emerald-500"></i>
                حساب‌های آزمایشی:
              </p>
              <div className="grid grid-cols-2 gap-2">
                {demoAccounts.map((demo) => (
                  <button
                    key={demo.role}
                    onClick={() => handleDemoLogin(demo)}
                    disabled={isLoading}
                    className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg px-2 py-1.5 transition-all text-right disabled:opacity-50"
                  >
                    <div
                      className={`w-7 h-7 rounded-lg bg-gradient-to-br ${roleColors[demo.role]} flex items-center justify-center flex-shrink-0`}
                    >
                      <i className={`fas ${roleIcons[demo.role]} text-white text-xs`}></i>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-medium text-slate-800 truncate">
                        {roleLabels[demo.role]}
                      </p>
                      <p className="text-[9px] text-slate-500 font-mono">{demo.username}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;