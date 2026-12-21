import React, { useState, useEffect, useMemo, useRef } from 'react';
import { PageType, UserRole } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';

interface SidebarProps {
  currentPage: PageType;
  setCurrentPage: (page: PageType) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  toggleSidebar: () => void;
}

interface MenuItem {
  key: PageType;
  label: string;
  icon: string;
}

interface MenuGroup {
  key: string;
  label: string;
  icon: string;
  items: MenuItem[];
}

// ============ گروه‌بندی برای admin, principal, vice_principal ============
const ADMIN_GROUPS: MenuGroup[] = [
  {
    key: 'users-management',
    label: 'مدیریت کاربران',
    icon: 'fa-users',
    items: [
      { key: 'personnel', label: 'مدیریت جامع کاربران', icon: 'fa-users-cog' },
      { key: 'users', label: 'کاربران سامانه', icon: 'fa-users' },
      { key: 'students', label: 'دانش‌آموزان', icon: 'fa-user-graduate' },
      { key: 'teachers', label: 'دبیران و هنرآموزان', icon: 'fa-chalkboard-teacher' },
    ],
  },
  {
    key: 'educational',
    label: 'مدیریت آموزشی',
    icon: 'fa-book-open',
    items: [
      { key: 'semesters', label: 'نیمسال‌ها', icon: 'fa-calendar-alt' },
      { key: 'fields', label: 'رشته‌ها', icon: 'fa-graduation-cap' },
      { key: 'courses', label: 'دروس', icon: 'fa-book' },
      { key: 'schedule', label: 'برنامه هفتگی', icon: 'fa-table' },
    ],
  },
  {
    key: 'spaces',
    label: 'مدیریت فضا',
    icon: 'fa-building',
    items: [
      { key: 'campuses', label: 'پردیس‌ها', icon: 'fa-map-marked-alt' },
      { key: 'buildings', label: 'ساختمان‌ها', icon: 'fa-building' },
      { key: 'floors', label: 'طبقات', icon: 'fa-layer-group' },
      { key: 'locations', label: 'فضاها', icon: 'fa-door-open' },
      { key: 'space-overview', label: 'نمای کلی', icon: 'fa-sitemap' },
      { key: 'workshops', label: 'کارگاه‌ها', icon: 'fa-tools' },
    ],
  },
  {
    key: 'evaluation',
    label: 'ارزشیابی',
    icon: 'fa-star',
    items: [
      { key: 'grades', label: 'نمرات', icon: 'fa-star' },
      { key: 'attendance', label: 'حضور و غیاب', icon: 'fa-clipboard-check' },
      { key: 'representatives', label: 'نمایندگان کلاس', icon: 'fa-user-tie' },
    ],
  },
  {
    key: 'discipline',
    label: 'انضباطی و ورود/خروج',
    icon: 'fa-exclamation-triangle',
    items: [
      { key: 'disciplinary', label: 'موارد انضباطی', icon: 'fa-exclamation-circle' },
      { key: 'gate-passes', label: 'ورود و خروج', icon: 'fa-door-open' },
    ],
  },
  {
    key: 'grouping',
    label: 'گروه‌بندی کارگاهی',
    icon: 'fa-users-rectangle',
    items: [
      { key: 'student-groups', label: 'گروه‌های کارگاهی', icon: 'fa-users' },
    ],
  },
  {
    key: 'reports',
    label: 'گزارش‌ها',
    icon: 'fa-chart-bar',
    items: [
      { key: 'reports', label: 'گزارشات', icon: 'fa-file-alt' },
    ],
  },
  {
    key: 'communication',
    label: 'ارتباطات',
    icon: 'fa-envelope',
    items: [
      { key: 'messages', label: 'پیام‌ها', icon: 'fa-envelope' },
    ],
  },
];

// ============ گروه‌بندی برای teacher ============
const TEACHER_GROUPS: MenuGroup[] = [
  {
    key: 'my-teaching',
    label: 'امور آموزشی',
    icon: 'fa-chalkboard',
    items: [
      { key: 'schedule', label: 'برنامه کلاسی', icon: 'fa-calendar-alt' },
      { key: 'students', label: 'دانش‌آموزان من', icon: 'fa-user-graduate' },
    ],
  },
  {
    key: 'evaluation',
    label: 'ارزشیابی',
    icon: 'fa-star',
    items: [
      { key: 'grades', label: 'ثبت نمرات', icon: 'fa-star' },
      { key: 'attendance', label: 'حضور و غیاب', icon: 'fa-clipboard-check' },
    ],
  },
  {
    key: 'discipline',
    label: 'انضباطی',
    icon: 'fa-exclamation-triangle',
    items: [
      { key: 'disciplinary', label: 'موارد انضباطی', icon: 'fa-exclamation-circle' },
    ],
  },
  {
    key: 'extras',
    label: 'سایر',
    icon: 'fa-ellipsis-h',
    items: [
      { key: 'assignments', label: 'تکالیف', icon: 'fa-tasks' },
      { key: 'messages', label: 'پیام‌ها', icon: 'fa-envelope' },
    ],
  },
];

// ============ گروه‌بندی برای student ============
const STUDENT_GROUPS: MenuGroup[] = [
  {
    key: 'my-class',
    label: 'کلاس من',
    icon: 'fa-school',
    items: [
      { key: 'schedule', label: 'برنامه کلاسی', icon: 'fa-calendar-alt' },
      { key: 'assignments', label: 'تکالیف', icon: 'fa-tasks' },
    ],
  },
  {
    key: 'my-records',
    label: 'سوابق من',
    icon: 'fa-file-alt',
    items: [
      { key: 'grades', label: 'نمرات', icon: 'fa-star' },
      { key: 'attendance', label: 'حضور و غیاب', icon: 'fa-clipboard-check' },
    ],
  },
  {
    key: 'communication',
    label: 'ارتباطات',
    icon: 'fa-envelope',
    items: [
      { key: 'messages', label: 'پیام‌ها', icon: 'fa-envelope' },
    ],
  },
];

// ============ گروه‌بندی برای parent ============
const PARENT_GROUPS: MenuGroup[] = [
  {
    key: 'my-children',
    label: 'فرزندان من',
    icon: 'fa-children',
    items: [
      { key: 'grades', label: 'نمرات فرزند', icon: 'fa-star' },
      { key: 'attendance', label: 'حضور فرزند', icon: 'fa-clipboard-check' },
    ],
  },
  {
    key: 'communication',
    label: 'ارتباطات',
    icon: 'fa-envelope',
    items: [
      { key: 'messages', label: 'پیام‌ها', icon: 'fa-envelope' },
    ],
  },
];

const roleLabels: Record<UserRole, string> = {
  admin: 'مدیر سیستم',
  principal: 'مدیر هنرستان',
  vice_principal: 'معاون',
  teacher: 'استاد',
  student: 'دانش‌آموز',
  parent: 'ولی دانش‌آموز',
};

const getGroupsByRole = (role: UserRole): MenuGroup[] => {
  switch (role) {
    case 'admin':
    case 'principal':
    case 'vice_principal':
      return ADMIN_GROUPS;
    case 'teacher':
      return TEACHER_GROUPS;
    case 'student':
      return STUDENT_GROUPS;
    case 'parent':
      return PARENT_GROUPS;
    default:
      return [];
  }
};

const SIDEBAR_OPEN_GROUP_KEY = 'sidebar-open-group';

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, isOpen, setIsOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();
  const { settings } = useSettings();

  const activeRole: UserRole | undefined = user?.activeRole || user?.role;
  const groups = useMemo(() => (activeRole ? getGroupsByRole(activeRole) : []), [activeRole]);
  const displayRoleLabel = activeRole ? roleLabels[activeRole] : '';

  // ============ openGroup (تک گروه باز) ============
  const [openGroup, setOpenGroup] = useState<string | null>(() => {
    try {
      return localStorage.getItem(SIDEBAR_OPEN_GROUP_KEY) || null;
    } catch {
      return null;
    }
  });

  // ============ اطمینان از باز بودن گروه حاوی صفحه فعال (در mount اولیه) ============
  useEffect(() => {
    const activeGroup = groups.find((g) => g.items.some((item) => item.key === currentPage));
    if (activeGroup) {
      setOpenGroup(activeGroup.key);
      try {
        localStorage.setItem(SIDEBAR_OPEN_GROUP_KEY, activeGroup.key);
      } catch { /* ignore */ }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ============ توگل گروه (با بستن گروه قبلی) ============
  const toggleGroup = (groupKey: string) => {
    setOpenGroup((prev) => {
      const next = prev === groupKey ? null : groupKey;
      try {
        if (next) {
          localStorage.setItem(SIDEBAR_OPEN_GROUP_KEY, next);
        } else {
          localStorage.removeItem(SIDEBAR_OPEN_GROUP_KEY);
        }
      } catch { /* ignore */ }
      return next;
    });
  };

  // ============ کلیک روی آیتم ============
  const handleItemClick = (item: MenuItem, groupKey: string) => {
    setCurrentPage(item.key);
    setOpenGroup(groupKey);
    try {
      localStorage.setItem(SIDEBAR_OPEN_GROUP_KEY, groupKey);
    } catch { /* ignore */ }
    if (window.innerWidth < 1024) {
      setIsOpen(false);
    }
  };

  // ============ Flyout state (برای حالت collapsed) ============
  const [hoveredGroupKey, setHoveredGroupKey] = useState<string | null>(null);
  const [flyoutPosition, setFlyoutPosition] = useState<{ top: number; right: number } | null>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCloseTimeout = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };

  const scheduleCloseFlyout = () => {
    clearCloseTimeout();
    closeTimeoutRef.current = setTimeout(() => {
      setHoveredGroupKey(null);
      setFlyoutPosition(null);
    }, 150);
  };

  const handleGroupMouseEnter = (group: MenuGroup, e: React.MouseEvent<HTMLButtonElement>) => {
    if (isOpen) return;
    clearCloseTimeout();
    const rect = e.currentTarget.getBoundingClientRect();
    setHoveredGroupKey(group.key);
    setFlyoutPosition({
      top: rect.top,
      right: window.innerWidth - rect.left + 8,
    });
  };

  const handleGroupMouseLeave = () => {
    if (isOpen) return;
    scheduleCloseFlyout();
  };

  const handleFlyoutMouseEnter = () => {
    clearCloseTimeout();
  };

  const handleFlyoutMouseLeave = () => {
    scheduleCloseFlyout();
  };

  // پاک‌سازی timeout در unmount
  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  // Flyout باید فقط در حالت collapsed و در دسکتاپ نمایش داده شود
  const showFlyout = !isOpen && hoveredGroupKey !== null && flyoutPosition !== null;

  const hoveredGroup = showFlyout ? groups.find((g) => g.key === hoveredGroupKey) : null;

  return (
    <>
      {/* Overlay برای موبایل */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 right-0 h-full bg-gradient-to-b from-slate-900 to-slate-800 text-white z-50 transition-all duration-300 shadow-2xl
          ${isOpen ? 'translate-x-0 w-64' : 'translate-x-full lg:translate-x-0 lg:w-20'}
          lg:static lg:z-auto flex flex-col`}
      >
        {/* Header */}
        <div className={`border-b border-slate-700 flex-shrink-0 ${isOpen ? 'p-5' : 'lg:p-3'}`}>
          <div className={`flex items-center ${isOpen ? 'gap-3' : 'lg:justify-center'}`}>
            <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center flex-shrink-0">
              <i className="fas fa-graduation-cap text-white text-lg"></i>
            </div>
            {isOpen && (
              <div className="min-w-0">
                <h1 className="font-bold text-sm truncate">{settings.schoolName}</h1>
                <p className="text-xs text-slate-400 truncate">{displayRoleLabel || 'سامانه مدیریت'}</p>
              </div>
            )}
          </div>
        </div>

        {/* Menu */}
        <nav className={`flex-1 overflow-y-auto ${isOpen ? 'px-3 py-4' : 'lg:px-2 lg:py-4'}`}>
          {/* داشبورد */}
          {(() => {
            const dashboardItem: MenuItem = { key: 'dashboard', label: 'داشبورد', icon: 'fa-chart-line' };
            return (
              <button
                onClick={() => handleItemClick(dashboardItem, 'dashboard')}
                className={`w-full flex items-center rounded-lg text-sm transition-all duration-200 mb-2
                  ${isOpen ? 'gap-3 px-4 py-3' : 'lg:justify-center lg:px-2 lg:py-3'}
                  ${currentPage === 'dashboard'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                  }`}
                title={!isOpen ? dashboardItem.label : ''}
              >
                <i className={`fas ${dashboardItem.icon} ${isOpen ? 'w-5' : ''} text-center`}></i>
                {isOpen && <span className="font-medium">{dashboardItem.label}</span>}
              </button>
            );
          })()}

          {/* جداکننده */}
          <div className={`border-t border-slate-700/50 my-2 ${isOpen ? '' : 'lg:mx-1'}`}></div>

          {/* گروه‌های آکاردئونی */}
          {groups.map((group) => {
            const isGroupOpen = openGroup === group.key;
            const hasActiveItem = group.items.some((item) => item.key === currentPage);

            // ============ حالت collapsed ============
            if (!isOpen) {
              return (
                <button
                  key={group.key}
                  onMouseEnter={(e) => handleGroupMouseEnter(group, e)}
                  onMouseLeave={handleGroupMouseLeave}
                  onClick={() => {
                    if (group.items.length > 0) {
                      setCurrentPage(group.items[0].key);
                    }
                  }}
                  className={`hidden lg:flex w-full items-center justify-center py-3 rounded-lg transition-colors mb-1
                    ${hasActiveItem || hoveredGroupKey === group.key
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                    }`}
                  title={group.label}
                >
                  <i className={`fas ${group.icon}`}></i>
                </button>
              );
            }

            // ============ حالت expanded ============
            return (
              <div key={group.key} className="mb-1">
                <button
                  onClick={() => toggleGroup(group.key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors
                    ${hasActiveItem
                      ? 'text-emerald-400'
                      : 'text-slate-300 hover:bg-slate-700/30'
                    }`}
                >
                  <i className={`fas ${group.icon} w-5 text-center`}></i>
                  <span className="flex-1 text-right font-medium">{group.label}</span>
                  <i
                    className={`fas fa-chevron-down text-xs transition-transform duration-200 ${
                      isGroupOpen ? 'rotate-180' : ''
                    }`}
                  ></i>
                </button>

                <div
                  className={`overflow-hidden transition-all duration-200 ${
                    isGroupOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="mr-3 border-r border-slate-700/50 pr-3 py-1">
                    {group.items.map((item) => (
                      <button
                        key={item.key}
                        onClick={() => handleItemClick(item, group.key)}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-colors my-0.5
                          ${currentPage === item.key
                            ? 'bg-emerald-500/20 text-emerald-400 font-medium'
                            : 'text-slate-400 hover:bg-slate-700/40 hover:text-white'
                          }`}
                      >
                        <i className={`fas ${item.icon} w-4 text-center`}></i>
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </nav>

        {/* Footer */}
        <div className={`border-t border-slate-700 bg-slate-900/50 flex-shrink-0 ${isOpen ? 'p-4' : 'lg:p-2'}`}>
          {isOpen ? (
            <>
              <div className="flex items-center gap-3 px-2 mb-3">
                <div className="w-9 h-9 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <i className="fas fa-user text-sm"></i>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{user?.name}</p>
                  <p className="text-xs text-slate-400 truncate">{displayRoleLabel}</p>
                </div>
              </div>
              <button
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-colors"
              >
                <i className="fas fa-sign-out-alt"></i>
                <span>خروج از حساب</span>
              </button>
            </>
          ) : (
            <div className="hidden lg:flex flex-col items-center gap-2">
              <div className="w-9 h-9 bg-emerald-500 rounded-full flex items-center justify-center" title={user?.name}>
                <i className="fas fa-user text-sm"></i>
              </div>
              <button
                onClick={logout}
                className="w-9 h-9 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 flex items-center justify-center transition-colors"
                title="خروج از حساب"
              >
                <i className="fas fa-sign-out-alt text-sm"></i>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ============ Flyout پنل شناور (خارج از aside) ============ */}
      {showFlyout && hoveredGroup && (
        <div
          className="hidden lg:block fixed z-[60] bg-slate-800 rounded-xl shadow-2xl border border-slate-700 py-2 min-w-[220px]"
          style={{
            top: `${flyoutPosition!.top}px`,
            right: `${flyoutPosition!.right}px`,
          }}
          onMouseEnter={handleFlyoutMouseEnter}
          onMouseLeave={handleFlyoutMouseLeave}
        >
          {/* هدر گروه */}
          <div className="px-4 py-2 border-b border-slate-700">
            <p className="text-xs font-bold text-slate-300 flex items-center gap-2">
              <i className={`fas ${hoveredGroup.icon} text-emerald-400`}></i>
              <span>{hoveredGroup.label}</span>
            </p>
          </div>
          {/* آیتم‌ها */}
          <div className="py-1">
            {hoveredGroup.items.map((item) => (
              <button
                key={item.key}
                onClick={() => {
                  handleItemClick(item, hoveredGroup.key);
                  setHoveredGroupKey(null);
                  setFlyoutPosition(null);
                }}
                className={`w-full flex items-center gap-2 px-4 py-2 text-xs transition-colors ${
                  currentPage === item.key
                    ? 'bg-emerald-500/20 text-emerald-400 font-medium'
                    : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                }`}
              >
                <i className={`fas ${item.icon} w-4 text-center`}></i>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;