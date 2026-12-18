import React from 'react';
import { grades } from '../data';

const GradesPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">مدیریت نمرات</h2>
          <p className="text-sm text-slate-500">ثبت و مشاهده نمرات دانش‌آموزان</p>
        </div>
        <button className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-sm">
          <i className="fas fa-plus"></i>
          ثبت نمره جدید
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <i className="fas fa-chart-line text-emerald-600"></i>
            </div>
            <div>
              <p className="text-xs text-slate-500">میانگین کل</p>
              <p className="text-lg font-bold text-slate-800">{(grades.reduce((a, g) => a + g.total, 0) / grades.length).toFixed(1)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="fas fa-arrow-up text-blue-600"></i>
            </div>
            <div>
              <p className="text-xs text-slate-500">بالاترین نمره</p>
              <p className="text-lg font-bold text-slate-800">{Math.max(...grades.map(g => g.total))}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <i className="fas fa-arrow-down text-red-600"></i>
            </div>
            <div>
              <p className="text-xs text-slate-500">پایین‌ترین نمره</p>
              <p className="text-lg font-bold text-slate-800">{Math.min(...grades.map(g => g.total))}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="text-right py-3 px-4 font-medium text-slate-600">دانش‌آموز</th>
                <th className="text-right py-3 px-4 font-medium text-slate-600">درس</th>
                <th className="text-right py-3 px-4 font-medium text-slate-600">میان‌ترم</th>
                <th className="text-right py-3 px-4 font-medium text-slate-600">پایان‌ترم</th>
                <th className="text-right py-3 px-4 font-medium text-slate-600">عملی</th>
                <th className="text-right py-3 px-4 font-medium text-slate-600">پروژه</th>
                <th className="text-right py-3 px-4 font-medium text-slate-600">نمره نهایی</th>
              </tr>
            </thead>
            <tbody>
              {grades.map((grade) => (
                <tr key={grade.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-emerald-100 rounded-full flex items-center justify-center">
                        <span className="text-emerald-700 text-xs font-bold">{grade.studentName[0]}</span>
                      </div>
                      <span className="font-medium text-slate-800 text-sm">{grade.studentName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 text-sm">{grade.courseName}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      grade.midterm >= 17 ? 'bg-emerald-100 text-emerald-700' :
                      grade.midterm >= 14 ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>{grade.midterm}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      grade.final >= 17 ? 'bg-emerald-100 text-emerald-700' :
                      grade.final >= 14 ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>{grade.final}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      grade.practical >= 17 ? 'bg-emerald-100 text-emerald-700' :
                      grade.practical >= 14 ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>{grade.practical}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      grade.project >= 17 ? 'bg-emerald-100 text-emerald-700' :
                      grade.project >= 14 ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>{grade.project}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      grade.total >= 17 ? 'bg-emerald-100 text-emerald-700' :
                      grade.total >= 14 ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>{grade.total}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default GradesPage;
