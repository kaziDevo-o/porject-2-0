import React from 'react';
import {
  Activity,
  Bell,
  FileText,
  LayoutDashboard,
  LogOut,
  Milk,
  Recycle,
  Sprout,
  Stethoscope,
  Users,
  Wheat,
} from 'lucide-react';
import { type AppLanguage, translations } from '../lib/i18n';
import type { User } from '../types/livestock';

export type ModuleKey =
  | 'dashboard'
  | 'animals'
  | 'health'
  | 'feed'
  | 'production'
  | 'waste'
  | 'alerts'
  | 'report'
  | 'users';

interface SidebarProps {
  activeModule: ModuleKey;
  onSelectModule: (key: ModuleKey) => void;
  user: User;
  unreadAlertsCount: number;
  language: AppLanguage;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  user,
  unreadAlertsCount,
  language,
  onLogout,
}) => {
  const t = translations[language];

  const navItems: Array<{
    key: ModuleKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    ownerOnly?: boolean;
    badge?: number;
  }> = [
    { key: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { key: 'animals', label: t.nav.animals, icon: Activity },
    { key: 'health', label: t.nav.health, icon: Stethoscope },
    { key: 'feed', label: t.nav.feed, icon: Wheat },
    { key: 'production', label: t.nav.production, icon: Milk },
    { key: 'waste', label: t.nav.waste, icon: Recycle },
    {
      key: 'alerts',
      label: t.nav.alerts,
      icon: Bell,
      badge: unreadAlertsCount > 0 ? unreadAlertsCount : undefined,
    },
    { key: 'report', label: t.nav.report, icon: FileText, ownerOnly: true },
    { key: 'users', label: t.nav.users, icon: Users, ownerOnly: true },
  ];

  const visibleItems = navItems.filter((item) => !item.ownerOnly || user.role === 'Owner');

  return (
    <aside className="w-64 shrink-0 bg-white border-r border-slate-200 hidden lg:flex flex-col justify-between min-h-screen sticky top-0 h-screen no-print">
      <div>
        {/* Brand Zone */}
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-slate-200">
          <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0">
            <Sprout className="w-4 h-4" />
          </div>
          <span className="font-display font-bold text-slate-900 text-sm tracking-tight whitespace-nowrap truncate">
            {t.brandName}
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1" aria-label="Primary modules">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectModule(item.key)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-emerald-700' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="font-mono tabular-nums text-xs font-semibold text-red-700">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Signed-in User & Logout */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/60">
        <div className="mb-3">
          <div className="text-sm font-semibold text-slate-900 truncate">{user.name}</div>
          <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
            <span className="font-medium text-emerald-700">{user.role}</span>
            <span aria-hidden="true">&middot;</span>
            <span className="truncate">{user.email}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{t.signOut}</span>
        </button>
      </div>
    </aside>
  );
};
