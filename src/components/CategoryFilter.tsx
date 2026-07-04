import React from 'react';
import { FilterOptions, ClipCategory, DateRange, SortOption } from '../types';
import { Star, Code, Link, Mail, Palette, FileText, Calendar, ArrowUpDown, Braces } from 'lucide-react';

interface CategoryFilterProps {
  filters: FilterOptions;
  onChange: (updated: Partial<FilterOptions>) => void;
  categoryCounts: Record<string, number>;
  pinnedCount: number;
}

const CATEGORIES: { id: ClipCategory; label: string; icon: React.ReactNode }[] = [
  { id: 'all', label: 'All Clips', icon: null },
  { id: 'pinned', label: 'Pinned', icon: <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> },
  { id: 'code', label: 'Code', icon: <Code className="w-3.5 h-3.5 text-cyan-400" /> },
  { id: 'url', label: 'Links', icon: <Link className="w-3.5 h-3.5 text-blue-400" /> },
  { id: 'color', label: 'Colors', icon: <Palette className="w-3.5 h-3.5 text-purple-400" /> },
  { id: 'email', label: 'Emails', icon: <Mail className="w-3.5 h-3.5 text-emerald-400" /> },
  { id: 'json', label: 'JSON', icon: <Braces className="w-3.5 h-3.5 text-orange-400" /> },
  { id: 'text', label: 'Text', icon: <FileText className="w-3.5 h-3.5 text-slate-400" /> },
];

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  filters,
  onChange,
  categoryCounts,
  pinnedCount,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-2.5 bg-slate-950/40 border-b border-slate-800/50 text-xs">
      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-1 no-scrollbar scroll-smooth">
        {CATEGORIES.map((cat) => {
          const isActive = filters.category === cat.id;
          let count = 0;
          if (cat.id === 'all') {
            count = Object.values(categoryCounts).reduce((a, b) => a + b, 0);
          } else if (cat.id === 'pinned') {
            count = pinnedCount;
          } else {
            count = categoryCounts[cat.id] || 0;
          }

          return (
            <button
              key={cat.id}
              onClick={() => onChange({ category: cat.id })}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25 border border-blue-400/30'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 border border-slate-800/80'
              }`}
            >
              {cat.icon}
              <span>{cat.label}</span>
              <span
                className={`ml-0.5 px-1.5 py-0.2 text-[10px] font-mono rounded-full ${
                  isActive ? 'bg-blue-800/80 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Date Range & Sorting Controls */}
      <div className="flex items-center space-x-2 shrink-0">
        {/* Date Range Dropdown */}
        <div className="flex items-center gap-1 bg-slate-900/80 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-300">
          <Calendar className="w-3.5 h-3.5 text-blue-400" />
          <select
            value={filters.dateRange}
            onChange={(e) => onChange({ dateRange: e.target.value as DateRange })}
            className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="all" className="bg-slate-900 text-slate-200">All History</option>
            <option value="today" className="bg-slate-900 text-slate-200">Today</option>
            <option value="yesterday" className="bg-slate-900 text-slate-200">Yesterday</option>
            <option value="7days" className="bg-slate-900 text-slate-200">Last 7 Days</option>
            <option value="30days" className="bg-slate-900 text-slate-200">Last 30 Days</option>
            <option value="6months" className="bg-slate-900 text-slate-200">Past 6 Months</option>
          </select>
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-1 bg-slate-900/80 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-300">
          <ArrowUpDown className="w-3.5 h-3.5 text-indigo-400" />
          <select
            value={filters.sortBy}
            onChange={(e) => onChange({ sortBy: e.target.value as SortOption })}
            className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="newest" className="bg-slate-900 text-slate-200">Newest First</option>
            <option value="oldest" className="bg-slate-900 text-slate-200">Oldest First</option>
            <option value="mostCopied" className="bg-slate-900 text-slate-200">Most Copied</option>
            <option value="charCount" className="bg-slate-900 text-slate-200">Longest First</option>
          </select>
        </div>
      </div>
    </div>
  );
};
