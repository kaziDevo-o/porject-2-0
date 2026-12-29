import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Edit3,
  Eye,
  Plus,
  Scale,
  Search,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import { formatTaka } from '../lib/currency';
import type {
  Animal,
  AnimalHistory,
  AnimalStatus,
  AnimalType,
} from '../types/livestock';

interface AnimalManagementViewProps {
  animals: Animal[];
  onRefresh: () => Promise<void>;
}

export const AnimalManagementView: React.FC<AnimalManagementViewProps> = ({
  animals,
  onRefresh,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | AnimalType>('All');
  const [showAddModal, setShowAddModal] = useState(false);

  // Add Animal Form State
  const [tagNo, setTagNo] = useState('');
  const [animalType, setAnimalType] = useState<AnimalType>('Cattle');
  const [breed, setBreed] = useState('');
  const [birthDate, setBirthDate] = useState('2024-01-15');
  const [weightKg, setWeightKg] = useState('350');
  const [acquiredOn, setAcquiredOn] = useState(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState<AnimalStatus>('Healthy');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Selected Animal History (Animal.getHistory())
  const [selectedHistory, setSelectedHistory] = useState<AnimalHistory | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [weightInput, setWeightInput] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [editBreed, setEditBreed] = useState('');
  const [editStatus, setEditStatus] = useState<AnimalStatus>('Healthy');
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const filteredAnimals = animals.filter((a) => {
    const matchesType = typeFilter === 'All' || a.type === typeFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      a.tag_no.toLowerCase().includes(q) ||
      a.breed.toLowerCase().includes(q) ||
      a.status.toLowerCase().includes(q);
    return matchesType && matchesQuery;
  });

  const handleOpenHistory = async (animalId: number) => {
    setLoadingHistory(true);
    setActionNotice(null);
    setEditMode(false);
    try {
      const history = await api.getAnimalHistory(animalId);
      setSelectedHistory(history);
      setWeightInput(String(history.animal.weight_kg));
      setEditBreed(history.animal.breed);
      setEditStatus(history.animal.status);
    } catch (err: any) {
      setActionNotice(err.message || 'Unable to load animal history.');
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleAddAnimal = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const w = Number(weightKg);
    if (!tagNo.trim() || !breed.trim() || !birthDate || Number.isNaN(w) || w <= 0) {
      setFormError('Please provide a valid tag number, breed, birth date, and positive weight.');
      return;
    }

    setIsSaving(true);
    try {
      await api.createAnimal({
        tag_no: tagNo.trim(),
        type: animalType,
        breed: breed.trim(),
        birth_date: birthDate,
        weight_kg: w,
        acquired_on: acquiredOn,
        status,
      });
      await onRefresh();
      setShowAddModal(false);
      setTagNo('');
      setBreed('');
      setActionNotice(`Animal ${tagNo.trim().toUpperCase()} added to herd registry.`);
    } catch (err: any) {
      setFormError(err.message || 'Failed to register animal.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHistory) return;
    const w = Number(weightInput);
    if (Number.isNaN(w) || w <= 0) return;
    try {
      const updated = await api.updateAnimalWeight(selectedHistory.animal.animal_id, w);
      setSelectedHistory({ ...selectedHistory, animal: updated });
      setActionNotice(`Weight updated to ${updated.weight_kg.toFixed(1)} kg.`);
      await onRefresh();
    } catch (err: any) {
      setActionNotice(err.message || 'Failed to update weight.');
    }
  };

  const handleSaveProfileEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHistory) return;
    try {
      const updated = await api.updateAnimal(selectedHistory.animal.animal_id, {
        breed: editBreed.trim(),
        status: editStatus,
        weight_kg: Number(weightInput) || selectedHistory.animal.weight_kg,
      });
      setSelectedHistory({ ...selectedHistory, animal: updated });
      setEditMode(false);
      setActionNotice(`Profile updated for ${updated.tag_no}.`);
      await onRefresh();
    } catch (err: any) {
      setActionNotice(err.message || 'Failed to update profile.');
    }
  };

  // Animal History Detail View (Class Diagram: Animal.getHistory() & updateWeight())
  if (selectedHistory) {
    const a = selectedHistory.animal;
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedHistory(null)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Livestock Registry</span>
          </button>

          <button
            type="button"
            onClick={() => setEditMode(!editMode)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{editMode ? 'Cancel Edit' : 'Edit Profile'}</span>
          </button>
        </div>

        {actionNotice && (
          <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{actionNotice}</span>
          </div>
        )}

        {/* Animal Profile Header & updateWeight() */}
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <div className="text-xs text-slate-500 flex items-center gap-2">
                <span>{a.type}</span>
                <span aria-hidden="true">&middot;</span>
                <span>Status: {a.status}</span>
                <span aria-hidden="true">&middot;</span>
                <span>Acquired {a.acquired_on}</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900 mt-1 font-mono">
                {a.tag_no}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {a.breed} &middot; Born {a.birth_date} &middot; Current weight{' '}
                <strong className="font-mono tabular-nums text-slate-900">
                  {a.weight_kg.toFixed(1)} kg
                </strong>
              </p>
            </div>

            <form onSubmit={handleUpdateWeight} className="flex flex-wrap items-end gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Update Weight (kg)
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setWeightInput((prev) => String(Math.max(1, (Number(prev) || 0) - 5).toFixed(1)))
                    }
                    className="px-2.5 py-2 text-xs font-mono font-semibold border border-slate-200 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer"
                  >
                    -5
                  </button>
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    className="w-28 px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setWeightInput((prev) => String(((Number(prev) || 0) + 5).toFixed(1)))
                    }
                    className="px-2.5 py-2 text-xs font-mono font-semibold border border-slate-200 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer"
                  >
                    +5
                  </button>
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
              >
                <Scale className="w-3.5 h-3.5" />
                <span>Update Weight</span>
              </button>
            </form>
          </div>

          {editMode && (
            <form
              onSubmit={handleSaveProfileEdit}
              className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
            >
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Breed</label>
                <input
                  type="text"
                  value={editBreed}
                  onChange={(e) => setEditBreed(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as AnimalStatus)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Healthy">Healthy</option>
                  <option value="Lactating">Lactating</option>
                  <option value="Pregnant">Pregnant</option>
                  <option value="Under Treatment">Under Treatment</option>
                  <option value="Quarantined">Quarantined</option>
                  <option value="Dry">Dry</option>
                </select>
              </div>
              <div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Relational History Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Health Records */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 font-display text-sm font-bold text-slate-900">
              Clinical Health History ({selectedHistory.healthRecords.length})
            </div>
            {selectedHistory.healthRecords.length === 0 ? (
              <div className="p-6 text-xs text-slate-500">No health checkups recorded.</div>
            ) : (
              <div className="divide-y divide-slate-200">
                {selectedHistory.healthRecords.map((h) => (
                  <div key={h.record_id} className="p-4 text-xs">
                    <div className="flex justify-between font-semibold text-slate-900">
                      <span>{h.illness}</span>
                      <span className="font-mono text-slate-500">{h.checkup_date}</span>
                    </div>
                    <p className="text-slate-600 mt-1">{h.treatment}</p>
                    <p className="text-slate-400 mt-1">Veterinarian: {h.vet_name}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Vaccinations */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 font-display text-sm font-bold text-slate-900">
              Vaccination History ({selectedHistory.vaccinations.length})
            </div>
            {selectedHistory.vaccinations.length === 0 ? (
              <div className="p-6 text-xs text-slate-500">No vaccinations recorded.</div>
            ) : (
              <div className="divide-y divide-slate-200">
                {selectedHistory.vaccinations.map((v) => (
                  <div key={v.vacc_id} className="p-4 text-xs flex items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-slate-900">{v.vaccine_name}</div>
                      <div className="text-slate-500 font-mono mt-0.5">
                        Given {v.given_on} &middot; Next due {v.next_due}
                      </div>
                    </div>
                    <span
                      className={`font-semibold ${
                        v.is_overdue
                          ? 'text-red-700'
                          : v.is_due_soon
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                      }`}
                    >
                      {v.is_overdue ? 'Overdue' : v.is_due_soon ? 'Due Soon' : 'Scheduled'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Production Logs */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 font-display text-sm font-bold text-slate-900">
              Production Logs ({selectedHistory.productionLogs.length})
            </div>
            {selectedHistory.productionLogs.length === 0 ? (
              <div className="p-6 text-xs text-slate-500">No production entries recorded.</div>
            ) : (
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-semibold">Date</th>
                    <th className="px-4 py-2.5 text-left font-semibold">Product</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Quantity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {selectedHistory.productionLogs.map((p) => (
                    <tr key={p.prod_id}>
                      <td className="px-4 py-2.5 font-mono text-slate-600">{p.prod_date}</td>
                      <td className="px-4 py-2.5 text-slate-900">{p.product_type}</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums font-semibold">
                        {p.quantity}{' '}
                        {p.product_type === 'Milk' ? 'L' : p.product_type === 'Eggs' ? 'eggs' : 'kg'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Feed & Waste Estimates */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 font-display text-sm font-bold text-slate-900">
              Feed &amp; Waste Estimates ({selectedHistory.feedLogs.length} feed &middot;{' '}
              {selectedHistory.wasteEstimates.length} waste)
            </div>
            {selectedHistory.feedLogs.length === 0 && selectedHistory.wasteEstimates.length === 0 ? (
              <div className="p-6 text-xs text-slate-500">No feed logs or waste estimates yet.</div>
            ) : (
              <div className="divide-y divide-slate-200">
                {selectedHistory.feedLogs.map((fl) => (
                  <div key={`fl-${fl.log_id}`} className="p-4 text-xs flex justify-between">
                    <div>
                      <div className="font-semibold text-slate-900">{fl.feed_name || `Feed #${fl.feed_id}`}</div>
                      <div className="text-slate-500 font-mono mt-0.5">{fl.fed_on}</div>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <div className="font-semibold text-slate-900">{fl.quantity_kg} kg</div>
                      <div className="text-slate-500">{formatTaka(fl.total_cost)}</div>
                    </div>
                  </div>
                ))}
                {selectedHistory.wasteEstimates.map((w) => (
                  <div key={`w-${w.waste_id}`} className="p-4 text-xs flex justify-between bg-slate-50/50">
                    <div>
                      <div className="font-semibold text-slate-900">Waste &amp; Biogas Estimate</div>
                      <div className="text-slate-500 font-mono mt-0.5">{w.calc_date}</div>
                    </div>
                    <div className="text-right font-mono tabular-nums text-slate-700">
                      {w.manure_kg} kg manure &middot; {w.biogas_m3} m&sup3; gas
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tag number or breed..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            {(['All', 'Cattle', 'Goat', 'Poultry'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  typeFilter === t
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setShowAddModal(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Animal</span>
        </button>
      </div>

      {actionNotice && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Livestock Registry Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredAnimals.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-slate-600">No animals match your current filter.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setTypeFilter('All');
              }}
              className="mt-3 px-4 py-2 text-xs font-semibold text-emerald-700 border border-emerald-200 rounded-lg hover:bg-emerald-50 cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="px-5 py-3 text-left font-semibold">Tag No</th>
                  <th className="px-5 py-3 text-left font-semibold">Species</th>
                  <th className="px-5 py-3 text-left font-semibold">Breed</th>
                  <th className="px-5 py-3 text-left font-semibold">Birth Date</th>
                  <th className="px-5 py-3 text-right font-semibold">Weight</th>
                  <th className="px-5 py-3 text-left font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredAnimals.map((a) => (
                  <tr key={a.animal_id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3 font-mono font-semibold text-slate-900">{a.tag_no}</td>
                    <td className="px-5 py-3 text-slate-700">{a.type}</td>
                    <td className="px-5 py-3 text-slate-700">{a.breed}</td>
                    <td className="px-5 py-3 font-mono tabular-nums text-slate-500">{a.birth_date}</td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums font-medium text-slate-900">
                      {a.weight_kg.toFixed(1)} kg
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`text-xs font-semibold ${
                          a.status === 'Under Treatment' || a.status === 'Quarantined'
                            ? 'text-red-700'
                            : a.status === 'Pregnant'
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        disabled={loadingHistory}
                        onClick={() => handleOpenHistory(a.animal_id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View History</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Animal Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Register New Livestock Animal
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleAddAnimal} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Tag Number</label>
                  <input
                    type="text"
                    value={tagNo}
                    onChange={(e) => setTagNo(e.target.value)}
                    placeholder="e.g. CTL-0108"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Animal Type</label>
                  <select
                    value={animalType}
                    onChange={(e) => setAnimalType(e.target.value as AnimalType)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Cattle">Cattle</option>
                    <option value="Goat">Goat</option>
                    <option value="Poultry">Poultry</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Breed</label>
                <input
                  type="text"
                  value={breed}
                  onChange={(e) => setBreed(e.target.value)}
                  placeholder="e.g. Holstein-Friesian, Black Bengal, ISA Brown"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Birth Date</label>
                  <input
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as AnimalStatus)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Healthy">Healthy</option>
                    <option value="Lactating">Lactating</option>
                    <option value="Pregnant">Pregnant</option>
                    <option value="Under Treatment">Under Treatment</option>
                    <option value="Dry">Dry</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Acquired On</label>
                <input
                  type="date"
                  value={acquiredOn}
                  onChange={(e) => setAcquiredOn(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
                >
                  {isSaving ? 'Saving...' : 'Save Animal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
