import React, { useEffect } from 'react';
import { AppSettings } from '../types';
import { X, Settings, Download, Trash2, Shield, Keyboard, RotateCcw } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdate: (updated: Partial<AppSettings>) => void;
  onClearHistory: (keepPinned: boolean) => void;
  onExport: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdate,
  onClearHistory,
  onExport,
}) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (isOpen && e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleShortcutKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const modifiers: string[] = [];
    if (e.metaKey) modifiers.push('Command');
    if (e.altKey) modifiers.push('Option');
    if (e.ctrlKey) modifiers.push('Control');
    if (e.shiftKey) modifiers.push('Shift');

    // If only modifier is pressed, update preview
    if (['Control', 'Alt', 'Shift', 'Meta'].includes(e.key)) {
      if (modifiers.length > 0) {
        onUpdate({ globalHotkey: modifiers.join('+') });
      }
      return;
    }

    let mainKey = '';
    if (e.code === 'Space' || e.key === ' ') {
      mainKey = 'Space';
    } else if (e.code.startsWith('Key')) {
      mainKey = e.code.slice(3).toUpperCase();
    } else if (e.code.startsWith('Digit')) {
      mainKey = e.code.slice(5);
    } else if (/^F\d+$/i.test(e.code)) {
      mainKey = e.code.toUpperCase();
    } else {
      mainKey = e.key.length === 1 ? e.key.toUpperCase() : e.code;
    }

    const formatted = modifiers.length > 0 ? `${modifiers.join('+')}+${mainKey}` : `Option+${mainKey}`;

    onUpdate({ globalHotkey: formatted });

    if (window.electronAPI?.updateGlobalHotkey) {
      const res = await window.electronAPI.updateGlobalHotkey(formatted);
      if (typeof res === 'object' && res.hotkey) {
        onUpdate({ globalHotkey: res.hotkey });
      }
    }
  };

  const handleResetDefaultHotkey = async () => {
    const defaultKey = 'Option+Space';
    onUpdate({ globalHotkey: defaultKey });
    if (window.electronAPI?.updateGlobalHotkey) {
      await window.electronAPI.updateGlobalHotkey(defaultKey);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="app-no-drag fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md animate-fade-in p-4 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col cursor-default"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center space-x-2">
            <Settings className="w-5 h-5 text-blue-400" />
            <h3 className="text-sm font-bold text-white">Glean Preferences & Retention</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            title="Close Settings (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Options */}
        <div className="p-6 space-y-5 text-xs text-slate-300 overflow-y-auto max-h-[70vh]">
          {/* Retention Window */}
          <div className="space-y-2">
            <label className="font-semibold text-slate-200 flex items-center gap-1.5 text-xs">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>Clipboard History Retention Period</span>
            </label>
            <select
              value={settings.retentionPeriodMonths}
              onChange={(e) => onUpdate({ retentionPeriodMonths: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-blue-500 font-mono cursor-pointer"
            >
              <option value={1}>1 Month (30 Days)</option>
              <option value={3}>3 Months (90 Days)</option>
              <option value={6}>6 Months (180 Days) - Recommended</option>
              <option value={12}>1 Year (365 Days)</option>
              <option value={999}>Keep All (No Auto Purge)</option>
            </select>
            <p className="text-[11px] text-slate-500">
              Unpinned clips older than this duration are automatically purged to optimize search indexing performance.
            </p>
          </div>

          {/* Direct Key Input Field */}
          <div className="space-y-2">
            <label className="font-semibold text-slate-200 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5">
                <Keyboard className="w-4 h-4 text-indigo-400" />
                <span>macOS Global Activation Shortcut</span>
              </span>
              <button
                type="button"
                onClick={handleResetDefaultHotkey}
                className="text-[11px] text-slate-400 hover:text-blue-400 flex items-center gap-1 cursor-pointer"
                title="Reset to Option+Space"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Default</span>
              </button>
            </label>

            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={settings.globalHotkey}
                onKeyDown={handleShortcutKeyDown}
                onChange={() => {}} // Controlled by onKeyDown
                placeholder="Click here and press key combination..."
                className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-950 border border-slate-800 hover:border-blue-500/50 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-slate-200 rounded-xl transition-all cursor-pointer shadow-inner"
              />
            </div>
            <p className="text-[11px] text-slate-500">
              Click into the text box above and press any key combination (e.g. <code className="text-slate-300 bg-slate-800 px-1 rounded">Option+Space</code>, <code className="text-slate-300 bg-slate-800 px-1 rounded">Command+Shift+V</code>, <code className="text-slate-300 bg-slate-800 px-1 rounded">Control+Option+K</code>) to update it instantly.
            </p>
          </div>

          {/* Sound Effects */}
          <div className="flex items-center justify-between py-2 border-t border-b border-slate-800">
            <div>
              <span className="font-semibold text-slate-200 block text-xs">Copy Sound Effects</span>
              <span className="text-[11px] text-slate-500">Play subtle macOS chime on successful pasteboard copy</span>
            </div>
            <input
              type="checkbox"
              checked={settings.soundEffects}
              onChange={(e) => onUpdate({ soundEffects: e.target.checked })}
              className="w-4 h-4 rounded accent-blue-600 cursor-pointer"
            />
          </div>

          {/* Export / Backup */}
          <div className="pt-2">
            <h4 className="font-semibold text-slate-200 mb-2">Backup & Data Portability</h4>
            <button
              type="button"
              onClick={onExport}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl transition-all w-full justify-center font-medium cursor-pointer"
            >
              <Download className="w-4 h-4 text-blue-400" />
              <span>Export Complete Clipboard History (JSON)</span>
            </button>
          </div>

          {/* Clear History */}
          <div className="pt-2 border-t border-slate-800">
            <h4 className="font-semibold text-red-400 mb-2">Danger Zone</h4>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => onClearHistory(true)}
                className="flex-1 px-3 py-2 bg-red-950/40 hover:bg-red-900/40 text-red-300 border border-red-800/60 rounded-xl transition-colors font-medium text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Unpinned Clips</span>
              </button>

              <button
                type="button"
                onClick={() => onClearHistory(false)}
                className="px-3 py-2 bg-red-900 hover:bg-red-800 text-white rounded-xl transition-colors font-medium text-xs cursor-pointer"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end px-6 py-3.5 border-t border-slate-800 bg-slate-950/80">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow cursor-pointer"
          >
            Save & Done
          </button>
        </div>
      </div>
    </div>
  );
};
