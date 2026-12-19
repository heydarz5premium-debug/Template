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

const UserFormModal: React.FC<UserFormModalProps> = ({ isOpen, onClose, onSuccess, user }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    nationalId: '',
    phone: '',
    role: 'student' as UserRole,
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      const nameParts = (user.name || '').split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';
      
      setFormData({
        firstName,
        lastName,
        nationalId: user.nationalId || '',
        phone: user.phone || '',
        role: user.role || 'student',
        password: '',
      });
    } else {
      setFormData({ firstName: '', lastName: '', nationalId: '', phone: '', role: 'student', password: '' });
    }
    setError('');
  }, [user, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const fullName = `${formData.firstName} ${formData.lastName}`.trim();
      
      if (user) {
        await usersAPI.update(user.id, { name: fullName, phone: formData.phone });
        if (formData.role !== user.role) {
          await usersAPI.updateRoles(user.id, { role: formData.role });
        }
      } else {
        await usersAPI.create({
          name: fullName,
          nationalId: formData.nationalId,
          phone: formData.phone,
          role: formData.role,
          password: formData.password || formData.nationalId,
        });
      }
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در ذخیره‌سازی اطلاعات');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      {/* ساختار سه‌بخشی: هدر ثابت + محتوای اسکرول‌پذیر + فوتر ثابت */}
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in duration-200">
        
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
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-200 flex items-center gap-2">
                <i className="fas fa-exclamation-circle"></i> {error}
              </div>
            )}

            {/* ردیف اول: نام و نام خانوادگی */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">نام *</label>
                <input
                  type="text" required value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                  placeholder="مثال: علی"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">نام خانوادگی *</label>
                <input
                  type="text" required value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                  placeholder="مثال: احمدی"
                />
              </div>
            </div>

            {/* ردیف دوم: کد ملی و رمز عبور */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">کد ملی *</label>
                <input
                  type="text" required maxLength={10} disabled={!!user}
                  value={formData.nationalId}
                  onChange={(e) => setFormData({ ...formData, nationalId: e.target.value.replace(/[^0-9]/g, '') })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition disabled:bg-slate-100"
                  placeholder="۱۰ رقم"
                />
              </div>
              {!user && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    رمز عبور <span className="text-slate-400 text-xs">(پیش‌فرض: کد ملی)</span>
                  </label>
                  <input
                    type="text" value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                    placeholder="خالی = کد ملی"
                  />
                </div>
              )}
            </div>

            {/* ردیف سوم: شماره تماس و نقش */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">شماره تماس</label>
                <input
                  type="text" value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">نقش اصلی *</label>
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
            </div>
          </div>

          {/* فوتر ثابت (پین شده) */}
          <div className="flex gap-3 p-6 pt-4 border-t border-slate-100 bg-slate-50 flex-shrink-0">
            <button
              type="button" onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-white transition font-medium"
            >
              انصراف
            </button>
            <button
              type="submit" disabled={loading}
              className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition font-medium flex items-center justify-center gap-2 disabled:opacity-50"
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