import React, { useEffect, useState, useMemo } from 'react';
import { Campus } from '../types';
import { campusesAPI } from '../api/services';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from './Toast';
import CampusFormModal from './modals/CampusFormModal';
import ConfirmDeleteModal from './modals/ConfirmDeleteModal';

const CampusesPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const activeRole = user?.activeRole || user?.role;

  const canEdit = ['admin', 'principal', 'vice_principal'].includes(activeRole || '');
  const canDelete = ['admin', 'principal'].includes(activeRole || '');

  // ============ State ============
  const [allCampuses, setAllCampuses] = useState<Campus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [filterActiveOnly, setFilterActiveOnly] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingCampus, setEditingCampus] = useState<Campus | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Campus | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // ============ بارگذاری ============
  const loadAll = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await campusesAPI.getAll();
      if (res.success && Array.isArray(res.data)) {
        setAllCampuses(res.data);
      } else {
        setAllCampuses([]);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در دریافت پردیس‌ها');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // ============ فیلتر ============
  const filtered = useMemo(() => {
    let result = allCampuses;
    if (search.trim()) {
      const q = search.trim();
      result = result.filter(
        (c) =>
          c.name.includes(q) ||
          c.code?.includes(q) ||
          c.address.includes(q) ||
          c.description?.includes(q)
      );
    }
    if (filterActiveOnly) {
      result = result.filter((c) => c.isActive);
    }
    return result;
  }, [allCampuses, search, filterActiveOnly]);

  // ============ Actions ============
  const handleAdd = () => {
    setEditingCampus(null);
    setShowForm(true);
  };

  const handleEdit = (campus: Campus) => {
    setEditingCampus(campus);
    setShowForm(true);
  };

  const handleFormSuccess = (message: string) => {
    setShowForm(false);
    setEditingCampus(null);
    showToast(message, 'success');
    loadAll();
  };

  const handleDeleteClick = (campus: Campus) => {
    setDeleteTarget(campus);
    setDeleteError(null);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const res = await campusesAPI.delete(deleteTarget.id);
      if (res.success) {
        showToast('پردیس با موفقیت حذف شد', 'success');
        setDeleteTarget(null);
        loadAll();
      } else {
        setDeleteError(res.message || 'خطا در حذف');
      }
    } catch (err: any) {
      setDeleteError(err.response?.data?.message || 'خطا در حذف پردیس');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============ Loading ============
  if (loading && allCampuses.length === 0) {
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
          <h2 className="text-xl font-bold text-slate-800">مدیریت پردیس‌ها</h2>
          <p className="text-sm text-slate-500">
            مجموع {filtered.length} پردیس
            {filtered.length !== allCampuses.length && (
              <span className="text-slate-400"> (از {allCampuses.length} پردیس)</span>
            )}
            {allCampuses.filter((c) => c.isActive).length > 0 && !filterActiveOnly && !search && (
              <span className="text-emerald-600 mr-2">
                • {allCampuses.filter((c) => c.isActive).length} فعال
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
            پردیس جدید
          </button>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-3 flex items-center gap-2">
          <i className="fas fa-exclamation-circle text-red-500"></i>
          <span className="flex-1 text-sm text-red-700">{error}</span>
          <button onClick={loadAll} className="text-xs text-red-600 font-medium hover:text-red-800 underline">
            تلاش مجدد
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <i className="fas fa-search absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
            <input
              type="text"
              placeholder="جستجوی نام، کد یا آدرس..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pr-9 pl-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>
          <label className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors">
            <input
              type="checkbox"
              checked={filterActiveOnly}
              onChange={(e) => setFilterActiveOnly(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
            />
            <span className="text-sm text-slate-700">فقط پردیس‌های فعال</span>
          </label>
        </div>
      </div>

      {/* Empty */}
      {filtered.length === 0 && !loading && (
        <div className="bg-white rounded-xl p-12 shadow-sm border border-slate-100 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-map-marked-alt text-slate-400 text-2xl"></i>
          </div>
          <h3 className="text-base font-bold text-slate-700 mb-2">
            {allCampuses.length === 0 ? 'هنوز پردیسی ثبت نشده است' : 'پردیسی با این فیلتر یافت نشد'}
          </h3>
          <p className="text-sm text-slate-500 mb-4">
            {allCampuses.length === 0
              ? 'اولین پردیس خود را ایجاد کنید'
              : 'فیلترها را تغییر دهید یا جستجو را پاک کنید'}
          </p>
          {canEdit && allCampuses.length === 0 && (
            <button
              onClick={handleAdd}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              <i className="fas fa-plus"></i>
              ایجاد اولین پردیس
            </button>
          )}
        </div>
      )}

      {/* Cards */}
      {filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((campus) => (
            <div
              key={campus.id}
              className={`bg-white rounded-xl shadow-sm border-2 overflow-hidden transition-all hover:shadow-md ${
                campus.isActive ? 'border-purple-200' : 'border-slate-100'
              }`}
            >
              {/* Header */}
              <div className={`p-4 ${campus.isActive ? 'bg-purple-50' : 'bg-slate-50'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      campus.isActive ? 'bg-purple-500' : 'bg-slate-400'
                    }`}>
                      <i className="fas fa-map-marked-alt text-white text-sm"></i>
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-slate-800 text-sm truncate">{campus.name}</h3>
                      <p className={`text-[11px] ${campus.isActive ? 'text-purple-700' : 'text-slate-500'}`}>
                        {campus.code || 'بدون کد'}
                      </p>
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    {campus.isActive ? (
                      <span className="flex items-center gap-1 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                        فعال
                      </span>
                    ) : (
                      <span className="bg-slate-400 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        غیرفعال
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="p-4 space-y-2">
                <div className="flex items-start gap-2 text-xs">
                  <i className="fas fa-map-marker-alt text-slate-400 text-[10px] mt-1 flex-shrink-0"></i>
                  <p className="text-slate-600 leading-relaxed line-clamp-2">{campus.address}</p>
                </div>

                {campus.description && campus.description.trim() && (
                  <div className="pt-2 mt-2 border-t border-slate-100">
                    <div className="flex items-start gap-2">
                      <i className="fas fa-align-right text-slate-400 text-[10px] mt-1 flex-shrink-0"></i>
                      <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-2">
                        {campus.description}
                      </p>
                    </div>
                  </div>
                )}

                {campus.stats && (
                  <div className="pt-2 mt-2 border-t border-slate-100 grid grid-cols-2 gap-1">
                    <div className="text-center bg-purple-50 rounded py-1">
                      <p className="text-base font-bold text-slate-700">{campus.stats.buildings}</p>
                      <p className="text-[10px] text-slate-500">ساختمان</p>
                    </div>
                    <div className="text-center bg-purple-50 rounded py-1">
                      <p className="text-base font-bold text-slate-700">{campus.stats.locations}</p>
                      <p className="text-[10px] text-slate-500">فضا</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              {(canEdit || canDelete) && (
                <div className="px-4 py-3 border-t border-slate-100 flex gap-2 justify-end">
                  {canEdit && (
                    <button
                      onClick={() => handleEdit(campus)}
                      className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-medium flex items-center gap-1 transition-colors"
                    >
                      <i className="fas fa-edit text-[10px]"></i>
                      ویرایش
                    </button>
                  )}
                  {canDelete && (
                    <button
                      onClick={() => handleDeleteClick(campus)}
                      className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-medium flex items-center gap-1 transition-colors"
                    >
                      <i className="fas fa-trash text-[10px]"></i>
                      حذف
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <CampusFormModal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingCampus(null);
        }}
        onSuccess={handleFormSuccess}
        campus={editingCampus}
      />

      <ConfirmDeleteModal
        isOpen={!!deleteTarget}
        title="حذف پردیس"
        message={
          deleteTarget
            ? `آیا از حذف پردیس «${deleteTarget.name}» مطمئن هستید؟\nاین عمل غیرقابل بازگشت است.`
            : ''
        }
        confirmText="حذف پردیس"
        isLoading={isDeleting}
        errorMessage={deleteError}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setDeleteTarget(null);
          setDeleteError(null);
        }}
      />
    </div>
  );
};

export default CampusesPage;