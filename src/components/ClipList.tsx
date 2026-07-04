import React, { useEffect, useRef } from 'react';
import { ClipItem } from '../types';
import { Star, Code, Link, Mail, Palette, FileText, Copy, Trash2, ExternalLink, Hash, Clock, Laptop } from 'lucide-react';

interface ClipListProps {
  clips: ClipItem[];
  selectedId: string | null;
  onSelect: (clip: ClipItem) => void;
  onCopy: (clip: ClipItem) => void;
  onTogglePin: (id: string) => void;
  onDelete: (id: string) => void;
  searchQuery: string;
}

export const ClipList: React.FC<ClipListProps> = ({
  clips,
  selectedId,
  onSelect,
  onCopy,
  onTogglePin,
  onDelete,
  searchQuery,
}) => {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll selected item into view or scroll to top if top item is selected
    if (selectedId && listRef.current) {
      if (clips.length > 0 && selectedId === clips[0].id) {
        listRef.current.scrollTop = 0;
      } else {
        const el = listRef.current.querySelector(`[data-clip-id="${selectedId}"]`);
        if (el) {
          el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      }
    }
  }, [selectedId, clips]);

  if (clips.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 p-8 text-center text-slate-500">
        <div className="w-12 h-12 mb-3 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600">
          <FileText className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-semibold text-slate-300">No Clipboard History Found</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-xs">
          {searchQuery ? `No clips matched "${searchQuery}". Try a different term or clear filters.` : 'Copy any text on your macbook to start tracking clipboard history!'}
        </p>
      </div>
    );
  }

  const formatTimeAgo = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const mins = Math.floor(diff / (60 * 1000));
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;
    const months = Math.floor(days / 30);
    return `${months}mo ago`;
  };

  const getCategoryIcon = (clip: ClipItem) => {
    switch (clip.category) {
      case 'code':
        return <Code className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
      case 'url':
        return <Link className="w-3.5 h-3.5 text-blue-400 shrink-0" />;
      case 'email':
        return <Mail className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
      case 'color':
        return (
          <span
            className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0 shadow-sm"
            style={{ backgroundColor: clip.previewColor || '#ccc' }}
          />
        );
      case 'json':
        return <span className="text-[10px] font-mono font-bold text-orange-400 shrink-0">{"{}"}</span>;
      default:
        return <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />;
    }
  };

  return (
    <div ref={listRef} className="flex-1 overflow-y-auto divide-y divide-slate-800/40 divide-dashed pr-1">
      {clips.map((clip, index) => {
        const isSelected = clip.id === selectedId;

        return (
          <div
            key={clip.id}
            data-clip-id={clip.id}
            onClick={() => onSelect(clip)}
            className={`group relative flex items-start justify-between px-4 py-3 cursor-pointer transition-all ${
              isSelected
                ? 'clip-item-active text-white bg-slate-800/70'
                : 'hover:bg-slate-900/60 text-slate-300'
            }`}
          >
            {/* Left side: Icon, Content snippet, App tag */}
            <div className="flex items-start space-x-3.5 min-w-0 flex-1 pr-4">
              {/* Category Icon */}
              <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/80 flex items-center justify-center shrink-0 mt-0.5">
                {getCategoryIcon(clip)}
              </div>

              {/* Text Preview with preserved multi-line formatting */}
              <div className="min-w-0 flex-1">
                <div className="flex items-start gap-2">
                  {clip.isPinned && (
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0 mt-0.5" title="Pinned Clip" />
                  )}
                  <p
                    className={`text-xs font-mono whitespace-pre-wrap break-all line-clamp-3 leading-relaxed ${
                      isSelected ? 'font-medium text-white' : 'text-slate-200'
                    }`}
                  >
                    {clip.content}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 mt-1.5 text-[11px] text-slate-500">
                  {/* Source App */}
                  {clip.sourceApp && (
                    <span className="flex items-center gap-1 text-slate-400 bg-slate-800/60 px-1.5 py-0.2 rounded border border-slate-700/40">
                      <Laptop className="w-2.5 h-2.5 text-slate-400" />
                      <span>{clip.sourceApp}</span>
                    </span>
                  )}

                  {/* Language or Category Pill */}
                  {clip.language && (
                    <span className="uppercase text-[9px] font-mono font-bold tracking-wider px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      {clip.language}
                    </span>
                  )}

                  {/* Time ago */}
                  <span className="flex items-center gap-1 text-slate-400">
                    <Clock className="w-2.5 h-2.5 text-slate-400" />
                    <span>{formatTimeAgo(clip.createdAt)}</span>
                  </span>

                  {/* Copy Count */}
                  {clip.copyCount > 1 && (
                    <span className="text-[10px] font-mono text-blue-400 font-semibold bg-blue-500/10 px-1 rounded">
                      x{clip.copyCount}
                    </span>
                  )}

                  {/* Length info */}
                  <span className="hidden md:inline text-slate-400 font-mono">
                    {clip.charCount} chars, {clip.lineCount} {clip.lineCount === 1 ? 'line' : 'lines'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right side: Quick Action Buttons & Keyboard Index */}
            <div className="flex items-center space-x-1.5 shrink-0 mt-0.5">
              {/* Keyboard index shortcut for top 9 items */}
              {index < 9 && (
                <span className="hidden sm:inline-block kbd-badge opacity-60 group-hover:opacity-100">
                  ⌘{index + 1}
                </span>
              )}

              {/* Pin Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePin(clip.id);
                }}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  clip.isPinned
                    ? 'text-amber-400 hover:text-amber-300'
                    : 'text-slate-500 opacity-0 group-hover:opacity-100 hover:text-amber-400'
                }`}
                title={clip.isPinned ? 'Unpin' : 'Pin to top'}
              >
                <Star className={`w-3.5 h-3.5 ${clip.isPinned ? 'fill-amber-400' : ''}`} />
              </button>

              {/* Copy Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCopy(clip);
                }}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-blue-600 rounded-md transition-all shadow-sm opacity-0 group-hover:opacity-100 cursor-pointer"
                title="Copy to macOS clipboard (Enter)"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>

              {/* Delete Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(clip.id);
                }}
                className="p-1.5 text-slate-500 hover:text-red-400 rounded-md transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                title="Delete item"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
