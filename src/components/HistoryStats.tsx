import React, { useEffect } from 'react';
import { StorageStats } from '../types';
import { X, Calendar, Database, HardDrive, ShieldCheck, Flame, PieChart, Laptop, Award } from 'lucide-react';

interface HistoryStatsProps {
  isOpen: boolean;
  onClose: () => void;
  stats: StorageStats;
  onUpdateRetention: (months: number) => void;
}

export const HistoryStats: React.FC<HistoryStatsProps> = ({
  isOpen,
  onClose,
  stats,
  onUpdateRetention,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isOpen && e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const formatDate = (ts: number | null) => {
    if (!ts) return 'N/A';
    return new Date(ts).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const categories = Object.entries(stats.categoryCounts);
  const totalCatCount = categories.reduce((acc, [, val]) => acc + val, 0) || 1;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="app-no-drag fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md animate-fade-in p-4 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] cursor-default"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <PieChart className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">6-Month Clipboard Analytics</h2>
              <p className="text-xs text-slate-400">Tracking stats & performance across past 180 days</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            title="Close Analytics (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Top Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl">
              <span className="text-[10px] uppercase font-mono font-semibold text-slate-400 block">Total Clips</span>
              <span className="text-xl font-bold text-white mt-1 block">{stats.totalClips}</span>
              <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3 h-3" />
                <span>{stats.clipsPast6Months} in past 6 mo</span>
              </span>
            </div>

            <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl">
              <span className="text-[10px] uppercase font-mono font-semibold text-slate-400 block">Pinned Clips</span>
              <span className="text-xl font-bold text-amber-400 mt-1 block">{stats.pinnedClips}</span>
              <span className="text-[10px] text-slate-500 mt-0.5 block">Saved permanently</span>
            </div>

            <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl">
              <span className="text-[10px] uppercase font-mono font-semibold text-slate-400 block">Oldest Saved Clip</span>
              <span className="text-sm font-bold text-blue-400 mt-1 block truncate">
                {formatDate(stats.oldestClipDate)}
              </span>
              <span className="text-[10px] text-slate-500 mt-0.5 block">6-Month History Span</span>
            </div>

            <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl">
              <span className="text-[10px] uppercase font-mono font-semibold text-slate-400 block">Database Size</span>
              <span className="text-xl font-bold text-purple-400 mt-1 block">
                {formatBytes(stats.totalBytes)}
              </span>
              <span className="text-[10px] text-slate-500 mt-0.5 block">SQLite Indexed</span>
            </div>
          </div>

          {/* Retention Policy Setting */}
          <div className="p-4 bg-gradient-to-r from-blue-950/40 via-indigo-950/40 to-slate-950/60 border border-blue-500/20 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-xs font-bold text-blue-300 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-blue-400" />
                <span>History Retention Period</span>
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Auto-purge unpinned clips older than selected window (Default: 6 Months)
              </p>
            </div>

            <div className="flex items-center gap-1 bg-slate-900 border border-slate-700/80 rounded-lg p-1">
              {[1, 3, 6, 12].map((months) => (
                <button
                  key={months}
                  type="button"
                  onClick={() => onUpdateRetention(months)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    stats.retentionMonths === months
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {months} Mo
                </button>
              ))}
            </div>
          </div>

          {/* Category Breakdown Progress Bars */}
          <div>
            <h4 className="text-xs font-bold text-slate-300 mb-3 flex items-center gap-1.5">
              <PieChart className="w-4 h-4 text-purple-400" />
              <span>Category Distribution</span>
            </h4>

            <div className="space-y-2.5">
              {categories.map(([category, count]) => {
                const pct = Math.round((count / totalCatCount) * 100);
                return (
                  <div key={category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="capitalize text-slate-300">{category}</span>
                      <span className="text-slate-400">{count} items ({pct}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Source App Breakdown */}
          <div>
            <h4 className="text-xs font-bold text-slate-300 mb-3 flex items-center gap-1.5">
              <Laptop className="w-4 h-4 text-emerald-400" />
              <span>Top Copy Applications</span>
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono">
              {Object.entries(stats.appCounts).map(([app, count]) => (
                <div key={app} className="flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                  <span className="text-slate-300 truncate">{app}</span>
                  <span className="text-emerald-400 font-bold">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end px-6 py-3.5 border-t border-slate-800 bg-slate-950/80">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
