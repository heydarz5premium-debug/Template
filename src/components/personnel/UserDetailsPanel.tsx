import React, { useState, useEffect } from 'react';
import { permissionsAPI } from '../../api/services';

interface UserDetailsPanelProps {
  user: any | null;
  userRoles: any[];
  roles: any[];
  subRoles: any[];
  onAddRole: () => void;
  onEditRole: (role: any) => void;
  onDeleteRole: (id: string) => void;
}

const UserDetailsPanel: React.FC<UserDetailsPanelProps> = ({
  user,
  userRoles,
  roles,
  subRoles,
  onAddRole,
  onEditRole,
  onDeleteRole,
}) => {
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({
    info: true,
    roles: true,
    profile: false,
    permissions: false,
    logs: false,
  });

  const [permissions, setPermissions] = useState<any[]>([]);
  const [loadingPermissions, setLoadingPermissions] = useState(false);

  useEffect(() => {
    if (openAccordions.permissions && permissions.length === 0) {
      setLoadingPermissions(true);
      permissionsAPI.getAll().then(res => {
        setPermissions(res.data || []);
        setLoadingPermissions(false);
      }).catch(() => setLoadingPermissions(false));
    }
  }, [openAccordions.permissions]);

  const toggleAccordion = (key: string) => {
    setOpenAccordions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  if (!user) {
    return (
      <main className="w-full lg:w-[65%] xl:w-[70%] flex flex-col items-center justify-center bg-white rounded-xl shadow-sm border border-slate-100 p-8 text-center h-full">
        <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-4">
          <i className="fas fa-user-slash text-4xl text-slate-400"></i>
        </div>
        <h3 className="text-lg font-bold text-slate-700 mb-2">کاربری انتخاب نشده است</h3>
        <p className="text-sm text-slate-500 max-w-sm">
          لطفاً از لیست سمت راست، یک کاربر را انتخاب کنید تا جزئیات، نقش‌ها و دسترسی‌های او را مشاهده و مدیریت نمایید.
        </p>
      </main>
    );
  }

  const renderField = (label: string, value: string | number | undefined) => (
    <div>
      <label className="text-xs text-slate-500 mb-1 block">{label}</label>
      <div className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-800 font-medium min-h-[40px] flex items-center">
        {value || 'ثبت نشده'}
      </div>
    </div>
  );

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

  return (
    <main className="w-full lg:w-[65%] xl:w-[70%] flex flex-col bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden h-full">
      {/* هدر کاربر */}
      <div className="p-5 border-b border-slate-100 bg-gradient-to-l from-slate-50 to-white flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-2xl shadow-md">
            {user.firstName?.[0] || '?'}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              {user.firstName} {user.lastName}
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${user.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${user.isActive ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                {user.isActive ? 'فعال' : 'غیرفعال'}
              </span>
            </h2>
            <p className="text-sm text-slate-500 mt-1 font-mono">کد ملی: {user.nationalId}</p>
          </div>
        </div>
      </div>

      {/* کانتینر آکاردئون‌ها */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        
        {/* ۱. اطلاعات پایه */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <button
            onClick={() => toggleAccordion('info')}
            className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 transition-colors"
          >
            <span className="font-bold text-slate-800 flex items-center gap-2">
              <i className="fas fa-id-card text-blue-500"></i>
              اطلاعات پایه
            </span>
            <i className={`fas fa-chevron-down text-slate-400 transition-transform duration-200 ${openAccordions.info ? 'rotate-180' : ''}`}></i>
          </button>
          {openAccordions.info && (
            <div className="p-4 bg-white border-t border-slate-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderField('نام', user.firstName)}
                {renderField('نام خانوادگی', user.lastName)}
                {renderField('کد ملی', user.nationalId)}
                {renderField('شماره تماس', user.phone)}
                {renderField('ایمیل', user.email)}
                {renderField('نقش اصلی', roleLabels[user.role] || user.role)}
                {renderField('تاریخ ایجاد', new Date(user.createdAt).toLocaleDateString('fa-IR'))}
              </div>
            </div>
          )}
        </div>

        {/* ۲. نقش‌ها و زیرنقش‌ها */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          {/* ⭐ تغییر از button به div برای جلوگیری از خطای nesting */}
          <div
            onClick={() => toggleAccordion('roles')}
            className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <span className="font-bold text-slate-800 flex items-center gap-2">
              <i className="fas fa-shield-alt text-emerald-500"></i>
              نقش‌ها و زیرنقش‌ها
            </span>
            <div className="flex items-center gap-3">
              <button
                onClick={(e) => { e.stopPropagation(); onAddRole(); }}
                className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-700 transition flex items-center gap-1"
              >
                <i className="fas fa-plus"></i> افزودن نقش
              </button>
              <i className={`fas fa-chevron-down text-slate-400 transition-transform duration-200 ${openAccordions.roles ? 'rotate-180' : ''}`}></i>
            </div>
          </div>
          
          {openAccordions.roles && (
            <div className="p-4 bg-white border-t border-slate-200 space-y-3">
              {/* ... محتوای داخلی آکاردئون (بدون تغییر) ... */}
              {userRoles.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-sm">
                  <i className="fas fa-shield-alt text-3xl text-slate-300 mb-2 block"></i>
                  هیچ نقشی برای این کاربر تعریف نشده است.
                </div>
              ) : (
                userRoles.map((ur) => {
                  const role = roles.find(r => r.id === ur.roleId);
                  const subRole = subRoles.find(sr => sr.id === ur.subRoleId);
                  return (
                    <div key={ur.id} className="flex items-start justify-between p-3 border border-slate-200 rounded-lg hover:border-emerald-300 transition bg-slate-50/50">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-slate-800">{role?.label || 'نقش نامشخص'}</span>
                          {subRole && (
                            <>
                              <i className="fas fa-chevron-left text-slate-400 text-xs"></i>
                              <span className="text-slate-600 text-sm">{subRoleLabels[subRole.name] || subRole.name}</span>
                            </>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 mt-2">
                          {ur.startDate && <span><i className="far fa-calendar-alt ml-1"></i>شروع: {ur.startDate}</span>}
                          {ur.endDate && <span><i className="far fa-calendar-check ml-1"></i>پایان: {ur.endDate}</span>}
                          <span className={ur.isActive ? 'text-emerald-600 font-medium' : 'text-red-600 font-medium'}>
                            <i className={`fas fa-circle text-[8px] ml-1 ${ur.isActive ? 'text-emerald-500' : 'text-red-500'}`}></i>
                            {ur.isActive ? 'فعال' : 'غیرفعال'}
                          </span>
                        </div>
                        {ur.notes && <p className="text-xs text-slate-500 mt-2 bg-white p-2 rounded border border-slate-100">{ur.notes}</p>}
                      </div>
                      <div className="flex gap-2 mr-3">
                        <button onClick={() => onEditRole(ur)} className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition flex items-center justify-center" title="ویرایش">
                          <i className="fas fa-edit text-xs"></i>
                        </button>
                        <button onClick={() => onDeleteRole(ur.id)} className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition flex items-center justify-center" title="حذف">
                          <i className="fas fa-trash text-xs"></i>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* ۳. پروفایل تخصصی */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <button
            onClick={() => toggleAccordion('profile')}
            className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 transition-colors"
          >
            <span className="font-bold text-slate-800 flex items-center gap-2">
              <i className="fas fa-user-tie text-purple-500"></i>
              پروفایل تخصصی
            </span>
            <i className={`fas fa-chevron-down text-slate-400 transition-transform duration-200 ${openAccordions.profile ? 'rotate-180' : ''}`}></i>
          </button>
          {openAccordions.profile && (
            <div className="p-4 bg-white border-t border-slate-200">
              {user.teacherProfile && (
                <div className="mb-4">
                  <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2 text-sm">
                    <i className="fas fa-chalkboard-teacher text-emerald-500"></i> اطلاعات شغلی (دبیر/هنرآموز)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {renderField('نوع همکاری', user.teacherProfile.type)}
                    {renderField('تخصص', user.teacherProfile.specialization)}
                    {renderField('سابقه کار (سال)', user.teacherProfile.experience)}
                    {renderField('وضعیت شغلی', user.teacherProfile.status)}
                    {renderField('کارگاه', user.teacherProfile.workshop)}
                  </div>
                </div>
              )}
              {user.studentProfile && (
                <div className="mb-4">
                  <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2 text-sm">
                    <i className="fas fa-user-graduate text-blue-500"></i> اطلاعات تحصیلی (هنرجو)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {renderField('پایه تحصیلی', user.studentProfile.grade)}
                    {renderField('رشته', user.studentProfile.field)}
                    {renderField('تاریخ ثبت‌نام', user.studentProfile.enrollmentDate)}
                    {renderField('وضعیت', user.studentProfile.status)}
                  </div>
                </div>
              )}
              {user.parentProfile && (
                <div className="mb-4">
                  <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2 text-sm">
                    <i className="fas fa-users text-purple-500"></i> اطلاعات سرپرست / والدین
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {renderField('نسبت', user.parentProfile.relation)}
                    {renderField('شغل', user.parentProfile.occupation)}
                    {renderField('تماس جایگزین', user.parentProfile.alternatePhone)}
                    {renderField('آدرس', user.parentProfile.address)}
                  </div>
                </div>
              )}
              {!user.teacherProfile && !user.studentProfile && !user.parentProfile && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-center">
                  <i className="fas fa-exclamation-triangle text-orange-400 mb-2"></i>
                  <p className="text-sm text-orange-700">پروفایل تخصصی برای این کاربر ثبت نشده است.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ۴. دسترسی‌های سفارشی */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <button
            onClick={() => toggleAccordion('permissions')}
            className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 transition-colors"
          >
            <span className="font-bold text-slate-800 flex items-center gap-2">
              <i className="fas fa-key text-amber-500"></i>
              دسترسی‌های سفارشی (Override)
            </span>
            <i className={`fas fa-chevron-down text-slate-400 transition-transform duration-200 ${openAccordions.permissions ? 'rotate-180' : ''}`}></i>
          </button>
          {openAccordions.permissions && (
            <div className="p-4 bg-white border-t border-slate-200">
              {loadingPermissions ? (
                <div className="flex justify-center py-8"><div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div></div>
              ) : (
                <div className="space-y-4">
                  <p className="text-xs text-slate-500 bg-amber-50 border border-amber-200 p-3 rounded-lg flex items-start gap-2">
                    <i className="fas fa-info-circle text-amber-500 mt-0.5"></i>
                    <span>در این بخش می‌توانید دسترسی‌های پیش‌فرض نقش کاربر را تغییر دهید (Override). تیک زدن یک مجوز، آن را برای این کاربر خاص فعال یا غیرفعال می‌کند.</span>
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto p-2 border border-slate-200 rounded-lg bg-slate-50">
                    {permissions.map((perm) => (
                      <label key={perm.id} className="flex items-center gap-3 p-2 bg-white rounded border border-slate-200 hover:border-amber-300 cursor-pointer transition">
                        <input type="checkbox" className="w-4 h-4 text-amber-600 border-slate-300 rounded focus:ring-amber-500" />
                        <div className="flex-1">
                          <span className="text-sm font-medium text-slate-800 block">{perm.label}</span>
                          <span className="text-[10px] text-slate-500 font-mono">{perm.name}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                  <div className="flex justify-end pt-2">
                    <button className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition text-sm font-medium flex items-center gap-2">
                      <i className="fas fa-save"></i> ذخیره تغییرات دسترسی
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ۵. تاریخچه تغییرات (Placeholder) */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <button
            onClick={() => toggleAccordion('logs')}
            className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 transition-colors"
          >
            <span className="font-bold text-slate-800 flex items-center gap-2">
              <i className="fas fa-history text-slate-500"></i>
              تاریخچه تغییرات
            </span>
            <i className={`fas fa-chevron-down text-slate-400 transition-transform duration-200 ${openAccordions.logs ? 'rotate-180' : ''}`}></i>
          </button>
          {openAccordions.logs && (
            <div className="p-8 bg-white border-t border-slate-200 text-center">
              <i className="fas fa-clock text-4xl text-slate-300 mb-3"></i>
              <h4 className="font-bold text-slate-700 mb-1">تاریخچه تغییرات</h4>
              <p className="text-sm text-slate-500">این بخش در فازهای بعدی توسعه تکمیل خواهد شد و سوابق تغییرات این کاربر را نمایش می‌دهد.</p>
            </div>
          )}
        </div>

      </div>
    </main>
  );
};

export default UserDetailsPanel;