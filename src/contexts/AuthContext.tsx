import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { authAPI } from '../api/services';

export interface LoginResult {
  success: boolean;
  requiresRoleSelection?: boolean;
}

interface AuthContextType {
  user: User | null;
  login: (nationalId: string, password: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
  register: (userData: Omit<User, 'id'>) => Promise<boolean>;
  selectRole: (role: UserRole) => Promise<boolean>;
  switchRole: (role: UserRole) => Promise<boolean>;
  pendingRoles: UserRole[] | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [pendingRoles, setPendingRoles] = useState<UserRole[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ============ بارگذاری اولیه ============
  useEffect(() => {
    let isMounted = true;

    const bootstrap = async () => {
      try {
        const response = await authAPI.getMe({ _skipAuthRefresh: true });
        if (isMounted && response.success && response.data) {
          setUser(response.data);
        }
      } catch {
        if (isMounted) setUser(null);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    bootstrap();

    return () => {
      isMounted = false;
    };
  }, []);

  // ============ ورود ============
  const login = async (nationalId: string, password: string): Promise<LoginResult> => {
    try {
      setError(null);
      const response = await authAPI.login(nationalId, password);

      if (!response.success) return { success: false };

      if (response.data?.requiresRoleSelection) {
        setPendingRoles(response.data.roles || []);
        return { success: true, requiresRoleSelection: true };
      }

      if (response.data?.user) {
        setUser(response.data.user);
        setPendingRoles(null);
        return { success: true, requiresRoleSelection: false };
      }
      return { success: false };
    } catch (err: any) {
      const message = err.response?.data?.message || 'خطا در ورود به سیستم';
      setError(message);
      return { success: false };
    }
  };

  // ============ انتخاب نقش (پس از لاگین چندنقشی) ============
  const selectRole = async (role: UserRole): Promise<boolean> => {
    try {
      setError(null);
      const response = await authAPI.selectRole(role);

      if (response.success && response.data?.user) {
        setUser(response.data.user);
        setPendingRoles(null);
        return true;
      }
      return false;
    } catch (err: any) {
      const message = err.response?.data?.message || 'خطا در انتخاب نقش';
      setError(message);
      console.error('SelectRole error:', err);
      return false;
    }
  };

  // ============ سوییچ نقش (در حال لاگین) ============
  const switchRole = async (role: UserRole): Promise<boolean> => {
    try {
      setError(null);
      const response = await authAPI.switchRole(role);

      if (response.success) {
        // بازخوانی کاربر از سرور (چون activeRole تغییر کرده و profileها هم ممکن است تفاوت داشته باشند)
        const meResponse = await authAPI.getMe();
        if (meResponse.success && meResponse.data) {
          setUser(meResponse.data);
          return true;
        }
      }
      return false;
    } catch (err: any) {
      const message = err.response?.data?.message || 'خطا در تغییر نقش';
      setError(message);
      console.error('SwitchRole error:', err);
      return false;
    }
  };

  // ============ خروج ============
  const logout = async (): Promise<void> => {
    try {
      await authAPI.logout();
    } catch (e) {
      console.error('Logout error:', e);
    } finally {
      setUser(null);
      setPendingRoles(null);
    }
  };

  // ============ ثبت‌نام ============
  const register = async (newUser: Omit<User, 'id'>): Promise<boolean> => {
    try {
      setError(null);
      const response = await authAPI.register(newUser);
      return !!response.success;
    } catch (err: any) {
      const message = err.response?.data?.message || 'خطا در ثبت‌نام';
      setError(message);
      console.error('Register error:', err);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        register,
        selectRole,
        switchRole,
        pendingRoles,
        isAuthenticated: !!user,
        isLoading,
        error,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};