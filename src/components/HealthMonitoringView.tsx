import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../lib/api';
import type { Animal, HealthRecord, Vaccination } from '../types/livestock';

interface HealthMonitoringViewProps {
  animals: Animal[];
  healthRecords: HealthRecord[];
  vaccinations: Vaccination[];
  onRefresh: () => Promise<void>;
}

export const HealthMonitoringView: React.FC<HealthMonitoringViewProps> = ({
  animals,
  healthRecords,
  vaccinations,
  onRefresh,
}) => {
  const [subTab, setSubTab] = useState<'vaccinations' | 'checkups'>('vaccinations');

  // Vaccination Form (Sequence Diagram 4a)
  const todayIso = new Date().toISOString().slice(0, 10);
  const inTwoDaysIso = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);

  const [vaccAnimalId, setVaccAnimalId] = useState<string>(
    animals[0] ? String(animals[0].animal_id) : ''
  );
  const [vaccineName, setVaccineName] = useState('');
  const [givenOn, setGivenOn] = useState(todayIso);
  const [nextDue, setNextDue] = useState(inTwoDaysIso);
  const [vaccError, setVaccError] = useState<string | null>(null);
  const [vaccFeedback, setVaccFeedback] = useState<{
    message: string;
    alertMessage?: string;
  } | null>(null);
  const [savingVacc, setSavingVacc] = useState(false);

  // Health Record Form
  const [healthAnimalId, setHealthAnimalId] = useState<string>(
    animals[0] ? String(animals[0].animal_id) : ''
  );
  const [checkupDate, setCheckupDate] = useState(todayIso);
  const [illness, setIllness] = useState('');
  const [treatment, setTreatment] = useState('');
  const [vetName, setVetName] = useState('Dr. Mahmudul Karim');
  const [healthError, setHealthError] = useState<string | null>(null);
  const [healthSuccess, setHealthSuccess] = useState<string | null>(null);
  const [savingHealth, setSavingHealth] = useState(false);

  const handleAddVaccination = async (e: React.FormEvent) => {
    e.preventDefault();
    setVaccError(null);
    setVaccFeedback(null);

    if (!vaccAnimalId || !vaccineName.trim() || !givenOn || !nextDue) {
      setVaccError('Please select an animal and fill in vaccine name, given date, and next due date.');
      return;
    }

    setSavingVacc(true);
    try {
      const res = await api.createVaccination({
        animal_id: Number(vaccAnimalId),
        vaccine_name: vaccineName.trim(),
        given_on: givenOn,
        next_due: nextDue,
      });
      await onRefresh();
      setVaccineName('');
      setVaccFeedback({
        message: `Vaccination "${res.record.vaccine_name}" saved for ${res.record.tag_no}.`,
        alertMessage: res.alertCreated && res.alert ? res.alert.message : undefined,
      });
    } catch (err: any) {
      setVaccError(err.message || 'Failed to save vaccination record.');
    } finally {
      setSavingVacc(false);
    }
  };

  const handleAddHealthRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    setHealthError(null);
    setHealthSuccess(null);

    if (!healthAnimalId || !checkupDate || !illness.trim() || !treatment.trim() || !vetName.trim()) {
      setHealthError('All clinical checkup fields are required.');
      return;
    }

    setSavingHealth(true);
    try {
      const res = await api.createHealthRecord({
        animal_id: Number(healthAnimalId),
        checkup_date: checkupDate,
        illness: illness.trim(),
        treatment: treatment.trim(),
        vet_name: vetName.trim(),
      });
      await onRefresh();
      setIllness('');
      setTreatment('');
      setHealthSuccess(
        res.alertCreated
          ? `Health record saved for ${res.record.tag_no} and clinical alert triggered.`
          : `Health record saved for ${res.record.tag_no}.`
      );
    } catch (err: any) {
      setHealthError(err.message || 'Failed to save health record.');
    } finally {
      setSavingHealth(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => setSubTab('vaccinations')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              subTab === 'vaccinations'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Vaccination Schedule ({vaccinations.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('checkups')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              subTab === 'checkups'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Clinical Checkups ({healthRecords.length})
          </button>
        </div>

        <div className="text-xs text-slate-500">
          AlertService automatically triggers alerts when <span className="font-mono">next_due &le; today + 3 days</span>
        </div>
      </div>

      {subTab === 'vaccinations' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Add Vaccination Form (Sequence Diagram 4a) */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
              Add Vaccination Record
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Saves immunization entry and checks upcoming due dates.
            </p>

            {vaccError && (
              <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{vaccError}</span>
              </div>
            )}

            {vaccFeedback && (
              <div className="mt-4 space-y-2">
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{vaccFeedback.message}</span>
                </div>
                {vaccFeedback.alertMessage && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Alert Generated:</strong> {vaccFeedback.alertMessage}
                    </span>
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleAddVaccination} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Animal</label>
                <select
                  value={vaccAnimalId}
                  onChange={(e) => setVaccAnimalId(e.target.value)}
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

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Vaccine Name</label>
                <input
                  type="text"
                  value={vaccineName}
                  onChange={(e) => setVaccineName(e.target.value)}
                  placeholder="e.g. Anthrax Spore Vaccine"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Given On</label>
                  <input
                    type="date"
                    value={givenOn}
                    onChange={(e) => setGivenOn(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Next Due Date</label>
                  <input
                    type="date"
                    value={nextDue}
                    onChange={(e) => setNextDue(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                  Quick Next-Due Presets
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const d = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
                      setNextDue(d);
                    }}
                    className="px-2.5 py-1 text-[11px] font-semibold rounded-md border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 cursor-pointer"
                  >
                    +2 Days (Triggers Alert)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const d = new Date();
                      d.setMonth(d.getMonth() + 6);
                      setNextDue(d.toISOString().slice(0, 10));
                    }}
                    className="px-2.5 py-1 text-[11px] font-semibold rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer"
                  >
                    +6 Months (Routine)
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingVacc}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{savingVacc ? 'Saving...' : 'Save Vaccination'}</span>
              </button>
            </form>
          </div>

          {/* Vaccination Table */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 font-display text-sm font-bold text-slate-900">
              Immunization Registry
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="px-5 py-3 text-left font-semibold">Tag No</th>
                    <th className="px-5 py-3 text-left font-semibold">Vaccine</th>
                    <th className="px-5 py-3 text-left font-semibold">Given On</th>
                    <th className="px-5 py-3 text-left font-semibold">Next Due</th>
                    <th className="px-5 py-3 text-left font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {vaccinations.map((v) => (
                    <tr key={v.vacc_id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3 font-mono font-semibold text-slate-900">
                        {v.tag_no || `#${v.animal_id}`}
                      </td>
                      <td className="px-5 py-3 text-slate-800">{v.vaccine_name}</td>
                      <td className="px-5 py-3 font-mono tabular-nums text-slate-500">{v.given_on}</td>
                      <td className="px-5 py-3 font-mono tabular-nums text-slate-800">{v.next_due}</td>
                      <td className="px-5 py-3">
                        {v.is_overdue ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Overdue</span>
                          </span>
                        ) : v.is_due_soon ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Due &le; 3 Days</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Scheduled</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Add Clinical Health Record */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
              Log Clinical Checkup
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Record illness diagnosis, veterinary treatment, and attending vet.
            </p>

            {healthError && (
              <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{healthError}</span>
              </div>
            )}

            {healthSuccess && (
              <div className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{healthSuccess}</span>
              </div>
            )}

            <form onSubmit={handleAddHealthRecord} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Animal</label>
                <select
                  value={healthAnimalId}
                  onChange={(e) => setHealthAnimalId(e.target.value)}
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

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Checkup Date</label>
                <input
                  type="date"
                  value={checkupDate}
                  onChange={(e) => setCheckupDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Illness / Clinical Finding
                </label>
                <input
                  type="text"
                  value={illness}
                  onChange={(e) => setIllness(e.target.value)}
                  placeholder="e.g. Mild Ketosis, Foot Rot, Routine Check"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Treatment Given</label>
                <textarea
                  rows={3}
                  value={treatment}
                  onChange={(e) => setTreatment(e.target.value)}
                  placeholder="Describe medication, dosage, and care instructions"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Veterinarian Name
                </label>
                <input
                  type="text"
                  value={vetName}
                  onChange={(e) => setVetName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={savingHealth}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{savingHealth ? 'Saving...' : 'Save Health Record'}</span>
              </button>
            </form>
          </div>

          {/* Clinical Records Table */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 font-display text-sm font-bold text-slate-900">
              Clinical Checkup Log
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="px-5 py-3 text-left font-semibold">Date</th>
                    <th className="px-5 py-3 text-left font-semibold">Tag No</th>
                    <th className="px-5 py-3 text-left font-semibold">Illness</th>
                    <th className="px-5 py-3 text-left font-semibold">Treatment</th>
                    <th className="px-5 py-3 text-left font-semibold">Veterinarian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {healthRecords.map((h) => (
                    <tr key={h.record_id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3 font-mono tabular-nums text-slate-500">
                        {h.checkup_date}
                      </td>
                      <td className="px-5 py-3 font-mono font-semibold text-slate-900">
                        {h.tag_no || `#${h.animal_id}`}
                      </td>
                      <td className="px-5 py-3 font-medium text-slate-900">{h.illness}</td>
                      <td className="px-5 py-3 text-slate-600 max-w-xs">{h.treatment}</td>
                      <td className="px-5 py-3 text-slate-700">{h.vet_name}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
