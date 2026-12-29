import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { api } from '../lib/api';
import { formatTaka } from '../lib/currency';
import type { Animal, FeedLog, FeedType } from '../types/livestock';

interface FeedManagementViewProps {
  animals: Animal[];
  feedTypes: FeedType[];
  feedLogs: FeedLog[];
  onRefresh: () => Promise<void>;
}

export const FeedManagementView: React.FC<FeedManagementViewProps> = ({
  animals,
  feedTypes,
  feedLogs,
  onRefresh,
}) => {
  const todayIso = new Date().toISOString().slice(0, 10);

  // Feed Log Form
  const [animalId, setAnimalId] = useState<string>(animals[0] ? String(animals[0].animal_id) : '');
  const [feedId, setFeedId] = useState<string>(feedTypes[0] ? String(feedTypes[0].feed_id) : '');
  const [fedOn, setFedOn] = useState(todayIso);
  const [quantityKg, setQuantityKg] = useState('10');
  const [logError, setLogError] = useState<string | null>(null);
  const [logFeedback, setLogFeedback] = useState<{ message: string; alertMessage?: string } | null>(
    null
  );
  const [savingLog, setSavingLog] = useState(false);

  // Add Feed Type Form
  const [newFeedName, setNewFeedName] = useState('');
  const [newCostPerKg, setNewCostPerKg] = useState('45');
  const [feedTypeError, setFeedTypeError] = useState<string | null>(null);
  const [feedTypeSuccess, setFeedTypeSuccess] = useState<string | null>(null);
  const [savingFeedType, setSavingFeedType] = useState(false);

  const selectedFeedType = feedTypes.find((f) => String(f.feed_id) === feedId);
  const qtyNum = Number(quantityKg || 0);
  const previewCost = selectedFeedType ? qtyNum * selectedFeedType.cost_per_kg : 0;

  const totalFeedCostAll = feedLogs.reduce((sum, l) => sum + l.total_cost, 0);
  const totalFeedQtyAll = feedLogs.reduce((sum, l) => sum + l.quantity_kg, 0);

  const handleRecordFeedLog = async (e: React.FormEvent) => {
    e.preventDefault();
    setLogError(null);
    setLogFeedback(null);

    const qty = Number(quantityKg);
    if (!animalId || !feedId || !fedOn || Number.isNaN(qty) || qty <= 0) {
      setLogError('Select an animal, feed type, date, and positive quantity.');
      return;
    }

    setSavingLog(true);
    try {
      const res = await api.createFeedLog({
        animal_id: Number(animalId),
        feed_id: Number(feedId),
        fed_on: fedOn,
        quantity_kg: qty,
      });
      await onRefresh();
      setLogFeedback({
        message: `Feed log saved for ${res.record.tag_no}: ${res.record.quantity_kg} kg (${formatTaka(
          res.record.total_cost
        )}).`,
        alertMessage: res.alertCreated && res.alert ? res.alert.message : undefined,
      });
    } catch (err: any) {
      setLogError(err.message || 'Failed to save feed log.');
    } finally {
      setSavingLog(false);
    }
  };

  const handleAddFeedType = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedTypeError(null);
    setFeedTypeSuccess(null);
    const cost = Number(newCostPerKg);
    if (!newFeedName.trim() || Number.isNaN(cost) || cost <= 0) {
      setFeedTypeError('Provide a feed name and positive cost per kg in Taka.');
      return;
    }

    setSavingFeedType(true);
    try {
      const created = await api.createFeedType({
        name: newFeedName.trim(),
        cost_per_kg: cost,
      });
      await onRefresh();
      setNewFeedName('');
      setFeedId(String(created.feed_id));
      setFeedTypeSuccess(`Added "${created.name}" at ${formatTaka(created.cost_per_kg)}/kg.`);
    } catch (err: any) {
      setFeedTypeError(err.message || 'Failed to add feed type.');
    } finally {
      setSavingFeedType(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Feed Types Catalog</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {feedTypes.length} rations
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Feed Logged</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {totalFeedQtyAll.toFixed(1)} kg
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Feed Cost (BDT)</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {formatTaka(totalFeedCostAll)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Record Feed Log + Add Feed Type */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-base font-bold text-slate-900">Record Feed Log</h2>
            <p className="text-xs text-slate-500 mt-1">
              Automatically calculates cost in &#2547; and triggers a FeedCost alert when a single
              entry is &ge; &#2547;1,500.00.
            </p>

            {logError && (
              <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{logError}</span>
              </div>
            )}

            {logFeedback && (
              <div className="mt-4 space-y-2">
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{logFeedback.message}</span>
                </div>
                {logFeedback.alertMessage && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>FeedCost Alert:</strong> {logFeedback.alertMessage}
                    </span>
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleRecordFeedLog} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Animal</label>
                <select
                  value={animalId}
                  onChange={(e) => setAnimalId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  required
                >
                  {animals.map((a) => (
                    <option key={a.animal_id} value={a.animal_id}>
                      {a.tag_no} — {a.type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Feed Type</label>
                <select
                  value={feedId}
                  onChange={(e) => setFeedId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  required
                >
                  {feedTypes.map((ft) => (
                    <option key={ft.feed_id} value={ft.feed_id}>
                      {ft.name} ({formatTaka(ft.cost_per_kg)}/kg)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Fed On</label>
                  <input
                    type="date"
                    value={fedOn}
                    onChange={(e) => setFedOn(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Quantity (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={quantityKg}
                    onChange={(e) => setQuantityKg(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    required
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Calculated Total Cost</span>
                  <span className="font-mono tabular-nums text-sm font-bold text-slate-900">
                    {formatTaka(previewCost)}
                  </span>
                </div>
                {selectedFeedType && (
                  <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                    {qtyNum.toFixed(1)} kg &times; {formatTaka(selectedFeedType.cost_per_kg)}/kg
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={savingLog}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{savingLog ? 'Recording...' : 'Record Feed Log'}</span>
              </button>
            </form>
          </div>

          {/* Add New Feed Type */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="font-display text-sm font-bold text-slate-900">Add Feed Type (&#2547;/kg)</h3>
            {feedTypeError && <p className="text-xs text-red-700 mt-2">{feedTypeError}</p>}
            {feedTypeSuccess && <p className="text-xs text-emerald-700 mt-2">{feedTypeSuccess}</p>}
            <form onSubmit={handleAddFeedType} className="mt-3 space-y-3">
              <input
                type="text"
                value={newFeedName}
                onChange={(e) => setNewFeedName(e.target.value)}
                placeholder="e.g. Mustard Oil Cake (Khol)"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                required
              />
              <div className="flex gap-2 items-center">
                <div className="relative w-32">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500">
                    &#2547;
                  </span>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={newCostPerKg}
                    onChange={(e) => setNewCostPerKg(e.target.value)}
                    placeholder="Rate/kg"
                    className="w-full pl-7 pr-2 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingFeedType}
                  className="flex-1 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  {savingFeedType ? 'Adding...' : 'Add Ration'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Feed Logs Table & Feed Catalog */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 font-display text-sm font-bold text-slate-900">
              Feed Consumption &amp; Cost Ledger (BDT)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="px-5 py-3 text-left font-semibold">Date</th>
                    <th className="px-5 py-3 text-left font-semibold">Animal</th>
                    <th className="px-5 py-3 text-left font-semibold">Feed Type</th>
                    <th className="px-5 py-3 text-right font-semibold">Quantity</th>
                    <th className="px-5 py-3 text-right font-semibold">Total Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {feedLogs.map((l) => (
                    <tr key={l.log_id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3 font-mono tabular-nums text-slate-500">{l.fed_on}</td>
                      <td className="px-5 py-3 font-mono font-semibold text-slate-900">
                        {l.tag_no || `#${l.animal_id}`}
                      </td>
                      <td className="px-5 py-3 text-slate-800">{l.feed_name || `Feed #${l.feed_id}`}</td>
                      <td className="px-5 py-3 text-right font-mono tabular-nums text-slate-800">
                        {l.quantity_kg.toFixed(1)} kg
                      </td>
                      <td className="px-5 py-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {formatTaka(l.total_cost)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 font-display text-sm font-bold text-slate-900">
              Registered Feed Ration Rates
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-2.5 text-left font-semibold">Feed Name</th>
                    <th className="px-5 py-2.5 text-right font-semibold">Unit Rate (&#2547;/kg)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {feedTypes.map((ft) => (
                    <tr key={ft.feed_id}>
                      <td className="px-5 py-2.5 font-medium text-slate-900">{ft.name}</td>
                      <td className="px-5 py-2.5 text-right font-mono tabular-nums text-slate-700">
                        {formatTaka(ft.cost_per_kg)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
