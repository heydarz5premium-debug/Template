import React, { useEffect, useState, useMemo } from 'react';
import { Building, BuildingType, Campus } from '../types';
import { buildingsAPI, campusesAPI } from '../api/services';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from './Toast';
import BuildingFormModal from './modals/BuildingFormModal';
import ConfirmDeleteModal from './modals/ConfirmDeleteModal';

// ============ رنگ‌بندی بر اساس نوع ساختمان ============
const TYPE_STYLES: Record<BuildingType, {
  iconBg: string;
  headerBg: string;
  headerText: string;
  icon: string;
  badge: string;
  badgeText: string;
  border: string;
}> = {
  'آموزشی': {
    iconBg: 'bg-blue-500', headerBg: 'bg-blue-50', headerText: 'text-blue-700',
    icon: 'fa-chalkboard-teacher', badge: 'bg-blue-100', badgeText: 'text-blue-700',
    border: 'border-blue-200',
  },
  'کارگاهی': {
    iconBg: 'bg-orange-500', headerBg: 'bg-orange-50', headerText: 'text-orange-700',
    icon: 'fa-tools', badge: 'bg-orange-100', badgeText: 'text-orange-700',
    border: 'border-orange-200',
  },
  'اداری': {
    iconBg: 'bg-slate-500', headerBg: 'bg-slate-50', headerText: 'text-slate-700',
    icon: 'fa-briefcase', badge: 'bg-slate-100', badgeText: 'text-slate-700',
    border: 'border-slate-300',
  },
  'عمومی': {
    iconBg: 'bg-emerald-500', headerBg: 'bg-emerald-50', headerText: 'text-emerald-700',
    icon: 'fa-users', badge: 'bg-emerald-100', badgeText: 'text-emerald-700',
    border: 'border-emerald-200',
  },
  'ورزشی': {
    iconBg: 'bg-red-500', headerBg: 'bg-red-50', headerText: 'text-red-700',
    icon: 'fa-dumbbell', badge: 'bg-red-100', badgeText: 'text-red-700',
    border: 'border-red-200',
  },
  'خدماتی': {
    iconBg: 'bg-amber-500', headerBg: 'bg-amber-50', headerText: 'text-amber-700',
    icon: 'fa-cogs', badge: 'bg-amber-100', badgeText: 'text-amber-700',
    border: 'border-amber-200',
  },
  'سایر': {
    iconBg: 'bg-purple-500', headerBg: 'bg-purple-50', headerText: 'text-purple-700',
    icon: 'fa-building', badge: 'bg-purple-100', badgeText: 'text-purple-700',
    border: 'border-purple-200',
  },
};

const BUILDING_TYPES: BuildingType[] = [
  'آموزشی', 'کارگاهی', 'اداری', 'عمومی', 'ورزشی', 'خدماتی', 'سایر',
];

const BuildingsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const activeRole = user?.activeRole || user?.role;

  const canEdit = ['admin', 'principal', 'vice_principal'].includes(activeRole || '');
  const canDelete = ['admin', 'principal'].includes(activeRole || '');

  // ============ State ============
  const [allBuildings, setAllBuildings] = useState<Building[]>([]);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [filterCampus, setFilterCampus] = useState('');
  const [filterType, setFilterType] = useState<'' | BuildingType>('');
  const [filterActiveOnly, setFilterActiveOnly] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingBuilding, setEditingBuilding] = useState<Building | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Building | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // ============ بارگذاری ============
  const loadAll = async () => {
    try {
      setLoading(true);
      setError(null);
      const [buildingsRes, campusesRes] = await Promise.all([
        buildingsAPI.getAll(),
        campusesAPI.getAll(),
      ]);
      if (buildingsRes.success && Array.isArray(buildingsRes.data)) {
        setAllBuildings(buildingsRes.data);
      } else {
        setAllBuildings([]);
      }
      if (campusesRes.success && Array.isArray(campusesRes.data)) {
        setCampuses(campusesRes.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در دریافت ساختمان‌ها');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // ============ فیلتر ============
  const filtered = useMemo(() => {
    let result = allBuildings;

    if (search.trim()) {
      const q = search.trim();
      result = result.filter(
        (b) =>
          b.name.includes(q) ||
          b.code?.includes(q) ||
          b.description?.includes(q) ||
          b.campus?.name.includes(q)
      );
    }

    if (filterCampus) {
      result = result.filter((b) => b.campusId === filterCampus);
    }

    if (filterType) {
      result = result.filter((b) => b.type === filterType);
    }

    if (filterActiveOnly) {
      result = result.filter((b) => b.isActive);
    }

    return result;
  }, [allBuildings, search, filterCampus, filterType, filterActiveOnly]);

  // ============ Actions ============
  const handleAdd = () => {
    setEditingBuilding(null);
    setShowForm(true);
  };

  const handleEdit = (building: Building) => {
    setEditingBuilding(building);
    setShowForm(true);
  };

  const handleFormSuccess = (message: string) => {
    setShowForm(false);
    setEditingBuilding(null);
    showToast(message, 'success');
    loadAll();
  };

  const handleDeleteClick = (building: Building) => {
    setDeleteTarget(building);
    setDeleteError(null);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const res = await buildingsAPI.delete(deleteTarget.id);
      if (res.success) {
        showToast('ساختمان با موفقیت حذف شد', 'success');
        setDeleteTarget(null);
        loadAll();
      } else {
        setDeleteError(res.message || 'خطا در حذف');
      }
    } catch (err: any) {
      setDeleteError(err.response?.data?.message || 'خطا در حذف ساختمان');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============ Loading ============
  if (loading && allBuildings.length === 0) {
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
          <h2 className="text-xl font-bold text-slate-800">مدیریت ساختمان‌ها</h2>
          <p className="text-sm text-slate-500">
            مجموع {filtered.length} ساختمان
            {filtered.length !== allBuildings.length && (
              <span className="text-slate-400"> (از {allBuildings.length} ساختمان)</span>
            )}
            {allBuildings.filter((b) => b.isActive).length > 0 && !filterActiveOnly && !search && !filterCampus && !filterType && (
              <span className="text-emerald-600 mr-2">
                • {allBuildings.filter((b) => b.isActive).length} فعال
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
            ساختمان جدید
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <i className="fas fa-search absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
            <input
              type="text"
              placeholder="جستجوی نام، کد یا پردیس..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pr-9 pl-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>
          <select
            value={filterCampus}
            onChange={(e) => setFilterCampus(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          >
            <option value="">همه پردیس‌ها</option>
            {campuses.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as '' | BuildingType)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          >
            <option value="">همه انواع</option>
            {BUILDING_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <label className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors">
            <input
              type="checkbox"
              checked={filterActiveOnly}
              onChange={(e) => setFilterActiveOnly(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
            />
            <span className="text-sm text-slate-700">فقط فعال</span>
          </label>
        </div>
      </div>

      {/* Empty */}
      {filtered.length === 0 && !loading && (
        <div className="bg-white rounded-xl p-12 shadow-sm border border-slate-100 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-building text-slate-400 text-2xl"></i>
          </div>
          <h3 className="text-base font-bold text-slate-700 mb-2">
            {allBuildings.length === 0 ? 'هنوز ساختمانی ثبت نشده است' : 'ساختمانی با این فیلتر یافت نشد'}
          </h3>
          <p className="text-sm text-slate-500 mb-4">
            {allBuildings.length === 0
              ? 'اولین ساختمان خود را ایجاد کنید'
              : 'فیلترها را تغییر دهید یا جستجو را پاک کنید'}
          </p>
          {canEdit && allBuildings.length === 0 && campuses.length > 0 && (
            <button
              onClick={handleAdd}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              <i className="fas fa-plus"></i>
              ایجاد اولین ساختمان
            </button>
          )}
          {campuses.length === 0 && (
            <p className="text-xs text-amber-600 mt-2">
              ⚠️ ابتدا یک پردیس بسازید
            </p>
          )}
        </div>
      )}

      {/* Cards */}
      {filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((building) => {
            const style = TYPE_STYLES[building.type] || TYPE_STYLES['سایر'];
            const isEffectivelyActive = building.effectiveIsActive !== false;

            return (
              <div
                key={building.id}
                className={`bg-white rounded-xl shadow-sm border-2 overflow-hidden transition-all hover:shadow-md ${
                  building.isActive ? style.border : 'border-slate-100'
                }`}
              >
                {/* Header */}
                <div className={`p-4 ${building.isActive ? style.headerBg : 'bg-slate-50'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        building.isActive ? style.iconBg : 'bg-slate-400'
                      }`}>
                        <i className={`fas ${style.icon} text-white text-sm`}></i>
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-800 text-sm truncate">{building.name}</h3>
                        <p className={`text-[11px] ${building.isActive ? style.headerText : 'text-slate-500'}`}>
                          {building.type}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      {building.isActive ? (
                        <span className="flex items-center gap-1 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                          فعال
                        </span>
                      ) : (
                        <span className="bg-slate-400 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          غیرفعال
                        </span>
                      )}
                      {!isEffectivelyActive && building.isActive && (
                        <span
                          className="bg-amber-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                          title="پردیس والد غیرفعال است"
                        >
                          <i className="fas fa-exclamation-triangle text-[8px]"></i>
                          پردیس غیرفعال
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-1">
                      <i className="fas fa-map-marker-alt text-[10px]"></i>
                      پردیس
                    </span>
                    <span className="text-slate-700 text-[11px] truncate max-w-[120px]">
                      {building.campus?.name || '—'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-1">
                      <i className="fas fa-tag text-[10px]"></i>
                      کد
                    </span>
                    <span className="font-mono text-slate-700">{building.code || '—'}</span>
                  </div>

                  {building.description && building.description.trim() && (
                    <div className="pt-2 mt-2 border-t border-slate-100">
                      <div className="flex items-start gap-2">
                        <i className="fas fa-align-right text-slate-400 text-[10px] mt-1 flex-shrink-0"></i>
                        <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-2">
                          {building.description}
                        </p>
                      </div>
                    </div>
                  )}

                  {building.stats && (
                    <div className="pt-2 mt-2 border-t border-slate-100 grid grid-cols-2 gap-1">
                      <div className="text-center bg-slate-50 rounded py-1">
                        <p className="text-base font-bold text-slate-700">{building.stats.floors}</p>
                        <p className="text-[10px] text-slate-500">طبقه</p>
                      </div>
                      <div className="text-center bg-slate-50 rounded py-1">
                        <p className="text-base font-bold text-slate-700">{building.stats.locations}</p>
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
                        onClick={() => handleEdit(building)}
                        className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-medium flex items-center gap-1 transition-colors"
                      >
                        <i className="fas fa-edit text-[10px]"></i>
                        ویرایش
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => handleDeleteClick(building)}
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
      <BuildingFormModal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingBuilding(null);
        }}
        onSuccess={handleFormSuccess}
        building={editingBuilding}
      />

      <ConfirmDeleteModal
        isOpen={!!deleteTarget}
        title="حذف ساختمان"
        message={
          deleteTarget
            ? `آیا از حذف ساختمان «${deleteTarget.name}» مطمئن هستید؟\nاین عمل غیرقابل بازگشت است.`
            : ''
        }
        confirmText="حذف ساختمان"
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

export default BuildingsPage;