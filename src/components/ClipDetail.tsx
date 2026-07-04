import React, { useState } from 'react';
import { ClipItem } from '../types';
import { Copy, Star, Trash2, ExternalLink, Calendar, Hash, Clock, FileText, Check, Code, Laptop, Sparkles } from 'lucide-react';

interface ClipDetailProps {
  clip: ClipItem | null;
  onCopy: (clip: ClipItem) => void;
  onTogglePin: (id: string) => void;
  onDelete: (id: string) => void;
}

export const ClipDetail: React.FC<ClipDetailProps> = ({
  clip,
  onCopy,
  onTogglePin,
  onDelete,
}) => {
  const [copied, setCopied] = useState(false);

  if (!clip) {
    return (
      <div className="h-12 px-5 bg-slate-950/90 border-t border-slate-800/80 flex items-center justify-between text-slate-500 text-xs select-none">
        <span className="flex items-center gap-1.5 text-slate-400">
          <Sparkles className="w-3.5 h-3.5 text-slate-500" />
          <span>Select any clip to view metadata & actions</span>
        </span>
      </div>
    );
  }

  const handleCopyClick = () => {
    onCopy(clip);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    }) + ' • ' + new Date(ts).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="w-full bg-slate-900/90 backdrop-blur-md border-t border-slate-800/80 px-5 py-2.5 flex items-center justify-between gap-4 select-none shrink-0">
      {/* Left Metadata Section */}
      <div className="flex items-center space-x-3 min-w-0 flex-1">
        {/* Category Pill */}
        <div className="flex items-center space-x-1.5 shrink-0">
          <span className="uppercase text-[10px] font-mono font-bold tracking-wider px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
            {clip.category}
          </span>
          {clip.language && (
            <span className="uppercase text-[10px] font-mono font-bold tracking-wider px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">
              {clip.language}
            </span>
          )}
        </div>

        {/* Color preview swatch */}
        {clip.category === 'color' && clip.previewColor && (
          <span
            className="w-4 h-4 rounded-md border border-white/20 shrink-0 shadow-sm"
            style={{ backgroundColor: clip.previewColor }}
            title={clip.previewColor}
          />
        )}

        {/* Multi-line snippet text */}
        <p className="text-xs font-mono text-slate-300 whitespace-pre-wrap break-all line-clamp-2 max-w-xs sm:max-w-md md:max-w-lg">
          {clip.content}
        </p>
      </div>

      {/* Middle Stats Info Bar */}
      <div className="hidden lg:flex items-center space-x-4 text-[11px] font-mono text-slate-400 shrink-0">
        <span className="flex items-center gap-1.5 bg-slate-950/60 px-2 py-1 rounded border border-slate-800">
          <Laptop className="w-3 h-3 text-slate-400" />
          <span>{clip.sourceApp || 'macOS'}</span>
        </span>

        <span className="flex items-center gap-1.5 bg-slate-950/60 px-2 py-1 rounded border border-slate-800">
          <Clock className="w-3 h-3 text-slate-400" />
          <span>{formatDate(clip.createdAt)}</span>
        </span>

        <span className="flex items-center gap-1.5 bg-slate-950/60 px-2 py-1 rounded border border-slate-800">
          <span>{clip.charCount} chars, {clip.lineCount} {clip.lineCount === 1 ? 'line' : 'lines'}</span>
        </span>

        {clip.copyCount > 1 && (
          <span className="text-blue-400 font-bold bg-blue-500/10 border border-blue-500/20 px-2 py-1 rounded">
            Copied {clip.copyCount}x
          </span>
        )}
      </div>

      {/* Right Action Bar */}
      <div className="flex items-center space-x-2 shrink-0">
        {clip.category === 'url' && (
          <a
            href={clip.content.startsWith('http') ? clip.content : `https://${clip.content}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 text-blue-400 hover:text-blue-300 bg-blue-500/10 border border-blue-500/20 rounded-lg transition-colors"
            title="Open Link in Browser"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}

        <button
          type="button"
          onClick={() => onTogglePin(clip.id)}
          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
            clip.isPinned
              ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
              : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
          }`}
          title={clip.isPinned ? 'Unpin' : 'Pin to top (⌘P)'}
        >
          <Star className={`w-3.5 h-3.5 ${clip.isPinned ? 'fill-amber-400' : ''}`} />
        </button>

        <button
          type="button"
          onClick={handleCopyClick}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-md shadow-blue-500/20 transition-all active:scale-95 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied!' : 'Copy'}</span>
        </button>

        <button
          type="button"
          onClick={() => onDelete(clip.id)}
          className="p-1.5 text-slate-400 hover:text-red-400 bg-slate-950 border border-slate-800 hover:border-red-500/30 rounded-lg transition-colors cursor-pointer"
          title="Delete clip (⌘Delete)"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
