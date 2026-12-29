import React, { useEffect, useState } from 'react';
import { ExternalLink, Printer } from 'lucide-react';
import { api, getStoredToken } from '../lib/api';
import { formatTaka } from '../lib/currency';
import type { MonthlyReportData } from '../types/livestock';

export const MonthlyReportView: React.FC = () => {
  const now = new Date();
  const [month, setMonth] = useState<number>(now.getMonth() + 1);
  const [year, setYear] = useState<number>(now.getFullYear());
  const [report, setReport] = useState<MonthlyReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await api.getReportData(month, year);
        if (active) setReport(data);
      } catch (err: any) {
        if (active) setError(err.message || 'Unable to load monthly report.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [month, year]);

  const token = getStoredToken();
  const standaloneHref = `/report?month=${month}&year=${year}${
    token ? `&token=${encodeURIComponent(token)}` : ''
  }`;

  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="sr-only" htmlFor="report-month">Month</label>
            <select
              id="report-month"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white font-medium"
            >
              {months.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="sr-only" htmlFor="report-year">Year</label>
            <select
              id="report-year"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white font-mono"
            >
              {[now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <span className="text-xs text-slate-500">Owner Exclusive &middot; All currency in BDT (&#2547;)</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={standaloneHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Printable HTML Report</span>
          </a>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {loading && (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
          Compiling monthly farm report...
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-sm text-red-800">
          {error}
        </div>
      )}

      {!loading && report && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8">
          <div className="border-b border-slate-200 pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Smart Livestock Farm — Monthly Operations Report
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Reporting Period: {report.monthLabel} &middot; Generated{' '}
                {report.generatedAt.slice(0, 10)}
              </p>
            </div>
            <div className="text-xs font-mono text-slate-500">
              {report.summary.totalAnimals} active animals
            </div>
          </div>

          {/* Summary KPI Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 border border-slate-200 rounded-lg">
              <div className="text-xs text-slate-500">Monthly Milk Output</div>
              <div className="mt-1 text-lg font-bold font-mono tabular-nums text-slate-900">
                {report.summary.totalMilkLiters.toFixed(1)} L
              </div>
            </div>
            <div className="p-4 border border-slate-200 rounded-lg">
              <div className="text-xs text-slate-500">Monthly Egg Yield</div>
              <div className="mt-1 text-lg font-bold font-mono tabular-nums text-slate-900">
                {report.summary.totalEggsCount} eggs
              </div>
            </div>
            <div className="p-4 border border-slate-200 rounded-lg">
              <div className="text-xs text-slate-500">Total Feed Cost</div>
              <div className="mt-1 text-lg font-bold font-mono tabular-nums text-slate-900">
                {formatTaka(report.summary.totalFeedCost)}
              </div>
            </div>
            <div className="p-4 border border-slate-200 rounded-lg">
              <div className="text-xs text-slate-500">Biogas &amp; Circular Savings</div>
              <div className="mt-1 text-lg font-bold font-mono tabular-nums text-emerald-700">
                {formatTaka(report.summary.estimatedSavingsBdt)}
              </div>
            </div>
          </div>

          {/* 1. Production by Animal */}
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900 mb-3">
              1. Herd Production Breakdown
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-semibold">Tag No</th>
                    <th className="px-4 py-2.5 text-left font-semibold">Type</th>
                    <th className="px-4 py-2.5 text-left font-semibold">Breed</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Weight</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Milk (L)</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Eggs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {report.productionByAnimal.map((a) => (
                    <tr key={a.animal_id}>
                      <td className="px-4 py-2.5 font-mono font-semibold text-slate-900">
                        {a.tag_no}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{a.type}</td>
                      <td className="px-4 py-2.5 text-slate-600">{a.breed}</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                        {a.latestWeightKg.toFixed(1)} kg
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                        {a.milkLiters.toFixed(1)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                        {a.eggsCount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 2. Feed Expenditure */}
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900 mb-3">
              2. Feed Consumption &amp; Expenditure (BDT)
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-semibold">Feed Type</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Cost / kg</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Consumed (kg)</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Total Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {report.feedCostByType.map((f) => (
                    <tr key={f.feed_id}>
                      <td className="px-4 py-2.5 font-medium text-slate-900">{f.name}</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                        {formatTaka(f.cost_per_kg)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                        {f.totalKg.toFixed(1)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums font-semibold">
                        {formatTaka(f.totalCost)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 3. Health Checkups */}
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900 mb-3">
              3. Clinical Health &amp; Vaccination Summary
            </h3>
            {report.healthRecords.length === 0 ? (
              <p className="text-xs text-slate-500">
                No clinical health checkups recorded for {report.monthLabel}.
              </p>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="px-4 py-2.5 text-left font-semibold">Date</th>
                      <th className="px-4 py-2.5 text-left font-semibold">Tag No</th>
                      <th className="px-4 py-2.5 text-left font-semibold">Illness</th>
                      <th className="px-4 py-2.5 text-left font-semibold">Treatment</th>
                      <th className="px-4 py-2.5 text-left font-semibold">Vet</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {report.healthRecords.map((h) => (
                      <tr key={h.record_id}>
                        <td className="px-4 py-2.5 font-mono text-slate-500">{h.checkup_date}</td>
                        <td className="px-4 py-2.5 font-mono font-semibold text-slate-900">
                          {h.tag_no || `#${h.animal_id}`}
                        </td>
                        <td className="px-4 py-2.5 text-slate-900">{h.illness}</td>
                        <td className="px-4 py-2.5 text-slate-600">{h.treatment}</td>
                        <td className="px-4 py-2.5 text-slate-700">{h.vet_name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
