import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { students, grades, attendanceRecords } from '../../data';

const ParentPanel: React.FC = () => {
  const { user } = useAuth();
  // فرض می‌کنیم فرزند این ولی، دانش‌آموز با نام "علی محمدی" است
  const child = students.find(s => s.firstName === 'علی' && s.lastName === 'محمدی');
  const childGrades = grades.filter(g => g.studentName === child?.firstName + ' ' + child?.lastName);
  const childAttendance = attendanceRecords.filter(a => a.studentName === child?.firstName + ' ' + child?.lastName);
  const avgGrade = childGrades.length > 0 ? (childGrades.reduce((a, g) => a + g.total, 0) / childGrades.length).toFixed(1) : '0';
  const presentCount = childAttendance.filter(a => a.status === 'حاضر').length;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-l from-teal-600 to-teal-700 rounded-2xl p-6 text-white shadow-lg">
        <h2 className="text-xl font-bold mb-1">پنل ولی دانش‌آموز 👨‍👩‍👧</h2>
        <p className="text-teal-100 text-sm">سلام {user?.name}، به پنل اولیا خوش آمدید</p>
      </div>

      {/* Child Info */}
      {child && (
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <i className="fas fa-user-graduate text-teal-500"></i>
            اطلاعات فرزند
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-slate-50 rounded-lg">
              <p className="text-sm font-bold text-slate-800">{child.firstName} {child.lastName}</p>
              <p className="text-xs text-slate-500">نام</p>
            </div>
            <div className="text-center p-3 bg-slate-50 rounded-lg">
              <p className="text-sm font-bold text-slate-800">{child.field}</p>
              <p className="text-xs text-slate-500">رشته</p>
            </div>
            <div className="text-center p-3 bg-slate-50 rounded-lg">
              <p className="text-sm font-bold text-slate-800">{child.grade}</p>
              <p className="text-xs text-slate-500">پایه</p>
            </div>
            <div className="text-center p-3 bg-slate-50 rounded-lg">
              <p className="text-sm font-bold text-slate-800">{child.workshop}</p>
              <p className="text-xs text-slate-500">کارگاه</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <i className="fas fa-star text-emerald-600"></i>
            </div>
            <div>
              <p className="text-xs text-slate-500">معدل فرزند</p>
              <p className="text-xl font-bold text-slate-800">{avgGrade}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="fas fa-check-circle text-blue-600"></i>
            </div>
            <div>
              <p className="text-xs text-slate-500">روزهای حضور</p>
              <p className="text-xl font-bold text-slate-800">{presentCount}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <i className="fas fa-times-circle text-red-600"></i>
            </div>
            <div>
              <p className="text-xs text-slate-500">غیبت</p>
              <p className="text-xl font-bold text-slate-800">{childAttendance.filter(a => a.status === 'غایب').length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <i className="fas fa-chart-line text-purple-600"></i>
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
            <i className="fas fa-chart-bar text-emerald-500"></i>
            نمرات فرزند
          </h3>
          <div className="space-y-3">
            {childGrades.map((grade) => (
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
            <i className="fas fa-clipboard-check text-blue-500"></i>
            وضعیت حضور
          </h3>
          <div className="space-y-3">
            {childAttendance.map((record) => (
              <div key={record.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-slate-800">{record.courseName}</p>
                  <p className="text-xs text-slate-500">{record.date}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs ${
                  record.status === 'حاضر' ? 'bg-emerald-100 text-emerald-700' :
                  record.status === 'غایب' ? 'bg-red-100 text-red-700' :
                  record.status === 'تاخیر' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-blue-100 text-blue-700'
                }`}>{record.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <i className="fas fa-envelope text-orange-500"></i>
          پیام‌ها و اطلاعیه‌ها
        </h3>
        <div className="space-y-3">
          {[
            { from: 'مدیر هنرستان', text: 'جلسه اولیا و مربیان هفته آینده برگزار می‌شود', date: '۲ روز پیش' },
            { from: 'معاون آموزشی', text: 'نمرات میان‌ترم در سامانه ثبت شد', date: '۳ روز پیش' },
            { from: 'مشاور', text: 'جلسه مشاوره تحصیلی فردا ساعت ۱۴', date: '۵ روز پیش' },
          ].map((msg, i) => (
            <div key={i} className="flex items-start gap-3 p-3 border border-slate-200 rounded-lg">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                <i className="fas fa-envelope text-orange-500 text-xs"></i>
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <p className="text-sm font-medium text-slate-800">{msg.from}</p>
                  <span className="text-xs text-slate-400">{msg.date}</span>
                </div>
                <p className="text-sm text-slate-600 mt-1">{msg.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ParentPanel;
