import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { api } from '../lib/api';
import type { Animal, Production, ProductType } from '../types/livestock';

interface ProductionTrackingViewProps {
  animals: Animal[];
  productionLogs: Production[];
  onRefresh: () => Promise<void>;
}

export const ProductionTrackingView: React.FC<ProductionTrackingViewProps> = ({
  animals,
  productionLogs,
  onRefresh,
}) => {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [filterType, setFilterType] = useState<'All' | ProductType>('All');

  const [animalId, setAnimalId] = useState<string>(animals[0] ? String(animals[0].animal_id) : '');
  const [prodDate, setProdDate] = useState(todayIso);
  const [productType, setProductType] = useState<ProductType>('Milk');
  const [quantity, setQuantity] = useState('22.5');
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ message: string; alertMessage?: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const filteredLogs = productionLogs.filter(
    (p) => filterType === 'All' || p.product_type === filterType
  );

  const totalMilk = productionLogs
    .filter((p) => p.product_type === 'Milk')
    .reduce((s, p) => s + p.quantity, 0);
  const totalEggs = productionLogs
    .filter((p) => p.product_type === 'Eggs')
    .reduce((s, p) => s + p.quantity, 0);
  const weightRecords = productionLogs.filter((p) => p.product_type === 'Weight').length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFeedback(null);

    const qty = Number(quantity);
    if (!animalId || !prodDate || Number.isNaN(qty) || qty <= 0) {
      setFormError('Select an animal, date, product type, and positive quantity.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.createProductionLog({
        animal_id: Number(animalId),
        prod_date: prodDate,
        product_type: productType,
        quantity: qty,
      });
      await onRefresh();
      setFeedback({
        message: `Recorded ${res.record.quantity} ${
          res.record.product_type === 'Milk'
            ? 'L milk'
            : res.record.product_type === 'Eggs'
            ? 'eggs'
            : 'kg weight'
        } for ${res.record.tag_no}.`,
        alertMessage: res.alertCreated && res.alert ? res.alert.message : undefined,
      });
    } catch (err: any) {
      setFormError(err.message || 'Failed to record production.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Milk Recorded</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {totalMilk.toFixed(1)} L
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Eggs Recorded</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {Math.round(totalEggs)} eggs
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Weight Measurements</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {weightRecords} entries
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Record Production Form */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-bold text-slate-900">Record Production</h2>
          <p className="text-xs text-slate-500 mt-1">
            Log milk liters, egg counts, or animal weight. Checks for sudden yield drops (&ge;20%).
          </p>

          {formError && (
            <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {feedback && (
            <div className="mt-4 space-y-2">
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{feedback.message}</span>
              </div>
              {feedback.alertMessage && (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>ProductionDrop Alert:</strong> {feedback.alertMessage}
                  </span>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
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
                    {a.tag_no} — {a.type} ({a.breed})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Product Type</label>
                <select
                  value={productType}
                  onChange={(e) => setProductType(e.target.value as ProductType)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Milk">Milk (L)</option>
                  <option value="Eggs">Eggs (count)</option>
                  <option value="Weight">Weight (kg)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
                <input
                  type="date"
                  value={prodDate}
                  onChange={(e) => setProdDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Quantity ({productType === 'Milk' ? 'Liters' : productType === 'Eggs' ? 'Count' : 'kg'})
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                required
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{saving ? 'Recording...' : 'Save Production Log'}</span>
            </button>
          </form>
        </div>

        {/* Production Logs Table */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-sm font-bold text-slate-900">Production Ledger</h3>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['All', 'Milk', 'Eggs', 'Weight'] as const).map((pt) => (
                <button
                  key={pt}
                  type="button"
                  onClick={() => setFilterType(pt)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    filterType === pt
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {pt}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="px-5 py-3 text-left font-semibold">Date</th>
                  <th className="px-5 py-3 text-left font-semibold">Tag No</th>
                  <th className="px-5 py-3 text-left font-semibold">Type</th>
                  <th className="px-5 py-3 text-left font-semibold">Product</th>
                  <th className="px-5 py-3 text-right font-semibold">Quantity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredLogs.map((p) => (
                  <tr key={p.prod_id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3 font-mono tabular-nums text-slate-500">{p.prod_date}</td>
                    <td className="px-5 py-3 font-mono font-semibold text-slate-900">
                      {p.tag_no || `#${p.animal_id}`}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{p.animal_type || '—'}</td>
                    <td className="px-5 py-3 text-slate-800">{p.product_type}</td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {p.quantity}{' '}
                      {p.product_type === 'Milk' ? 'L' : p.product_type === 'Eggs' ? 'eggs' : 'kg'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
