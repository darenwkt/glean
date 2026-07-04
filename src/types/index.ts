export type ClipCategory = 'all' | 'pinned' | 'text' | 'code' | 'url' | 'email' | 'color' | 'json' | 'markdown';

export type DateRange = 'all' | 'today' | 'yesterday' | '7days' | '30days' | '6months';

export type SortOption = 'newest' | 'oldest' | 'mostCopied' | 'charCount';

export interface ClipItem {
  id: string;
  content: string;
  createdAt: number; // timestamp ms
  lastCopiedAt: number; // timestamp ms
  copyCount: number;
  category: ClipCategory;
  language?: string; // For code snippets
  isPinned: boolean;
  tags?: string[];
  charCount: number;
  wordCount: number;
  lineCount: number;
  sourceApp?: string; // e.g. "VS Code", "Safari", "Slack"
  previewColor?: string; // e.g. "#FF5733" or "rgb(255, 99, 71)"
}

export interface FilterOptions {
  searchQuery: string;
  category: ClipCategory;
  dateRange: DateRange;
  sortBy: SortOption;
  selectedTag?: string;
}

export interface StorageStats {
  totalClips: number;
  pinnedClips: number;
  oldestClipDate: number | null;
  newestClipDate: number | null;
  totalBytes: number;
  categoryCounts: Record<string, number>;
  appCounts: Record<string, number>;
  clipsPast6Months: number;
  retentionMonths: number;
}

export interface AppSettings {
  retentionPeriodMonths: number; // e.g., 6 months
  autoStartOnBoot: boolean;
  globalHotkey: string; // e.g. "Command+Shift+V" or "Option+Space"
  soundEffects: boolean;
  maxClipsLimit: number;
  theme: 'dark' | 'glass-purple' | 'midnight-cyan' | 'monokai';
}
