import React, { useState } from 'react';
import { teachers as initialTeachers } from '../data';
import { Teacher } from '../types';

const TeachersPage: React.FC = () => {
  const [teachers, setTeachers] = useState<Teacher[]>(initialTeachers);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [formData, setFormData] = useState<Partial<Teacher>>({});

  const filtered = teachers.filter(t =>
    `${t.firstName} ${t.lastName} ${t.specialization}`.includes(search)
  );

  const handleAdd = () => {
    setEditingTeacher(null);
    setFormData({ status: 'فعال' });
    setShowModal(true);
  };

  const handleEdit = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    setFormData(teacher);
    setShowModal(true);
  };

  const handleSave = () => {
    if (editingTeacher) {
      setTeachers(teachers.map(t => t.id === editingTeacher.id ? { ...t, ...formData } as Teacher : t));
    } else {
      const newTeacher: Teacher = {
        id: String(Date.now()),
        firstName: formData.firstName || '',
        lastName: formData.lastName || '',
        nationalId: formData.nationalId || '',
        phone: formData.phone || '',
        specialization: formData.specialization || '',
        workshop: formData.workshop || '',
        experience: formData.experience || 0,
        status: (formData.status as Teacher['status']) || 'فعال',
      };
      setTeachers([...teachers, newTeacher]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('آیا از حذف این استاد مطمئن هستید؟')) {
      setTeachers(teachers.filter(t => t.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">مدیریت اساتید</h2>
          <p className="text-sm text-slate-500">مجموع {teachers.length} استاد</p>
        </div>
        <button onClick={handleAdd} className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-sm">
          <i className="fas fa-plus"></i>
          ثبت استاد جدید
        </button>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
        <div className="relative">
          <i className="fas fa-search absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
          <input
            type="text"
            placeholder="جستجوی نام یا تخصص..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pr-9 pl-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Cards View */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((teacher) => (
          <div key={teacher.id} className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center text-white font-bold">
                  {teacher.firstName[0]}
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">{teacher.firstName} {teacher.lastName}</h4>
                  <p className="text-xs text-slate-500">{teacher.specialization}</p>
                </div>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs ${
                teacher.status === 'فعال' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
              }`}>{teacher.status}</span>
            </div>
            <div className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
              <div className="flex items-center gap-2">
                <i className="fas fa-tools text-slate-400 w-4"></i>
                <span>کارگاه: {teacher.workshop}</span>
              </div>
              <div className="flex items-center gap-2">
                <i className="fas fa-phone text-slate-400 w-4"></i>
                <span className="font-mono">{teacher.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <i className="fas fa-briefcase text-slate-400 w-4"></i>
                <span>{teacher.experience} سال سابقه</span>
              </div>
            </div>
            <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100">
              <button onClick={() => handleEdit(teacher)} className="flex-1 py-1.5 text-xs bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
                <i className="fas fa-edit ml-1"></i> ویرایش
              </button>
              <button onClick={() => handleDelete(teacher.id)} className="flex-1 py-1.5 text-xs bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors">
                <i className="fas fa-trash ml-1"></i> حذف
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">{editingTeacher ? 'ویرایش استاد' : 'ثبت استاد جدید'}</h3>
              <button onClick={() => setShowModal(false)} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200">
                <i className="fas fa-times text-slate-500 text-sm"></i>
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">نام</label>
                  <input type="text" value={formData.firstName || ''} onChange={(e) => setFormData({...formData, firstName: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                </div>
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">نام خانوادگی</label>
                  <input type="text" value={formData.lastName || ''} onChange={(e) => setFormData({...formData, lastName: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">کد ملی</label>
                  <input type="text" value={formData.nationalId || ''} onChange={(e) => setFormData({...formData, nationalId: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                </div>
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">شماره تماس</label>
                  <input type="text" value={formData.phone || ''} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">تخصص</label>
                  <input type="text" value={formData.specialization || ''} onChange={(e) => setFormData({...formData, specialization: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                </div>
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">سابقه (سال)</label>
                  <input type="number" value={formData.experience || ''} onChange={(e) => setFormData({...formData, experience: Number(e.target.value)})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-600 mb-1 block">کارگاه</label>
                <input type="text" value={formData.workshop || ''} onChange={(e) => setFormData({...formData, workshop: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
              </div>
            </div>
            <div className="p-5 border-t border-slate-100 flex gap-2 justify-end">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">انصراف</button>
              <button onClick={handleSave} className="px-4 py-2 text-sm text-white bg-emerald-500 rounded-lg hover:bg-emerald-600 transition-colors">ذخیره</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeachersPage;
