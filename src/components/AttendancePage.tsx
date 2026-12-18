import React, { useState } from 'react';
import { attendanceRecords } from '../data';
import { students, courses } from '../data';

const AttendancePage: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState('1403/09/18');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [records, setRecords] = useState(attendanceRecords);

  const filteredRecords = records.filter(r => {
    const matchDate = r.date === selectedDate;
    const matchCourse = !selectedCourse || r.courseName === selectedCourse;
    return matchDate && matchCourse;
  });

  const stats = {
    present: filteredRecords.filter(r => r.status === 'حاضر').length,
    absent: filteredRecords.filter(r => r.status === 'غایب').length,
    late: filteredRecords.filter(r => r.status === 'تاخیر').length,
    leave: filteredRecords.filter(r => r.status === 'مرخصی').length,
  };

  const handleStatusChange = (id: string, status: 'حاضر' | 'غایب' | 'تاخیر' | 'مرخصی') => {
    setRecords(records.map(r => r.id === id ? { ...r, status } : r));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">حضور و غیاب</h2>
        <p className="text-sm text-slate-500">ثبت و مدیریت حضور دانش‌آموزان</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-slate-600 mb-1 block">تاریخ</label>
            <input
              type="text"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
          <div>
            <label className="text-xs text-slate-600 mb-1 block">درس</label>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="">همه دروس</option>
              {courses.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <button className="w-full bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
              <i className="fas fa-save ml-1"></i> ذخیره تغییرات
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-emerald-700">{stats.present}</p>
          <p className="text-xs text-emerald-600">حاضر</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-red-700">{stats.absent}</p>
          <p className="text-xs text-red-600">غایب</p>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-yellow-700">{stats.late}</p>
          <p className="text-xs text-yellow-600">تاخیر</p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-blue-700">{stats.leave}</p>
          <p className="text-xs text-blue-600">مرخصی</p>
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
                <th className="text-right py-3 px-4 font-medium text-slate-600">تاریخ</th>
                <th className="text-right py-3 px-4 font-medium text-slate-600">وضعیت</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((record) => (
                <tr key={record.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-emerald-100 rounded-full flex items-center justify-center">
                        <span className="text-emerald-700 text-xs font-bold">{record.studentName[0]}</span>
                      </div>
                      <span className="font-medium text-slate-800 text-sm">{record.studentName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 text-sm">{record.courseName}</td>
                  <td className="py-3 px-4 text-slate-600 text-sm font-mono">{record.date}</td>
                  <td className="py-3 px-4">
                    <select
                      value={record.status}
                      onChange={(e) => handleStatusChange(record.id, e.target.value as any)}
                      className={`px-2 py-1 rounded-lg text-xs border-0 font-medium ${
                        record.status === 'حاضر' ? 'bg-emerald-100 text-emerald-700' :
                        record.status === 'غایب' ? 'bg-red-100 text-red-700' :
                        record.status === 'تاخیر' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-blue-100 text-blue-700'
                      }`}
                    >
                      <option value="حاضر">حاضر</option>
                      <option value="غایب">غایب</option>
                      <option value="تاخیر">تاخیر</option>
                      <option value="مرخصی">مرخصی</option>
                    </select>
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

export default AttendancePage;
