import React, { useState } from 'react';
import { X, Plus, Clipboard, Laptop } from 'lucide-react';

interface AddClipModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (content: string, sourceApp: string) => void;
}

export const AddClipModal: React.FC<AddClipModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [content, setContent] = useState('');
  const [sourceApp, setSourceApp] = useState('VS Code');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onAdd(content, sourceApp);
    setContent('');
    onClose();
  };

  const sampleSnippets = [
    { label: 'React Hook', app: 'VS Code', text: 'const [state, setState] = useState(null);' },
    { label: 'Docker Command', app: 'Terminal', text: 'docker-compose up -d --build' },
    { label: 'Color Code', app: 'Figma', text: '#6366F1' },
    { label: 'SQL Query', app: 'TablePlus', text: 'SELECT * FROM users WHERE active = 1;' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md animate-fade-in p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center space-x-2">
            <Plus className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white">Add / Simulate Copied Text</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-md">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Source Application
            </label>
            <select
              value={sourceApp}
              onChange={(e) => setSourceApp(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
            >
              <option value="VS Code">VS Code</option>
              <option value="Safari">Safari</option>
              <option value="Terminal">Terminal</option>
              <option value="Slack">Slack</option>
              <option value="Figma">Figma</option>
              <option value="Notes">Notes</option>
              <option value="Xcode">Xcode</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Copied Text Snippet
            </label>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste or type text snippet here..."
              className="w-full p-3 text-xs font-mono bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              required
            />
          </div>

          {/* Quick presets */}
          <div>
            <span className="block text-[11px] text-slate-400 mb-1.5 font-medium">Quick Test Preset Snippets:</span>
            <div className="flex flex-wrap gap-1.5">
              {sampleSnippets.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => {
                    setContent(s.text);
                    setSourceApp(s.app);
                  }}
                  className="px-2.5 py-1 text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/60 rounded-md transition-colors"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 text-xs text-slate-400 hover:text-white bg-slate-800 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-md shadow-blue-500/20"
            >
              Save Clip
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
