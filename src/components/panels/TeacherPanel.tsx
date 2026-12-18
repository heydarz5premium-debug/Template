import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { courses, students, grades } from '../../data';

const TeacherPanel: React.FC = () => {
  const { user } = useAuth();
  const myCourses = courses.filter(c => c.teacherName.includes(user?.name?.split(' ')[0] || ''));

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-l from-emerald-600 to-emerald-700 rounded-2xl p-6 text-white shadow-lg">
        <h2 className="text-xl font-bold mb-1">پنل استاد 📚</h2>
        <p className="text-emerald-100 text-sm">سلام {user?.name}، به پنل اساتید خوش آمدید</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <i className="fas fa-book text-emerald-600"></i>
            </div>
            <div>
              <p className="text-xs text-slate-500">دروس من</p>
              <p className="text-xl font-bold text-slate-800">{myCourses.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="fas fa-clock text-blue-600"></i>
            </div>
            <div>
              <p className="text-xs text-slate-500">ساعات تدریس</p>
              <p className="text-xl font-bold text-slate-800">{myCourses.length * 2}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <i className="fas fa-users text-purple-600"></i>
            </div>
            <div>
              <p className="text-xs text-slate-500">دانش‌آموزان</p>
              <p className="text-xl font-bold text-slate-800">۲۵</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <i className="fas fa-book-open text-emerald-500"></i>
          دروس من
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {myCourses.map((course) => (
            <div key={course.id} className="border border-slate-200 rounded-xl p-4 hover:border-emerald-300 transition-colors">
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-bold text-slate-800 text-sm">{course.name}</h4>
                <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full text-xs">{course.units} واحد</span>
              </div>
              <div className="space-y-1 text-xs text-slate-500">
                <p><i className="fas fa-clock ml-1"></i>{course.schedule}</p>
                <p><i className="fas fa-tools ml-1"></i>کارگاه {course.workshop}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <i className="fas fa-calendar-alt text-blue-500"></i>
            برنامه هفتگی
          </h3>
          <div className="space-y-2">
            {[
              { day: 'شنبه', course: 'شبکه‌های کامپیوتری', time: '۸-۱۰' },
              { day: 'یکشنبه', course: 'سخت‌افزار کامپیوتر', time: '۸-۱۰' },
              { day: 'دوشنبه', course: '-', time: '-' },
              { day: 'سه‌شنبه', course: '-', time: '-' },
              { day: 'چهارشنبه', course: '-', time: '-' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50">
                <span className="text-sm font-medium text-slate-700 w-20">{item.day}</span>
                <span className="text-sm text-slate-600 flex-1">{item.course}</span>
                <span className="text-xs text-slate-400 font-mono">{item.time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <i className="fas fa-bell text-orange-500"></i>
            اطلاعیه‌ها
          </h3>
          <div className="space-y-3">
            {[
              { text: 'مهلت ثبت نمرات میان‌ترم تا پایان هفته', type: 'warning' },
              { text: 'جلسه شورای اساتید چهارشنبه ساعت ۱۴', type: 'info' },
              { text: 'کارگاه آموزشی روش تدریس فعال', type: 'success' },
            ].map((item, i) => (
              <div key={i} className={`p-3 rounded-lg border ${
                item.type === 'warning' ? 'bg-yellow-50 border-yellow-200' :
                item.type === 'info' ? 'bg-blue-50 border-blue-200' :
                'bg-emerald-50 border-emerald-200'
              }`}>
                <p className="text-sm text-slate-700">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherPanel;
