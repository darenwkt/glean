import React from 'react';
import { Sparkles, BarChart3, Settings, Plus, RefreshCw } from 'lucide-react';
import { StorageStats } from '../types';

interface HeaderProps {
  stats: StorageStats;
  onOpenStats: () => void;
  onOpenSettings: () => void;
  onOpenAddModal: () => void;
  onResetMockData: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  stats,
  onOpenStats,
  onOpenSettings,
  onOpenAddModal,
  onResetMockData
}) => {
  return (
    <header className="app-drag flex items-center justify-between px-5 py-3.5 border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md cursor-grab active:cursor-grabbing select-none">
      {/* Brand & App Info */}
      <div className="flex items-center space-x-3">
        <div className="relative flex items-center justify-center w-9 h-9 rounded-xl overflow-hidden shadow-lg shadow-blue-500/20 ring-1 ring-white/20">
          <img src="./logo.svg" alt="Glean Logo" className="w-full h-full object-cover" />
          <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
        </div>

        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
              Glean
            </h1>
            <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full">
              macOS Clipboard
            </span>
          </div>
          <p className="text-xs text-slate-400 flex items-center gap-2">
            <span>Tracking past {stats.retentionMonths || 6} months</span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-300 font-medium">{stats.totalClips} items</span>
          </p>
        </div>
      </div>

      {/* Quick Action Toolbar (Non-draggable for click interaction) */}
      <div className="app-no-drag flex items-center space-x-2">
        <button
          onClick={onOpenAddModal}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 rounded-lg transition-all shadow-sm active:scale-95 cursor-pointer"
          title="Manually paste or add text clip"
        >
          <Plus className="w-3.5 h-3.5 text-blue-400" />
          <span>New Clip</span>
        </button>

        <button
          onClick={onOpenStats}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 rounded-lg transition-all shadow-sm active:scale-95 cursor-pointer"
          title="6-Month History Analytics & Usage"
        >
          <BarChart3 className="w-3.5 h-3.5 text-indigo-400" />
          <span className="hidden sm:inline">Analytics</span>
        </button>

        <button
          onClick={onResetMockData}
          className="p-2 text-slate-400 hover:text-slate-200 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 rounded-lg transition-all cursor-pointer"
          title="Reload Sample 6-Month History"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onOpenSettings}
          className="p-2 text-slate-400 hover:text-slate-200 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 rounded-lg transition-all cursor-pointer"
          title="App Settings & Retention Policy"
        >
          <Settings className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};
