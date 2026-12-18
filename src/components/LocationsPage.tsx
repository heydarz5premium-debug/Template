import React, { useEffect, useState, useMemo } from 'react';
import {
  Location, LocationType, LocationStatus,
  Campus, Building, Floor,
} from '../types';
import {
  locationsAPI, campusesAPI, buildingsAPI, floorsAPI,
} from '../api/services';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from './Toast';
import LocationFormModal from './modals/LocationFormModal';
import ConfirmDeleteModal from './modals/ConfirmDeleteModal';

// ============ رنگ‌بندی نوع فضا ============
const TYPE_STYLES: Record<LocationType, { bg: string; text: string; icon: string }> = {
  'کلاس': { bg: 'bg-blue-100', text: 'text-blue-700', icon: 'fa-chalkboard' },
  'کارگاه': { bg: 'bg-orange-100', text: 'text-orange-700', icon: 'fa-tools' },
  'آزمایشگاه': { bg: 'bg-emerald-100', text: 'text-emerald-700', icon: 'fa-flask' },
  'سالن ورزشی': { bg: 'bg-red-100', text: 'text-red-700', icon: 'fa-dumbbell' },
  'زمین ورزشی': { bg: 'bg-red-100', text: 'text-red-700', icon: 'fa-futbol' },
  'دفتر': { bg: 'bg-purple-100', text: 'text-purple-700', icon: 'fa-briefcase' },
  'سالن اجتماعات': { bg: 'bg-indigo-100', text: 'text-indigo-700', icon: 'fa-users' },
  'سالن امتحانات': { bg: 'bg-cyan-100', text: 'text-cyan-700', icon: 'fa-file-signature' },
  'کتابخانه': { bg: 'bg-teal-100', text: 'text-teal-700', icon: 'fa-book' },
  'نمازخانه': { bg: 'bg-emerald-100', text: 'text-emerald-700', icon: 'fa-mosque' },
  'بوفه': { bg: 'bg-amber-100', text: 'text-amber-700', icon: 'fa-utensils' },
  'انبار': { bg: 'bg-slate-100', text: 'text-slate-700', icon: 'fa-boxes' },
  'اتاق سرور': { bg: 'bg-sky-100', text: 'text-sky-700', icon: 'fa-server' },
  'اتاق نگهبانی': { bg: 'bg-stone-100', text: 'text-stone-700', icon: 'fa-shield-halved' },
  'پارکینگ': { bg: 'bg-zinc-100', text: 'text-zinc-700', icon: 'fa-square-parking' },
  'سرویس بهداشتی': { bg: 'bg-blue-50', text: 'text-blue-600', icon: 'fa-restroom' },
  'سایر': { bg: 'bg-slate-100', text: 'text-slate-700', icon: 'fa-door-open' },
};

// ============ رنگ‌بندی وضعیت ============
const STATUS_STYLES: Record<LocationStatus, { bg: string; text: string; label: string }> = {
  'فعال': { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'فعال' },
  'غیرفعال': { bg: 'bg-slate-100', text: 'text-slate-600', label: 'غیرفعال' },
  'در حال تعمیر': { bg: 'bg-amber-100', text: 'text-amber-700', label: 'در حال تعمیر' },
};

const LOCATION_TYPES: LocationType[] = [
  'کلاس', 'کارگاه', 'آزمایشگاه', 'سالن ورزشی', 'زمین ورزشی', 'دفتر',
  'سالن اجتماعات', 'سالن امتحانات', 'کتابخانه', 'نمازخانه', 'بوفه',
  'انبار', 'اتاق سرور', 'اتاق نگهبانی', 'پارکینگ', 'سرویس بهداشتی', 'سایر',
];

const LOCATION_STATUSES: LocationStatus[] = ['فعال', 'غیرفعال', 'در حال تعمیر'];

const LocationsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const activeRole = user?.activeRole || user?.role;

  const canEdit = ['admin', 'principal', 'vice_principal'].includes(activeRole || '');
  const canDelete = ['admin', 'principal'].includes(activeRole || '');

  // ============ State ============
  const [allLocations, setAllLocations] = useState<Location[]>([]);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [floors, setFloors] = useState<Floor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // فیلترها
  const [search, setSearch] = useState('');
  const [filterCampus, setFilterCampus] = useState('');
  const [filterBuilding, setFilterBuilding] = useState('');
  const [filterFloor, setFilterFloor] = useState('');
  const [filterType, setFilterType] = useState<'' | LocationType>('');
  const [filterStatus, setFilterStatus] = useState<'' | LocationStatus>('');

  // مودال‌ها
  const [showForm, setShowForm] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Location | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // ============ بارگذاری ============
  const loadAll = async () => {
    try {
      setLoading(true);
      setError(null);
      const [locationsRes, campusesRes, buildingsRes, floorsRes] = await Promise.all([
        locationsAPI.getAll(),
        campusesAPI.getAll(),
        buildingsAPI.getAll(),
        floorsAPI.getAll(),
      ]);
      if (locationsRes.success && Array.isArray(locationsRes.data)) {
        setAllLocations(locationsRes.data);
      } else {
        setAllLocations([]);
      }
      if (campusesRes.success) setCampuses(campusesRes.data || []);
      if (buildingsRes.success) setBuildings(buildingsRes.data || []);
      if (floorsRes.success) setFloors(floorsRes.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در دریافت فضاها');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // ============ لیست‌های وابسته ============
  const availableBuildings = useMemo(() => {
    if (!filterCampus) return buildings;
    return buildings.filter((b) => b.campusId === filterCampus);
  }, [buildings, filterCampus]);

  const availableFloors = useMemo(() => {
    if (!filterBuilding) return floors;
    return floors.filter((f) => f.buildingId === filterBuilding);
  }, [floors, filterBuilding]);

  // اگر filterBuilding از campus دیگر انتخاب شد، پاک شود
  useEffect(() => {
    if (filterBuilding && filterCampus) {
      const b = buildings.find((x) => x.id === filterBuilding);
      if (b && b.campusId !== filterCampus) {
        setFilterBuilding('');
        setFilterFloor('');
      }
    }
  }, [filterCampus, filterBuilding, buildings]);

  // اگر filterFloor از building دیگر انتخاب شد، پاک شود
  useEffect(() => {
    if (filterFloor && filterBuilding) {
      const f = floors.find((x) => x.id === filterFloor);
      if (f && f.buildingId !== filterBuilding) {
        setFilterFloor('');
      }
    }
  }, [filterBuilding, filterFloor, floors]);

  // ============ فیلتر نهایی ============
  const filtered = useMemo(() => {
    let result = allLocations;

    if (search.trim()) {
      const q = search.trim();
      result = result.filter(
        (l) =>
          l.name.includes(q) ||
          l.code?.includes(q) ||
          l.description?.includes(q) ||
          l.building?.name.includes(q) ||
          l.campus?.name.includes(q)
      );
    }

    if (filterCampus) {
      result = result.filter((l) => l.campusId === filterCampus);
    }
    if (filterBuilding) {
      result = result.filter((l) => l.buildingId === filterBuilding);
    }
    if (filterFloor) {
      result = result.filter((l) => l.floorId === filterFloor);
    }
    if (filterType) {
      result = result.filter((l) => l.type === filterType);
    }
    if (filterStatus) {
      result = result.filter((l) => l.status === filterStatus);
    }

    return result;
  }, [allLocations, search, filterCampus, filterBuilding, filterFloor, filterType, filterStatus]);

  // ============ Actions ============
  const handleAdd = () => {
    setEditingLocation(null);
    setShowForm(true);
  };

  const handleEdit = (loc: Location) => {
    setEditingLocation(loc);
    setShowForm(true);
  };

  const handleFormSuccess = (message: string) => {
    setShowForm(false);
    setEditingLocation(null);
    showToast(message, 'success');
    loadAll();
  };

  const handleDeleteClick = (loc: Location) => {
    setDeleteTarget(loc);
    setDeleteError(null);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const res = await locationsAPI.delete(deleteTarget.id);
      if (res.success) {
        showToast('فضا با موفقیت حذف شد', 'success');
        setDeleteTarget(null);
        loadAll();
      } else {
        setDeleteError(res.message || 'خطا در حذف');
      }
    } catch (err: any) {
      setDeleteError(err.response?.data?.message || 'خطا در حذف فضا');
    } finally {
      setIsDeleting(false);
    }
  };

  // ============ Loading ============
  if (loading && allLocations.length === 0) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-slate-200 rounded w-64 animate-pulse"></div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <div className="h-10 bg-slate-100 rounded animate-pulse mb-4"></div>
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 bg-slate-50 rounded animate-pulse"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">مدیریت فضاها</h2>
          <p className="text-sm text-slate-500">
            مجموع {filtered.length} فضا
            {filtered.length !== allLocations.length && (
              <span className="text-slate-400"> (از {allLocations.length} فضا)</span>
            )}
            {allLocations.filter((l) => l.status === 'فعال').length > 0 && !filterStatus && !search && !filterCampus && !filterBuilding && !filterFloor && !filterType && (
              <span className="text-emerald-600 mr-2">
                • {allLocations.filter((l) => l.status === 'فعال').length} فعال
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
            فضای جدید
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          <div className="relative xl:col-span-2">
            <i className="fas fa-search absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
            <input
              type="text"
              placeholder="جستجوی نام، کد یا ساختمان..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pr-9 pl-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>
          <select
            value={filterCampus}
            onChange={(e) => {
              setFilterCampus(e.target.value);
              setFilterBuilding('');
              setFilterFloor('');
            }}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          >
            <option value="">همه پردیس‌ها</option>
            {campuses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select
            value={filterBuilding}
            onChange={(e) => {
              setFilterBuilding(e.target.value);
              setFilterFloor('');
            }}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          >
            <option value="">همه ساختمان‌ها</option>
            {availableBuildings.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select
            value={filterFloor}
            onChange={(e) => setFilterFloor(e.target.value)}
            disabled={availableFloors.length === 0}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="">همه طبقات</option>
            {availableFloors.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as '' | LocationType)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          >
            <option value="">همه انواع</option>
            {LOCATION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as '' | LocationStatus)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          >
            <option value="">همه وضعیت‌ها</option>
            {LOCATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Empty */}
      {filtered.length === 0 && !loading && (
        <div className="bg-white rounded-xl p-12 shadow-sm border border-slate-100 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-door-open text-slate-400 text-2xl"></i>
          </div>
          <h3 className="text-base font-bold text-slate-700 mb-2">
            {allLocations.length === 0 ? 'هنوز فضایی ثبت نشده است' : 'فضایی با این فیلتر یافت نشد'}
          </h3>
          <p className="text-sm text-slate-500 mb-4">
            {allLocations.length === 0
              ? 'اولین فضای خود را ایجاد کنید'
              : 'فیلترها را تغییر دهید یا جستجو را پاک کنید'}
          </p>
          {canEdit && allLocations.length === 0 && campuses.length > 0 && (
            <button
              onClick={handleAdd}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              <i className="fas fa-plus"></i>
              ایجاد اولین فضا
            </button>
          )}
          {campuses.length === 0 && (
            <p className="text-xs text-amber-600 mt-2">
              ⚠️ ابتدا یک پردیس بسازید
            </p>
          )}
        </div>
      )}

      {/* جدول + کارت */}
      {filtered.length > 0 && (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="text-right py-3 px-4 font-medium text-slate-600">نام</th>
                    <th className="text-right py-3 px-4 font-medium text-slate-600">کد</th>
                    <th className="text-right py-3 px-4 font-medium text-slate-600">نوع</th>
                    <th className="text-right py-3 px-4 font-medium text-slate-600">پردیس / ساختمان</th>
                    <th className="text-right py-3 px-4 font-medium text-slate-600">طبقه</th>
                    <th className="text-right py-3 px-4 font-medium text-slate-600">ظرفیت</th>
                    <th className="text-right py-3 px-4 font-medium text-slate-600">مسئول</th>
                    <th className="text-right py-3 px-4 font-medium text-slate-600">وضعیت</th>
                    <th className="text-right py-3 px-4 font-medium text-slate-600">آمار</th>
                    {(canEdit || canDelete) && (
                      <th className="text-right py-3 px-4 font-medium text-slate-600">عملیات</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((loc) => {
                    const typeStyle = TYPE_STYLES[loc.type] || TYPE_STYLES['سایر'];
                    const statusStyle = STATUS_STYLES[loc.status] || STATUS_STYLES['غیرفعال'];

                    return (
                      <tr key={loc.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 ${typeStyle.bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
                              <i className={`fas ${typeStyle.icon} ${typeStyle.text} text-xs`}></i>
                            </div>
                            <div className="min-w-0">
                              <span className="font-medium text-slate-800">{loc.name}</span>
                              {loc.parentLocation && (
                                <p className="text-[10px] text-slate-400">
                                  زیرمجموعه: {loc.parentLocation.name}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-600 font-mono text-xs">{loc.code || '—'}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${typeStyle.bg} ${typeStyle.text}`}>
                            {loc.type}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-600 text-xs">
                          <div className="truncate max-w-[180px]">
                            {loc.building?.name || (loc.campus?.name || '—')}
                          </div>
                          {loc.building && loc.campus && (
                            <p className="text-[10px] text-slate-400 truncate">{loc.campus.name}</p>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-600 text-xs">{loc.floor?.name || '—'}</td>
                        <td className="py-3 px-4 text-slate-600 text-xs">{loc.capacity !== null && loc.capacity !== undefined ? loc.capacity : '—'}</td>
                        <td className="py-3 px-4 text-slate-600 text-xs">
                          {loc.responsiblePerson?.name || '—'}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                            {statusStyle.label}
                          </span>
                          {loc.effectiveIsActive === false && loc.status === 'فعال' && (
                            <span className="block text-[9px] text-amber-600 mt-0.5" title="والد غیرفعال">
                              <i className="fas fa-exclamation-triangle"></i> والد غیرفعال
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {loc.stats ? (
                            <div className="flex items-center gap-2 text-[11px]">
                              <span className="flex items-center gap-0.5 text-slate-600" title="زیرفضا">
                                <i className="fas fa-sitemap text-slate-400 text-[9px]"></i>
                                {loc.stats.children}
                              </span>
                              <span className="flex items-center gap-0.5 text-slate-600" title="برنامه">
                                <i className="fas fa-table text-slate-400 text-[9px]"></i>
                                {loc.stats.schedules}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-300 text-xs">—</span>
                          )}
                        </td>
                        {(canEdit || canDelete) && (
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1">
                              {canEdit && (
                                <button
                                  onClick={() => handleEdit(loc)}
                                  className="w-7 h-7 rounded-lg bg-blue-50 text-blue-500 hover:bg-blue-100 flex items-center justify-center transition-colors"
                                  title="ویرایش"
                                >
                                  <i className="fas fa-edit text-xs"></i>
                                </button>
                              )}
                              {canDelete && (
                                <button
                                  onClick={() => handleDeleteClick(loc)}
                                  className="w-7 h-7 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 flex items-center justify-center transition-colors"
                                  title="حذف"
                                >
                                  <i className="fas fa-trash text-xs"></i>
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {filtered.map((loc) => {
              const typeStyle = TYPE_STYLES[loc.type] || TYPE_STYLES['سایر'];
              const statusStyle = STATUS_STYLES[loc.status] || STATUS_STYLES['غیرفعال'];

              return (
                <div key={loc.id} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className={`w-10 h-10 ${typeStyle.bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
                          <i className={`fas ${typeStyle.icon} ${typeStyle.text} text-sm`}></i>
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-slate-800 text-sm truncate">{loc.name}</h3>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${typeStyle.bg} ${typeStyle.text}`}>
                            {loc.type}
                          </span>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex-shrink-0 ${statusStyle.bg} ${statusStyle.text}`}>
                        {statusStyle.label}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-slate-600">
                      {loc.code && <p><span className="text-slate-400">کد:</span> <span className="font-mono">{loc.code}</span></p>}
                      <p><span className="text-slate-400">پردیس:</span> {loc.campus?.name || '—'}</p>
                      {loc.building && <p><span className="text-slate-400">ساختمان:</span> {loc.building.name}</p>}
                      {loc.floor && <p><span className="text-slate-400">طبقه:</span> {loc.floor.name}</p>}
                      {loc.capacity !== null && loc.capacity !== undefined && <p><span className="text-slate-400">ظرفیت:</span> {loc.capacity}</p>}
                      {loc.responsiblePerson && <p><span className="text-slate-400">مسئول:</span> {loc.responsiblePerson.name}</p>}
                    </div>

                    {loc.stats && (
                      <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-1 text-center">
                        <div>
                          <p className="text-base font-bold text-slate-700">{loc.stats.children}</p>
                          <p className="text-[10px] text-slate-500">زیرفضا</p>
                        </div>
                        <div>
                          <p className="text-base font-bold text-slate-700">{loc.stats.schedules}</p>
                          <p className="text-[10px] text-slate-500">برنامه</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {(canEdit || canDelete) && (
                    <div className="px-4 py-3 border-t border-slate-100 flex gap-2 justify-end">
                      {canEdit && (
                        <button
                          onClick={() => handleEdit(loc)}
                          className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-medium flex items-center gap-1 transition-colors"
                        >
                          <i className="fas fa-edit text-[10px]"></i>
                          ویرایش
                        </button>
                      )}
                      {canDelete && (
                        <button
                          onClick={() => handleDeleteClick(loc)}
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
        </>
      )}

      {/* Modals */}
      <LocationFormModal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingLocation(null);
        }}
        onSuccess={handleFormSuccess}
        location={editingLocation}
        defaultCampusId={filterCampus || undefined}
        defaultBuildingId={filterBuilding || undefined}
        defaultFloorId={filterFloor || undefined}
      />

      <ConfirmDeleteModal
        isOpen={!!deleteTarget}
        title="حذف فضا"
        message={
          deleteTarget
            ? `آیا از حذف فضای «${deleteTarget.name}» مطمئن هستید؟\nاین عمل غیرقابل بازگشت است.`
            : ''
        }
        confirmText="حذف فضا"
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

export default LocationsPage;