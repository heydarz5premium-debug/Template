import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useSettings } from '../../contexts/SettingsContext';
import { UserRole } from '../../types';

interface RegisterPageProps {
  onSwitchToLogin: () => void;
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

const RegisterPage: React.FC<RegisterPageProps> = ({ onSwitchToLogin }) => {
  const { register } = useAuth();
  const { settings } = useSettings();
  const [formData, setFormData] = useState({
    name: '',
    nationalId: '',
    password: '',
    confirmPassword: '',
    email: '',
    phone: '',
    role: 'student' as UserRole,
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // اعتبارسنجی فیلدهای ضروری
    if (!formData.name || !formData.nationalId || !formData.password || !formData.role) {
      setError('لطفاً تمام فیلدهای ضروری را پر کنید');
      return;
    }

    // اعتبارسنجی کد ملی (۱۰ رقم)
    if (!/^\d{10}$/.test(formData.nationalId)) {
      setError('کد ملی باید دقیقاً ۱۰ رقم باشد');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('رمز عبور و تکرار آن مطابقت ندارند');
      return;
    }

    if (formData.password.length < 6) {
      setError('رمز عبور باید حداقل ۶ کاراکتر باشد');
      return;
    }

    const successResult = await register({
      name: formData.name,
      nationalId: formData.nationalId,
      password: formData.password,
      email: formData.email,
      phone: formData.phone,
      role: formData.role,
    });

    if (successResult) {
      setSuccess(true);
      setTimeout(() => {
        onSwitchToLogin();
      }, 2000);
    } else {
      setError('این کد ملی قبلاً ثبت شده است');
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900 to-slate-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md text-center">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-check text-emerald-500 text-3xl"></i>
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">ثبت‌نام موفق!</h2>
          <p className="text-sm text-slate-600">حساب کاربری شما با موفقیت ایجاد شد. در حال انتقال به صفحه ورود...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900 to-slate-900 flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl">
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/30">
              <i className="fas fa-user-plus text-white text-2xl"></i>
            </div>
            <h2 className="text-xl font-bold text-slate-800">ثبت‌نام در سامانه</h2>
            <p className="text-sm text-slate-500 mt-1">حساب کاربری جدید ایجاد کنید</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selection */}
            <div>
              <label className="text-xs font-medium text-slate-600 mb-2 block">نقش کاربری *</label>
              <div className="grid grid-cols-3 gap-2">
                {(['student', 'teacher', 'parent', 'vice_principal', 'principal'] as UserRole[]).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setFormData({ ...formData, role })}
                    className={`flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all ${
                      formData.role === role
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    <i className={`fas ${roleIcons[role]} text-sm`}></i>
                    <span className="text-[10px] font-medium">{roleLabels[role]}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Name & NationalId */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">نام و نام خانوادگی *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="نام کامل"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">کد ملی *</label>
                <input
                  type="text"
                  value={formData.nationalId}
                  onChange={(e) => setFormData({ ...formData, nationalId: e.target.value })}
                  placeholder="۱۰ رقم"
                  maxLength={10}
                  dir="ltr"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm text-center font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
                <p className="text-[10px] text-slate-400 mt-1">نام کاربری شما همین کد ملی خواهد بود</p>
              </div>
            </div>

            {/* Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">رمز عبور *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="حداقل ۶ کاراکتر"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-sm`}></i>
                  </button>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">تکرار رمز عبور *</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="تکرار رمز عبور"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Contact Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">ایمیل</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="example@mail.com"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">شماره تماس</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="09123456789"
                  dir="ltr"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm text-center focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2">
                <i className="fas fa-exclamation-circle text-red-500"></i>
                <span className="text-xs text-red-700">{error}</span>
              </div>
            )}

            {/* Terms */}
            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" required className="w-4 h-4 mt-0.5 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500" />
              <span className="text-xs text-slate-600 leading-relaxed">
                با <span className="text-emerald-600 font-medium">قوانین و مقررات</span> سامانه موافقم و اطلاعات وارد شده صحیح می‌باشد.
              </span>
            </label>

            {/* Submit */}
            <button
              type="submit"
              className="w-full bg-gradient-to-l from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white py-3 rounded-xl font-medium text-sm shadow-lg shadow-emerald-500/30 transition-all hover:shadow-xl"
            >
              <i className="fas fa-user-plus ml-2"></i>
              ثبت‌نام
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-xs text-slate-500">
              قبلاً ثبت‌نام کرده‌اید؟
              <button onClick={onSwitchToLogin} className="text-emerald-600 hover:text-emerald-700 font-bold mr-1">
                وارد شوید
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;