import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types';

const roleLabels: Record<UserRole, string> = {
  admin: 'مدیر سیستم',
  principal: 'مدیر هنرستان',
  vice_principal: 'معاون',
  teacher: 'معلم',
  student: 'دانش‌آموز',
  parent: 'ولی دانش‌آموز',
};

const roleIcons: Record<UserRole, string> = {
  admin: 'fa-shield-halved',
  principal: 'fa-user-tie',
  vice_principal: 'fa-user-gear',
  teacher: 'fa-chalkboard-teacher',
  student: 'fa-user-graduate',
  parent: 'fa-people-roof',
};

const roleColors: Record<UserRole, string> = {
  admin: 'bg-red-500',
  principal: 'bg-blue-500',
  vice_principal: 'bg-purple-500',
  teacher: 'bg-emerald-500',
  student: 'bg-orange-500',
  parent: 'bg-cyan-500',
};

const UserMenu: React.FC = () => {
  const { user, logout, switchRole } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // بستن با کلیک بیرون
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return null;

  const activeRole: UserRole = user.activeRole || user.role;
  const availableRoles: UserRole[] = user.availableRoles || [user.role];
  const otherRoles = availableRoles.filter((r) => r !== activeRole);

  const handleSwitch = async (role: UserRole) => {
    setIsSwitching(true);
    const success = await switchRole(role);
    setIsSwitching(false);
    if (success) {
      setIsOpen(false);
    }
  };

  const handleLogout = async () => {
    setIsOpen(false);
    await logout();
  };

  return (
    <div className="relative" ref={menuRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 rounded-lg px-2 py-1.5 transition-colors"
      >
        <div className={`w-8 h-8 ${roleColors[activeRole]} rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
          {user.name?.[0] || '?'}
        </div>
        <div className="text-right hidden sm:block">
          <p className="text-xs font-medium text-slate-700 truncate max-w-[120px]">{user.name}</p>
          <p className="text-[10px] text-slate-500">{roleLabels[activeRole]}</p>
        </div>
        <i className={`fas fa-chevron-down text-slate-400 text-[10px] transition-transform ${isOpen ? 'rotate-180' : ''}`}></i>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute left-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border border-slate-200 py-1 z-50">
          {/* Header */}
          <div className="px-4 py-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 ${roleColors[activeRole]} rounded-full flex items-center justify-center text-white font-bold flex-shrink-0`}>
                {user.name?.[0] || '?'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
                <p className="text-xs text-slate-500 truncate">{user.email || user.username}</p>
              </div>
            </div>
            <div className="mt-2 inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[11px] font-medium px-2 py-1 rounded-full">
              <i className={`fas ${roleIcons[activeRole]} text-[10px]`}></i>
              <span>نقش فعلی: {roleLabels[activeRole]}</span>
            </div>
          </div>

          {/* Switch Roles */}
          {otherRoles.length > 0 && (
            <div className="py-1 border-b border-slate-100">
              <p className="px-4 py-1 text-[10px] uppercase text-slate-400 font-semibold tracking-wider">
                سوییچ به نقش دیگر
              </p>
              {otherRoles.map((role) => (
                <button
                  key={role}
                  onClick={() => handleSwitch(role)}
                  disabled={isSwitching}
                  className="w-full px-4 py-2 flex items-center gap-3 hover:bg-slate-50 transition-colors text-right disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className={`w-8 h-8 ${roleColors[role]} rounded-lg flex items-center justify-center text-white flex-shrink-0`}>
                    {isSwitching ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <i className={`fas ${roleIcons[role]} text-sm`}></i>
                    )}
                  </div>
                  <div className="flex-1 text-right">
                    <p className="text-sm text-slate-700 font-medium">{roleLabels[role]}</p>
                  </div>
                  <i className="fas fa-exchange-alt text-slate-300 text-xs"></i>
                </button>
              ))}
            </div>
          )}

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 flex items-center gap-3 hover:bg-red-50 transition-colors text-right"
          >
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center text-red-500 flex-shrink-0">
              <i className="fas fa-sign-out-alt text-sm"></i>
            </div>
            <span className="text-sm text-red-600 font-medium">خروج از حساب</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default UserMenu;