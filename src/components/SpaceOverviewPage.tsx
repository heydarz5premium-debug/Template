import React, { useEffect, useState } from 'react';
import { campusesAPI, buildingsAPI, floorsAPI, locationsAPI } from '../api/services';
import TreeView from './TreeView';
import CampusesPage from './CampusesPage';
import BuildingsPage from './BuildingsPage';
import FloorsPage from './FloorsPage';
import LocationsPage from './LocationsPage';

type TabKey = 'campuses' | 'buildings' | 'floors' | 'locations';

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'campuses', label: 'پردیس‌ها', icon: 'fa-map-marked-alt' },
  { key: 'buildings', label: 'ساختمان‌ها', icon: 'fa-building' },
  { key: 'floors', label: 'طبقات', icon: 'fa-layer-group' },
  { key: 'locations', label: 'فضاها', icon: 'fa-door-open' },
];

const SpaceOverviewPage: React.FC = () => {
  const [mode, setMode] = useState<'tree' | 'tabs'>('tree');
  const [activeTab, setActiveTab] = useState<TabKey>('campuses');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const [stats, setStats] = useState({
    campuses: 0,
    buildings: 0,
    floors: 0,
    locations: 0,
  });

  // بارگذاری آمار
  useEffect(() => {
    const loadStats = async () => {
      try {
        const [c, b, f, l] = await Promise.all([
          campusesAPI.getAll(),
          buildingsAPI.getAll(),
          floorsAPI.getAll(),
          locationsAPI.getAll(),
        ]);
        setStats({
          campuses: c.success && Array.isArray(c.data) ? c.data.length : 0,
          buildings: b.success && Array.isArray(b.data) ? b.data.length : 0,
          floors: f.success && Array.isArray(f.data) ? f.data.length : 0,
          locations: l.success && Array.isArray(l.data) ? l.data.length : 0,
        });
      } catch {
        // silent
      }
    };
    loadStats();
  }, [refreshTrigger]);

  const handleRefresh = () => {
    setRefreshTrigger((x) => x + 1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">نمای کلی فضاها</h2>
          <p className="text-sm text-slate-500">
            نمای سلسله‌مراتبی ساختار فیزیکی هنرستان
          </p>
        </div>
        <button
          onClick={() => setMode(mode === 'tree' ? 'tabs' : 'tree')}
          className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-sm"
        >
          <i className={`fas ${mode === 'tree' ? 'fa-list' : 'fa-sitemap'}`}></i>
          {mode === 'tree' ? 'نمای تب‌ها' : 'نمای درختی'}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          icon="fa-map-marked-alt"
          label="پردیس"
          count={stats.campuses}
          color="purple"
        />
        <StatCard
          icon="fa-building"
          label="ساختمان"
          count={stats.buildings}
          color="blue"
        />
        <StatCard
          icon="fa-layer-group"
          label="طبقه"
          count={stats.floors}
          color="amber"
        />
        <StatCard
          icon="fa-door-open"
          label="فضا"
          count={stats.locations}
          color="emerald"
        />
      </div>

      {/* Content */}
      {mode === 'tree' ? (
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs text-slate-500">
            <i className="fas fa-info-circle"></i>
            <span>
              برای افزودن فرزند، روی آیکون <span className="text-emerald-600 font-bold">+</span> کلیک کنید.
              برای باز/بسته کردن، روی نام کلیک کنید.
            </span>
          </div>
          <TreeView refreshTrigger={refreshTrigger} onRefresh={handleRefresh} />
        </div>
      ) : (
        <div className="space-y-4">
          {/* Tabs */}
          <div className="bg-white rounded-xl p-2 shadow-sm border border-slate-100 overflow-x-auto">
            <div className="flex gap-1 min-w-max">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    activeTab === tab.key
                      ? 'bg-emerald-500 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <i className={`fas ${tab.icon}`}></i>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div>
            {activeTab === 'campuses' && <CampusesPage />}
            {activeTab === 'buildings' && <BuildingsPage />}
            {activeTab === 'floors' && <FloorsPage />}
            {activeTab === 'locations' && <LocationsPage />}
          </div>
        </div>
      )}
    </div>
  );
};

// ============ StatCard ============
interface StatCardProps {
  icon: string;
  label: string;
  count: number;
  color: 'purple' | 'blue' | 'amber' | 'emerald';
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, count, color }) => {
  const colorClasses: Record<string, { bg: string; text: string; iconBg: string }> = {
    purple: { bg: 'bg-purple-50', text: 'text-purple-700', iconBg: 'bg-purple-500' },
    blue: { bg: 'bg-blue-50', text: 'text-blue-700', iconBg: 'bg-blue-500' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-700', iconBg: 'bg-amber-700' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-700', iconBg: 'bg-emerald-500' },
  };
  const cls = colorClasses[color];

  return (
    <div className={`${cls.bg} rounded-xl p-4 border border-white shadow-sm`}>
      <div className="flex items-center justify-between">
        <div>
          <p className={`text-xs font-medium ${cls.text}`}>{label}</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{count}</p>
        </div>
        <div className={`w-10 h-10 ${cls.iconBg} rounded-lg flex items-center justify-center shadow-md`}>
          <i className={`fas ${icon} text-white`}></i>
        </div>
      </div>
    </div>
  );
};

export default SpaceOverviewPage;