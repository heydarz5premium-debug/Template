import React, { useState, useEffect } from 'react';
import { settingsAPI } from '../api/services';
import { useSettings } from '../contexts/SettingsContext';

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

const SettingsPage: React.FC = () => {
  const { settings: globalSettings, refreshSettings } = useSettings();
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // بارگذاری تنظیمات از API
  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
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
      } catch (err) {
        console.error('Error loading settings:', err);
        // در صورت خطا از مقادیر پیش‌فرض استفاده کن
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      const response = await settingsAPI.update(settings as unknown as Record<string, string>);
      if (response.success) {
        // به‌روزرسانی Context برای اعمال تغییرات در کل سیستم
        await refreshSettings();
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (err) {
      console.error('Error saving settings:', err);
      setError('خطا در ذخیره تنظیمات');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (key: keyof Settings, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">در حال بارگذاری تنظیمات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">تنظیمات سیستم</h2>
        <p className="text-sm text-slate-500">تنظیمات عمومی هنرستان و سامانه</p>
      </div>

      {saved && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
          <i className="fas fa-check-circle text-emerald-500 text-lg"></i>
          <span className="text-emerald-700 text-sm font-medium">تنظیمات با موفقیت ذخیره شد</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <i className="fas fa-exclamation-circle text-red-500 text-lg"></i>
          <span className="text-red-700 text-sm font-medium">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* School Info */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <i className="fas fa-school text-blue-500"></i>
            اطلاعات هنرستان
          </h3>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-slate-600 mb-1 block">نام هنرستان</label>
              <input 
                type="text" 
                value={settings.schoolName} 
                onChange={(e) => handleChange('schoolName', e.target.value)} 
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" 
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-600 mb-1 block">کد هنرستان</label>
                <input 
                  type="text" 
                  value={settings.schoolCode} 
                  onChange={(e) => handleChange('schoolCode', e.target.value)} 
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" 
                />
              </div>
              <div>
                <label className="text-xs text-slate-600 mb-1 block">سال تحصیلی</label>
                <input 
                  type="text" 
                  value={settings.academicYear} 
                  onChange={(e) => handleChange('academicYear', e.target.value)} 
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" 
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-600 mb-1 block">استان</label>
                <input 
                  type="text" 
                  value={settings.province} 
                  onChange={(e) => handleChange('province', e.target.value)} 
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" 
                />
              </div>
              <div>
                <label className="text-xs text-slate-600 mb-1 block">ناحیه/منطقه</label>
                <input 
                  type="text" 
                  value={settings.district} 
                  onChange={(e) => handleChange('district', e.target.value)} 
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" 
                />
              </div>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <i className="fas fa-address-book text-emerald-500"></i>
            اطلاعات تماس
          </h3>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-slate-600 mb-1 block">نام مدیر</label>
              <input 
                type="text" 
                value={settings.principal} 
                onChange={(e) => handleChange('principal', e.target.value)} 
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" 
              />
            </div>
            <div>
              <label className="text-xs text-slate-600 mb-1 block">شماره تلفن</label>
              <input 
                type="text" 
                value={settings.phone} 
                onChange={(e) => handleChange('phone', e.target.value)} 
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" 
              />
            </div>
            <div>
              <label className="text-xs text-slate-600 mb-1 block">آدرس</label>
              <textarea 
                value={settings.address} 
                onChange={(e) => handleChange('address', e.target.value)} 
                rows={3} 
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none" 
              />
            </div>
          </div>
        </div>
      </div>

      {/* System Settings */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
          <i className="fas fa-cog text-purple-500"></i>
          تنظیمات سیستم
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
            <span className="text-sm text-slate-700">اعلان‌های پیامکی</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" defaultChecked className="sr-only peer" />
              <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:-translate-x-full rtl:peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>
          </div>
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
            <span className="text-sm text-slate-700">پشتیبان‌گیری خودکار</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" defaultChecked className="sr-only peer" />
              <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:-translate-x-full rtl:peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>
          </div>
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
            <span className="text-sm text-slate-700">ثبت ورود و خروج</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" defaultChecked className="sr-only peer" />
              <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:-translate-x-full rtl:peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button 
          onClick={handleSave} 
          disabled={saving}
          className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-300 text-white px-6 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-sm"
        >
          {saving ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>در حال ذخیره...</span>
            </>
          ) : (
            <>
              <i className="fas fa-save"></i>
              <span>ذخیره تنظیمات</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default SettingsPage;
