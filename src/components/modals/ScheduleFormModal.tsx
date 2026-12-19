import React, { useState, useEffect } from 'react';
import { schedulesAPI, coursesAPI, teachersAPI, locationsAPI, fieldsAPI, semestersAPI, periodsAPI } from '../../api/services';

interface ScheduleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  schedule?: any;
}

const daysOfWeek = ['شنبه', 'یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه'];
const weekParities = [
  { value: 'both', label: 'هر دو هفته' },
  { value: 'even', label: 'هفته زوج' },
  { value: 'odd', label: 'هفته فرد' },
];
const gradeLevels = ['دهم', 'یازدهم', 'دوازدهم'];

const ScheduleFormModal: React.FC<ScheduleFormModalProps> = ({ isOpen, onClose, onSuccess, schedule }) => {
  const [formData, setFormData] = useState({
    semesterId: '',
    dayOfWeek: 'شنبه',
    periodId: '',
    weekParity: 'both' as 'both' | 'even' | 'odd',
    courseId: '',
    teacherId: '',
    locationId: '',
    gradeLevel: 'دهم' as string,
    fieldId: '',
    notes: '',
  });
  
  const [dropdowns, setDropdowns] = useState({ semesters: [], periods: [], courses: [], teachers: [], locations: [], fields: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      fetchDropdowns();
      if (schedule) {
        setFormData({
          semesterId: schedule.semesterId || '',
          dayOfWeek: schedule.dayOfWeek || 'شنبه',
          periodId: schedule.periodId || '',
          weekParity: schedule.weekParity || 'both',
          courseId: schedule.courseId || '',
          teacherId: schedule.teacherId || '',
          locationId: schedule.locationId || '',
          gradeLevel: schedule.gradeLevel || 'دهم',
          fieldId: schedule.fieldId || '',
          notes: schedule.notes || '',
        });
      } else {
        setFormData({ semesterId: '', dayOfWeek: 'شنبه', periodId: '', weekParity: 'both', courseId: '', teacherId: '', locationId: '', gradeLevel: 'دهم', fieldId: '', notes: '' });
      }
      setError('');
    }
  }, [isOpen, schedule]);

  const fetchDropdowns = async () => {
    try {
      const [semesters, periods, courses, teachers, locations, fields] = await Promise.all([
        semestersAPI.getAll(),
        periodsAPI.getAll(),
        coursesAPI.getAll(),
        teachersAPI.getAll(),
        locationsAPI.getAll(),
        fieldsAPI.getAll(),
      ]);
      setDropdowns({
        semesters: semesters.data || [],
        periods: (periods.data || []).sort((a: any, b: any) => a.order - b.order),
        courses: courses.data || [],
        teachers: teachers.data || [],
        locations: locations.data || [],
        fields: fields.data || [],
      });
    } catch (err) {
      console.error('خطا در دریافت لیست‌ها', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (schedule) {
        await schedulesAPI.update(schedule.id, formData);
      } else {
        await schedulesAPI.create(formData);
      }
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در ذخیره‌سازی برنامه. ممکن است تداخل زمانی وجود داشته باشد.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      {/* ساختار سه‌بخشی: هدر ثابت + محتوای اسکرول‌پذیر + فوتر ثابت */}
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* هدر ثابت */}
        <div className="bg-indigo-600 p-4 text-white flex justify-between items-center flex-shrink-0">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <i className={`fas ${schedule ? 'fa-edit' : 'fa-calendar-plus'}`}></i>
            {schedule ? 'ویرایش برنامه کلاسی' : 'افزودن برنامه کلاسی جدید'}
          </h3>
          <button onClick={onClose} className="hover:bg-indigo-700 rounded-full w-8 h-8 flex items-center justify-center transition">
            <i className="fas fa-times"></i>
          </button>
        </div>

        {/* محتوای اسکرول‌پذیر */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-200 flex items-center gap-2">
                <i className="fas fa-exclamation-circle"></i> {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* نیمسال */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">نیمسال تحصیلی *</label>
                <select required value={formData.semesterId} onChange={(e) => setFormData({...formData, semesterId: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                  <option value="">انتخاب کنید...</option>
                  {dropdowns.semesters.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              {/* روز هفته */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">روز هفته *</label>
                <select required value={formData.dayOfWeek} onChange={(e) => setFormData({...formData, dayOfWeek: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                  {daysOfWeek.map(day => <option key={day} value={day}>{day}</option>)}
                </select>
              </div>

              {/* زنگ - حالا داینامیک از دیتابیس */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">زنگ (ساعت) *</label>
                <select required value={formData.periodId} onChange={(e) => setFormData({...formData, periodId: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                  <option value="">انتخاب کنید...</option>
                  {dropdowns.periods.map((p: any) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.startTime} - {p.endTime})</option>
                  ))}
                </select>
              </div>

              {/* زوج/فرد */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">تکرار در هفته</label>
                <select value={formData.weekParity} onChange={(e) => setFormData({...formData, weekParity: e.target.value as any})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                  {weekParities.map(wp => <option key={wp.value} value={wp.value}>{wp.label}</option>)}
                </select>
              </div>

              {/* رشته */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">رشته تحصیلی *</label>
                <select required value={formData.fieldId} onChange={(e) => setFormData({...formData, fieldId: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                  <option value="">انتخاب کنید...</option>
                  {dropdowns.fields.map((f: any) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </div>

              {/* پایه */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">پایه تحصیلی *</label>
                <select required value={formData.gradeLevel} onChange={(e) => setFormData({...formData, gradeLevel: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                  {gradeLevels.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>

              {/* درس */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">درس *</label>
                <select required value={formData.courseId} onChange={(e) => setFormData({...formData, courseId: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                  <option value="">انتخاب کنید...</option>
                  {dropdowns.courses.map((c: any) => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
                </select>
              </div>

              {/* استاد - حالا باید پر شود */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">هنرآموز / دبیر *</label>
                <select required value={formData.teacherId} onChange={(e) => setFormData({...formData, teacherId: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                  <option value="">انتخاب کنید...</option>
                  {dropdowns.teachers.map((t: any) => (
                    <option key={t.id} value={t.id}>{t.firstName} {t.lastName} ({t.type})</option>
                  ))}
                </select>
                {dropdowns.teachers.length === 0 && (
                  <p className="text-xs text-orange-600 mt-1 flex items-center gap-1">
                    <i className="fas fa-exclamation-triangle"></i>
                    هیچ هنرآموز/دبیری در سامانه ثبت نشده است. ابتدا از بخش «کاربران» یک کاربر با نقش «دبیر / هنرآموز» ایجاد کنید.
                  </p>
                )}
              </div>

              {/* فضا */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">فضای برگزاری (کلاس / کارگاه) *</label>
                <select required value={formData.locationId} onChange={(e) => setFormData({...formData, locationId: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                  <option value="">انتخاب کنید...</option>
                  {dropdowns.locations.map((l: any) => <option key={l.id} value={l.id}>{l.name} ({l.type}) - ظرفیت: {l.capacity || 'نامشخص'}</option>)}
                </select>
              </div>

              {/* توضیحات */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">توضیحات تکمیلی</label>
                <textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} rows={2} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="مثال: نیاز به ویدئو پروژکتور"></textarea>
              </div>
            </div>
          </div>

          {/* فوتر ثابت (پین شده) */}
          <div className="flex gap-3 p-6 pt-4 border-t border-slate-100 bg-slate-50 flex-shrink-0">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-white transition font-medium">انصراف</button>
            <button type="submit" disabled={loading} className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium flex items-center justify-center gap-2 disabled:opacity-50">
              {loading ? <><i className="fas fa-spinner fa-spin"></i> در حال ثبت...</> : <><i className="fas fa-save"></i> ذخیره برنامه</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ScheduleFormModal;