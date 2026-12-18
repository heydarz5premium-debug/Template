import React, { useEffect, useState, useMemo } from 'react';
import { Floor, Building } from '../types';
import { floorsAPI, buildingsAPI } from '../api/services';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from './Toast';
import FloorFormModal from './modals/FloorFormModal';
import ConfirmDeleteModal from './modals/ConfirmDeleteModal';

// ============ Helper: نمایش شماره طبقه ============
function formatFloorNumber(num: number): { label: string; icon: string; color: string } {
  if (num === 0) return { label: 'همکف', icon: 'fa-arrow-down', color: 'bg-slate-500' };
  if (num > 0) return { label: `${num}`, icon: 'fa-arrow-up', color: 'bg-amber-600' };
  return { label: `${Math.abs(num)}-`, icon: 'fa-arrow-down', color: 'bg-rose-600' };
}

const FloorsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const activeRole = user?.activeRole || user?.role;

  const canEdit = ['admin', 'principal', 'vice_principal'].includes(activeRole || '');
  const canDelete = ['admin', 'principal'].includes(activeRole || '');

  // ============ State ============
  const [allFloors, setAllFloors] = useState<Floor[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [filterBuilding, setFilterBuilding] = useState('');
  const [filterActiveOnly, setFilterActiveOnly] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingFloor, setEditingFloor] = useState<Floor | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Floor | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // ============ بارگذاری ============
  const loadAll = async () => {
    try {
      setLoading(true);
      setError(null);
      const [floorsRes, buildingsRes] = await Promise.all([
        floorsAPI.getAll(),
        buildingsAPI.getAll(),
      ]);
      if (floorsRes.success && Array.isArray(floorsRes.data)) {
        setAllFloors(floorsRes.data);
      } else {
        setAllFloors([]);
      }
      if (buildingsRes.success && Array.isArray(buildingsRes.data)) {
        setBuildings(buildingsRes.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در دریافت طبقات');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // ============ فیلتر ============
  const filtered = useMemo(() => {
    let result = allFloors;

    if (search.trim()) {
      const q = search.trim();
      result = result.filter(
        (f) =>
          f.name.includes(q) ||
          f.description?.includes(q) ||
          f.building?.name.includes(q)
      );
    }

    if (filterBuilding) {
      result = result.filter((f) => f.buildingId === filterBuilding);
    }

    if (filterActiveOnly) {
      result = result.filter((f) => f.isActive);
    }

    return result;
  }, [allFloors, search, filterBuilding, filterActiveOnly]);

  // ============ Actions ============
  const handleAdd = () => {
    setEditingFloor(null);
    setShowForm(true);
  };

  const handleEdit = (floor: Floor) => {
    setEditingFloor(floor);
    setShowForm(true);
  };

  const handleFormSuccess = (message: string) => {
    setShowForm(false);
    setEditingFloor(null);
    showToast(message, 'success');
    loadAll();
  };

  const handleDeleteClick = (floor: Floor) => {
    setDeleteTarget(floor);
    setDeleteError(null);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const res = await floorsAPI.delete(deleteTarget.id);
      if (res.success) {
        showToast('طبقه با موفقیت حذف شد', 'success');
        setDeleteTarget(null);
        loadAll();
      } else {
        setDeleteError(res.message || 'خطا در حذف');
      }
    } catch (err: any) {
      setDeleteError(err.response?.data?.message || 'خطا در حذف طبقه');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============ Loading ============
  if (loading && allFloors.length === 0) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-slate-200 rounded w-64 animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 h-48 animate-pulse"></div>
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
          <h2 className="text-xl font-bold text-slate-800">مدیریت طبقات</h2>
          <p className="text-sm text-slate-500">
            مجموع {filtered.length} طبقه
            {filtered.length !== allFloors.length && (
              <span className="text-slate-400"> (از {allFloors.length} طبقه)</span>
            )}
            {allFloors.filter((f) => f.isActive).length > 0 && !filterActiveOnly && !search && !filterBuilding && (
              <span className="text-emerald-600 mr-2">
                • {allFloors.filter((f) => f.isActive).length} فعال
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
            طبقه جدید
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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <i className="fas fa-search absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
            <input
              type="text"
              placeholder="جستجوی نام طبقه یا ساختمان..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pr-9 pl-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>
          <select
            value={filterBuilding}
            onChange={(e) => setFilterBuilding(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          >
            <option value="">همه ساختمان‌ها</option>
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <label className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors">
            <input
              type="checkbox"
              checked={filterActiveOnly}
              onChange={(e) => setFilterActiveOnly(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
            />
            <span className="text-sm text-slate-700">فقط طبقات فعال</span>
          </label>
        </div>
      </div>

      {/* Empty */}
      {filtered.length === 0 && !loading && (
        <div className="bg-white rounded-xl p-12 shadow-sm border border-slate-100 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-layer-group text-slate-400 text-2xl"></i>
          </div>
          <h3 className="text-base font-bold text-slate-700 mb-2">
            {allFloors.length === 0 ? 'هنوز طبقه‌ای ثبت نشده است' : 'طبقه‌ای با این فیلتر یافت نشد'}
          </h3>
          <p className="text-sm text-slate-500 mb-4">
            {allFloors.length === 0
              ? 'اولین طبقه خود را ایجاد کنید'
              : 'فیلترها را تغییر دهید یا جستجو را پاک کنید'}
          </p>
          {canEdit && allFloors.length === 0 && buildings.length > 0 && (
            <button
              onClick={handleAdd}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              <i className="fas fa-plus"></i>
              ایجاد اولین طبقه
            </button>
          )}
          {buildings.length === 0 && (
            <p className="text-xs text-amber-600 mt-2">
              ⚠️ ابتدا یک ساختمان بسازید
            </p>
          )}
        </div>
      )}

      {/* Cards */}
      {filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((floor) => {
            const numStyle = formatFloorNumber(floor.floorNumber);
            return (
              <div
                key={floor.id}
                className={`bg-white rounded-xl shadow-sm border-2 overflow-hidden transition-all hover:shadow-md ${
                  floor.isActive ? 'border-amber-200' : 'border-slate-100'
                }`}
              >
                {/* Header */}
                <div className={`p-4 ${floor.isActive ? 'bg-amber-50' : 'bg-slate-50'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        floor.isActive ? 'bg-amber-700' : 'bg-slate-400'
                      }`}>
                        <i className="fas fa-layer-group text-white text-sm"></i>
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-800 text-sm truncate">{floor.name}</h3>
                        <p className={`text-[11px] ${floor.isActive ? 'text-amber-800' : 'text-slate-500'}`}>
                          {floor.building?.name || '—'}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      {floor.isActive ? (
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
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-1">
                      <i className="fas fa-hashtag text-[10px]"></i>
                      شماره طبقه
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold text-white ${numStyle.color}`}>
                      {numStyle.label}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-1">
                      <i className="fas fa-sort-numeric-down text-[10px]"></i>
                      ترتیب نمایش
                    </span>
                    <span className="font-mono text-slate-700">{floor.sortOrder}</span>
                  </div>

                  {floor.description && floor.description.trim() && (
                    <div className="pt-2 mt-2 border-t border-slate-100">
                      <div className="flex items-start gap-2">
                        <i className="fas fa-align-right text-slate-400 text-[10px] mt-1 flex-shrink-0"></i>
                        <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-2">
                          {floor.description}
                        </p>
                      </div>
                    </div>
                  )}

                  {floor.stats && (
                    <div className="pt-2 mt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500 flex items-center gap-1">
                          <i className="fas fa-door-open text-[10px]"></i>
                          فضاها
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          floor.stats.locations > 0
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-500'
                        }`}>
                          {floor.stats.locations > 0 ? `${floor.stats.locations} فضا` : 'بدون فضا'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer */}
                {(canEdit || canDelete) && (
                  <div className="px-4 py-3 border-t border-slate-100 flex gap-2 justify-end">
                    {canEdit && (
                      <button
                        onClick={() => handleEdit(floor)}
                        className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-medium flex items-center gap-1 transition-colors"
                      >
                        <i className="fas fa-edit text-[10px]"></i>
                        ویرایش
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => handleDeleteClick(floor)}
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
      <FloorFormModal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingFloor(null);
        }}
        onSuccess={handleFormSuccess}
        floor={editingFloor}
        defaultBuildingId={filterBuilding || undefined}
      />

      <ConfirmDeleteModal
        isOpen={!!deleteTarget}
        title="حذف طبقه"
        message={
          deleteTarget
            ? `آیا از حذف طبقه «${deleteTarget.name}» مطمئن هستید؟\nاین عمل غیرقابل بازگشت است.`
            : ''
        }
        confirmText="حذف طبقه"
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

export default FloorsPage;