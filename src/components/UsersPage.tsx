import React, { useState, useEffect } from 'react';
import { usersAPI } from '../api/services';
import UserFormModal from './modals/UserFormModal';

// ============ نگاشت نقش‌ها به برچسب و رنگ ============
const roleLabels: Record<string, string> = {
  admin: 'مدیر ارشد',
  principal: 'مدیر هنرستان',
  vice_principal: 'معاون',
  teacher: 'دبیر / هنرآموز',
  student: 'هنرجو',
  parent: 'والدین',
};

const roleColors: Record<string, string> = {
  admin: 'bg-red-100 text-red-700 border-red-200',
  principal: 'bg-purple-100 text-purple-700 border-purple-200',
  vice_principal: 'bg-blue-100 text-blue-700 border-blue-200',
  teacher: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  student: 'bg-orange-100 text-orange-700 border-orange-200',
  parent: 'bg-pink-100 text-pink-700 border-pink-200',
};

const UsersPage: React.FC = () => {
  // ============ State ها ============
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);

  const [deletingUser, setDeletingUser] = useState<any>(null);
  const [deletingLoading, setDeletingLoading] = useState(false);

  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // ============ دریافت لیست کاربران ============
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      if (statusFilter) params.isActive = statusFilter === 'active';

      const res = await usersAPI.getAll(params);
      setUsers(res.data || []);
    } catch (err) {
      showMessage('error', 'خطا در دریافت لیست کاربران');
    } finally {
      setLoading(false);
    }
  };

  // بارگذاری اولیه و هنگام تغییر فیلترها
  useEffect(() => {
    fetchUsers();
  }, [roleFilter, statusFilter]);

  // جستجو با تأخیر ۴۰۰ میلی‌ثانیه (Debounce) برای جلوگیری از درخواست‌های مکرر
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  // ============ نمایش پیام ============
  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  // ============ عملیات‌ها ============
  const handleCreate = () => {
    setEditingUser(null);
    setIsFormOpen(true);
  };

  const handleEdit = (user: any) => {
    setEditingUser(user);
    setIsFormOpen(true);
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setEditingUser(null);
    fetchUsers();
    showMessage('success', editingUser ? 'کاربر با موفقیت ویرایش شد' : 'کاربر جدید با موفقیت ایجاد شد');
  };

  const handleToggleStatus = async (user: any) => {
    const action = user.isActive ? 'غیرفعال' : 'فعال';
    if (!confirm(`آیا از ${action} کردن کاربر "${user.name}" مطمئن هستید؟`)) return;
    try {
      await usersAPI.updateStatus(user.id, !user.isActive);
      fetchUsers();
      showMessage('success', `کاربر ${action} شد`);
    } catch (err: any) {
      showMessage('error', err.response?.data?.message || 'خطا در تغییر وضعیت');
    }
  };

  const handleDelete = async () => {
    if (!deletingUser) return;
    try {
      setDeletingLoading(true);
      await usersAPI.delete(deletingUser.id);
      setDeletingUser(null);
      fetchUsers();
      showMessage('success', 'کاربر با موفقیت حذف شد');
    } catch (err: any) {
      showMessage('error', err.response?.data?.message || 'خطا در حذف کاربر');
    } finally {
      setDeletingLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ============ هدر صفحه ============ */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <i className="fas fa-users-cog text-blue-500"></i>
              مدیریت کاربران سامانه
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              مجموعاً <span className="font-bold text-slate-700">{users.length}</span> کاربر در سامانه ثبت شده است
            </p>
          </div>
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition shadow-sm"
          >
            <i className="fas fa-user-plus"></i>
            <span>افزودن کاربر جدید</span>
          </button>
        </div>
      </div>

      {/* ============ نمایش پیام موفقیت/خطا ============ */}
      {message && (
        <div className={`rounded-xl p-4 flex items-center gap-3 ${
          message.type === 'success'
            ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
            : 'bg-red-50 border border-red-200 text-red-700'
        }`}>
          <i className={`fas ${message.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
          <span className="text-sm font-medium">{message.text}</span>
          <button onClick={() => setMessage(null)} className="mr-auto">
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}

      {/* ============ فیلترها و جستجو ============ */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <i className="fas fa-search absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو بر اساس نام، کد ملی، شماره تماس..."
              className="w-full pr-10 pl-3 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm bg-white"
          >
            <option value="">همه نقش‌ها</option>
            {Object.entries(roleLabels).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm bg-white"
          >
            <option value="">همه وضعیت‌ها</option>
            <option value="active">فعال</option>
            <option value="inactive">غیرفعال</option>
          </select>
        </div>
      </div>

      {/* ============ جدول کاربران ============ */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-20">
            <i className="fas fa-user-slash text-5xl text-slate-300 mb-4"></i>
            <p className="text-slate-500">هیچ کاربری یافت نشد</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 text-right font-medium text-slate-600">نام</th>
                  <th className="py-3 px-4 text-right font-medium text-slate-600">کد ملی</th>
                  <th className="py-3 px-4 text-right font-medium text-slate-600">نقش</th>
                  <th className="py-3 px-4 text-right font-medium text-slate-600">تماس</th>
                  <th className="py-3 px-4 text-right font-medium text-slate-600">وضعیت</th>
                  <th className="py-3 px-4 text-center font-medium text-slate-600">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                          {user.name?.[0]}
                        </div>
                        <div>
                          <p className="font-medium text-slate-800">{user.name}</p>
                          {user.email && <p className="text-xs text-slate-500">{user.email}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-mono text-xs">{user.nationalId}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium border ${roleColors[user.role] || 'bg-slate-100 text-slate-700'}`}>
                        {roleLabels[user.role] || user.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 text-xs">{user.phone || '—'}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                        user.isActive
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${user.isActive ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                        {user.isActive ? 'فعال' : 'غیرفعال'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleEdit(user)}
                          className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition flex items-center justify-center"
                          title="ویرایش"
                        >
                          <i className="fas fa-edit text-xs"></i>
                        </button>
                        <button
                          onClick={() => handleToggleStatus(user)}
                          className={`w-8 h-8 rounded-lg transition flex items-center justify-center ${
                            user.isActive
                              ? 'bg-orange-50 text-orange-600 hover:bg-orange-100'
                              : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                          }`}
                          title={user.isActive ? 'غیرفعال کردن' : 'فعال کردن'}
                        >
                          <i className={`fas ${user.isActive ? 'fa-ban' : 'fa-check'} text-xs`}></i>
                        </button>
                        <button
                          onClick={() => setDeletingUser(user)}
                          className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition flex items-center justify-center"
                          title="حذف"
                        >
                          <i className="fas fa-trash text-xs"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ============ مودال فرم (ایجاد/ویرایش) ============ */}
      <UserFormModal
        isOpen={isFormOpen}
        onClose={() => { setIsFormOpen(false); setEditingUser(null); }}
        onSuccess={handleFormSuccess}
        user={editingUser}
      />

      {/* ============ مودال تأیید حذف ============ */}
      {deletingUser && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-red-600 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <i className="fas fa-exclamation-triangle"></i>
                تأیید حذف کاربر
              </h3>
              <button onClick={() => setDeletingUser(null)} className="hover:bg-red-700 rounded-full w-8 h-8 flex items-center justify-center">
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center">
                  <i className="fas fa-user-times text-2xl text-red-600"></i>
                </div>
                <div>
                  <p className="font-bold text-slate-800">{deletingUser.name}</p>
                  <p className="text-sm text-slate-500">کد ملی: {deletingUser.nationalId}</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 mb-6 bg-red-50 border border-red-200 rounded-lg p-3">
                <i className="fas fa-info-circle text-red-500 ml-1"></i>
                آیا از حذف این کاربر مطمئن هستید؟ این عملیات غیرقابل بازگشت است.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeletingUser(null)}
                  disabled={deletingLoading}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition font-medium"
                >
                  انصراف
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deletingLoading}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {deletingLoading ? (
                    <><i className="fas fa-spinner fa-spin"></i> در حال حذف...</>
                  ) : (
                    <><i className="fas fa-trash"></i> بله، حذف شود</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersPage;