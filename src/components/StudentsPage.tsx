import React, { useState } from 'react';
import { students as initialStudents, fields, gradeLevels } from '../data';
import { Student } from '../types';

const StudentsPage: React.FC = () => {
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [search, setSearch] = useState('');
  const [filterField, setFilterField] = useState('');
  const [filterGrade, setFilterGrade] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formData, setFormData] = useState<Partial<Student>>({});

  const filtered = students.filter(s => {
    const matchSearch = `${s.firstName} ${s.lastName} ${s.nationalId}`.includes(search);
    const matchField = !filterField || s.field === filterField;
    const matchGrade = !filterGrade || s.grade === filterGrade;
    return matchSearch && matchField && matchGrade;
  });

  const handleAdd = () => {
    setEditingStudent(null);
    setFormData({ status: 'فعال' });
    setShowModal(true);
  };

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setFormData(student);
    setShowModal(true);
  };

  const handleSave = () => {
    if (editingStudent) {
      setStudents(students.map(s => s.id === editingStudent.id ? { ...s, ...formData } as Student : s));
    } else {
      const newStudent: Student = {
        id: String(Date.now()),
        firstName: formData.firstName || '',
        lastName: formData.lastName || '',
        nationalId: formData.nationalId || '',
        phone: formData.phone || '',
        field: formData.field || '',
        grade: formData.grade || '',
        workshop: formData.workshop || '',
        enrollmentDate: formData.enrollmentDate || '1403/09/18',
        status: (formData.status as Student['status']) || 'فعال',
      };
      setStudents([...students, newStudent]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('آیا از حذف این دانش‌آموز مطمئن هستید؟')) {
      setStudents(students.filter(s => s.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">مدیریت دانش‌آموزان</h2>
          <p className="text-sm text-slate-500">مجموع {students.length} دانش‌آموز ثبت‌شده</p>
        </div>
        <button onClick={handleAdd} className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-sm">
          <i className="fas fa-plus"></i>
          ثبت دانش‌آموز جدید
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <i className="fas fa-search absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
            <input
              type="text"
              placeholder="جستجوی نام یا کد ملی..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pr-9 pl-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>
          <select
            value={filterField}
            onChange={(e) => setFilterField(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          >
            <option value="">همه رشته‌ها</option>
            {fields.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
          <select
            value={filterGrade}
            onChange={(e) => setFilterGrade(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          >
            <option value="">همه پایه‌ها</option>
            {gradeLevels.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="text-right py-3 px-4 font-medium text-slate-600">نام و نام خانوادگی</th>
                <th className="text-right py-3 px-4 font-medium text-slate-600">کد ملی</th>
                <th className="text-right py-3 px-4 font-medium text-slate-600">رشته</th>
                <th className="text-right py-3 px-4 font-medium text-slate-600">پایه</th>
                <th className="text-right py-3 px-4 font-medium text-slate-600">کارگاه</th>
                <th className="text-right py-3 px-4 font-medium text-slate-600">وضعیت</th>
                <th className="text-right py-3 px-4 font-medium text-slate-600">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((student) => (
                <tr key={student.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                        <span className="text-emerald-700 text-xs font-bold">{student.firstName[0]}</span>
                      </div>
                      <span className="font-medium text-slate-800">{student.firstName} {student.lastName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 font-mono text-xs">{student.nationalId}</td>
                  <td className="py-3 px-4">
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs">{student.field}</span>
                  </td>
                  <td className="py-3 px-4 text-slate-600">{student.grade}</td>
                  <td className="py-3 px-4 text-slate-600">{student.workshop}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      student.status === 'فعال' ? 'bg-emerald-100 text-emerald-700' :
                      student.status === 'غیرفعال' ? 'bg-red-100 text-red-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>{student.status}</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleEdit(student)} className="w-7 h-7 rounded-lg bg-blue-50 text-blue-500 hover:bg-blue-100 flex items-center justify-center transition-colors">
                        <i className="fas fa-edit text-xs"></i>
                      </button>
                      <button onClick={() => handleDelete(student.id)} className="w-7 h-7 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 flex items-center justify-center transition-colors">
                        <i className="fas fa-trash text-xs"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">{editingStudent ? 'ویرایش دانش‌آموز' : 'ثبت دانش‌آموز جدید'}</h3>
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
                  <label className="text-xs text-slate-600 mb-1 block">رشته</label>
                  <select value={formData.field || ''} onChange={(e) => setFormData({...formData, field: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20">
                    <option value="">انتخاب کنید</option>
                    {fields.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-600 mb-1 block">پایه</label>
                  <select value={formData.grade || ''} onChange={(e) => setFormData({...formData, grade: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20">
                    <option value="">انتخاب کنید</option>
                    {gradeLevels.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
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

export default StudentsPage;
