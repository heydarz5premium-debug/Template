import React, { useState, useEffect } from 'react';
import { fieldsAPI } from '../api/services';
import FieldFormModal from './modals/FieldFormModal';

const branchLabels: Record<string, string> = {
  صنعت: 'صنعت',
  خدمات: 'خدمات',
  کشاورزی: 'کشاورزی',
  هنر: 'هنر',
};

const branchColors: Record<string, string> = {
  صنعت: 'bg-blue-100 text-blue-700 border-blue-200',
  خدمات: 'bg-purple-100 text-purple-700 border-purple-200',
  کشاورزی: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  هنر: 'bg-pink-100 text-pink-700 border-pink-200',
};

const FieldsPage: React.FC = () => {
  const [fields, setFields] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingField, setEditingField] = useState<any>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchFields = async () => {
    try {
      setLoading(true);
      const res = await fieldsAPI.getAll();
      setFields(res.data || []);
    } catch (err) {
      showMessage('error', 'خطا در دریافت لیست رشته‌ها');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFields(); }, []);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const handleCreate = () => { setEditingField(null); setIsFormOpen(true); };
  const handleEdit = (field: any) => { setEditingField(field); setIsFormOpen(true); };
  
  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setEditingField(null);
    fetchFields();
    showMessage('success', editingField ? 'رشته با موفقیت ویرایش شد' : 'رشته جدید با موفقیت ایجاد شد');
  };

  const handleDelete = async (id: string) => {
    if (!confirm('آیا از حذف این رشته مطمئن هستید؟')) return;
    try {
      await fieldsAPI.delete(id);
      fetchFields();
      showMessage('success', 'رشته با موفقیت حذف شد');
    } catch (err: any) {
      showMessage('error', err.response?.data?.message || 'خطا در حذف رشته');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <i className="fas fa-graduation-cap text-purple-500"></i>
            مدیریت رشته‌های تحصیلی
          </h2>
          <p className="text-sm text-slate-500 mt-1">تعریف رشته‌ها، شاخه‌ها و گروه‌های آموزشی</p>
        </div>
        <button onClick={handleCreate} className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition shadow-sm">
          <i className="fas fa-plus"></i>
          <span>افزودن رشته جدید</span>
        </button>
      </div>

      {message && (
        <div className={`rounded-xl p-4 flex items-center gap-3 ${message.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-700' : 'bg-red-50 border border-red-200 text-red-700'}`}>
          <i className={`fas ${message.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
          <span className="text-sm font-medium">{message.text}</span>
          <button onClick={() => setMessage(null)} className="mr-auto"><i className="fas fa-times"></i></button>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20"><div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>
        ) : fields.length === 0 ? (
          <div className="text-center py-20"><i className="fas fa-book-open text-5xl text-slate-300 mb-4"></i><p className="text-slate-500">هیچ رشته‌ای تعریف نشده است</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 text-right font-medium text-slate-600">نام رشته</th>
                  <th className="py-3 px-4 text-right font-medium text-slate-600">کد رشته</th>
                  <th className="py-3 px-4 text-right font-medium text-slate-600">شاخه</th>
                  <th className="py-3 px-4 text-right font-medium text-slate-600">گروه آموزشی</th>
                  <th className="py-3 px-4 text-center font-medium text-slate-600">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {fields.map((field) => (
                  <tr key={field.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                    <td className="py-3 px-4 font-medium text-slate-800">{field.name}</td>
                    <td className="py-3 px-4 text-slate-600 font-mono text-xs">{field.code || '—'}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium border ${branchColors[field.branch] || 'bg-slate-100'}`}>
                        {branchLabels[field.branch] || field.branch}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{field.group}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => handleEdit(field)} className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition flex items-center justify-center" title="ویرایش">
                          <i className="fas fa-edit text-xs"></i>
                        </button>
                        <button onClick={() => handleDelete(field.id)} className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition flex items-center justify-center" title="حذف">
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

      <FieldFormModal isOpen={isFormOpen} onClose={() => { setIsFormOpen(false); setEditingField(null); }} onSuccess={handleFormSuccess} field={editingField} />
    </div>
  );
};

export default FieldsPage;