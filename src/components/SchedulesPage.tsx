import React, { useState, useEffect } from 'react';
import { schedulesAPI, periodsAPI, semestersAPI, fieldsAPI, teachersAPI, locationsAPI } from '../api/services';
import ScheduleFormModal from './modals/ScheduleFormModal';

const daysOfWeek = ['شنبه', 'یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه'];
const weekParityLabels: Record<string, string> = {
  both: 'هر دو هفته',
  even: 'هفته زوج',
  odd: 'هفته فرد',
};

const SchedulesPage: React.FC = () => {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<any>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // فیلترها
  const [filters, setFilters] = useState({
    semesterId: '',
    dayOfWeek: '',
    fieldId: '',
    gradeLevel: '',
    teacherId: '',
    locationId: '',
  });

  // لیست‌های dropdown
  const [dropdowns, setDropdowns] = useState({
    semesters: [],
    fields: [],
    teachers: [],
    locations: [],
  });

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (filters.semesterId) params.semesterId = filters.semesterId;
      if (filters.dayOfWeek) params.dayOfWeek = filters.dayOfWeek;
      if (filters.fieldId) params.fieldId = filters.fieldId;
      if (filters.gradeLevel) params.gradeLevel = filters.gradeLevel;
      if (filters.teacherId) params.teacherId = filters.teacherId;
      if (filters.locationId) params.locationId = filters.locationId;

      const res = await schedulesAPI.getAll(params);
      setSchedules(res.data || []);
    } catch (err) {
      showMessage('error', 'خطا در دریافت لیست برنامه‌ها');
    } finally {
      setLoading(false);
    }
  };

  const fetchDropdowns = async () => {
    try {
      const [semesters, fields, teachers, locations] = await Promise.all([
        semestersAPI.getAll(),
        fieldsAPI.getAll(),
        teachersAPI.getAll(),
        locationsAPI.getAll(),
      ]);
      setDropdowns({
        semesters: semesters.data || [],
        fields: fields.data || [],
        teachers: teachers.data || [],
        locations: locations.data || [],
      });
    } catch (err) {
      console.error('خطا در دریافت لیست‌ها', err);
    }
  };

  useEffect(() => {
    fetchDropdowns();
    fetchSchedules();
  }, []);

  useEffect(() => {
    fetchSchedules();
  }, [filters]);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const handleCreate = () => {
    setEditingSchedule(null);
    setIsFormOpen(true);
  };

  const handleEdit = (schedule: any) => {
    setEditingSchedule(schedule);
    setIsFormOpen(true);
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setEditingSchedule(null);
    fetchSchedules();
    showMessage('success', editingSchedule ? 'برنامه با موفقیت ویرایش شد' : 'برنامه جدید با موفقیت ایجاد شد');
  };

  const handleDelete = async (id: string) => {
    if (!confirm('آیا از حذف این برنامه مطمئن هستید؟')) return;
    try {
      await schedulesAPI.delete(id);
      fetchSchedules();
      showMessage('success', 'برنامه با موفقیت حذف شد');
    } catch (err: any) {
      showMessage('error', err.response?.data?.message || 'خطا در حذف برنامه');
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters({ ...filters, [key]: value });
  };

  return (
    <div className="space-y-6">
      {/* هدر */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <i className="fas fa-calendar-week text-indigo-500"></i>
            مدیریت برنامه هفتگی
          </h2>
          <p className="text-sm text-slate-500 mt-1">تخصیص درس، استاد، فضا و زمان برای هر پایه و رشته</p>
        </div>
        <button onClick={handleCreate} className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition shadow-sm">
          <i className="fas fa-plus"></i>
          <span>افزودن برنامه جدید</span>
        </button>
      </div>

      {/* پیام‌ها */}
      {message && (
        <div className={`rounded-xl p-4 flex items-center gap-3 ${message.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-700' : 'bg-red-50 border border-red-200 text-red-700'}`}>
          <i className={`fas ${message.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
          <span className="text-sm font-medium">{message.text}</span>
          <button onClick={() => setMessage(null)} className="mr-auto"><i className="fas fa-times"></i></button>
        </div>
      )}

      {/* فیلترها */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <select value={filters.semesterId} onChange={(e) => handleFilterChange('semesterId', e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
            <option value="">همه نیمسال‌ها</option>
            {dropdowns.semesters.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select value={filters.dayOfWeek} onChange={(e) => handleFilterChange('dayOfWeek', e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
            <option value="">همه روزها</option>
            {daysOfWeek.map(day => <option key={day} value={day}>{day}</option>)}
          </select>
          <select value={filters.fieldId} onChange={(e) => handleFilterChange('fieldId', e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
            <option value="">همه رشته‌ها</option>
            {dropdowns.fields.map((f: any) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
          <select value={filters.gradeLevel} onChange={(e) => handleFilterChange('gradeLevel', e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
            <option value="">همه پایه‌ها</option>
            <option value="دهم">دهم</option>
            <option value="یازدهم">یازدهم</option>
            <option value="دوازدهم">دوازدهم</option>
          </select>
          <select value={filters.teacherId} onChange={(e) => handleFilterChange('teacherId', e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
            <option value="">همه اساتید</option>
            {dropdowns.teachers.map((t: any) => <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>)}
          </select>
          <select value={filters.locationId} onChange={(e) => handleFilterChange('locationId', e.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white">
            <option value="">همه فضاها</option>
            {dropdowns.locations.map((l: any) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </div>
      </div>

      {/* جدول */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20"><div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div></div>
        ) : schedules.length === 0 ? (
          <div className="text-center py-20"><i className="fas fa-calendar-times text-5xl text-slate-300 mb-4"></i><p className="text-slate-500">هیچ برنامه‌ای یافت نشد</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 text-right font-medium text-slate-600">روز</th>
                  <th className="py-3 px-4 text-right font-medium text-slate-600">زنگ</th>
                  <th className="py-3 px-4 text-right font-medium text-slate-600">درس</th>
                  <th className="py-3 px-4 text-right font-medium text-slate-600">استاد</th>
                  <th className="py-3 px-4 text-right font-medium text-slate-600">فضا</th>
                  <th className="py-3 px-4 text-right font-medium text-slate-600">رشته / پایه</th>
                  <th className="py-3 px-4 text-center font-medium text-slate-600">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {schedules.map((sch) => (
                  <tr key={sch.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-800">{sch.dayOfWeek}</div>
                      <div className="text-xs text-slate-500">{weekParityLabels[sch.weekParity] || 'هر دو هفته'}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{sch.period?.name || '—'}</td>
                    <td className="py-3 px-4 text-slate-700">{sch.course?.name || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {sch.teacher ? `${sch.teacher.firstName} ${sch.teacher.lastName}` : '—'}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{sch.location?.name || '—'}</td>
                    <td className="py-3 px-4">
                      <div className="text-slate-700">{sch.field?.name || '—'}</div>
                      <div className="text-xs text-slate-500">{sch.gradeLevel}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => handleEdit(sch)} className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition flex items-center justify-center" title="ویرایش">
                          <i className="fas fa-edit text-xs"></i>
                        </button>
                        <button onClick={() => handleDelete(sch.id)} className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition flex items-center justify-center" title="حذف">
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

      <ScheduleFormModal isOpen={isFormOpen} onClose={() => { setIsFormOpen(false); setEditingSchedule(null); }} onSuccess={handleFormSuccess} schedule={editingSchedule} />
    </div>
  );
};

export default SchedulesPage;