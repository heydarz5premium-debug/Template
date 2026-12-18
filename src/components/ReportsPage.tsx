import React from 'react';
import { students, teachers, courses, workshops, grades, attendanceRecords } from '../data';

const ReportsPage: React.FC = () => {
  const fieldStats = [
    { field: 'کامپیوتر', students: students.filter(s => s.field === 'کامپیوتر').length, teachers: teachers.filter(t => t.specialization.includes('برنامه') || t.specialization.includes('شبکه') || t.specialization.includes('سخت')).length },
    { field: 'برق', students: students.filter(s => s.field === 'برق').length, teachers: teachers.filter(t => t.specialization.includes('الکترونیک') || t.specialization.includes('تاسیسات')).length },
    { field: 'مکانیک', students: students.filter(s => s.field === 'مکانیک').length, teachers: teachers.filter(t => t.specialization.includes('تراش') || t.specialization.includes('جوش')).length },
    { field: 'عمران', students: students.filter(s => s.field === 'عمران').length, teachers: teachers.filter(t => t.specialization.includes('نقشه')).length },
  ];

  const attendanceRate = ((attendanceRecords.filter(a => a.status === 'حاضر').length / attendanceRecords.length) * 100).toFixed(0);
  const avgGrade = (grades.reduce((a, g) => a + g.total, 0) / grades.length).toFixed(1);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">گزارشات</h2>
        <p className="text-sm text-slate-500">آمار و گزارش‌های جامع هنرستان</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-5 text-white">
          <i className="fas fa-user-graduate text-2xl mb-2 opacity-80"></i>
          <p className="text-2xl font-bold">{students.length}</p>
          <p className="text-xs opacity-80">کل دانش‌آموزان</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-5 text-white">
          <i className="fas fa-chalkboard-teacher text-2xl mb-2 opacity-80"></i>
          <p className="text-2xl font-bold">{teachers.length}</p>
          <p className="text-xs opacity-80">کل اساتید</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-5 text-white">
          <i className="fas fa-percentage text-2xl mb-2 opacity-80"></i>
          <p className="text-2xl font-bold">{attendanceRate}%</p>
          <p className="text-xs opacity-80">نرخ حضور</p>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-5 text-white">
          <i className="fas fa-star text-2xl mb-2 opacity-80"></i>
          <p className="text-2xl font-bold">{avgGrade}</p>
          <p className="text-xs opacity-80">میانگین نمرات</p>
        </div>
      </div>

      {/* Field Report */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <i className="fas fa-chart-bar text-blue-500"></i>
          گزارش تفکیکی رشته‌ها
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="text-right py-3 px-4 font-medium text-slate-600">رشته</th>
                <th className="text-right py-3 px-4 font-medium text-slate-600">تعداد دانش‌آموز</th>
                <th className="text-right py-3 px-4 font-medium text-slate-600">تعداد استاد</th>
                <th className="text-right py-3 px-4 font-medium text-slate-600">نسبت استاد به دانش‌آموز</th>
                <th className="text-right py-3 px-4 font-medium text-slate-600">نمودار</th>
              </tr>
            </thead>
            <tbody>
              {fieldStats.map((fs, i) => (
                <tr key={i} className="border-b border-slate-50">
                  <td className="py-3 px-4 font-medium text-slate-800">{fs.field}</td>
                  <td className="py-3 px-4 text-slate-600">{fs.students} نفر</td>
                  <td className="py-3 px-4 text-slate-600">{fs.teachers} نفر</td>
                  <td className="py-3 px-4 text-slate-600">{fs.teachers > 0 ? `1:${Math.round(fs.students / fs.teachers)}` : '-'}</td>
                  <td className="py-3 px-4">
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${(fs.students / students.length) * 100}%` }}
                      ></div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Workshop Report */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <i className="fas fa-tools text-orange-500"></i>
          گزارش وضعیت کارگاه‌ها
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-emerald-700">{workshops.filter(w => w.status === 'فعال').length}</p>
            <p className="text-sm text-emerald-600 mt-1">کارگاه فعال</p>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-yellow-700">{workshops.filter(w => w.status === 'تعمیر').length}</p>
            <p className="text-sm text-yellow-600 mt-1">در حال تعمیر</p>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-red-700">{workshops.filter(w => w.status === 'غیرفعال').length}</p>
            <p className="text-sm text-red-600 mt-1">غیرفعال</p>
          </div>
        </div>
      </div>

      {/* Grade Distribution */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <i className="fas fa-chart-pie text-purple-500"></i>
          توزیع نمرات
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-emerald-50 rounded-xl">
            <p className="text-2xl font-bold text-emerald-700">{grades.filter(g => g.total >= 17).length}</p>
            <p className="text-xs text-emerald-600 mt-1">عالی (۱۷ به بالا)</p>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-xl">
            <p className="text-2xl font-bold text-blue-700">{grades.filter(g => g.total >= 14 && g.total < 17).length}</p>
            <p className="text-xs text-blue-600 mt-1">خوب (۱۴ تا ۱۷)</p>
          </div>
          <div className="text-center p-4 bg-yellow-50 rounded-xl">
            <p className="text-2xl font-bold text-yellow-700">{grades.filter(g => g.total >= 10 && g.total < 14).length}</p>
            <p className="text-xs text-yellow-600 mt-1">قابل قبول (۱۰ تا ۱۴)</p>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-xl">
            <p className="text-2xl font-bold text-red-700">{grades.filter(g => g.total < 10).length}</p>
            <p className="text-xs text-red-600 mt-1">مردود (زیر ۱۰)</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
