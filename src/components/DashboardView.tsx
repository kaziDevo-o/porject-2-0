import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  FileText,
  Milk,
  Plus,
  Recycle,
  Stethoscope,
  Wheat,
} from 'lucide-react';
import farmPastureImg from '../assets/images/farm_pasture_cows_1796020511646.jpg';
import farmGoatsPoultryImg from '../assets/images/farm_goats_poultry_1796020512496.jpg';
import { formatTaka } from '../lib/currency';
import { type AppLanguage, translations } from '../lib/i18n';
import type { DashboardSummary, User } from '../types/livestock';
import type { ModuleKey } from './Sidebar';

interface DashboardViewProps {
  summary: DashboardSummary | null;
  loading: boolean;
  user: User;
  language?: AppLanguage;
  onNavigate: (module: ModuleKey) => void;
  onMarkAlertRead: (alertId: number) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  summary,
  loading,
  user,
  language = 'en',
  onNavigate,
  onMarkAlertRead,
}) => {
  const t = translations[language];
  const [hoveredDayIndex, setHoveredDayIndex] = useState<number | null>(null);
  const [chartMetric, setChartMetric] = useState<'milk' | 'eggs'>('milk');
  const [bannerImgFailed, setBannerImgFailed] = useState(false);
  const [paddockImgFailed, setPaddockImgFailed] = useState(false);

  if (loading || !summary) {
    return (
      <div className="space-y-6">
        <div className="h-32 bg-white border border-slate-200 rounded-xl p-6 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-white border border-slate-200 rounded-xl p-5 animate-pulse">
              <div className="h-3 w-24 bg-slate-200 rounded mb-3" />
              <div className="h-7 w-28 bg-slate-200 rounded" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
          <div className="h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  const isOwner = user.role === 'Owner';
  const maxProduction = Math.max(
    ...summary.dailySeries.map((d) => (chartMetric === 'milk' ? d.milkLiters : d.eggsCount)),
    10
  );
  const maxCost = Math.max(...summary.dailySeries.map((d) => d.feedCost), 100);

  const totalHerd = Math.max(1, summary.totalAnimals);
  const cattlePct = Math.round((summary.countsByType.Cattle / totalHerd) * 100);
  const goatPct = Math.round((summary.countsByType.Goat / totalHerd) * 100);
  const poultryPct = Math.max(0, 100 - cattlePct - goatPct);

  return (
    <div className="space-y-6">
      {/* Farm Welcome Hero Card with Softly Blended Pasture Animals */}
      <div className="relative bg-white border border-slate-200 rounded-xl overflow-hidden">
        {!bannerImgFailed && (
          <img
            src={farmPastureImg}
            alt="Dairy cows grazing in pasture"
            referrerPolicy="no-referrer"
            onError={() => setBannerImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-25 pointer-events-none select-none"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-white via-white/95 to-white/65 pointer-events-none"
        />

        <div className="relative z-10 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              {t.welcomeBack}, {user.name}
            </h2>
            <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">
              {isOwner ? t.ownerWelcomeNote : t.workerWelcomeNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('animals')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white/90 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addAnimal}</span>
            </button>
            {isOwner && (
              <button
                type="button"
                onClick={() => onNavigate('report')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{t.viewMonthlyReport}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Top 4 KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/95 border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Registered Livestock</div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {summary.totalAnimals} head
          </div>
          <div className="mt-2.5 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden flex">
            <div className="bg-emerald-600 h-full" style={{ width: `${cattlePct}%` }} />
            <div className="bg-amber-500 h-full" style={{ width: `${goatPct}%` }} />
            <div className="bg-slate-500 h-full" style={{ width: `${poultryPct}%` }} />
          </div>
          <div className="mt-2 text-xs text-slate-500 flex items-center gap-1.5 tabular-nums">
            <span>{summary.countsByType.Cattle} Cattle</span>
            <span aria-hidden="true">&middot;</span>
            <span>{summary.countsByType.Goat} Goat</span>
            <span aria-hidden="true">&middot;</span>
            <span>{summary.countsByType.Poultry} Poultry</span>
          </div>
        </div>

        <div className="bg-white/95 border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Monthly Output</div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {summary.totalMilkMonth.toFixed(1)} L
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            Milk &middot; {summary.totalEggsMonth} eggs collected
          </div>
        </div>

        <div className="bg-white/95 border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Monthly Feed Cost</div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {formatTaka(summary.totalFeedCostMonth)}
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            {summary.totalBiogasEstimatedM3.toFixed(2)} m&sup3; biogas estimated
          </div>
        </div>

        <div className="bg-white/95 border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Unread Alerts</div>
          <div
            className={`mt-2 text-2xl font-bold font-mono tabular-nums ${
              summary.activeAlertsCount > 0 ? 'text-red-700' : 'text-emerald-700'
            }`}
          >
            {summary.activeAlertsCount} active
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            {summary.overdueVaccinationsCount} overdue vaccinations
          </div>
        </div>
      </div>

      {/* Visual Herd Showcase & Quick Operations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Livestock Field Spotlight Card */}
        <button
          type="button"
          onClick={() => onNavigate('animals')}
          className="lg:col-span-4 relative min-h-[150px] rounded-xl overflow-hidden border border-slate-200 text-left group cursor-pointer bg-slate-900"
        >
          {!paddockImgFailed && (
            <img
              src={farmGoatsPoultryImg}
              alt="Goats and free-range hens in green farm paddock"
              referrerPolicy="no-referrer"
              onError={() => setPaddockImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/45 to-slate-900/20"
          />
          <div className="relative z-10 h-full p-5 flex flex-col justify-end">
            <div className="text-xs text-emerald-200 font-medium">
              Cattle &middot; Goat &middot; Poultry
            </div>
            <div className="mt-1 flex items-center justify-between text-white">
              <span className="font-display text-base font-bold">
                Explore Herd Profiles ({summary.totalAnimals})
              </span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </div>
          </div>
        </button>

        {/* 4 Friendly Quick Task Cards */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('health')}
            className="bg-white/95 border border-slate-200 hover:border-emerald-600 rounded-xl p-4 text-left transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <Stethoscope className="w-4 h-4 text-emerald-700" />
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-700" />
            </div>
            <div className="mt-2.5 text-sm font-semibold text-slate-900">Health &amp; Vaccines</div>
            <div className="text-xs text-slate-500 mt-0.5">
              Log vet checkups or schedule immunizations
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('feed')}
            className="bg-white/95 border border-slate-200 hover:border-emerald-600 rounded-xl p-4 text-left transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <Wheat className="w-4 h-4 text-emerald-700" />
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-700" />
            </div>
            <div className="mt-2.5 text-sm font-semibold text-slate-900">Record Feed (&#2547;)</div>
            <div className="text-xs text-slate-500 mt-0.5">
              Log daily fodder rations &amp; Taka costs
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('production')}
            className="bg-white/95 border border-slate-200 hover:border-emerald-600 rounded-xl p-4 text-left transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <Milk className="w-4 h-4 text-emerald-700" />
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-700" />
            </div>
            <div className="mt-2.5 text-sm font-semibold text-slate-900">Log Production</div>
            <div className="text-xs text-slate-500 mt-0.5">
              Record daily milk liters, eggs, or weight
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('waste')}
            className="bg-white/95 border border-slate-200 hover:border-emerald-600 rounded-xl p-4 text-left transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <Recycle className="w-4 h-4 text-emerald-700" />
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-700" />
            </div>
            <div className="mt-2.5 text-sm font-semibold text-slate-900">Waste &amp; Biogas</div>
            <div className="text-xs text-slate-500 mt-0.5">
              Estimate manure, biogas &amp; fertilizer yield
            </div>
          </button>
        </div>
      </div>

      {/* Charts Section (Dashboard.showCharts()) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 7-Day Milk & Egg Yield Chart */}
        <div className="bg-white/95 border border-slate-200 rounded-xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                7-Day Production Output
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Daily {chartMetric === 'milk' ? 'milk yield (liters)' : 'egg collection (count)'}
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setChartMetric('milk')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  chartMetric === 'milk'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Milk (L)
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('eggs')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  chartMetric === 'eggs'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Eggs
              </button>
            </div>
          </div>

          <div className="h-52 flex items-end gap-3 pt-4">
            {summary.dailySeries.map((day, idx) => {
              const val = chartMetric === 'milk' ? day.milkLiters : day.eggsCount;
              const heightPct = val > 0 ? Math.max(8, Math.round((val / maxProduction) * 100)) : 4;
              const isHovered = hoveredDayIndex === idx;
              return (
                <div
                  key={day.date}
                  onMouseEnter={() => setHoveredDayIndex(idx)}
                  onMouseLeave={() => setHoveredDayIndex(null)}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                >
                  <div className="text-[11px] font-mono tabular-nums text-slate-600 h-4">
                    {isHovered
                      ? `${val}${chartMetric === 'milk' ? 'L' : ''}`
                      : val > 0
                      ? `${val}`
                      : '0'}
                  </div>
                  <div className="w-full max-w-[44px] h-36 bg-slate-100 rounded-md flex items-end overflow-hidden">
                    <div
                      className={`w-full rounded-t-md transition-all ${
                        isHovered ? 'bg-emerald-700' : 'bg-emerald-600'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-slate-500">
                    {day.date.slice(5)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 7-Day Feed Expenditure & Waste Summary */}
        <div className="bg-white/95 border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Daily Feed Cost (BDT) &amp; Waste Recovery
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Daily ration expenditure in &#2547; alongside manure &amp; biogas totals
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('feed')}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Feed Logs</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-40 flex items-end gap-3 pt-2">
            {summary.dailySeries.map((day) => {
              const heightPct =
                day.feedCost > 0 ? Math.max(10, Math.round((day.feedCost / maxCost) * 100)) : 4;
              return (
                <div
                  key={day.date}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                >
                  <div className="text-[11px] font-mono tabular-nums text-slate-600">
                    &#2547;{Math.round(day.feedCost)}
                  </div>
                  <div className="w-full max-w-[44px] h-24 bg-slate-100 rounded-md flex items-end overflow-hidden">
                    <div
                      className="w-full bg-amber-600 rounded-t-md"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-slate-500">
                    {day.date.slice(5)}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200 grid grid-cols-3 gap-4 text-xs">
            <div>
              <div className="text-slate-500">Manure Estimated</div>
              <div className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                {summary.totalManureEstimatedKg.toFixed(1)} kg
              </div>
            </div>
            <div>
              <div className="text-slate-500">Biogas Yield</div>
              <div className="font-mono tabular-nums font-semibold text-emerald-700 mt-0.5">
                {summary.totalBiogasEstimatedM3.toFixed(2)} m&sup3;
              </div>
            </div>
            <div>
              <div className="text-slate-500">Bio-Fertilizer</div>
              <div className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                {summary.totalFertilizerEstimatedKg.toFixed(1)} kg
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* System Alerts Panel */}
      <div className="bg-white/95 border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Active System Alerts
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Automated alerts for due vaccinations, high feed expenses, and production drops
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('alerts')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer whitespace-nowrap"
          >
            View All Alerts
          </button>
        </div>

        {summary.recentAlerts.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            All caught up — no unread alerts right now.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {summary.recentAlerts.map((alert) => (
              <div
                key={alert.alert_id}
                className={`px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  alert.is_read ? 'bg-white' : 'bg-amber-50/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      alert.is_read
                        ? 'text-slate-400'
                        : alert.alert_type === 'Vaccination' || alert.alert_type === 'Health'
                        ? 'text-red-600'
                        : 'text-amber-600'
                    }`}
                  />
                  <div>
                    <div className="text-sm font-medium text-slate-900">{alert.message}</div>
                    <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                      <span className="font-medium text-slate-700">{alert.alert_type}</span>
                      {alert.tag_no && (
                        <>
                          <span aria-hidden="true">&middot;</span>
                          <span className="font-mono">{alert.tag_no}</span>
                        </>
                      )}
                      <span aria-hidden="true">&middot;</span>
                      <span className="font-mono tabular-nums">{alert.created_on}</span>
                      <span aria-hidden="true">&middot;</span>
                      <span>{alert.is_read ? 'Read' : 'Unread'}</span>
                    </div>
                  </div>
                </div>

                {!alert.is_read && (
                  <button
                    type="button"
                    onClick={() => onMarkAlertRead(alert.alert_id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shrink-0 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Mark Read</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
