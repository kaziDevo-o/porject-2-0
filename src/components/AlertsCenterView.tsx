import React, { useState } from 'react';
import { AlertTriangle, Check, CheckCheck } from 'lucide-react';
import type { Alert, AlertType } from '../types/livestock';

interface AlertsCenterViewProps {
  alerts: Alert[];
  onMarkRead: (alertId: number) => Promise<void>;
  onMarkAllRead: () => Promise<void>;
}

export const AlertsCenterView: React.FC<AlertsCenterViewProps> = ({
  alerts,
  onMarkRead,
  onMarkAllRead,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread'>('all');
  const [typeFilter, setTypeFilter] = useState<'All' | AlertType>('All');

  const filteredAlerts = alerts.filter((al) => {
    const matchesStatus = statusFilter === 'all' || !al.is_read;
    const matchesType = typeFilter === 'All' || al.alert_type === typeFilter;
    return matchesStatus && matchesType;
  });

  const unreadCount = alerts.filter((a) => !a.is_read).length;

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({alerts.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('unread')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                statusFilter === 'unread'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'All' | AlertType)}
            className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg bg-white"
            aria-label="Filter by alert type"
          >
            <option value="All">All Alert Types</option>
            <option value="Vaccination">Vaccination</option>
            <option value="FeedCost">Feed Cost</option>
            <option value="ProductionDrop">Production Drop</option>
            <option value="Health">Health</option>
          </select>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg cursor-pointer self-start sm:self-auto"
          >
            <CheckCheck className="w-4 h-4 text-emerald-700" />
            <span>Mark All Read</span>
          </button>
        )}
      </div>

      {/* Alerts List */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredAlerts.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No alerts match the selected filter.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredAlerts.map((al) => (
              <div
                key={al.alert_id}
                className={`px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  al.is_read ? 'bg-white' : 'bg-amber-50/40'
                }`}
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      al.is_read
                        ? 'text-slate-400'
                        : al.alert_type === 'Vaccination' || al.alert_type === 'Health'
                        ? 'text-red-600'
                        : 'text-amber-600'
                    }`}
                  />
                  <div>
                    <div className="text-sm font-medium text-slate-900">{al.message}</div>
                    <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-slate-700">{al.alert_type}</span>
                      {al.tag_no && (
                        <>
                          <span aria-hidden="true">&middot;</span>
                          <span className="font-mono">{al.tag_no}</span>
                        </>
                      )}
                      <span aria-hidden="true">&middot;</span>
                      <span className="font-mono tabular-nums">{al.created_on}</span>
                      <span aria-hidden="true">&middot;</span>
                      <span className={al.is_read ? 'text-slate-500' : 'text-red-700 font-semibold'}>
                        {al.is_read ? 'Read' : 'Unread'}
                      </span>
                    </div>
                  </div>
                </div>

                {!al.is_read && (
                  <button
                    type="button"
                    onClick={() => onMarkRead(al.alert_id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg shrink-0 cursor-pointer"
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
