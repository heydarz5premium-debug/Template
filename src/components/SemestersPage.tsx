import React, { useState, useEffect } from 'react';
import { semestersAPI } from '../api/services';
import SemesterFormModal from './modals/SemesterFormModal';

const termLabels: Record<string, string> = {
  اول: 'نیمسال اول',
  دوم: 'نیمسال دوم',
  تابستان: 'نیمسال تابستان',
};

const SemestersPage: React.FC = () => {
  const [semesters, setSemesters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSemester, setEditingSemester] = useState<any>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchSemesters = async () => {
    try {
      setLoading(true);
      const res = await semestersAPI.getAll();
      // مرتب‌سازی: نیمسال فعال اول، سپس بر اساس تاریخ شروع
      const sorted = (res.data || []).sort((a: any, b: any) => {
        if (a.isActive && !b.isActive) return -1;
        if (!a.isActive && b.isActive) return 1;
        return a.startDate.localeCompare(b.startDate);
      });
      setSemesters(sorted);
    } catch (err) {
      showMessage('error', 'خطا در دریافت لیست نیمسال‌ها');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSemesters();
  }, []);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const handleCreate = () => {
    setEditingSemester(null);
    setIsFormOpen(true);
  };

  const handleEdit = (semester: any) => {
    setEditingSemester(semester);
    setIsFormOpen(true);
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setEditingSemester(null);
    fetchSemesters();
    showMessage('success', editingSemester ? 'نیمسال با موفقیت ویرایش شد' : 'نیمسال جدید با موفقیت ایجاد شد');
  };

  const handleToggleActive = async (semester: any) => {
    if (semester.isActive) {
      showMessage('error', 'برای غیرفعال کردن نیمسال، ابتدا باید نیمسال دیگری را فعال کنید یا از طریق فرم ویرایش اقدام نمایید.');
      return;
    }
    
    if (!confirm(`آیا از فعال‌سازی نیمسال "${semester.name}" مطمئن هستید؟ (نیمسال‌های قبلی غیرفعال می‌شوند)`)) return;

    try {
      await semestersAPI.update(semester.id, { ...semester, isActive: true });
      fetchSemesters();
      showMessage('success', 'نیمسال با موفقیت فعال شد');
    } catch (err: any) {
      showMessage('error', err.response?.data?.message || 'خطا در تغییر وضعیت');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('آیا از حذف این نیمسال مطمئن هستید؟ این عملیات غیرقابل بازگشت است.')) return;
    try {
      await semestersAPI.delete(id);
      fetchSemesters();
      showMessage('success', 'نیمسال با موفقیت حذف شد');
    } catch (err: any) {
      showMessage('error', err.response?.data?.message || 'خطا در حذف نیمسال');
    }
  };

  return (
    <div className="space-y-6">
      {/* هدر */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <i className="fas fa-calendar-alt text-blue-500"></i>
            مدیریت نیمسال‌های تحصیلی
          </h2>
          <p className="text-sm text-slate-500 mt-1">تعریف و مدیریت بازه‌های زمانی آموزشی</p>
        </div>
        <button onClick={handleCreate} className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition shadow-sm">
          <i className="fas fa-plus"></i>
          <span>افزودن نیمسال جدید</span>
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

      {/* جدول */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20"><div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>
        ) : semesters.length === 0 ? (
          <div className="text-center py-20"><i className="fas fa-calendar-times text-5xl text-slate-300 mb-4"></i><p className="text-slate-500">هیچ نیمسالی تعریف نشده است</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 text-right font-medium text-slate-600">عنوان نیمسال</th>
                  <th className="py-3 px-4 text-right font-medium text-slate-600">سال تحصیلی</th>
                  <th className="py-3 px-4 text-right font-medium text-slate-600">بازه زمانی</th>
                  <th className="py-3 px-4 text-center font-medium text-slate-600">وضعیت</th>
                  <th className="py-3 px-4 text-center font-medium text-slate-600">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {semesters.map((sem) => (
                  <tr key={sem.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                    <td className="py-3 px-4 font-medium text-slate-800">{sem.name}</td>
                    <td className="py-3 px-4 text-slate-600">{sem.academicYear}</td>
                    <td className="py-3 px-4 text-slate-600 text-xs dir-ltr text-right">
                      {sem.startDate} <i className="fas fa-arrow-left mx-1 text-slate-400"></i> {sem.endDate}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {sem.isActive ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                          فعال (جاری)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                          غیرفعال
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => handleEdit(sem)} className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition flex items-center justify-center" title="ویرایش">
                          <i className="fas fa-edit text-xs"></i>
                        </button>
                        {!sem.isActive && (
                          <button onClick={() => handleToggleActive(sem)} className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition flex items-center justify-center" title="فعال‌سازی">
                            <i className="fas fa-check text-xs"></i>
                          </button>
                        )}
                        <button onClick={() => handleDelete(sem.id)} className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition flex items-center justify-center" title="حذف">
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

      <SemesterFormModal isOpen={isFormOpen} onClose={() => { setIsFormOpen(false); setEditingSemester(null); }} onSuccess={handleFormSuccess} semester={editingSemester} />
    </div>
  );
};

export default SemestersPage;