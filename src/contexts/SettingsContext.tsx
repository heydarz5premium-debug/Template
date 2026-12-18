import React, { createContext, useContext, useState, useEffect } from 'react';
import { settingsAPI } from '../api/services';

interface Settings {
  schoolName: string;
  schoolCode: string;
  province: string;
  district: string;
  principal: string;
  phone: string;
  address: string;
  academicYear: string;
}

const defaultSettings: Settings = {
  schoolName: 'هنرستان فنی و حرفه‌ای شهید باهنر',
  schoolCode: '12345',
  province: 'تهران',
  district: 'منطقه ۶',
  principal: 'محمد احمدی',
  phone: '021-12345678',
  address: 'تهران، خیابان ولیعصر، پلاک ۱۲۳',
  academicYear: '1403-1404',
};

interface SettingsContextType {
  settings: Settings;
  loading: boolean;
  refreshSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  const loadSettings = async () => {
    try {
      const response = await settingsAPI.getAll();
      if (response.success && response.data) {
        setSettings({
          schoolName: response.data.schoolName || defaultSettings.schoolName,
          schoolCode: response.data.schoolCode || defaultSettings.schoolCode,
          province: response.data.province || defaultSettings.province,
          district: response.data.district || defaultSettings.district,
          principal: response.data.principal || defaultSettings.principal,
          phone: response.data.phone || defaultSettings.phone,
          address: response.data.address || defaultSettings.address,
          academicYear: response.data.academicYear || defaultSettings.academicYear,
        });
      }
    } catch (error: any) {
      // اگر خطای 401 بود (کاربر لاگین نیست)، از مقادیر پیش‌فرض استفاده کن
      if (error.response?.status === 401) {
        console.log('User not authenticated, using default settings');
        // از مقادیر پیش‌فرض استفاده کن (که قبلاً set شده)
      } else {
        console.error('Error loading settings:', error);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading, refreshSettings: loadSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within SettingsProvider');
  }
  return context;
};
