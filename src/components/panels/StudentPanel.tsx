import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { grades, courses, attendanceRecords } from '../../data';

const StudentPanel: React.FC = () => {
  const { user } = useAuth();
  const myGrades = grades.filter(g => g.studentName === user?.name);
  const avgGrade = myGrades.length > 0 ? (myGrades.reduce((a, g) => a + g.total, 0) / myGrades.length).toFixed(1) : '0';
  const myAttendance = attendanceRecords.filter(a => a.studentName === user?.name);
  const presentCount = myAttendance.filter(a => a.status === 'حاضر').length;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-l from-orange-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
        <h2 className="text-xl font-bold mb-1">پنل دانش‌آموز 🎓</h2>
        <p className="text-orange-100 text-sm">سلام {user?.name}، به پنل دانش‌آموزان خوش آمدید</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <i className="fas fa-star text-emerald-600"></i>
            </div>
            <div>
              <p className="text-xs text-slate-500">معدل</p>
              <p className="text-xl font-bold text-slate-800">{avgGrade}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="fas fa-book text-blue-600"></i>
            </div>
            <div>
              <p className="text-xs text-slate-500">تعداد دروس</p>
              <p className="text-xl font-bold text-slate-800">{courses.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <i className="fas fa-check-circle text-purple-600"></i>
            </div>
            <div>
              <p className="text-xs text-slate-500">حضور</p>
              <p className="text-xl font-bold text-slate-800">{presentCount}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <i className="fas fa-trophy text-orange-600"></i>
            </div>
            <div>
              <p className="text-xs text-slate-500">رتبه کلاس</p>
              <p className="text-xl font-bold text-slate-800">۳</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <i className="fas fa-chart-line text-emerald-500"></i>
            نمرات من
          </h3>
          <div className="space-y-3">
            {myGrades.map((grade) => (
              <div key={grade.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-slate-800">{grade.courseName}</p>
                  <p className="text-xs text-slate-500">میان‌ترم: {grade.midterm} | پایان‌ترم: {grade.final}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                  grade.total >= 17 ? 'bg-emerald-100 text-emerald-700' :
                  grade.total >= 14 ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>{grade.total}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <i className="fas fa-calendar-alt text-blue-500"></i>
            برنامه کلاسی
          </h3>
          <div className="space-y-2">
            {[
              { day: 'شنبه', course: 'شبکه‌های کامپیوتری', time: '۸-۱۰', room: 'کارگاه شبکه' },
              { day: 'یکشنبه', course: 'برنامه‌نویسی پایتون', time: '۱۰-۱۲', room: 'کارگاه برنامه' },
              { day: 'دوشنبه', course: 'سخت‌افزار', time: '۸-۱۰', room: 'کارگاه سخت‌افزار' },
              { day: 'سه‌شنبه', course: '-', time: '-', room: '-' },
              { day: 'چهارشنبه', course: '-', time: '-', room: '-' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50">
                <span className="text-sm font-medium text-slate-700 w-20">{item.day}</span>
                <span className="text-sm text-slate-600 flex-1">{item.course}</span>
                <span className="text-xs text-slate-400">{item.room}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <i className="fas fa-tasks text-purple-500"></i>
          تکالیف
        </h3>
        <div className="space-y-3">
          {[
            { title: 'تمرین شبکه - فصل ۳', due: '۲ روز دیگر', status: 'pending' },
            { title: 'پروژه برنامه‌نویسی', due: '۵ روز دیگر', status: 'pending' },
            { title: 'تمرین سخت‌افزار', due: 'انجام شده', status: 'done' },
          ].map((task, i) => (
            <div key={i} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${task.status === 'done' ? 'bg-emerald-500' : 'bg-orange-500'}`}></div>
                <span className="text-sm text-slate-700">{task.title}</span>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full ${
                task.status === 'done' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'
              }`}>{task.due}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudentPanel;
