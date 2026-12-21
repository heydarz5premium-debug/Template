import React, { useState, useEffect } from 'react';
import { userRolesAPI } from '../../api/services';

interface UserRoleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  userRole?: any;
  userId?: string;
  roles: any[];
  subRoles: any[];
}

const UserRoleFormModal: React.FC<UserRoleFormModalProps> = ({ isOpen, onClose, onSuccess, userRole, userId, roles, subRoles }) => {
  const [formData, setFormData] = useState({
    roleId: '',
    subRoleId: '',
    startDate: '',
    endDate: '',
    isActive: true,
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (userRole) {
      setFormData({
        roleId: userRole.roleId || '',
        subRoleId: userRole.subRoleId || '',
        startDate: userRole.startDate || '',
        endDate: userRole.endDate || '',
        isActive: userRole.isActive !== undefined ? userRole.isActive : true,
        notes: userRole.notes || '',
      });
    } else {
      setFormData({ roleId: '', subRoleId: '', startDate: '', endDate: '', isActive: true, notes: '' });
    }
    setError('');
  }, [userRole, isOpen]);

  if (!isOpen) return null;

  const filteredSubRoles = subRoles.filter((sr) => sr.roleId === formData.roleId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      setError('شناسه کاربر مشخص نیست');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = {
        userId,
        roleId: formData.roleId,
        subRoleId: formData.subRoleId || null,
        startDate: formData.startDate || null,
        endDate: formData.endDate || null,
        isActive: formData.isActive,
        notes: formData.notes || null,
      };

      if (userRole) {
        await userRolesAPI.update(userRole.id, data);
      } else {
        await userRolesAPI.create(data);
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
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col max-h-[90vh] overflow-hidden">
        {/* هدر ثابت */}
        <div className="bg-blue-600 p-4 text-white flex justify-between items-center flex-shrink-0">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <i className={`fas ${userRole ? 'fa-edit' : 'fa-plus'}`}></i>
            {userRole ? 'ویرایش نقش کاربر' : 'افزودن نقش جدید به کاربر'}
          </h3>
          <button onClick={onClose} className="hover:bg-blue-700 rounded-full w-8 h-8 flex items-center justify-center transition">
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

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">نقش اصلی *</label>
              <select
                required
                value={formData.roleId}
                onChange={(e) => setFormData({ ...formData, roleId: e.target.value, subRoleId: '' })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              >
                <option value="">انتخاب کنید...</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>{role.label}</option>
                ))}
              </select>
            </div>

            {filteredSubRoles.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">زیرنقش</label>
                <select
                  value={formData.subRoleId}
                  onChange={(e) => setFormData({ ...formData, subRoleId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                >
                  <option value="">انتخاب کنید...</option>
                  {filteredSubRoles.map((sr) => (
                    <option key={sr.id} value={sr.id}>{sr.name}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">تاریخ شروع</label>
                <input
                  type="text"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="مثال: 1404/07/01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">تاریخ پایان</label>
                <input
                  type="text"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="مثال: 1405/06/31"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="isActive" className="text-sm font-medium text-slate-700">نقش فعال باشد</label>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">یادداشت</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="توضیحات تکمیلی..."
              />
            </div>
          </div>

          {/* فوتر ثابت */}
          <div className="flex gap-3 p-6 pt-4 border-t border-slate-100 bg-slate-50 flex-shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-white transition font-medium"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <><i className="fas fa-spinner fa-spin"></i> در حال پردازش...</>
              ) : (
                <><i className="fas fa-save"></i> ذخیره</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserRoleFormModal;