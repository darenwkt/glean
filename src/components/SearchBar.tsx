import React, { useRef, useEffect } from 'react';
import { Search, X, Sparkles, SlidersHorizontal } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (query: string) => void;
  resultCount: number;
  totalCount: number;
  onClear: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  resultCount,
  totalCount,
  onClear,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Focus search bar on Cmd+F or '/' if not typing in input
      if ((e.metaKey && e.key === 'f') || (e.key === '/' && document.activeElement !== inputRef.current)) {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="relative px-5 py-3 bg-slate-900/40 border-b border-slate-800/60">
      <div className="relative flex items-center">
        <Search className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search past copied text, code snippets, URLs, colors, apps... (⌘F)"
          className="w-full pl-10 pr-24 py-2.5 text-sm bg-slate-950/60 border border-slate-700/60 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-sans"
          autoFocus
        />

        <div className="absolute right-3 flex items-center space-x-2">
          {value && (
            <button
              onClick={onClear}
              className="p-1 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 rounded-md transition-colors"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700/50">
            {resultCount} / {totalCount}
          </span>
        </div>
      </div>

      {/* Keyboard guide bar */}
      <div className="flex items-center justify-between mt-2 text-[11px] text-slate-400 px-1 font-mono">
        <div className="flex items-center space-x-3">
          <span className="flex items-center gap-1">
            <kbd className="kbd-badge">↑</kbd>
            <kbd className="kbd-badge">↓</kbd>
            <span>Navigate</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="kbd-badge">↵</kbd>
            <span>Copy</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="kbd-badge">⌘P</kbd>
            <span>Pin</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="kbd-badge">⌘Del</kbd>
            <span>Delete</span>
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 text-slate-400">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span>Fuzzy search active</span>
        </div>
      </div>
    </div>
  );
};
