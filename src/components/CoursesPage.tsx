import React from 'react';
import { courses } from '../data';

const CoursesPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">مدیریت دروس</h2>
          <p className="text-sm text-slate-500">مجموع {courses.length} درس تعریف شده</p>
        </div>
        <button className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-sm">
          <i className="fas fa-plus"></i>
          تعریف درس جدید
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {courses.map((course) => (
          <div key={course.id} className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-indigo-500 rounded-xl flex items-center justify-center text-white">
                  <i className="fas fa-book text-sm"></i>
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">{course.name}</h4>
                  <p className="text-xs text-slate-500 font-mono">{course.code}</p>
                </div>
              </div>
              <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs font-bold">{course.units} واحد</span>
            </div>
            <div className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
              <div className="flex items-center gap-2">
                <i className="fas fa-tag text-slate-400 w-4"></i>
                <span>رشته: {course.field}</span>
              </div>
              <div className="flex items-center gap-2">
                <i className="fas fa-tools text-slate-400 w-4"></i>
                <span>کارگاه: {course.workshop}</span>
              </div>
                <div className="flex items-center gap-2">
                  <i className="fas fa-user text-slate-400 w-4"></i>
                  <span>استاد: {course.teacherName}</span>
                </div>              <div className="flex items-center gap-2">
                <i className="fas fa-clock text-slate-400 w-4"></i>
                <span>زمان: {course.schedule}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CoursesPage;
