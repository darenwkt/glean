import { ClipItem, FilterOptions, StorageStats, AppSettings } from '../types';
import { analyzeClipContent } from './categoryDetector';
import { generate6MonthsMockClips } from './mockDataGenerator';

const STORAGE_KEY = 'glean_clipboard_clips_v1';
const SETTINGS_KEY = 'glean_clipboard_settings_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  retentionPeriodMonths: 6,
  autoStartOnBoot: true,
  globalHotkey: 'Option+Space',
  soundEffects: true,
  maxClipsLimit: 10000,
  theme: 'dark'
};

class ClipboardStore {
  private clips: ClipItem[] = [];
  private settings: AppSettings = DEFAULT_SETTINGS;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.loadSettings();
    this.loadClips();
    // Schedule initial disk backup save once IPC bridge is bound
    setTimeout(() => {
      this.saveClips();
    }, 1200);
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach(fn => fn());
  }

  private async loadSettings() {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) {
        this.settings = { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.error('Failed to load settings', e);
    }

    if (typeof window !== 'undefined' && window.electronAPI?.loadSettingsDisk) {
      try {
        const diskSettings = await window.electronAPI.loadSettingsDisk();
        if (diskSettings && diskSettings.globalHotkey) {
          this.settings = { ...this.settings, ...diskSettings };
          localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
          this.notify();
        }
      } catch (err) {
        console.error('Error loading disk settings:', err);
      }
    }
  }

  public getSettings(): AppSettings {
    return { ...this.settings };
  }

  public updateSettings(newSettings: Partial<AppSettings>) {
    this.settings = { ...this.settings, ...newSettings };
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
    } catch (e) {
      console.error('Failed to save settings', e);
    }

    if (typeof window !== 'undefined' && window.electronAPI?.saveSettingsDisk) {
      window.electronAPI.saveSettingsDisk(this.settings);
    }

    this.applyRetentionPolicy();
    this.notify();
  }

  private async loadClips() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.clips = parsed;
          this.applyRetentionPolicy();
          return;
        }
      }
    } catch (e) {
      console.error('Failed to parse saved clipboard history', e);
    }

    if (typeof window !== 'undefined' && window.electronAPI?.loadDiskBackup) {
      try {
        const diskData = await window.electronAPI.loadDiskBackup();
        if (diskData) {
          const parsed = JSON.parse(diskData);
          if (Array.isArray(parsed) && parsed.length > 0) {
            this.clips = parsed;
            this.applyRetentionPolicy();
            return;
          }
        }
      } catch (err) {
        console.error('Failed loading disk backup', err);
      }
    }

    // Default: Populate 6 months of sample clipboard history
    this.clips = generate6MonthsMockClips();
    this.saveClips();
  }

  private saveClips() {
    const json = JSON.stringify(this.clips, null, 2);
    try {
      localStorage.setItem(STORAGE_KEY, json);
    } catch (e) {
      console.error('Failed to write to localStorage', e);
    }

    if (typeof window !== 'undefined' && window.electronAPI?.saveDiskBackup) {
      window.electronAPI.saveDiskBackup(json);
    }
  }

  public applyRetentionPolicy() {
    const months = this.settings.retentionPeriodMonths || 6;
    const cutoffTime = Date.now() - (months * 30 * 24 * 60 * 60 * 1000);

    const initialCount = this.clips.length;
    // Keep item if it's pinned OR created within retention cutoff
    this.clips = this.clips.filter(clip => clip.isPinned || clip.createdAt >= cutoffTime);

    if (this.clips.length !== initialCount) {
      this.saveClips();
    }
  }

  public getClips(filters?: FilterOptions): ClipItem[] {
    let result = [...this.clips];

    if (!filters) return result;

    const { searchQuery, category, dateRange, sortBy } = filters;

    // 1. Search Query Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(clip => {
        const matchContent = clip.content.toLowerCase().includes(q);
        const matchApp = clip.sourceApp?.toLowerCase().includes(q);
        const matchTags = clip.tags?.some(t => t.toLowerCase().includes(q));
        const matchLang = clip.language?.toLowerCase().includes(q);
        return matchContent || matchApp || matchTags || matchLang;
      });
    }

    // 2. Category Filter
    if (category && category !== 'all') {
      if (category === 'pinned') {
        result = result.filter(clip => clip.isPinned);
      } else {
        result = result.filter(clip => clip.category === category);
      }
    }

    // 3. Date Range Filter
    if (dateRange && dateRange !== 'all') {
      const now = Date.now();
      const DAY_MS = 24 * 60 * 60 * 1000;
      let startTime = 0;

      if (dateRange === 'today') {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        startTime = todayStart.getTime();
      } else if (dateRange === 'yesterday') {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        yesterday.setHours(0, 0, 0, 0);
        startTime = yesterday.getTime();
      } else if (dateRange === '7days') {
        startTime = now - (7 * DAY_MS);
      } else if (dateRange === '30days') {
        startTime = now - (30 * DAY_MS);
      } else if (dateRange === '6months') {
        startTime = now - (180 * DAY_MS);
      }

      if (startTime > 0) {
        result = result.filter(clip => clip.createdAt >= startTime);
      }
    }

    // 4. Sorting
    result.sort((a, b) => {
      // Pinned items stay at top unless sorting explicitly by count or length
      if (sortBy === 'newest') {
        if (a.isPinned !== b.isPinned && !filters.searchQuery) {
          return a.isPinned ? -1 : 1;
        }
        return b.createdAt - a.createdAt;
      }
      if (sortBy === 'oldest') {
        return a.createdAt - b.createdAt;
      }
      if (sortBy === 'mostCopied') {
        return b.copyCount - a.copyCount;
      }
      if (sortBy === 'charCount') {
        return b.charCount - a.charCount;
      }
      return b.createdAt - a.createdAt;
    });

    return result;
  }

  public addClip(content: string, sourceApp: string = 'macOS'): ClipItem {
    const trimmed = content.trim();
    if (!trimmed) throw new Error('Cannot add empty clip');

    // Deduplication check
    const existingIdx = this.clips.findIndex(c => c.content.trim() === trimmed);
    const now = Date.now();

    if (existingIdx !== -1) {
      const existing = this.clips[existingIdx];
      const updated: ClipItem = {
        ...existing,
        lastCopiedAt: now,
        copyCount: existing.copyCount + 1,
        sourceApp: sourceApp || existing.sourceApp
      };
      // Move to top
      this.clips.splice(existingIdx, 1);
      this.clips.unshift(updated);
      this.saveClips();
      this.notify();
      return updated;
    }

    // New Clip Analysis
    const analysis = analyzeClipContent(trimmed);
    const newClip: ClipItem = {
      id: `clip-${now}-${Math.random().toString(36).substr(2, 6)}`,
      content,
      createdAt: now,
      lastCopiedAt: now,
      copyCount: 1,
      category: analysis.category,
      language: analysis.language,
      previewColor: analysis.previewColor,
      charCount: analysis.charCount,
      wordCount: analysis.wordCount,
      lineCount: analysis.lineCount,
      isPinned: false,
      sourceApp,
      tags: []
    };

    this.clips.unshift(newClip);
    this.applyRetentionPolicy();
    this.saveClips();
    this.notify();
    return newClip;
  }

  public togglePin(id: string) {
    const idx = this.clips.findIndex(c => c.id === id);
    if (idx !== -1) {
      this.clips[idx].isPinned = !this.clips[idx].isPinned;
      this.saveClips();
      this.notify();
    }
  }

  public deleteClip(id: string) {
    this.clips = this.clips.filter(c => c.id !== id);
    this.saveClips();
    this.notify();
  }

  public clearAll(keepPinned: boolean = true) {
    if (keepPinned) {
      this.clips = this.clips.filter(c => c.isPinned);
    } else {
      this.clips = [];
    }
    this.saveClips();
    this.notify();
  }

  public resetToMockData() {
    this.clips = generate6MonthsMockClips();
    this.saveClips();
    this.notify();
  }

  public getStats(): StorageStats {
    const now = Date.now();
    const SIX_MONTHS_MS = 180 * 24 * 60 * 60 * 1000;
    const past6MonthsCutoff = now - SIX_MONTHS_MS;

    let pinnedClips = 0;
    let totalBytes = 0;
    let oldestClipDate: number | null = null;
    let newestClipDate: number | null = null;
    let clipsPast6Months = 0;

    const categoryCounts: Record<string, number> = {};
    const appCounts: Record<string, number> = {};

    this.clips.forEach(clip => {
      if (clip.isPinned) pinnedClips++;
      if (clip.createdAt >= past6MonthsCutoff) clipsPast6Months++;

      totalBytes += new Blob([clip.content]).size;

      if (!oldestClipDate || clip.createdAt < oldestClipDate) {
        oldestClipDate = clip.createdAt;
      }
      if (!newestClipDate || clip.createdAt > newestClipDate) {
        newestClipDate = clip.createdAt;
      }

      categoryCounts[clip.category] = (categoryCounts[clip.category] || 0) + 1;
      const app = clip.sourceApp || 'Unknown App';
      appCounts[app] = (appCounts[app] || 0) + 1;
    });

    return {
      totalClips: this.clips.length,
      pinnedClips,
      oldestClipDate,
      newestClipDate,
      totalBytes,
      categoryCounts,
      appCounts,
      clipsPast6Months,
      retentionMonths: this.settings.retentionPeriodMonths
    };
  }
}

export const clipboardStore = new ClipboardStore();
