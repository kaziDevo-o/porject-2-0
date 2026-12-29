import React, { useState } from 'react';
import { AlertCircle, Calculator, CheckCircle2 } from 'lucide-react';
import { api } from '../lib/api';
import { formatTaka } from '../lib/currency';
import type { Animal, WasteEstimate } from '../types/livestock';

interface WasteBiogasViewProps {
  animals: Animal[];
  wasteEstimates: WasteEstimate[];
  onRefresh: () => Promise<void>;
}

export const WasteBiogasView: React.FC<WasteBiogasViewProps> = ({
  animals,
  wasteEstimates,
  onRefresh,
}) => {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [animalId, setAnimalId] = useState<string>(animals[0] ? String(animals[0].animal_id) : '');
  const [calcDate, setCalcDate] = useState(todayIso);
  const [customManureKg, setCustomManureKg] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const selectedAnimal = animals.find((a) => String(a.animal_id) === animalId);

  const defaultManure = selectedAnimal
    ? Number(
        Math.max(
          0.5,
          selectedAnimal.weight_kg *
            (selectedAnimal.type === 'Goat'
              ? 0.045
              : selectedAnimal.type === 'Poultry'
              ? 0.08
              : 0.055)
        ).toFixed(2)
      )
    : 0;

  const previewManure =
    customManureKg.trim() !== '' && Number(customManureKg) > 0
      ? Number(customManureKg)
      : defaultManure;
  const yieldFactor =
    selectedAnimal?.type === 'Poultry' ? 0.07 : selectedAnimal?.type === 'Goat' ? 0.055 : 0.04;
  const previewBiogas = Number((previewManure * yieldFactor).toFixed(2));
  const previewFertilizer = Number((previewManure * 0.22).toFixed(2));
  const previewValueBdt = previewBiogas * 65 + previewFertilizer * 22;

  const totalManure = wasteEstimates.reduce((s, w) => s + w.manure_kg, 0);
  const totalBiogas = wasteEstimates.reduce((s, w) => s + w.biogas_m3, 0);
  const totalFertilizer = wasteEstimates.reduce((s, w) => s + w.fertilizer_kg, 0);
  const totalValueBdt = totalBiogas * 65 + totalFertilizer * 22;

  const handleCalculateSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!animalId || !calcDate) {
      setErrorMsg('Please select an animal and calculation date.');
      return;
    }

    setSaving(true);
    try {
      const payload: { animal_id: number; calc_date: string; manure_kg?: number } = {
        animal_id: Number(animalId),
        calc_date: calcDate,
      };
      if (customManureKg.trim() !== '' && Number(customManureKg) > 0) {
        payload.manure_kg = Number(customManureKg);
      }
      const created = await api.createWasteEstimate(payload);
      await onRefresh();
      setCustomManureKg('');
      setSuccessMsg(
        `Saved estimate for ${created.tag_no}: ${created.manure_kg} kg manure, ${created.biogas_m3} m³ biogas, ${created.fertilizer_kg} kg bio-fertilizer.`
      );
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save waste estimate.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Totals Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Manure Logged</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {totalManure.toFixed(1)} kg
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Biogas Yield</div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700 font-mono tabular-nums">
            {totalBiogas.toFixed(2)} m&sup3;
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Bio-Fertilizer</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {totalFertilizer.toFixed(1)} kg
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Estimated Value (BDT)</div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700 font-mono tabular-nums">
            {formatTaka(totalValueBdt)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* WasteCalculator Form */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-bold text-slate-900">
            Waste &amp; Biogas Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Estimates daily manure output, biogas yield, bio-fertilizer recovery, and Taka value.
          </p>

          {errorMsg && (
            <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleCalculateSave} className="mt-4 space-y-4">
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
                    {a.tag_no} — {a.type} ({a.weight_kg.toFixed(1)} kg)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Calculation Date
              </label>
              <input
                type="date"
                value={calcDate}
                onChange={(e) => setCalcDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Measured Manure Override (optional, kg)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={customManureKg}
                onChange={(e) => setCustomManureKg(e.target.value)}
                placeholder={`Auto-estimated: ${defaultManure} kg`}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
              />
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">Estimated Manure</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  {previewManure.toFixed(2)} kg
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Biogas Yield</span>
                <span className="font-mono tabular-nums font-semibold text-emerald-700">
                  {previewBiogas.toFixed(2)} m&sup3;
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Bio-Fertilizer</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  {previewFertilizer.toFixed(2)} kg
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between">
                <span className="text-slate-600">Estimated Resource Value</span>
                <span className="font-mono tabular-nums font-bold text-emerald-700">
                  {formatTaka(previewValueBdt)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              <span>{saving ? 'Calculating...' : 'Calculate & Save Estimate'}</span>
            </button>
          </form>
        </div>

        {/* Saved Waste Estimates Table */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 font-display text-sm font-bold text-slate-900">
            Saved Waste &amp; Biogas Estimates
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="px-5 py-3 text-left font-semibold">Date</th>
                  <th className="px-5 py-3 text-left font-semibold">Animal</th>
                  <th className="px-5 py-3 text-left font-semibold">Species</th>
                  <th className="px-5 py-3 text-right font-semibold">Manure (kg)</th>
                  <th className="px-5 py-3 text-right font-semibold">Biogas (m&sup3;)</th>
                  <th className="px-5 py-3 text-right font-semibold">Fertilizer (kg)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {wasteEstimates.map((w) => (
                  <tr key={w.waste_id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3 font-mono tabular-nums text-slate-500">{w.calc_date}</td>
                    <td className="px-5 py-3 font-mono font-semibold text-slate-900">
                      {w.tag_no || `#${w.animal_id}`}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{w.animal_type || '—'}</td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums text-slate-800">
                      {w.manure_kg.toFixed(2)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums font-semibold text-emerald-700">
                      {w.biogas_m3.toFixed(2)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums text-slate-800">
                      {w.fertilizer_kg.toFixed(2)}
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
