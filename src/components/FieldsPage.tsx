import React, { useEffect, useState, useMemo } from 'react';
import { Field, FieldBranch } from '../types';
import { fieldsAPI } from '../api/services';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from './Toast';
import FieldFormModal from './modals/FieldFormModal';
import ConfirmDeleteModal from './modals/ConfirmDeleteModal';

const BRANCH_STYLES: Record<FieldBranch, {
  iconBg: string; headerBg: string; headerText: string; icon: string;
  badge: string; badgeText: string; border: string;
}> = {
  صنعت: { iconBg: 'bg-blue-500', headerBg: 'bg-blue-50', headerText: 'text-blue-700', icon: 'fa-industry', badge: 'bg-blue-100', badgeText: 'text-blue-700', border: 'border-blue-200' },
  خدمات: { iconBg: 'bg-emerald-500', headerBg: 'bg-emerald-50', headerText: 'text-emerald-700', icon: 'fa-concierge-bell', badge: 'bg-emerald-100', badgeText: 'text-emerald-700', border: 'border-emerald-200' },
  کشاورزی: { iconBg: 'bg-amber-500', headerBg: 'bg-amber-50', headerText: 'text-amber-700', icon: 'fa-seedling', badge: 'bg-amber-100', badgeText: 'text-amber-700', border: 'border-amber-200' },
  هنر: { iconBg: 'bg-purple-500', headerBg: 'bg-purple-50', headerText: 'text-purple-700', icon: 'fa-palette', badge: 'bg-purple-100', badgeText: 'text-purple-700', border: 'border-purple-200' },
};

const BRANCHES: FieldBranch[] = ['صنعت', 'خدمات', 'کشاورزی', 'هنر'];

const FieldsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const activeRole = user?.activeRole || user?.role;

  const canEdit = ['admin', 'principal', 'vice_principal'].includes(activeRole || '');
  const canDelete = ['admin', 'principal'].includes(activeRole || '');

  // ============ State — همه داده ============
  const [allFields, setAllFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // فیلترها (client-side)
  const [search, setSearch] = useState('');
  const [filterBranch, setFilterBranch] = useState<'' | FieldBranch>('');
  const [filterGroup, setFilterGroup] = useState('');
  const [filterActiveOnly, setFilterActiveOnly] = useState(false);

  // مودال‌ها
  const [showForm, setShowForm] = useState(false);
  const [editingField, setEditingField] = useState<Field | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Field | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // ============ بارگذاری اولیه ============
  const loadAll = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fieldsAPI.getAll();
      if (res.success && Array.isArray(res.data)) {
        setAllFields(res.data);
      } else {
        setAllFields([]);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در دریافت رشته‌ها');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // ============ گروه‌های یکتا (بر اساس branch) ============
  const availableGroups = useMemo(() => {
    const filtered = filterBranch
      ? allFields.filter((f) => f.branch === filterBranch)
      : allFields;
    const groups = new Set<string>();
    filtered.forEach((f) => {
      if (f.group) groups.add(f.group);
    });
    return Array.from(groups).sort();
  }, [allFields, filterBranch]);

  // اگر filterGroup بعد از تغییر branch دیگر وجود ندارد، پاک شود
  useEffect(() => {
    if (filterGroup && !availableGroups.includes(filterGroup)) {
      setFilterGroup('');
    }
  }, [availableGroups, filterGroup]);

  // ============ فیلترهای Client-side ============
  const filtered = useMemo(() => {
    let result = allFields;

    if (search.trim()) {
      const q = search.trim();
      result = result.filter(
        (f) =>
          f.name.includes(q) ||
          f.code?.includes(q) ||
          f.group.includes(q) ||
          f.description?.includes(q)
      );
    }

    if (filterBranch) {
      result = result.filter((f) => f.branch === filterBranch);
    }

    if (filterGroup) {
      result = result.filter((f) => f.group === filterGroup);
    }

    if (filterActiveOnly) {
      result = result.filter((f) => f.isActive);
    }

    return result;
  }, [allFields, search, filterBranch, filterGroup, filterActiveOnly]);

  // ============ Actions ============
  const handleAdd = () => {
    setEditingField(null);
    setShowForm(true);
  };

  const handleEdit = (field: Field) => {
    setEditingField(field);
    setShowForm(true);
  };

  const handleFormSuccess = (message: string) => {
    setShowForm(false);
    setEditingField(null);
    showToast(message, 'success');
    loadAll();
  };

  const handleDeleteClick = (field: Field) => {
    setDeleteTarget(field);
    setDeleteError(null);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const res = await fieldsAPI.delete(deleteTarget.id);
      if (res.success) {
        showToast('رشته با موفقیت حذف شد', 'success');
        setDeleteTarget(null);
        loadAll();
      } else {
        setDeleteError(res.message || 'خطا در حذف');
      }
    } catch (err: any) {
      setDeleteError(err.response?.data?.message || 'خطا در حذف رشته');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============ Loading UI ============
  if (loading && allFields.length === 0) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-slate-200 rounded w-64 animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 h-60 animate-pulse"></div>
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
          <h2 className="text-xl font-bold text-slate-800">مدیریت رشته‌های تحصیلی</h2>
          <p className="text-sm text-slate-500">
            مجموع {filtered.length} رشته
            {filtered.length !== allFields.length && (
              <span className="text-slate-400"> (از {allFields.length} رشته)</span>
            )}
            {allFields.filter((f) => f.isActive).length > 0 && !filterActiveOnly && !search && !filterBranch && !filterGroup && (
              <span className="text-emerald-600 mr-2">
                • {allFields.filter((f) => f.isActive).length} فعال
              </span>
            )}
          </p>
        </div>
        {canEdit && (
          <button
            onClick={handleAdd}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-sm"
          >
            <i className="fas fa-plus"></i>
            رشته جدید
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
              placeholder="جستجوی نام، کد یا گروه..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pr-9 pl-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>
          <select
            value={filterBranch}
            onChange={(e) => setFilterBranch(e.target.value as '' | FieldBranch)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          >
            <option value="">همه شاخه‌ها</option>
            {BRANCHES.map((b) => (<option key={b} value={b}>{b}</option>))}
          </select>
          <select
            value={filterGroup}
            onChange={(e) => setFilterGroup(e.target.value)}
            disabled={availableGroups.length === 0}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="">همه گروه‌ها</option>
            {availableGroups.map((g) => (<option key={g} value={g}>{g}</option>))}
          </select>
          <label className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors">
            <input
              type="checkbox"
              checked={filterActiveOnly}
              onChange={(e) => setFilterActiveOnly(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
            />
            <span className="text-sm text-slate-700">فقط رشته‌های فعال</span>
          </label>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 && !loading && (
        <div className="bg-white rounded-xl p-12 shadow-sm border border-slate-100 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-graduation-cap text-slate-400 text-2xl"></i>
          </div>
          <h3 className="text-base font-bold text-slate-700 mb-2">
            {allFields.length === 0 ? 'هنوز رشته‌ای ثبت نشده است' : 'رشته‌ای با این فیلتر یافت نشد'}
          </h3>
          <p className="text-sm text-slate-500 mb-4">
            {allFields.length === 0
              ? 'اولین رشته تحصیلی خود را ایجاد کنید'
              : 'فیلترها را تغییر دهید یا جستجو را پاک کنید'}
          </p>
          {canEdit && allFields.length === 0 && (
            <button
              onClick={handleAdd}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              <i className="fas fa-plus"></i>
              ایجاد اولین رشته
            </button>
          )}
        </div>
      )}

      {/* Cards Grid */}
      {filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((field) => {
            const style = BRANCH_STYLES[field.branch] || BRANCH_STYLES['صنعت'];
            return (
              <div
                key={field.id}
                className={`bg-white rounded-xl shadow-sm border-2 overflow-hidden transition-all hover:shadow-md ${
                  field.isActive ? style.border : 'border-slate-100'
                }`}
              >
                <div className={`p-4 ${style.headerBg}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${style.iconBg}`}>
                        <i className={`fas ${style.icon} text-white text-sm`}></i>
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-800 text-sm truncate">{field.name}</h3>
                        <p className={`text-[11px] ${style.headerText}`}>{field.branch}</p>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      {field.isActive ? (
                        <span className="flex items-center gap-1 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 bg-white rounded-full"></span>فعال
                        </span>
                      ) : (
                        <span className="bg-slate-400 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">غیرفعال</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-1"><i className="fas fa-tag text-[10px]"></i>کد</span>
                    <span className="font-mono text-slate-700">{field.code || '—'}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-1"><i className="fas fa-layer-group text-[10px]"></i>گروه</span>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${style.badge} ${style.badgeText}`}>{field.group}</span>
                  </div>
                  {field.description && field.description.trim() && (
                    <div className="pt-2 mt-2 border-t border-slate-100">
                      <div className="flex items-start gap-2">
                        <i className="fas fa-align-right text-slate-400 text-[10px] mt-1 flex-shrink-0"></i>
                        <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-2">{field.description}</p>
                      </div>
                    </div>
                  )}
                  {field.stats && (
                    <div className="pt-2 mt-2 border-t border-slate-100 grid grid-cols-3 gap-1">
                      <div className="text-center">
                        <p className="text-base font-bold text-slate-700">{field.stats.students}</p>
                        <p className="text-[10px] text-slate-500">دانش‌آموز</p>
                      </div>
                      <div className="text-center">
                        <p className="text-base font-bold text-slate-700">{field.stats.courses}</p>
                        <p className="text-[10px] text-slate-500">درس</p>
                      </div>
                      <div className="text-center">
                        <p className="text-base font-bold text-slate-700">{field.stats.schedules}</p>
                        <p className="text-[10px] text-slate-500">برنامه</p>
                      </div>
                    </div>
                  )}
                  {field.stats && (field.stats.workshops > 0 || field.stats.representatives > 0) && (
                    <div className="grid grid-cols-2 gap-1">
                      <div className="text-center bg-slate-50 rounded py-1">
                        <p className="text-sm font-bold text-slate-700">{field.stats.workshops}</p>
                        <p className="text-[9px] text-slate-500">کارگاه</p>
                      </div>
                      <div className="text-center bg-slate-50 rounded py-1">
                        <p className="text-sm font-bold text-slate-700">{field.stats.representatives}</p>
                        <p className="text-[9px] text-slate-500">نماینده</p>
                      </div>
                    </div>
                  )}
                </div>
                {(canEdit || canDelete) && (
                  <div className="px-4 py-3 border-t border-slate-100 flex gap-2 justify-end">
                    {canEdit && (
                      <button onClick={() => handleEdit(field)} className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-medium flex items-center gap-1 transition-colors">
                        <i className="fas fa-edit text-[10px]"></i>ویرایش
                      </button>
                    )}
                    {canDelete && (
                      <button onClick={() => handleDeleteClick(field)} className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-medium flex items-center gap-1 transition-colors">
                        <i className="fas fa-trash text-[10px]"></i>حذف
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <FieldFormModal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingField(null); }}
        onSuccess={handleFormSuccess}
        field={editingField}
      />

      <ConfirmDeleteModal
        isOpen={!!deleteTarget}
        title="حذف رشته"
        message={deleteTarget ? `آیا از حذف رشته «${deleteTarget.name}» مطمئن هستید؟\nاین عمل غیرقابل بازگشت است.` : ''}
        confirmText="حذف رشته"
        isLoading={isDeleting}
        errorMessage={deleteError}
        onConfirm={handleDeleteConfirm}
        onCancel={() => { setDeleteTarget(null); setDeleteError(null); }}
      />
    </div>
  );
};

export default FieldsPage;