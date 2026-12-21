import React, { useState, useEffect, useRef } from 'react';
import { PageType } from './types';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SettingsProvider, useSettings } from './contexts/SettingsContext';
import { ToastProvider } from './components/Toast';
import LoginPage from './components/auth/LoginPage';
import RegisterPage from './components/auth/RegisterPage';
import RoleSelectionPage from './components/auth/RoleSelectionPage';
import UserMenu from './components/UserMenu';
import Sidebar from './components/Sidebar';
import ComingSoonPage from './components/ComingSoonPage';
import SemestersPage from './components/SemestersPage';
import FieldsPage from './components/FieldsPage';
import CampusesPage from './components/CampusesPage';
import BuildingsPage from './components/BuildingsPage';
import FloorsPage from './components/FloorsPage';
import LocationsPage from './components/LocationsPage';
import SpaceOverviewPage from './components/SpaceOverviewPage';
import Dashboard from './components/Dashboard';
import StudentsPage from './components/StudentsPage';
import TeachersPage from './components/TeachersPage';
import CoursesPage from './components/CoursesPage';
import WorkshopsPage from './components/WorkshopsPage';
import AttendancePage from './components/AttendancePage';
import GradesPage from './components/GradesPage';
import ReportsPage from './components/ReportsPage';
import SettingsPage from './components/SettingsPage';
import AdminPanel from './components/panels/AdminPanel';
import PrincipalPanel from './components/panels/PrincipalPanel';
import VicePrincipalPanel from './components/panels/VicePrincipalPanel';
import TeacherPanel from './components/panels/TeacherPanel';
import StudentPanel from './components/panels/StudentPanel';
import ParentPanel from './components/panels/ParentPanel';
import UsersPage from './components/UsersPage';
import SchedulesPage from './components/SchedulesPage';
import PersonnelPage from './components/PersonnelPage';

const PAGE_TITLES: Partial<Record<PageType, string>> = {
  dashboard: 'داشبورد',
  students: 'دانش‌آموزان',
  teachers: 'دبیران و هنرآموزان',
  semesters: 'نیمسال‌های تحصیلی',
  fields: 'رشته‌های تحصیلی',
  courses: 'دروس',
  schedule: 'برنامه هفتگی',
  campuses: 'پردیس‌ها',
  buildings: 'ساختمان‌ها',
  floors: 'طبقات',
  locations: 'فضاها',
  'space-overview': 'نمای کلی فضاها',
  workshops: 'کارگاه‌ها',
  grades: 'نمرات',
  attendance: 'حضور و غیاب',
  representatives: 'نمایندگان کلاس',
  disciplinary: 'موارد انضباطی',
  'gate-passes': 'ورود و خروج',
  'student-groups': 'گروه‌های کارگاهی',
  reports: 'گزارشات',
  messages: 'پیام‌ها',
  assignments: 'تکالیف',
  settings: 'تنظیمات',
  profile: 'پروفایل',
  users: 'مدیریت کاربران',
  personnel: 'مدیریت جامع کاربران',
};

const CURRENT_PAGE_KEY = 'current-page';

const AppContent: React.FC = () => {
  const { user, isAuthenticated, isLoading, pendingRoles } = useAuth();
  const { settings } = useSettings();

  const [currentPage, setCurrentPageState] = useState<PageType>(() => {
    try {
      const saved = localStorage.getItem(CURRENT_PAGE_KEY);
      if (saved && Object.keys(PAGE_TITLES).includes(saved)) {
        return saved as PageType;
      }
      return 'dashboard';
    } catch {
      return 'dashboard';
    }
  });

  const setCurrentPage = (page: PageType) => {
    setCurrentPageState(page);
    try {
      localStorage.setItem(CURRENT_PAGE_KEY, page);
    } catch { /* ignore */ }
  };

  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => {
    const saved = localStorage.getItem('sidebarOpen');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [authPage, setAuthPage] = useState<'login' | 'register'>('login');

  const toggleSidebar = () => {
    const newState = !sidebarOpen;
    setSidebarOpen(newState);
    localStorage.setItem('sidebarOpen', JSON.stringify(newState));
  };

  const prevActiveRoleRef = useRef<string | undefined>(undefined);
  const prevUserIdRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    const currentRole = user?.activeRole || user?.role;
    const currentUserId = user?.id;

    if (
      prevUserIdRef.current !== undefined &&
      currentUserId !== undefined &&
      prevUserIdRef.current === currentUserId &&
      prevActiveRoleRef.current !== undefined &&
      currentRole !== undefined &&
      prevActiveRoleRef.current !== currentRole
    ) {
      setCurrentPageState('dashboard');
      try {
        localStorage.setItem(CURRENT_PAGE_KEY, 'dashboard');
      } catch { /* ignore */ }
    }

    prevActiveRoleRef.current = currentRole;
    prevUserIdRef.current = currentUserId;
  }, [user?.activeRole, user?.role, user?.id]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      setCurrentPageState('dashboard');
      try {
        localStorage.removeItem(CURRENT_PAGE_KEY);
      } catch { /* ignore */ }
    }
  }, [isAuthenticated, isLoading]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900 to-slate-900 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="w-20 h-20 bg-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <i className="fas fa-graduation-cap text-white text-3xl"></i>
          </div>
          <h2 className="text-xl font-bold mb-2">سامانه مدیریت هنرستان</h2>
          <p className="text-emerald-200 text-sm">در حال بارگذاری...</p>
          <div className="mt-4 flex justify-center">
            <div className="w-8 h-8 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
          </div>
        </div>
      </div>
    );
  }

  if (pendingRoles && pendingRoles.length > 0) {
    return <RoleSelectionPage />;
  }

  if (!isAuthenticated) {
    if (authPage === 'login') {
      return <LoginPage onSwitchToRegister={() => setAuthPage('register')} />;
    } else {
      return <RegisterPage onSwitchToLogin={() => setAuthPage('login')} />;
    }
  }

  const activeRole = user?.activeRole || user?.role;
  const pageTitle = PAGE_TITLES[currentPage] || 'داشبورد';

  const renderPage = () => {
    if (currentPage === 'dashboard') {
      switch (activeRole) {
        case 'admin': return <AdminPanel />;
        case 'principal': return <PrincipalPanel />;
        case 'vice_principal': return <VicePrincipalPanel />;
        case 'teacher': return <TeacherPanel />;
        case 'student': return <StudentPanel />;
        case 'parent': return <ParentPanel />;
        default: return <Dashboard />;
      }
    }

    switch (currentPage) {
      case 'students': return <StudentsPage />;
      case 'teachers': return <TeachersPage />;
      case 'courses': return <CoursesPage />;
      case 'workshops': return <WorkshopsPage />;
      case 'attendance': return <AttendancePage />;
      case 'grades': return <GradesPage />;
      case 'reports': return <ReportsPage />;
      case 'settings': return <SettingsPage />;
      case 'profile': return <ProfilePage />;
      case 'schedule': return <SchedulesPage />;
      case 'assignments': return <AssignmentsPage />;
      case 'messages': return <MessagesPage />;

      case 'semesters': return <SemestersPage />;
      case 'fields': return <FieldsPage />;
      case 'campuses': return <CampusesPage />;
      case 'buildings': return <BuildingsPage />;
      case 'floors': return <FloorsPage />;
      case 'locations': return <LocationsPage />;
      case 'space-overview': return <SpaceOverviewPage />;

      case 'representatives': return <ComingSoonPage title="نمایندگان کلاس" description="مدیریت نمایندگان و جانشین‌های کلاس در فاز بعدی اضافه می‌شود" />;
      case 'disciplinary': return <ComingSoonPage title="موارد انضباطی" description="ثبت و مدیریت موارد انضباطی در فاز بعدی اضافه می‌شود" />;
      case 'gate-passes': return <ComingSoonPage title="ورود و خروج" description="ثبت ورود و خروج هنرجویان در فاز بعدی اضافه می‌شود" />;
      case 'student-groups': return <ComingSoonPage title="گروه‌های کارگاهی" description="مدیریت گروه‌بندی کارگاهی در فاز بعدی اضافه می‌شود" />;

      case 'users': return <UsersPage />;
      case 'personnel': return <PersonnelPage />;

      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden" dir="rtl">
      <Sidebar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        toggleSidebar={toggleSidebar}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-slate-200 px-4 lg:px-6 py-3 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={toggleSidebar}
              className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors"
              title={sidebarOpen ? 'بستن منو' : 'باز کردن منو'}
            >
              <i className={`fas ${sidebarOpen ? 'fa-times' : 'fa-bars'} text-slate-600`}></i>
            </button>
            <div>
              <h1 className="text-lg font-bold text-slate-800">{pageTitle}</h1>
              <p className="text-xs text-slate-500 hidden sm:block">{settings.schoolName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="relative w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors">
              <i className="fas fa-bell text-slate-600 text-sm"></i>
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[10px] flex items-center justify-center">3</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 bg-slate-100 rounded-lg px-3 py-2">
              <i className="fas fa-calendar-alt text-slate-500 text-xs"></i>
              <span className="text-xs text-slate-600">۱۸ آذر ۱۴۰۳</span>
            </div>

            <UserMenu />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

// ============ صفحات کمکی ============

const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const activeRole = user?.activeRole || user?.role;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-800">پروفایل کاربری</h2>
      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center text-white text-2xl font-bold">
            {user?.name?.[0]}
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">{user?.name}</h3>
            <p className="text-sm text-slate-500">{user?.email}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-slate-600 mb-1 block">نام کاربری</label>
            <input type="text" value={user?.username} readOnly className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50" />
          </div>
          <div>
            <label className="text-xs text-slate-600 mb-1 block">شماره تماس</label>
            <input type="text" value={user?.phone || ''} readOnly className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50" />
          </div>
          <div>
            <label className="text-xs text-slate-600 mb-1 block">کد ملی</label>
            <input type="text" value={user?.nationalId || 'ثبت نشده'} readOnly className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50" />
          </div>
          <div>
            <label className="text-xs text-slate-600 mb-1 block">نقش فعال</label>
            <input type="text" value={activeRole || ''} readOnly className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50" />
          </div>
        </div>
      </div>
    </div>
  );
};

const SchedulePage: React.FC = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-800">برنامه کلاسی</h2>
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="py-3 px-4 text-right font-medium text-slate-600">روز</th>
              <th className="py-3 px-4 text-right font-medium text-slate-600">ساعت ۸-۱۰</th>
              <th className="py-3 px-4 text-right font-medium text-slate-600">ساعت ۱۰-۱۲</th>
              <th className="py-3 px-4 text-right font-medium text-slate-600">ساعت ۱۴-۱۶</th>
            </tr>
          </thead>
          <tbody>
            {[
              { day: 'شنبه', c1: 'شبکه', c2: '-', c3: '-' },
              { day: 'یکشنبه', c1: 'سخت‌افزار', c2: 'برنامه‌نویسی', c3: '-' },
              { day: 'دوشنبه', c1: 'الکترونیک', c2: '-', c3: 'جوشکاری' },
              { day: 'سه‌شنبه', c1: 'تراشکاری', c2: '-', c3: '-' },
              { day: 'چهارشنبه', c1: '-', c2: 'تاسیسات', c3: '-' },
            ].map((row, i) => (
              <tr key={i} className="border-t border-slate-100">
                <td className="py-3 px-4 font-medium text-slate-800">{row.day}</td>
                <td className="py-3 px-4 text-slate-600">{row.c1}</td>
                <td className="py-3 px-4 text-slate-600">{row.c2}</td>
                <td className="py-3 px-4 text-slate-600">{row.c3}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AssignmentsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-800">تکالیف</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { title: 'تمرین شبکه - فصل ۳', course: 'شبکه‌های کامپیوتری', due: '۲ روز دیگر', status: 'pending' },
          { title: 'پروژه برنامه‌نویسی', course: 'برنامه‌نویسی پایتون', due: '۵ روز دیگر', status: 'pending' },
          { title: 'تمرین سخت‌افزار', course: 'سخت‌افزار', due: 'انجام شده', status: 'done' },
          { title: 'گزارش کارگاه الکترونیک', course: 'مدارهای الکترونیکی', due: '۱ هفته دیگر', status: 'pending' },
        ].map((task, i) => (
          <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h4 className="font-bold text-slate-800 text-sm">{task.title}</h4>
                <p className="text-xs text-slate-500 mt-1">{task.course}</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs ${
                task.status === 'done' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'
              }`}>{task.due}</span>
            </div>
            <button className={`w-full py-2 rounded-lg text-sm font-medium ${
              task.status === 'done'
                ? 'bg-slate-100 text-slate-500 cursor-not-allowed'
                : 'bg-emerald-500 text-white hover:bg-emerald-600'
            }`}>
              {task.status === 'done' ? 'انجام شده ✓' : 'ارسال تکلیف'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const MessagesPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-800">پیام‌ها</h2>
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {[
          { from: 'مدیر هنرستان', subject: 'جلسه اولیا و مربیان', text: 'جلسه اولیا و مربیان هفته آینده برگزار می‌شود...', date: '۲ روز پیش', unread: true },
          { from: 'معاون آموزشی', subject: 'نمرات میان‌ترم', text: 'نمرات میان‌ترم در سامانه ثبت شد...', date: '۳ روز پیش', unread: true },
          { from: 'مشاور تحصیلی', subject: 'جلسه مشاوره', text: 'جلسه مشاوره تحصیلی فردا ساعت ۱۴...', date: '۵ روز پیش', unread: false },
          { from: 'استاد موسوی', subject: 'تغییر ساعت کلاس', text: 'ساعت کلاس شبکه از ۸ به ۱۰ تغییر کرد...', date: '۱ هفته پیش', unread: false },
        ].map((msg, i) => (
          <div key={i} className={`p-4 border-b border-slate-100 hover:bg-slate-50 cursor-pointer ${msg.unread ? 'bg-blue-50/50' : ''}`}>
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${msg.unread ? 'bg-blue-100' : 'bg-slate-100'}`}>
                  <i className={`fas fa-envelope ${msg.unread ? 'text-blue-500' : 'text-slate-400'} text-sm`}></i>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className={`text-sm ${msg.unread ? 'font-bold text-slate-800' : 'font-medium text-slate-600'}`}>{msg.from}</p>
                    {msg.unread && <span className="w-2 h-2 bg-blue-500 rounded-full"></span>}
                  </div>
                  <p className="text-sm text-slate-700 mt-0.5">{msg.subject}</p>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-1">{msg.text}</p>
                </div>
              </div>
              <span className="text-xs text-slate-400 whitespace-nowrap">{msg.date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <SettingsProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </SettingsProvider>
    </AuthProvider>
  );
};

export default App;