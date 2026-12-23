import React, { useState, useEffect } from 'react';
import { usersAPI, userRolesAPI, rolesAPI, subRolesAPI } from '../../api/services';
import UserFormModal from '../modals/UserFormModal';

interface UserListPanelProps {
  selectedUserId: string | null;
  onSelectUser: (user: any) => void;
}

const roleBadgeStyles: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  admin: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500' },
  principal: { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-200', dot: 'bg-purple-500' },
  staff: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500' },
  student: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500' },
  parent: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200', dot: 'bg-orange-500' },
};

const roleLabels: Record<string, string> = {
  admin: 'مدیر ارشد',
  principal: 'مدیر هنرستان',
  staff: 'پرسنل',
  student: 'هنرجو',
  parent: 'والدین',
};

const subRoleLabels: Record<string, string> = {
  'مدیر ارشد': 'مدیر ارشد',
  'مدیر هنرستان': 'مدیر هنرستان',
  'هنرآموز': 'هنرآموز',
  'دبیر': 'دبیر',
  'استادکار': 'استادکار',
  'سرپرست کارگاه': 'سرپرست کارگاه',
  'انباردار': 'انباردار',
  'معاون آموزشی': 'م. آموزشی',
  'معاون پرورشی': 'م. پرورشی',
  'معاون فنی': 'م. فنی',
  'معاون اجرایی': 'م. اجرایی',
  'معاون پژوهشی': 'م. پژوهشی',
  'معاون دانشجویی': 'م. دانشجویی',
  'سایر': 'سایر',
  'هنرجو': 'هنرجو',
  'والدین': 'والدین',
};

const UserListPanel: React.FC<UserListPanelProps> = ({ selectedUserId, onSelectUser }) => {
  const [users, setUsers] = useState<any[]>([]);
  const [userRolesMap, setUserRolesMap] = useState<Record<string, any[]>>({});
  const [rolesMap, setRolesMap] = useState<Record<string, any>>({});
  const [subRolesMap, setSubRolesMap] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        const [usersRes, rolesRes, subRolesRes, userRolesRes] = await Promise.allSettled([
          usersAPI.getAll(),
          rolesAPI.getAll(),
          subRolesAPI.getAll(),
          userRolesAPI.getAll(),
        ]);

        const users = usersRes.status === 'fulfilled' ? (usersRes.value.data || []) : [];
        const roles = rolesRes.status === 'fulfilled' ? (rolesRes.value.data || []) : [];
        const subRoles = subRolesRes.status === 'fulfilled' ? (subRolesRes.value.data || []) : [];
        const userRoles = userRolesRes.status === 'fulfilled' ? (userRolesRes.value.data || []) : [];

        setUsers(users);

        const rMap: Record<string, any> = {};
        roles.forEach((r: any) => { rMap[r.id] = r; });
        setRolesMap(rMap);

        const srMap: Record<string, any> = {};
        subRoles.forEach((sr: any) => { srMap[sr.id] = sr; });
        setSubRolesMap(srMap);

        const urMap: Record<string, any[]> = {};
        userRoles.forEach((ur: any) => {
          if (!urMap[ur.userId]) urMap[ur.userId] = [];
          urMap[ur.userId].push(ur);
        });
        setUserRolesMap(urMap);
        
      } catch (err) {
        console.error('خطای کلی در دریافت داده‌ها:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const filteredUsers = users.filter((user) => {
    if (search) {
      const s = search.toLowerCase();
      const matchName = user.firstName?.toLowerCase().includes(s) || user.lastName?.toLowerCase().includes(s);
      const matchNationalId = user.nationalId?.includes(s);
      const matchPhone = user.phone?.includes(s);
      if (!matchName && !matchNationalId && !matchPhone) return false;
    }

    if (statusFilter === 'active' && !user.isActive) return false;
    if (statusFilter === 'inactive' && user.isActive) return false;

    if (roleFilter) {
      // ابتدا بررسی userRolesMap
      const userRoles = userRolesMap[user.id] || [];
      const activeRoles = userRoles.filter((ur) => ur.isActive);
      
      const hasMatchingRole = activeRoles.some((ur) => {
        const role = rolesMap[ur.roleId];
        if (!role) return false;
        return role.name === roleFilter;
      });
      
      // ⭐ Fallback: اگر userRolesMap خالی بود، از user.role استفاده کن
      if (!hasMatchingRole && user.role === roleFilter) {
        return true;
      }
      
      if (!hasMatchingRole) return false;
    }

    return true;
  });

  // ⭐ تابع اصلاح‌شده: نمایش نقش‌ها با fallback
  const getUserRoleBadges = (user: any) => {
    const userRoles = userRolesMap[user.id] || [];
    const activeRoles = userRoles.filter((ur) => ur.isActive);

    // اگر userRolesMap خالی بود، از user.role استفاده کن
    if (activeRoles.length === 0 && user.role) {
      return [{
        roleName: user.role,
        roleLabel: roleLabels[user.role] || user.role,
        subRoleName: null,
        subRoleLabel: null,
      }];
    }

    return activeRoles.map((ur) => {
      const role = rolesMap[ur.roleId];
      const subRole = ur.subRoleId ? subRolesMap[ur.subRoleId] : null;
      return {
        roleName: role?.name || 'unknown',
        roleLabel: role?.label || 'نامشخص',
        subRoleName: subRole?.name || null,
        subRoleLabel: subRole ? (subRoleLabels[subRole.name] || subRole.name) : null,
      };
    });
  };

  const getAvatarColor = (name: string) => {
    const colors = [
      'from-blue-500 to-indigo-600',
      'from-emerald-500 to-teal-600',
      'from-purple-500 to-pink-600',
      'from-orange-500 to-red-600',
      'from-cyan-500 to-blue-600',
      'from-rose-500 to-pink-600',
    ];
    const index = name?.charCodeAt(0) % colors.length || 0;
    return colors[index];
  };

  const handleAddUser = () => {
    setEditingUser(null);
    setIsFormOpen(true);
  };

  const handleEditUser = (user: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingUser(user);
    setIsFormOpen(true);
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setEditingUser(null);
    usersAPI.getAll().then(res => {
      setUsers(res.data || []);
    });
    showMessage('success', editingUser ? 'کاربر با موفقیت ویرایش شد' : 'کاربر جدید با موفقیت ایجاد شد');
  };

  const handleToggleStatus = async (user: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const action = user.isActive ? 'غیرفعال' : 'فعال';
    if (!confirm(`آیا از ${action} کردن کاربر "${user.firstName} ${user.lastName}" مطمئن هستید؟`)) return;
    
    try {
      await usersAPI.updateStatus(user.id, !user.isActive);
      setUsers(users.map(u => u.id === user.id ? { ...u, isActive: !u.isActive } : u));
      showMessage('success', `کاربر ${action} شد`);
    } catch (err: any) {
      showMessage('error', err.response?.data?.message || 'خطا در تغییر وضعیت');
    }
  };

  const handleDeleteUser = async (user: any, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`آیا از حذف کاربر "${user.firstName} ${user.lastName}" مطمئن هستید؟ این عملیات غیرقابل بازگشت است.`)) return;
    
    try {
      await usersAPI.delete(user.id);
      setUsers(users.filter(u => u.id !== user.id));
      if (selectedUserId === user.id) {
        onSelectUser(null as any);
      }
      showMessage('success', 'کاربر با موفقیت حذف شد');
    } catch (err: any) {
      showMessage('error', err.response?.data?.message || 'خطا در حذف کاربر');
    }
  };

  return (
    <aside className="w-full lg:w-[35%] xl:w-[30%] flex flex-col bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden h-full">
      {/* هدر پنل */}
      <div className="p-3 border-b border-slate-100 bg-gradient-to-l from-slate-50 to-white flex-shrink-0">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-bold text-slate-800 flex items-center gap-2 text-sm">
            <i className="fas fa-users-cog text-blue-500"></i>
            <span>کاربران سامانه</span>
          </h2>
          <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
            {filteredUsers.length} نفر
          </span>
        </div>

        {/* دکمه افزودن کاربر جدید */}
        <button
          onClick={handleAddUser}
          className="w-full mb-2 flex items-center justify-center gap-2 px-3 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition shadow-sm text-xs font-medium"
        >
          <i className="fas fa-user-plus"></i>
          <span>افزودن کاربر جدید</span>
        </button>

        {/* جستجو */}
        <div className="relative mb-2">
          <i className="fas fa-search absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو..."
            className="w-full pr-8 pl-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
          />
        </div>

        {/* فیلترها */}
        <div className="grid grid-cols-2 gap-2">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-2 py-1 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
          >
            <option value="">همه نقش‌ها</option>
            {Object.entries(roleLabels).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2 py-1 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
          >
            <option value="">همه وضعیت‌ها</option>
            <option value="active">فعال</option>
            <option value="inactive">غیرفعال</option>
          </select>
        </div>
      </div>

      {/* نمایش پیام */}
      {message && (
        <div className={`mx-3 mt-2 rounded-lg p-2 flex items-center gap-2 text-xs ${
          message.type === 'success' 
            ? 'bg-emerald-50 border border-emerald-200 text-emerald-700' 
            : 'bg-red-50 border border-red-200 text-red-700'
        }`}>
          <i className={`fas ${message.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
          <span className="flex-1">{message.text}</span>
          <button onClick={() => setMessage(null)} className="hover:opacity-70">
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}

      {/* لیست کارت‌های کاربران */}
      <div className="flex-1 overflow-y-auto p-3">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-2"></div>
            <p className="text-xs text-slate-500">در حال بارگذاری...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-3 text-center">
            <i className="fas fa-user-slash text-3xl text-slate-300 mb-2"></i>
            <p className="text-xs text-slate-500">کاربری یافت نشد</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredUsers.map((user) => {
              const badges = getUserRoleBadges(user);
              const isSelected = selectedUserId === user.id;

              return (
                <div
                  key={user.id}
                  onClick={() => onSelectUser(user)}
                  className={`bg-white border rounded-lg p-2.5 cursor-pointer transition-all duration-200 hover:shadow-md ${
                    isSelected
                      ? 'border-blue-500 shadow-md ring-2 ring-blue-200'
                      : 'border-slate-200 hover:border-blue-300'
                  }`}
                >
                  {/* هدر کارت: آواتار + نام + وضعیت */}
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${getAvatarColor(user.firstName)} flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-sm`}>
                      {user.firstName?.[0] || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h3 className={`font-bold text-xs truncate ${isSelected ? 'text-blue-900' : 'text-slate-800'}`}>
                          {user.firstName} {user.lastName}
                        </h3>
                        <span className={`w-2 h-2 rounded-full flex-shrink-0 ${user.isActive ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                      </div>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">{user.nationalId}</p>
                    </div>
                  </div>

                  {/* Badge‌های نقش */}
                  <div className="flex flex-wrap gap-1 mb-2">
                    {badges.length === 0 ? (
                      <span className="text-[10px] text-slate-400 italic">بدون نقش</span>
                    ) : (
                      badges.map((badge, idx) => {
                        const style = roleBadgeStyles[badge.roleName] || roleBadgeStyles.staff;
                        return (
                          <span
                            key={idx}
                            className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-medium border ${style.bg} ${style.text} ${style.border}`}
                            title={badge.subRoleLabel ? `${badge.roleLabel} → ${badge.subRoleLabel}` : badge.roleLabel}
                          >
                            <span className={`w-1 h-1 rounded-full ${style.dot}`}></span>
                            <span>{badge.subRoleLabel || badge.roleLabel}</span>
                          </span>
                        );
                      })
                    )}
                  </div>

                  {/* دکمه‌های عملیات (فقط آیکون) */}
                  <div className="flex gap-1 pt-2 border-t border-slate-100">
                    <button
                      onClick={(e) => handleToggleStatus(user, e)}
                      className={`flex-1 flex items-center justify-center py-1 rounded transition text-xs ${
                        user.isActive
                          ? 'bg-orange-50 text-orange-600 hover:bg-orange-100'
                          : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                      }`}
                      title={user.isActive ? 'غیرفعال کردن' : 'فعال کردن'}
                    >
                      <i className={`fas ${user.isActive ? 'fa-ban' : 'fa-check'}`}></i>
                    </button>
                    <button
                      onClick={(e) => handleEditUser(user, e)}
                      className="flex-1 flex items-center justify-center py-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition text-xs"
                      title="ویرایش"
                    >
                      <i className="fas fa-edit"></i>
                    </button>
                    <button
                      onClick={(e) => handleDeleteUser(user, e)}
                      className="flex-1 flex items-center justify-center py-1 bg-red-50 text-red-600 rounded hover:bg-red-100 transition text-xs"
                      title="حذف"
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* مودال فرم کاربر */}
      <UserFormModal
        isOpen={isFormOpen}
        onClose={() => { setIsFormOpen(false); setEditingUser(null); }}
        onSuccess={handleFormSuccess}
        user={editingUser}
      />
    </aside>
  );
};

export default UserListPanel;