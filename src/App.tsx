import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { clipboardStore } from './services/clipboardStore';
import { ClipItem, FilterOptions, StorageStats, AppSettings } from './types';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { CategoryFilter } from './components/CategoryFilter';
import { ClipList } from './components/ClipList';
import { ClipDetail } from './components/ClipDetail';
import { HistoryStats } from './components/HistoryStats';
import { SettingsModal } from './components/SettingsModal';
import { AddClipModal } from './components/AddClipModal';
import { Toast } from './components/Toast';

declare global {
  interface Window {
    electronAPI?: {
      isElectron: boolean;
      copyToClipboard: (text: string) => Promise<boolean>;
      getPasteboard: () => Promise<string>;
      hideWindow: () => void;
      onClipboardChanged: (callback: (text: string) => void) => void;
      saveDiskBackup?: (data: string) => Promise<{ success: boolean; path?: string }>;
      loadDiskBackup?: () => Promise<string | null>;
      getStoragePath?: () => Promise<string>;
      updateGlobalHotkey?: (hotkey: string) => Promise<{ success: boolean; hotkey: string }>;
      saveSettingsDisk?: (settings: any) => Promise<{ success: boolean }>;
      loadSettingsDisk?: () => Promise<any>;
    };
  }
}

export const App: React.FC = () => {
  const [storeVersion, setStoreVersion] = useState(0);
  const [filters, setFilters] = useState<FilterOptions>({
    searchQuery: '',
    category: 'all',
    dateRange: 'all',
    sortBy: 'newest',
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const prevTopClipId = useRef<string | null>(null);

  // Subscribe to store updates with version increment to invalidate memoized queries
  useEffect(() => {
    const unsubscribe = clipboardStore.subscribe(() => {
      setStoreVersion((v) => v + 1);
    });
    return () => unsubscribe();
  }, []);

  // Listen for native macOS Electron pasteboard changes
  useEffect(() => {
    if (window.electronAPI?.onClipboardChanged) {
      window.electronAPI.onClipboardChanged((text: string) => {
        if (text && text.trim()) {
          try {
            const newClip = clipboardStore.addClip(text, 'macOS Pasteboard');
            if (newClip) {
              setSelectedId(newClip.id);
            }
            setToastMessage('Captured new text from clipboard');
          } catch (e) {
            console.error('Failed to capture clip:', e);
          }
        }
      });
    }
  }, []);

  const stats: StorageStats = useMemo(() => clipboardStore.getStats(), [storeVersion]);
  const settings: AppSettings = useMemo(() => clipboardStore.getSettings(), [storeVersion]);

  const filteredClips: ClipItem[] = useMemo(() => {
    return clipboardStore.getClips(filters);
  }, [filters, storeVersion]);

  // Maintain selected item pointer - auto-set pointer to top (index 0) whenever a new clip arrives
  useEffect(() => {
    if (filteredClips.length > 0) {
      const topId = filteredClips[0].id;
      if (prevTopClipId.current && prevTopClipId.current !== topId) {
        setSelectedId(topId);
      } else if (!selectedId || !filteredClips.some((c) => c.id === selectedId)) {
        setSelectedId(topId);
      }
      prevTopClipId.current = topId;
    } else {
      setSelectedId(null);
      prevTopClipId.current = null;
    }
  }, [filteredClips, selectedId]);

  const selectedClip = useMemo(() => {
    return filteredClips.find((c) => c.id === selectedId) || null;
  }, [filteredClips, selectedId]);

  // Copy clip action with auto-minimize to background
  const handleCopy = useCallback(
    (clip: ClipItem) => {
      if (window.electronAPI?.copyToClipboard) {
        window.electronAPI.copyToClipboard(clip.content);
      } else {
        navigator.clipboard.writeText(clip.content);
      }

      // Re-add to update timestamp/count
      const updated = clipboardStore.addClip(clip.content, clip.sourceApp || 'macOS');
      if (updated) {
        setSelectedId(updated.id);
      }
      setToastMessage('Copied to clipboard!');

      // If sound effects enabled, play soft audio chime
      if (settings.soundEffects) {
        try {
          const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
          gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.15);
        } catch {}
      }

      // Auto minimize window into background after copy
      if (window.electronAPI?.hideWindow) {
        window.electronAPI.hideWindow();
      }
    },
    [settings.soundEffects]
  );

  const handleTogglePin = useCallback((id: string) => {
    clipboardStore.togglePin(id);
    setToastMessage('Updated pin status');
  }, []);

  const handleDelete = useCallback((id: string) => {
    clipboardStore.deleteClip(id);
    setToastMessage('Deleted clip');
  }, []);

  // Keyboard Shortcuts Handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isStatsOpen || isSettingsOpen || isAddOpen) return;

      // Escape key
      if (e.key === 'Escape') {
        if (filters.searchQuery) {
          setFilters((prev) => ({ ...prev, searchQuery: '' }));
        } else if (window.electronAPI?.hideWindow) {
          window.electronAPI.hideWindow();
        }
        return;
      }

      // Cmd + 1..9 Quick Copy
      if (e.metaKey || e.ctrlKey) {
        const num = parseInt(e.key, 10);
        if (!isNaN(num) && num >= 1 && num <= 9) {
          const targetIndex = num - 1;
          if (filteredClips[targetIndex]) {
            e.preventDefault();
            handleCopy(filteredClips[targetIndex]);
            return;
          }
        }

        // Cmd + P to toggle pin
        if (e.key.toLowerCase() === 'p' && selectedClip) {
          e.preventDefault();
          handleTogglePin(selectedClip.id);
          return;
        }

        // Cmd + Delete to remove clip
        if ((e.key === 'Backspace' || e.key === 'Delete') && selectedClip) {
          e.preventDefault();
          handleDelete(selectedClip.id);
          return;
        }
      }

      // Navigation: Up/Down arrow keys
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const currentIndex = filteredClips.findIndex((c) => c.id === selectedId);
        if (currentIndex < filteredClips.length - 1) {
          setSelectedId(filteredClips[currentIndex + 1].id);
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const currentIndex = filteredClips.findIndex((c) => c.id === selectedId);
        if (currentIndex > 0) {
          setSelectedId(filteredClips[currentIndex - 1].id);
        }
      } else if (e.key === 'Enter') {
        if (selectedClip && document.activeElement?.tagName !== 'BUTTON') {
          e.preventDefault();
          handleCopy(selectedClip);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    filteredClips,
    selectedId,
    selectedClip,
    filters.searchQuery,
    isStatsOpen,
    isSettingsOpen,
    isAddOpen,
    handleCopy,
    handleTogglePin,
    handleDelete,
  ]);

  const handleExportJSON = () => {
    const clips = clipboardStore.getClips();
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(clips, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `glean-clipboard-history-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setToastMessage('Exported clipboard history as JSON!');
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans select-none border border-slate-800/80 rounded-xl shadow-2xl">
      {/* Top Header */}
      <Header
        stats={stats}
        onOpenStats={() => setIsStatsOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenAddModal={() => setIsAddOpen(true)}
        onResetMockData={() => {
          clipboardStore.resetToMockData();
          setToastMessage('Restored sample 6-month clipboard history!');
        }}
      />

      {/* Glean Search Bar */}
      <SearchBar
        value={filters.searchQuery}
        onChange={(query) => setFilters((prev) => ({ ...prev, searchQuery: query }))}
        resultCount={filteredClips.length}
        totalCount={stats.totalClips}
        onClear={() => setFilters((prev) => ({ ...prev, searchQuery: '' }))}
      />

      {/* Category Pills & Filters Bar */}
      <CategoryFilter
        filters={filters}
        onChange={(updated) => setFilters((prev) => ({ ...prev, ...updated }))}
        categoryCounts={stats.categoryCounts}
        pinnedCount={stats.pinnedClips}
      />

      {/* Main Full-Width Clip List Layout */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden w-full">
        <ClipList
          clips={filteredClips}
          selectedId={selectedId}
          onSelect={(clip) => setSelectedId(clip.id)}
          onCopy={handleCopy}
          onTogglePin={handleTogglePin}
          onDelete={handleDelete}
          searchQuery={filters.searchQuery}
        />

        {/* Sleek Horizontal Bottom Metadata Row */}
        <ClipDetail
          clip={selectedClip}
          onCopy={handleCopy}
          onTogglePin={handleTogglePin}
          onDelete={handleDelete}
        />
      </div>

      {/* Analytics Modal */}
      <HistoryStats
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        stats={stats}
        onUpdateRetention={(months) => {
          clipboardStore.updateSettings({ retentionPeriodMonths: months });
          setToastMessage(`Updated retention window to ${months} months`);
        }}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdate={(updated) => {
          clipboardStore.updateSettings(updated);
          setToastMessage('Settings saved');
        }}
        onClearHistory={(keepPinned) => {
          clipboardStore.clearAll(keepPinned);
          setToastMessage(keepPinned ? 'Cleared unpinned clips' : 'Cleared all history');
        }}
        onExport={handleExportJSON}
      />

      {/* Add / Simulate Clip Modal */}
      <AddClipModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={(content, app) => {
          const added = clipboardStore.addClip(content, app);
          if (added) setSelectedId(added.id);
          setToastMessage('Clip saved to history');
        }}
      />

      {/* Floating Notification Toast */}
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </div>
  );
};
