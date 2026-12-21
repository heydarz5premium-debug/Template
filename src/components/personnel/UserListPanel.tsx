import React, { useState, useEffect } from 'react';
import { usersAPI, userRolesAPI, rolesAPI, subRolesAPI } from '../../api/services';

interface UserListPanelProps {
  selectedUserId: string | null;
  onSelectUser: (user: any) => void;
}

// نگاشت رنگ‌های تأییدشده برای Badge‌های نقش
const roleBadgeStyles: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  admin: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500' },
  principal: { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-200', dot: 'bg-purple-500' },
  staff: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500' },
  student: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500' },
  parent: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200', dot: 'bg-orange-500' },
};

// نگاشت برچسب فارسی نقش‌ها
const roleLabels: Record<string, string> = {
  admin: 'مدیر ارشد',
  principal: 'مدیر هنرستان',
  staff: 'پرسنل',
  student: 'هنرجو',
  parent: 'والدین',
};

// نگاشت برچسب فارسی زیرنقش‌ها (برای نمایش در Badge دوم)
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

  // دریافت داده‌های اولیه - با مقاومت در برابر خطا
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // استفاده از Promise.allSettled برای مقاومت در برابر خطای تک‌تک درخواست‌ها
        const [usersRes, rolesRes, subRolesRes, userRolesRes] = await Promise.allSettled([
          usersAPI.getAll(),
          rolesAPI.getAll(),
          subRolesAPI.getAll(),
          userRolesAPI.getAll(),
        ]);

        // استخراج داده‌ها با بررسی موفقیت هر درخواست
        const users = usersRes.status === 'fulfilled' ? (usersRes.value.data || []) : [];
        const roles = rolesRes.status === 'fulfilled' ? (rolesRes.value.data || []) : [];
        const subRoles = subRolesRes.status === 'fulfilled' ? (subRolesRes.value.data || []) : [];
        const userRoles = userRolesRes.status === 'fulfilled' ? (userRolesRes.value.data || []) : [];

        // لاگ خطاها برای دیباگ
        if (usersRes.status === 'rejected') console.error('❌ خطا در دریافت کاربران:', usersRes.reason);
        if (rolesRes.status === 'rejected') console.error('❌ خطا در دریافت نقش‌ها:', rolesRes.reason);
        if (subRolesRes.status === 'rejected') console.error('❌ خطا در دریافت زیرنقش‌ها:', subRolesRes.reason);
        if (userRolesRes.status === 'rejected') console.error('❌ خطا در دریافت نقش‌های کاربران:', userRolesRes.reason);

        setUsers(users);

        // ساخت نقشه‌ی roles
        const rMap: Record<string, any> = {};
        roles.forEach((r: any) => { rMap[r.id] = r; });
        setRolesMap(rMap);

        // ساخت نقشه‌ی subRoles
        const srMap: Record<string, any> = {};
        subRoles.forEach((sr: any) => { srMap[sr.id] = sr; });
        setSubRolesMap(srMap);

        // گروه‌بندی userRoles بر اساس userId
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

  // فیلتر کردن کاربران - نسخه اصلاح‌شده بر اساس userRoles
  const filteredUsers = users.filter((user) => {
    // فیلتر جستجو
    if (search) {
      const s = search.toLowerCase();
      const matchName = user.name?.toLowerCase().includes(s);
      const matchNationalId = user.nationalId?.includes(s);
      const matchPhone = user.phone?.includes(s);
      if (!matchName && !matchNationalId && !matchPhone) return false;
    }

    // فیلتر وضعیت
    if (statusFilter === 'active' && !user.isActive) return false;
    if (statusFilter === 'inactive' && user.isActive) return false;

    // ⭐ فیلتر نقش - بر اساس userRoles (نه user.role)
    if (roleFilter) {
      const userRoles = userRolesMap[user.id] || [];
      const activeRoles = userRoles.filter((ur) => ur.isActive);
      
      // بررسی آیا کاربر حداقل یک نقش فعال با نام مورد نظر دارد
      const hasMatchingRole = activeRoles.some((ur) => {
        const role = rolesMap[ur.roleId];
        if (!role) return false;
        return role.name === roleFilter;
      });
      
      if (!hasMatchingRole) return false;
    }

    return true;
  });

  // تابع کمکی: استخراج Badge‌های نقش برای یک کاربر
  const getUserRoleBadges = (userId: string) => {
    const userRoles = userRolesMap[userId] || [];
    const activeRoles = userRoles.filter((ur) => ur.isActive);

    if (activeRoles.length === 0) return [];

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

  // تابع کمکی: رنگ آواتار بر اساس حرف اول نام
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

  return (
    <aside className="w-full lg:w-[35%] xl:w-[30%] flex flex-col bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden h-full">
      {/* هدر پنل */}
      <div className="p-4 border-b border-slate-100 bg-gradient-to-l from-slate-50 to-white flex-shrink-0">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-slate-800 flex items-center gap-2">
            <i className="fas fa-users-cog text-blue-500"></i>
            <span>کاربران سامانه</span>
          </h2>
          <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
            {filteredUsers.length} نفر
          </span>
        </div>

        {/* جستجو */}
        <div className="relative mb-3">
          <i className="fas fa-search absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو: نام، کد ملی، تماس..."
            className="w-full pr-9 pl-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
          />
        </div>

        {/* فیلترها */}
        <div className="grid grid-cols-2 gap-2">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
          >
            <option value="">همه نقش‌ها</option>
            {Object.entries(roleLabels).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
          >
            <option value="">همه وضعیت‌ها</option>
            <option value="active">فعال</option>
            <option value="inactive">غیرفعال</option>
          </select>
        </div>
      </div>

      {/* لیست کاربران */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-sm text-slate-500">در حال بارگذاری...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
            <i className="fas fa-user-slash text-4xl text-slate-300 mb-3"></i>
            <p className="text-sm text-slate-500">کاربری یافت نشد</p>
            <p className="text-xs text-slate-400 mt-1">فیلترها را تغییر دهید</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredUsers.map((user) => {
              const badges = getUserRoleBadges(user.id);
              const isSelected = selectedUserId === user.id;

              return (
                <button
                  key={user.id}
                  onClick={() => onSelectUser(user)}
                  className={`w-full p-4 text-right transition-all duration-150 hover:bg-blue-50/50 ${
                    isSelected
                      ? 'bg-blue-50 border-r-4 border-r-blue-500'
                      : 'border-r-4 border-r-transparent'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* آواتار */}
                    <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${getAvatarColor(user.name)} flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow-sm`}>
                      {user.name?.[0] || '?'}
                    </div>

                    {/* اطلاعات کاربر */}
                    <div className="flex-1 min-w-0">
                      {/* نام و وضعیت */}
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h3 className={`font-bold text-sm truncate ${isSelected ? 'text-blue-900' : 'text-slate-800'}`}>
                          {user.name}
                        </h3>
                        <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium flex-shrink-0 ${
                          user.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-red-50 text-red-700'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${user.isActive ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                          {user.isActive ? 'فعال' : 'غیرفعال'}
                        </span>
                      </div>

                      {/* کد ملی */}
                      <p className="text-xs text-slate-500 font-mono mb-2">{user.nationalId}</p>

                      {/* Badge‌های نقش */}
                      <div className="flex flex-wrap gap-1">
                        {badges.length === 0 ? (
                          <span className="text-[10px] text-slate-400 italic">بدون نقش</span>
                        ) : (
                          badges.map((badge, idx) => {
                            const style = roleBadgeStyles[badge.roleName] || roleBadgeStyles.staff;
                            return (
                              <span
                                key={idx}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border ${style.bg} ${style.text} ${style.border}`}
                                title={badge.subRoleLabel ? `${badge.roleLabel} → ${badge.subRoleLabel}` : badge.roleLabel}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`}></span>
                                <span>{badge.subRoleLabel || badge.roleLabel}</span>
                              </span>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
};

export default UserListPanel;