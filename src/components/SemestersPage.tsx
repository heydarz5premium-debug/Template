import React, { useEffect, useState, useMemo } from 'react';
import { Semester, SemesterTerm } from '../types';
import { semestersAPI } from '../api/services';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from './Toast';
import SemesterFormModal from './modals/SemesterFormModal';
import ConfirmDeleteModal from './modals/ConfirmDeleteModal';

const TERM_LABELS: Record<SemesterTerm, string> = {
  اول: 'اول',
  دوم: 'دوم',
  تابستان: 'تابستان',
};

const SemestersPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const activeRole = user?.activeRole || user?.role;

  const canEdit = ['admin', 'principal', 'vice_principal'].includes(activeRole || '');
  const canDelete = ['admin', 'principal'].includes(activeRole || '');

  const [allSemesters, setAllSemesters] = useState<Semester[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterTerm, setFilterTerm] = useState<'' | SemesterTerm>('');
  const [filterActiveOnly, setFilterActiveOnly] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingSemester, setEditingSemester] = useState<Semester | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Semester | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const loadAll = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await semestersAPI.getAll();
      if (res.success && Array.isArray(res.data)) {
        setAllSemesters(res.data);
      } else {
        setAllSemesters([]);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در دریافت نیمسال‌ها');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const uniqueYears = useMemo(() => {
    const years = new Set<string>();
    allSemesters.forEach((s) => {
      if (s.academicYear) years.add(s.academicYear);
    });
    return Array.from(years).sort().reverse();
  }, [allSemesters]);

  const filtered = useMemo(() => {
    let result = allSemesters;
    if (search.trim()) {
      const q = search.trim();
      result = result.filter(
        (s) => s.name.includes(q) || s.academicYear.includes(q) || s.description?.includes(q)
      );
    }
    if (filterYear) result = result.filter((s) => s.academicYear === filterYear);
    if (filterTerm) result = result.filter((s) => s.term === filterTerm);
    if (filterActiveOnly) result = result.filter((s) => s.isActive);
    return result;
  }, [allSemesters, search, filterYear, filterTerm, filterActiveOnly]);

  const handleAdd = () => { setEditingSemester(null); setShowForm(true); };
  const handleEdit = (s: Semester) => { setEditingSemester(s); setShowForm(true); };
  const handleFormSuccess = (msg: string) => { setShowForm(false); setEditingSemester(null); showToast(msg, 'success'); loadAll(); };
  const handleDeleteClick = (s: Semester) => { setDeleteTarget(s); setDeleteError(null); };
  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true); setDeleteError(null);
    try {
      const res = await semestersAPI.delete(deleteTarget.id);
      if (res.success) {
        showToast('نیمسال با موفقیت حذف شد', 'success');
        setDeleteTarget(null);
        loadAll();
      } else {
        setDeleteError(res.message || 'خطا در حذف');
      }
    } catch (err: any) {
      setDeleteError(err.response?.data?.message || 'خطا در حذف نیمسال');
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading && allSemesters.length === 0) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-slate-200 rounded w-64 animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 h-56 animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  const activeSemester = allSemesters.find((s) => s.isActive);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">مدیریت نیمسال‌های تحصیلی</h2>
          <p className="text-sm text-slate-500">
            مجموع {filtered.length} نیمسال
            {filtered.length !== allSemesters.length && (
              <span className="text-slate-400"> (از {allSemesters.length} نیمسال)</span>
            )}
            {activeSemester && !filterActiveOnly && !search && !filterYear && !filterTerm && (
              <span className="text-emerald-600 mr-2">• نیمسال فعال: {activeSemester.name}</span>
            )}
          </p>
        </div>
        {canEdit && (
          <button onClick={handleAdd} className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-sm">
            <i className="fas fa-plus"></i>نیمسال جدید
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-3 flex items-center gap-2">
          <i className="fas fa-exclamation-circle text-red-500"></i>
          <span className="flex-1 text-sm text-red-700">{error}</span>
          <button onClick={loadAll} className="text-xs text-red-600 font-medium hover:text-red-800 underline">تلاش مجدد</button>
        </div>
      )}

      <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <i className="fas fa-search absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
            <input
              type="text"
              placeholder="جستجوی نام یا سال..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pr-9 pl-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>
          <select
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          >
            <option value="">همه سال‌های تحصیلی</option>
            {uniqueYears.map((y) => (<option key={y} value={y}>{y}</option>))}
          </select>
          <select
            value={filterTerm}
            onChange={(e) => setFilterTerm(e.target.value as '' | SemesterTerm)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          >
            <option value="">همه ترم‌ها</option>
            <option value="اول">اول</option>
            <option value="دوم">دوم</option>
            <option value="تابستان">تابستان</option>
          </select>
          <label className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors">
            <input
              type="checkbox"
              checked={filterActiveOnly}
              onChange={(e) => setFilterActiveOnly(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
            />
            <span className="text-sm text-slate-700">فقط نیمسال فعال</span>
          </label>
        </div>
      </div>

      {filtered.length === 0 && !loading && (
        <div className="bg-white rounded-xl p-12 shadow-sm border border-slate-100 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-calendar-alt text-slate-400 text-2xl"></i>
          </div>
          <h3 className="text-base font-bold text-slate-700 mb-2">
            {allSemesters.length === 0 ? 'هنوز نیمسالی ثبت نشده است' : 'نیمسالی با این فیلتر یافت نشد'}
          </h3>
          <p className="text-sm text-slate-500 mb-4">
            {allSemesters.length === 0 ? 'اولین نیمسال تحصیلی خود را ایجاد کنید' : 'فیلترها را تغییر دهید یا جستجو را پاک کنید'}
          </p>
          {canEdit && allSemesters.length === 0 && (
            <button onClick={handleAdd} className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-colors">
              <i className="fas fa-plus"></i>ایجاد اولین نیمسال
            </button>
          )}
        </div>
      )}

      {filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((semester) => (
            <div key={semester.id} className={`bg-white rounded-xl shadow-sm border-2 overflow-hidden transition-all hover:shadow-md ${semester.isActive ? 'border-emerald-300' : 'border-slate-100'}`}>
              <div className={`p-4 ${semester.isActive ? 'bg-emerald-50' : 'bg-slate-50'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${semester.isActive ? 'bg-emerald-500' : 'bg-slate-400'}`}>
                      <i className="fas fa-calendar-alt text-white text-sm"></i>
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-slate-800 text-sm truncate">{semester.name}</h3>
                      <p className="text-[11px] text-slate-500">سال {semester.academicYear}</p>
                    </div>
                  </div>
                  {semester.isActive && (
                    <span className="flex items-center gap-1 bg-emerald-500 text-white text-[10px] font-bold px-2 py-1 rounded-full flex-shrink-0">
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>فعال
                    </span>
                  )}
                </div>
              </div>
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 flex items-center gap-1"><i className="fas fa-tag text-[10px]"></i>ترم</span>
                  <span className="font-medium text-slate-700">{TERM_LABELS[semester.term]}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 flex items-center gap-1"><i className="fas fa-play text-[10px]"></i>شروع</span>
                  <span className="font-mono text-slate-700">{semester.startDate}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 flex items-center gap-1"><i className="fas fa-stop text-[10px]"></i>پایان</span>
                  <span className="font-mono text-slate-700">{semester.endDate}</span>
                </div>
                {semester.stats && (
                  <div className="pt-2 mt-2 border-t border-slate-100 grid grid-cols-3 gap-1">
                    <div className="text-center">
                      <p className="text-base font-bold text-slate-700">{semester.stats.schedules}</p>
                      <p className="text-[10px] text-slate-500">برنامه</p>
                    </div>
                    <div className="text-center">
                      <p className="text-base font-bold text-slate-700">{semester.stats.representatives}</p>
                      <p className="text-[10px] text-slate-500">نماینده</p>
                    </div>
                    <div className="text-center">
                      <p className="text-base font-bold text-slate-700">{semester.stats.studentGroups}</p>
                      <p className="text-[10px] text-slate-500">گروه</p>
                    </div>
                  </div>
                )}
              </div>
              {(canEdit || canDelete) && (
                <div className="px-4 py-3 border-t border-slate-100 flex gap-2 justify-end">
                  {canEdit && (
                    <button onClick={() => handleEdit(semester)} className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-medium flex items-center gap-1 transition-colors">
                      <i className="fas fa-edit text-[10px]"></i>ویرایش
                    </button>
                  )}
                  {canDelete && (
                    <button onClick={() => handleDeleteClick(semester)} className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-medium flex items-center gap-1 transition-colors">
                      <i className="fas fa-trash text-[10px]"></i>حذف
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <SemesterFormModal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingSemester(null); }}
        onSuccess={handleFormSuccess}
        semester={editingSemester}
      />

      <ConfirmDeleteModal
        isOpen={!!deleteTarget}
        title="حذف نیمسال"
        message={deleteTarget ? `آیا از حذف نیمسال «${deleteTarget.name}» مطمئن هستید؟\nاین عمل غیرقابل بازگشت است.` : ''}
        confirmText="حذف نیمسال"
        isLoading={isDeleting}
        errorMessage={deleteError}
        onConfirm={handleDeleteConfirm}
        onCancel={() => { setDeleteTarget(null); setDeleteError(null); }}
      />
    </div>
  );
};

export default SemestersPage;