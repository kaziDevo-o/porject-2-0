import React, { useCallback, useEffect, useState } from 'react';
import { Bell, LogOut, Menu, User as UserIcon, X } from 'lucide-react';
import farmBarnImg from './assets/images/farm_barn_panorama_1796020512459.jpg';
import {
  api,
  clearAuthSession,
  getStoredToken,
  getStoredUser,
} from './lib/api';
import {
  type AppLanguage,
  getStoredLanguage,
  saveLanguage,
  translations,
} from './lib/i18n';
import type {
  Alert,
  Animal,
  DashboardSummary,
  FeedLog,
  FeedType,
  HealthRecord,
  Production,
  User,
  Vaccination,
  WasteEstimate,
} from './types/livestock';
import { LoginView } from './components/LoginView';
import { ModuleKey, Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { AnimalManagementView } from './components/AnimalManagementView';
import { HealthMonitoringView } from './components/HealthMonitoringView';
import { FeedManagementView } from './components/FeedManagementView';
import { ProductionTrackingView } from './components/ProductionTrackingView';
import { WasteBiogasView } from './components/WasteBiogasView';
import { AlertsCenterView } from './components/AlertsCenterView';
import { MonthlyReportView } from './components/MonthlyReportView';
import { UserManagementView } from './components/UserManagementView';

export default function App() {
  const [user, setUser] = useState<User | null>(() => getStoredUser());
  const [authChecked, setAuthChecked] = useState(false);
  const [language, setLanguage] = useState<AppLanguage>(() => getStoredLanguage());
  const [activeModule, setActiveModule] = useState<ModuleKey>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [loadingData, setLoadingData] = useState(false);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>([]);
  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [feedTypes, setFeedTypes] = useState<FeedType[]>([]);
  const [feedLogs, setFeedLogs] = useState<FeedLog[]>([]);
  const [productionLogs, setProductionLogs] = useState<Production[]>([]);
  const [wasteEstimates, setWasteEstimates] = useState<WasteEstimate[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const t = translations[language];

  const handleChangeLanguage = useCallback((lang: AppLanguage) => {
    setLanguage(lang);
    saveLanguage(lang);
  }, []);

  const handleLogout = useCallback(() => {
    api.logout().catch(() => {});
    clearAuthSession();
    setUser(null);
    setSummary(null);
    setActiveModule('dashboard');
  }, []);

  const handleSelectModule = useCallback(
    (key: ModuleKey) => {
      if ((key === 'report' || key === 'users') && user?.role !== 'Owner') {
        setActiveModule('dashboard');
        return;
      }
      setActiveModule(key);
      setMobileMenuOpen(false);
    },
    [user]
  );

  const loadWorkspaceData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [
        summaryRes,
        animalsRes,
        healthRes,
        vaccRes,
        feedTypesRes,
        feedLogsRes,
        prodRes,
        wasteRes,
        alertsRes,
      ] = await Promise.all([
        api.getDashboardSummary(),
        api.getAnimals(),
        api.getHealthRecords(),
        api.getVaccinations(),
        api.getFeedTypes(),
        api.getFeedLogs(),
        api.getProductionLogs(),
        api.getWasteEstimates(),
        api.getAlerts(),
      ]);

      setSummary(summaryRes);
      setAnimals(animalsRes);
      setHealthRecords(healthRes);
      setVaccinations(vaccRes);
      setFeedTypes(feedTypesRes);
      setFeedLogs(feedLogsRes);
      setProductionLogs(prodRes);
      setWasteEstimates(wasteRes);
      setAlerts(alertsRes);
    } catch (err: any) {
      if (err?.status === 401) {
        handleLogout();
      }
    } finally {
      setLoadingData(false);
    }
  }, [handleLogout]);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setAuthChecked(true);
      return;
    }

    api
      .getMe()
      .then((res) => {
        setUser(res.user);
        setAuthChecked(true);
      })
      .catch(() => {
        clearAuthSession();
        setUser(null);
        setAuthChecked(true);
      });
  }, []);

  useEffect(() => {
    if (user && authChecked) {
      if (user.role !== 'Owner' && (activeModule === 'report' || activeModule === 'users')) {
        setActiveModule('dashboard');
      }
      loadWorkspaceData();
    }
  }, [user, authChecked, activeModule, loadWorkspaceData]);

  const handleMarkAlertRead = async (alertId: number) => {
    await api.markAlertRead(alertId);
    await loadWorkspaceData();
  };

  const handleMarkAllAlertsRead = async () => {
    await api.markAllAlertsRead();
    await loadWorkspaceData();
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        {t.verifyingSession}
      </div>
    );
  }

  if (!user) {
    return (
      <LoginView
        language={language}
        onChangeLanguage={handleChangeLanguage}
        onLoginSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          setActiveModule('dashboard');
        }}
      />
    );
  }

  const unreadAlertsCount = alerts.filter((a) => !a.is_read).length;

  const mobileNavModules: Array<{ key: ModuleKey; label: string; ownerOnly?: boolean }> = [
    { key: 'dashboard', label: t.nav.dashboard },
    { key: 'animals', label: t.nav.animals },
    { key: 'health', label: t.nav.health },
    { key: 'feed', label: t.nav.feed },
    { key: 'production', label: t.nav.production },
    { key: 'waste', label: t.nav.waste },
    { key: 'alerts', label: t.nav.alerts },
    { key: 'report', label: t.nav.report, ownerOnly: true },
    { key: 'users', label: t.nav.users, ownerOnly: true },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <Sidebar
        activeModule={activeModule}
        onSelectModule={handleSelectModule}
        user={user}
        unreadAlertsCount={unreadAlertsCount}
        language={language}
        onLogout={handleLogout}
      />

      {/* Main Workspace Viewport with Subtle Livestock Barn Ambient Backdrop */}
      <div className="relative flex-1 flex flex-col min-w-0">
        <div
          aria-hidden="true"
          className="fixed inset-0 lg:left-64 pointer-events-none overflow-hidden z-0 no-print"
        >
          <img
            src={farmBarnImg}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-[0.07] select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-50/75 via-slate-50/85 to-slate-50/95" />
        </div>

        {/* Top Bar Contract: Contextual breadcrumb on left, Language, Role & Alerts on right */}
        <header className="h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">
                {t.brandName}
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-display font-bold text-slate-900 truncate">
                {t.titles[activeModule]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Compact Bilingual Toggle */}
            <div
              role="group"
              aria-label="Language switcher"
              className="flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-lg border border-slate-200"
            >
              <button
                type="button"
                onClick={() => handleChangeLanguage('en')}
                className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  language === 'en'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleChangeLanguage('bn')}
                className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  language === 'bn'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                বাংলা
              </button>
            </div>

            <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-600 px-2 border-r border-slate-200">
              <UserIcon className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-medium text-slate-900">{user.name}</span>
              <span aria-hidden="true">&middot;</span>
              <span className="font-semibold text-emerald-700">{user.role}</span>
            </div>

            <button
              type="button"
              onClick={() => handleSelectModule('alerts')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
            >
              <Bell className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">{t.alertsLabel}</span>
              <span
                className={`font-mono tabular-nums ${
                  unreadAlertsCount > 0 ? 'text-red-700 font-bold' : 'text-slate-500'
                }`}
              >
                {unreadAlertsCount}
              </span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.signOut}</span>
            </button>
          </div>
        </header>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-1 no-print">
            {mobileNavModules
              .filter((m) => !m.ownerOnly || user.role === 'Owner')
              .map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => handleSelectModule(m.key)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium cursor-pointer ${
                    activeModule === m.key
                      ? 'bg-emerald-50 text-emerald-800 font-semibold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {m.label}
                </button>
              ))}
          </div>
        )}

        {/* Active Module Content */}
        <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {activeModule === 'dashboard' && (
            <DashboardView
              summary={summary}
              loading={loadingData}
              user={user}
              language={language}
              onNavigate={handleSelectModule}
              onMarkAlertRead={handleMarkAlertRead}
            />
          )}

          {activeModule === 'animals' && (
            <AnimalManagementView animals={animals} onRefresh={loadWorkspaceData} />
          )}

          {activeModule === 'health' && (
            <HealthMonitoringView
              animals={animals}
              healthRecords={healthRecords}
              vaccinations={vaccinations}
              onRefresh={loadWorkspaceData}
            />
          )}

          {activeModule === 'feed' && (
            <FeedManagementView
              animals={animals}
              feedTypes={feedTypes}
              feedLogs={feedLogs}
              onRefresh={loadWorkspaceData}
            />
          )}

          {activeModule === 'production' && (
            <ProductionTrackingView
              animals={animals}
              productionLogs={productionLogs}
              onRefresh={loadWorkspaceData}
            />
          )}

          {activeModule === 'waste' && (
            <WasteBiogasView
              animals={animals}
              wasteEstimates={wasteEstimates}
              onRefresh={loadWorkspaceData}
            />
          )}

          {activeModule === 'alerts' && (
            <AlertsCenterView
              alerts={alerts}
              onMarkRead={handleMarkAlertRead}
              onMarkAllRead={handleMarkAllAlertsRead}
            />
          )}

          {activeModule === 'report' && user.role === 'Owner' && <MonthlyReportView />}

          {activeModule === 'users' && user.role === 'Owner' && (
            <UserManagementView currentUser={user} />
          )}
        </main>
      </div>
    </div>
  );
}
