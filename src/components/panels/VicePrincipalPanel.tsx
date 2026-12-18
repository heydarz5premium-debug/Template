import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { students, attendanceRecords } from '../../data';

const VicePrincipalPanel: React.FC = () => {
  const { user } = useAuth();
  const todayAttendance = attendanceRecords.filter(a => a.date === '1403/09/18');
  const present = todayAttendance.filter(a => a.status === 'حاضر').length;
  const absent = todayAttendance.filter(a => a.status === 'غایب').length;
  const late = todayAttendance.filter(a => a.status === 'تاخیر').length;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-l from-purple-600 to-purple-700 rounded-2xl p-6 text-white shadow-lg">
        <h2 className="text-xl font-bold mb-1">پنل معاونت 📋</h2>
        <p className="text-purple-100 text-sm">سلام {user?.name}، به پنل معاونت خوش آمدید</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-emerald-700">{present}</p>
          <p className="text-sm text-emerald-600 mt-1">حاضر امروز</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-red-700">{absent}</p>
          <p className="text-sm text-red-600 mt-1">غایب امروز</p>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-yellow-700">{late}</p>
          <p className="text-sm text-yellow-600 mt-1">تاخیر امروز</p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-blue-700">{students.length}</p>
          <p className="text-sm text-blue-600 mt-1">کل دانش‌آموزان</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <i className="fas fa-clipboard-check text-purple-500"></i>
            وضعیت حضور امروز
          </h3>
          <div className="space-y-2">
            {todayAttendance.slice(0, 5).map((record) => (
              <div key={record.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-purple-700 text-xs font-bold">{record.studentName[0]}</span>
                  </div>
                  <span className="text-sm text-slate-700">{record.studentName}</span>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs ${
                  record.status === 'حاضر' ? 'bg-emerald-100 text-emerald-700' :
                  record.status === 'غایب' ? 'bg-red-100 text-red-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>{record.status}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <i className="fas fa-tasks text-blue-500"></i>
            وظایف امروز
          </h3>
          <div className="space-y-3">
            {[
              { text: 'بررسی حضور و غیاب کلاس‌ها', done: true },
              { text: 'تهیه گزارش هفتگی حضور', done: false },
              { text: 'پیگیری غیبت‌های مکرر', done: false },
              { text: 'برنامه‌ریزی امتحانات میان‌ترم', done: false },
            ].map((task, i) => (
              <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  task.done ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300'
                }`}>
                  {task.done && <i className="fas fa-check text-white text-xs"></i>}
                </div>
                <span className={`text-sm ${task.done ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{task.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VicePrincipalPanel;
