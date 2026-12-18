import React, { useEffect, useState, useMemo } from 'react';
import { Workshop, WorkshopCategory, WorkshopStatus, Field, Location, Teacher } from '../types';
import { workshopsAPI, fieldsAPI, locationsAPI, teachersAPI } from '../api/services';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from './Toast';
import WorkshopFormModal from './modals/WorkshopFormModal';
import ConfirmDeleteModal from './modals/ConfirmDeleteModal';

// ============ رنگ‌بندی بر اساس category ============
const CATEGORY_STYLES: Record<WorkshopCategory, {
  headerBg: string;
  headerText: string;
  iconBg: string;
  icon: string;
  border: string;
  badge: string;
  badgeText: string;
}> = {
  'مکانیک خودرو و صنایع فلزی': {
    headerBg: 'bg-orange-50',
    headerText: 'text-orange-700',
    iconBg: 'bg-orange-500',
    icon: 'fa-car',
    border: 'border-orange-200',
    badge: 'bg-orange-100',
    badgeText: 'text-orange-700',
  },
  'الکتروتکنیک و الکترونیک': {
    headerBg: 'bg-blue-50',
    headerText: 'text-blue-700',
    iconBg: 'bg-blue-500',
    icon: 'fa-bolt',
    border: 'border-blue-200',
    badge: 'bg-blue-100',
    badgeText: 'text-blue-700',
  },
  'تأسیسات و ماشین‌ابزار': {
    headerBg: 'bg-emerald-50',
    headerText: 'text-emerald-700',
    iconBg: 'bg-emerald-500',
    icon: 'fa-cogs',
    border: 'border-emerald-200',
    badge: 'bg-emerald-100',
    badgeText: 'text-emerald-700',
  },
  'صنایع چوب و عمران': {
    headerBg: 'bg-amber-50',
    headerText: 'text-amber-800',
    iconBg: 'bg-amber-700',
    icon: 'fa-hammer',
    border: 'border-amber-300',
    badge: 'bg-amber-100',
    badgeText: 'text-amber-800',
  },
  'سایر': {
    headerBg: 'bg-slate-50',
    headerText: 'text-slate-700',
    iconBg: 'bg-slate-500',
    icon: 'fa-tools',
    border: 'border-slate-200',
    badge: 'bg-slate-100',
    badgeText: 'text-slate-700',
  },
};

const STATUS_STYLES: Record<WorkshopStatus, { bg: string; text: string; label: string }> = {
  'فعال': { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'فعال' },
  'تعمیر': { bg: 'bg-amber-100', text: 'text-amber-700', label: 'در حال تعمیر' },
  'غیرفعال': { bg: 'bg-slate-100', text: 'text-slate-500', label: 'غیرفعال' },
};

const CATEGORIES: WorkshopCategory[] = [
  'مکانیک خودرو و صنایع فلزی',
  'الکتروتکنیک و الکترونیک',
  'تأسیسات و ماشین‌ابزار',
  'صنایع چوب و عمران',
  'سایر',
];

const STATUSES: WorkshopStatus[] = ['فعال', 'تعمیر', 'غیرفعال'];

const WorkshopsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const activeRole = user?.activeRole || user?.role;

  const canEdit = ['admin', 'principal', 'vice_principal'].includes(activeRole || '');
  const canDelete = ['admin', 'principal'].includes(activeRole || '');

  // ============ State — همه داده ============
  const [allWorkshops, setAllWorkshops] = useState<Workshop[]>([]);
  const [fields, setFields] = useState<Field[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // فیلترها (client-side)
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<'' | WorkshopCategory>('');
  const [filterField, setFilterField] = useState('');
  const [filterStatus, setFilterStatus] = useState<'' | WorkshopStatus>('');

  // مودال‌ها
  const [showForm, setShowForm] = useState(false);
  const [editingWorkshop, setEditingWorkshop] = useState<Workshop | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Workshop | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // ============ بارگذاری اولیه (موازی) ============
  const loadAll = async () => {
    try {
      setLoading(true);
      setError(null);

      const [workshopsRes, fieldsRes, locationsRes, teachersRes] = await Promise.all([
        workshopsAPI.getAll(),
        fieldsAPI.getAll(),
        locationsAPI.getAll({ type: 'کارگاه' }),
        teachersAPI.getAll(),
      ]);

      if (workshopsRes.success && Array.isArray(workshopsRes.data)) {
        setAllWorkshops(workshopsRes.data);
      } else {
        setAllWorkshops([]);
      }

      if (fieldsRes.success && Array.isArray(fieldsRes.data)) {
        setFields(fieldsRes.data);
      }

      if (locationsRes.success && Array.isArray(locationsRes.data)) {
        setLocations(locationsRes.data);
      }

      if (teachersRes.success && Array.isArray(teachersRes.data)) {
        setTeachers(teachersRes.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در دریافت اطلاعات');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // ============ فیلترهای Client-side ============
  const filtered = useMemo(() => {
    let result = allWorkshops;

    // جستجو
    if (search.trim()) {
      const q = search.trim();
      result = result.filter(
        (w) =>
          w.name.includes(q) ||
          w.supervisorName?.includes(q) ||
          w.supervisor?.firstName.includes(q) ||
          w.supervisor?.lastName.includes(q) ||
          w.equipment.some((e) => e.includes(q))
      );
    }

    // دسته
    if (filterCategory) {
      result = result.filter((w) => w.category === filterCategory);
    }

    // رشته
    if (filterField) {
      result = result.filter((w) => w.fieldId === filterField);
    }

    // وضعیت
    if (filterStatus) {
      result = result.filter((w) => w.status === filterStatus);
    }

    return result;
  }, [allWorkshops, search, filterCategory, filterField, filterStatus]);

  // ============ Actions ============
  const handleAdd = () => {
    setEditingWorkshop(null);
    setShowForm(true);
  };

  const handleEdit = (workshop: Workshop) => {
    setEditingWorkshop(workshop);
    setShowForm(true);
  };

  const handleFormSuccess = (message: string) => {
    setShowForm(false);
    setEditingWorkshop(null);
    showToast(message, 'success');
    loadAll();
  };

  const handleDeleteClick = (workshop: Workshop) => {
    setDeleteTarget(workshop);
    setDeleteError(null);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const res = await workshopsAPI.delete(deleteTarget.id);
      if (res.success) {
        showToast('کارگاه با موفقیت حذف شد', 'success');
        setDeleteTarget(null);
        loadAll();
      } else {
        setDeleteError(res.message || 'خطا در حذف');
      }
    } catch (err: any) {
      setDeleteError(err.response?.data?.message || 'خطا در حذف کارگاه');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============ Loading UI ============
  if (loading && allWorkshops.length === 0) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-slate-200 rounded w-64 animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 h-72 animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">مدیریت کارگاه‌ها</h2>
          <p className="text-sm text-slate-500">
            مجموع {filtered.length} کارگاه
            {filtered.length !== allWorkshops.length && (
              <span className="text-slate-400"> (از {allWorkshops.length} کارگاه)</span>
            )}
            {allWorkshops.filter((w) => w.status === 'فعال').length > 0 && !filterStatus && !search && !filterCategory && !filterField && (
              <span className="text-emerald-600 mr-2">• {allWorkshops.filter((w) => w.status === 'فعال').length} فعال</span>
            )}
          </p>
        </div>
        {canEdit && (
          <button
            onClick={handleAdd}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-sm"
          >
            <i className="fas fa-plus"></i>
            کارگاه جدید
          </button>
        )}
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-3 flex items-center gap-2">
          <i className="fas fa-exclamation-circle text-red-500"></i>
          <span className="flex-1 text-sm text-red-700">{error}</span>
          <button onClick={loadAll} className="text-xs text-red-600 font-medium hover:text-red-800 underline">تلاش مجدد</button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <i className="fas fa-search absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
            <input
              type="text"
              placeholder="جستجوی نام، سرپرست یا تجهیز..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pr-9 pl-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value as '' | WorkshopCategory)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          >
            <option value="">همه دسته‌ها</option>
            {CATEGORIES.map((c) => (<option key={c} value={c}>{c}</option>))}
          </select>
          <select
            value={filterField}
            onChange={(e) => setFilterField(e.target.value)}
            disabled={fields.length === 0}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="">همه رشته‌ها</option>
            {fields.map((f) => (<option key={f.id} value={f.id}>{f.name}</option>))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as '' | WorkshopStatus)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          >
            <option value="">همه وضعیت‌ها</option>
            {STATUSES.map((s) => (<option key={s} value={s}>{s}</option>))}
          </select>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 && !loading && (
        <div className="bg-white rounded-xl p-12 shadow-sm border border-slate-100 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-tools text-slate-400 text-2xl"></i>
          </div>
          <h3 className="text-base font-bold text-slate-700 mb-2">
            {allWorkshops.length === 0 ? 'هنوز کارگاهی ثبت نشده است' : 'کارگاهی با این فیلتر یافت نشد'}
          </h3>
          <p className="text-sm text-slate-500 mb-4">
            {allWorkshops.length === 0 ? 'اولین کارگاه خود را ایجاد کنید' : 'فیلترها را تغییر دهید یا جستجو را پاک کنید'}
          </p>
          {canEdit && allWorkshops.length === 0 && (
            <button
              onClick={handleAdd}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              <i className="fas fa-plus"></i>
              ایجاد اولین کارگاه
            </button>
          )}
        </div>
      )}

      {/* Cards Grid */}
      {filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((workshop) => {
            const category = workshop.category || 'سایر';
            const style = CATEGORY_STYLES[category] || CATEGORY_STYLES['سایر'];
            const statusStyle = STATUS_STYLES[workshop.status] || STATUS_STYLES['غیرفعال'];

            return (
              <div
                key={workshop.id}
                className={`bg-white rounded-xl shadow-sm border-2 overflow-hidden transition-all hover:shadow-md ${
                  workshop.status === 'فعال' ? style.border : 'border-slate-100'
                }`}
              >
                {/* Header */}
                <div className={`p-4 ${style.headerBg}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${style.iconBg}`}>
                        <i className={`fas ${style.icon} text-white text-sm`}></i>
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-800 text-sm truncate">{workshop.name}</h3>
                        <p className={`text-[11px] ${style.headerText}`}>
                          {workshop.category || 'بدون دسته'}
                        </p>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusStyle.bg} ${statusStyle.text}`}>
                        {statusStyle.label}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div className="p-4 space-y-2">
                  {/* رشته */}
                  {workshop.fieldInfo && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 flex items-center gap-1">
                        <i className="fas fa-graduation-cap text-[10px]"></i>
                        رشته
                      </span>
                      <span className="text-slate-700 text-[11px] truncate">{workshop.fieldInfo.name}</span>
                    </div>
                  )}

                  {/* مکان */}
                  {workshop.location && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 flex items-center gap-1">
                        <i className="fas fa-map-marker-alt text-[10px]"></i>
                        مکان
                      </span>
                      <span className="text-slate-700 text-[11px] truncate">{workshop.location.name}</span>
                    </div>
                  )}

                  {/* سرپرست */}
                  {(workshop.supervisor || workshop.supervisorName) && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 flex items-center gap-1">
                        <i className="fas fa-user-tie text-[10px]"></i>
                        سرپرست
                      </span>
                      <span className="text-slate-700 text-[11px] truncate">
                        {workshop.supervisor
                          ? `${workshop.supervisor.firstName} ${workshop.supervisor.lastName}`
                          : workshop.supervisorName}
                      </span>
                    </div>
                  )}

                  {/* ظرفیت */}
                  {workshop.capacity !== null && workshop.capacity !== undefined && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 flex items-center gap-1">
                        <i className="fas fa-users text-[10px]"></i>
                        ظرفیت
                      </span>
                      <span className="text-slate-700 font-medium text-[11px]">{workshop.capacity} نفر</span>
                    </div>
                  )}

                  {/* تجهیزات */}
                  {workshop.equipment && workshop.equipment.length > 0 && (
                    <div className="pt-2 mt-2 border-t border-slate-100">
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 mb-1">
                        <i className="fas fa-screwdriver-wrench"></i>
                        تجهیزات ({workshop.equipment.length})
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {workshop.equipment.slice(0, 4).map((item) => (
                          <span
                            key={item}
                            className={`px-1.5 py-0.5 rounded text-[10px] ${style.badge} ${style.badgeText}`}
                          >
                            {item}
                          </span>
                        ))}
                        {workshop.equipment.length > 4 && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 text-slate-500">
                            +{workshop.equipment.length - 4}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* آمار */}
                  {workshop.stats && (
                    <div className="pt-2 mt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500 flex items-center gap-1">
                          <i className="fas fa-calendar-alt text-[10px]"></i>
                          برنامه هفتگی
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          workshop.stats.schedules > 0
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}>
                          {workshop.stats.schedules > 0 ? `${workshop.stats.schedules} برنامه` : 'بدون برنامه'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                {(canEdit || canDelete) && (
                  <div className="px-4 py-3 border-t border-slate-100 flex gap-2 justify-end">
                    {canEdit && (
                      <button
                        onClick={() => handleEdit(workshop)}
                        className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-medium flex items-center gap-1 transition-colors"
                      >
                        <i className="fas fa-edit text-[10px]"></i>
                        ویرایش
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => handleDeleteClick(workshop)}
                        className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-medium flex items-center gap-1 transition-colors"
                      >
                        <i className="fas fa-trash text-[10px]"></i>
                        حذف
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <WorkshopFormModal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingWorkshop(null); }}
        onSuccess={handleFormSuccess}
        workshop={editingWorkshop}
        fields={fields}
        locations={locations}
        teachers={teachers}
      />

      <ConfirmDeleteModal
        isOpen={!!deleteTarget}
        title="حذف کارگاه"
        message={deleteTarget ? `آیا از حذف کارگاه «${deleteTarget.name}» مطمئن هستید؟\nاین عمل غیرقابل بازگشت است.` : ''}
        confirmText="حذف کارگاه"
        isLoading={isDeleting}
        errorMessage={deleteError}
        onConfirm={handleDeleteConfirm}
        onCancel={() => { setDeleteTarget(null); setDeleteError(null); }}
      />
    </div>
  );
};

export default WorkshopsPage;