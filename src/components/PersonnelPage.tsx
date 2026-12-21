import React, { useState, useEffect } from 'react';
import { userRolesAPI, rolesAPI, subRolesAPI, usersAPI } from '../api/services';
import UserListPanel from './personnel/UserListPanel';
import UserDetailsPanel from './personnel/UserDetailsPanel';
import UserRoleFormModal from './modals/UserRoleFormModal';

const PersonnelPage: React.FC = () => {
  // State برای کاربر انتخاب‌شده و نقش‌های او
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [userRoles, setUserRoles] = useState<any[]>([]);
  
  // State برای لیست نقش‌ها و زیرنقش‌های سیستم (جهت استفاده در مودال)
  const [roles, setRoles] = useState<any[]>([]);
  const [subRoles, setSubRoles] = useState<any[]>([]);
  
  // State برای مدیریت مودال و پیام‌ها
  const [isRoleFormOpen, setIsRoleFormOpen] = useState(false);
  const [editingUserRole, setEditingUserRole] = useState<any>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // ۱. دریافت لیست نقش‌ها و زیرنقش‌ها در بارگذاری اولیه
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const [rolesRes, subRolesRes] = await Promise.all([
          rolesAPI.getAll(),
          subRolesAPI.getAll(),
        ]);
        setRoles(rolesRes.data || []);
        setSubRoles(subRolesRes.data || []);
      } catch (err) {
        console.error('خطا در دریافت نقش‌های سیستم:', err);
      }
    };
    fetchRoles();
  }, []);

  // ۲. دریافت نقش‌های کاربرِ انتخاب‌شده
  useEffect(() => {
    if (selectedUser) {
      const fetchUserRoles = async () => {
        try {
          const res = await userRolesAPI.getAll({ userId: selectedUser.id });
          setUserRoles(res.data || []);
        } catch (err) {
          console.error('خطا در دریافت نقش‌های کاربر:', err);
        }
      };
      fetchUserRoles();
    } else {
      setUserRoles([]);
    }
  }, [selectedUser?.id]); // ⬅️ فقط به id وابسته است تا از اجرای مکرر جلوگیری شود

  // ⭐ ۳. تابع جدید برای بارگذاری جزئیات کامل کاربر (شامل پروفایل‌های تخصصی)
  const handleSelectUser = async (user: any) => {
    // نمایش سریع اطلاعات پایه (برای UX بهتر)
    setSelectedUser(user);
    
    // بارگذاری ناهمگام جزئیات کامل شامل teacherProfile, studentProfile, parentProfile
    try {
      const res = await usersAPI.getById(user.id);
      setSelectedUser(res.data);
    } catch (err) {
      console.error('خطا در دریافت جزئیات کاربر:', err);
    }
  };

  // نمایش پیام موقت
  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  // مدیریت عملیات نقش‌ها
  const handleAddRole = () => {
    setEditingUserRole(null);
    setIsRoleFormOpen(true);
  };

  const handleEditRole = (role: any) => {
    setEditingUserRole(role);
    setIsRoleFormOpen(true);
  };

  const handleDeleteRole = async (id: string) => {
    if (!confirm('آیا از حذف این نقش مطمئن هستید؟ این عملیات غیرقابل بازگشت است.')) return;
    try {
      await userRolesAPI.delete(id);
      if (selectedUser) {
        const res = await userRolesAPI.getAll({ userId: selectedUser.id });
        setUserRoles(res.data || []);
      }
      showMessage('success', 'نقش با موفقیت حذف شد');
    } catch (err: any) {
      showMessage('error', err.response?.data?.message || 'خطا در حذف نقش');
    }
  };

  const handleRoleFormSuccess = () => {
    setIsRoleFormOpen(false);
    setEditingUserRole(null);
    if (selectedUser) {
      // به‌روزرسانی لیست نقش‌های کاربر پس از موفقیت
      userRolesAPI.getAll({ userId: selectedUser.id }).then(res => {
        setUserRoles(res.data || []);
      });
    }
    showMessage('success', editingUserRole ? 'نقش با موفقیت ویرایش شد' : 'نقش جدید با موفقیت اضافه شد');
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* هدر صفحه */}
      <div className="flex-shrink-0">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <i className="fas fa-users-cog text-blue-600"></i>
          مدیریت جامع کاربران و پرسنل
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          مدیریت اطلاعات پایه، نقش‌ها، پروفایل تخصصی و دسترسی‌های کاربران سامانه
        </p>
      </div>

      {/* نمایش پیام‌های موفقیت یا خطا */}
      {message && (
        <div className={`flex-shrink-0 rounded-xl p-4 flex items-center gap-3 ${
          message.type === 'success' 
            ? 'bg-emerald-50 border border-emerald-200 text-emerald-700' 
            : 'bg-red-50 border border-red-200 text-red-700'
        }`}>
          <i className={`fas ${message.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
          <span className="text-sm font-medium">{message.text}</span>
          <button onClick={() => setMessage(null)} className="mr-auto hover:opacity-70 transition">
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}

      {/* محتوای اصلی: چیدمان دو ستونه (Responsive) */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 min-h-0">
        {/* ستون راست: لیست کاربران */}
        <UserListPanel 
          selectedUserId={selectedUser?.id || null}
          onSelectUser={handleSelectUser} // ⬅️ تغییر از setSelectedUser به handleSelectUser
        />
        
        {/* ستون چپ: جزئیات کاربر انتخاب‌شده */}
        <UserDetailsPanel
          user={selectedUser}
          userRoles={userRoles}
          roles={roles}
          subRoles={subRoles}
          onAddRole={handleAddRole}
          onEditRole={handleEditRole}
          onDeleteRole={handleDeleteRole}
        />
      </div>

      {/* مودال مدیریت نقش‌ها */}
      <UserRoleFormModal
        isOpen={isRoleFormOpen}
        onClose={() => { setIsRoleFormOpen(false); setEditingUserRole(null); }}
        onSuccess={handleRoleFormSuccess}
        userRole={editingUserRole}
        userId={selectedUser?.id}
        roles={roles}
        subRoles={subRoles}
      />
    </div>
  );
};

export default PersonnelPage;