import React, { useState, useEffect } from 'react';
import { usersAPI } from '../../api/services';
import { UserRole } from '../../types';

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  user?: any;
}

const roleLabels: Record<UserRole, string> = {
  admin: 'مدیر ارشد',
  principal: 'مدیر هنرستان',
  vice_principal: 'معاون',
  teacher: 'دبیر / هنرآموز',
  student: 'هنرجو',
  parent: 'والدین',
};

// الگوی اعتبارسنجی کد ملی: دقیقاً 10 رقم
const NATIONAL_ID_REGEX = /^\d{10}$/;

// الگوی اعتبارسنجی شماره تماس ایران: 11 رقم شروع با 09
const PHONE_REGEX = /^09\d{9}$/;

// الگوی اعتبارسنجی ایمیل
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// الگوی اعتبارسنجی نام: فقط حروف فارسی، انگلیسی و فاصله
const NAME_REGEX = /^[\u0600-\u06FFa-zA-Z\s]+$/;

const UserFormModal: React.FC<UserFormModalProps> = ({ isOpen, onClose, onSuccess, user }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    nationalId: '',
    password: '',
    phone: '',
    email: '',
    role: 'student' as UserRole,
    isActive: true,
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        nationalId: user.nationalId || '',
        password: '',
        phone: user.phone || '',
        email: user.email || '',
        role: user.role || 'student',
        isActive: user.isActive !== undefined ? user.isActive : true,
      });
    } else {
      setFormData({
        firstName: '',
        lastName: '',
        nationalId: '',
        password: '',
        phone: '',
        email: '',
        role: 'student',
        isActive: true,
      });
    }
    setErrors({});
    setServerError('');
  }, [user, isOpen]);

  if (!isOpen) return null;

  // تابع اعتبارسنجی فرم
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // نام
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'نام الزامی است';
    } else if (!NAME_REGEX.test(formData.firstName.trim())) {
      newErrors.firstName = 'نام فقط می‌تواند شامل حروف باشد';
    }

    // نام خانوادگی
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'نام خانوادگی الزامی است';
    } else if (!NAME_REGEX.test(formData.lastName.trim())) {
      newErrors.lastName = 'نام خانوادگی فقط می‌تواند شامل حروف باشد';
    }

    // کد ملی (فقط در حالت ایجاد)
    if (!user) {
      if (!formData.nationalId) {
        newErrors.nationalId = 'کد ملی الزامی است';
      } else if (!NATIONAL_ID_REGEX.test(formData.nationalId)) {
        newErrors.nationalId = 'کد ملی باید دقیقاً ۱۰ رقم باشد';
      }
    }

    // رمز عبور (فقط در حالت ایجاد)
    if (!user && !formData.password) {
      // رمز پیش‌فرض = کد ملی، نیازی به خطا نیست
    } else if (formData.password && formData.password.length < 6) {
      newErrors.password = 'رمز عبور باید حداقل ۶ کاراکتر باشد';
    }

    // شماره تماس
    if (formData.phone && !PHONE_REGEX.test(formData.phone)) {
      newErrors.phone = 'شماره تماس باید ۱۱ رقم و با ۰۹ شروع شود';
    }

    // ایمیل
    if (formData.email && !EMAIL_REGEX.test(formData.email)) {
      newErrors.email = 'فرمت ایمیل نامعتبر است';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    if (!validateForm()) return;

    setLoading(true);

    try {
      if (user) {
        // حالت ویرایش
        await usersAPI.update(user.id, {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          email: formData.email.trim() || null,
          phone: formData.phone || null,
        });
        if (formData.role !== user.role) {
          await usersAPI.updateRoles(user.id, { role: formData.role });
        }
        if (formData.isActive !== user.isActive) {
          await usersAPI.updateStatus(user.id, formData.isActive);
        }
      } else {
        // حالت ایجاد جدید
        await usersAPI.create({
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          nationalId: formData.nationalId,
          password: formData.password || formData.nationalId,
          email: formData.email.trim() || null,
          phone: formData.phone || null,
          role: formData.role,
        });
      }
      onSuccess();
    } catch (err: any) {
      setServerError(err.response?.data?.message || 'خطا در ذخیره‌سازی اطلاعات');
    } finally {
      setLoading(false);
    }
  };

  // کامپوننت کمکی برای نمایش خطا
  const renderError = (field: string) => {
    if (!errors[field]) return null;
    return (
      <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
        <i className="fas fa-exclamation-circle"></i>
        {errors[field]}
      </p>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* هدر ثابت */}
        <div className="bg-emerald-600 p-4 text-white flex justify-between items-center flex-shrink-0">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <i className={`fas ${user ? 'fa-user-edit' : 'fa-user-plus'}`}></i>
            {user ? 'ویرایش کاربر' : 'افزودن کاربر جدید به سامانه'}
          </h3>
          <button onClick={onClose} className="hover:bg-emerald-700 rounded-full w-8 h-8 flex items-center justify-center transition">
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        {/* محتوای اسکرول‌پذیر */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {/* خطای سرور */}
            {serverError && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-200 flex items-center gap-2">
                <i className="fas fa-exclamation-circle"></i> {serverError}
              </div>
            )}

            {/* ردیف ۱: نام و نام خانوادگی */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  نام <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition ${
                    errors.firstName ? 'border-red-400 bg-red-50' : 'border-slate-300'
                  }`}
                  placeholder="مثال: علی"
                />
                {renderError('firstName')}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  نام خانوادگی <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition ${
                    errors.lastName ? 'border-red-400 bg-red-50' : 'border-slate-300'
                  }`}
                  placeholder="مثال: احمدی"
                />
                {renderError('lastName')}
              </div>
            </div>

            {/* ردیف ۲: کد ملی و رمز عبور */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  کد ملی <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required={!user}
                  maxLength={10}
                  disabled={!!user}
                  value={formData.nationalId}
                  onChange={(e) => setFormData({ ...formData, nationalId: e.target.value.replace(/[^0-9]/g, '') })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition disabled:bg-slate-100 disabled:cursor-not-allowed font-mono ${
                    errors.nationalId ? 'border-red-400 bg-red-50' : 'border-slate-300'
                  }`}
                  placeholder="۱۰ رقم"
                />
                {renderError('nationalId')}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  رمز عبور {!user && <span className="text-slate-400 text-xs">(پیش‌فرض: کد ملی)</span>}
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition ${
                    errors.password ? 'border-red-400 bg-red-50' : 'border-slate-300'
                  }`}
                  placeholder={user ? '••••••' : 'خالی = کد ملی'}
                />
                {renderError('password')}
              </div>
            </div>

            {/* ردیف ۳: شماره تماس و ایمیل */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">شماره تماس</label>
                <input
                  type="text"
                  maxLength={11}
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/[^0-9]/g, '') })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition font-mono ${
                    errors.phone ? 'border-red-400 bg-red-50' : 'border-slate-300'
                  }`}
                  placeholder="09123456789"
                  dir="ltr"
                />
                {renderError('phone')}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">ایمیل</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition ${
                    errors.email ? 'border-red-400 bg-red-50' : 'border-slate-300'
                  }`}
                  placeholder="example@email.com"
                  dir="ltr"
                />
                {renderError('email')}
              </div>
            </div>

            {/* ردیف ۴: نقش اصلی و وضعیت فعال */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  نقش اصلی در سامانه <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition bg-white"
                >
                  {Object.entries(roleLabels).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 cursor-pointer select-none w-full p-2 rounded-lg hover:bg-slate-50 transition">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-5 h-5 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500"
                  />
                  <span className="text-sm font-medium text-slate-700">کاربر فعال باشد</span>
                </label>
              </div>
            </div>

            {/* راهنما */}
            {!user && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700 flex items-start gap-2">
                <i className="fas fa-info-circle mt-0.5"></i>
                <div>
                  <p className="font-medium mb-1">راهنما:</p>
                  <ul className="list-disc list-inside space-y-0.5 text-blue-600">
                    <li>کد ملی باید دقیقاً ۱۰ رقم باشد</li>
                    <li>شماره تماس باید ۱۱ رقم و با ۰۹ شروع شود</li>
                    <li>اگر رمز عبور خالی بماند، کد ملی به عنوان رمز تنظیم می‌شود</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* فوتر ثابت (پین شده) */}
          <div className="flex gap-3 p-6 pt-4 border-t border-slate-100 bg-slate-50 flex-shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-white transition font-medium"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <><i className="fas fa-spinner fa-spin"></i> در حال پردازش...</>
              ) : (
                <><i className="fas fa-save"></i> ذخیره اطلاعات</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserFormModal;