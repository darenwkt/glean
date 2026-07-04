import { ClipItem } from '../types';
import { analyzeClipContent } from './categoryDetector';

export function generate6MonthsMockClips(): ClipItem[] {
  const now = Date.now();
  const DAY_MS = 24 * 60 * 60 * 1000;
  const MONTH_MS = 30 * DAY_MS;

  const mockSamples: { text: string; app: string; offsetDays: number; isPinned?: boolean; tags?: string[] }[] = [
    // Today
    {
      text: `git commit -m "feat(clipboard): implement 6-month full text search with SQLite index"`,
      app: 'Terminal',
      offsetDays: 0.1,
      isPinned: true,
      tags: ['git', 'work']
    },
    {
      text: `#3B82F6`,
      app: 'Figma',
      offsetDays: 0.2,
      tags: ['design', 'colors']
    },
    {
      text: `https://github.com/facebook/react/releases/tag/v18.3.0`,
      app: 'Safari',
      offsetDays: 0.4,
      tags: ['web', 'react']
    },
    {
      text: `{\n  "service": "clipboard-daemon",\n  "version": "1.4.0",\n  "status": "healthy",\n  "uptimeSeconds": 86400\n}`,
      app: 'VS Code',
      offsetDays: 0.8,
      tags: ['json', 'config']
    },
    {
      text: `daren.dev@macbook-pro.local`,
      app: 'Slack',
      offsetDays: 1.1,
    },

    // Yesterday & Last 7 Days
    {
      text: `import { useState, useEffect, useCallback } from 'react';\n\nexport function useClipboardHistory(query: string) {\n  const [clips, setClips] = useState([]);\n  return { clips };\n}`,
      app: 'VS Code',
      offsetDays: 2,
      isPinned: true,
      tags: ['react', 'hooks']
    },
    {
      text: `SELECT c.id, c.content, c.category, c.created_at \nFROM clipboard_items c \nWHERE c.created_at >= strftime('%s', 'now', '-6 months') \nORDER BY c.created_at DESC;`,
      app: 'TablePlus',
      offsetDays: 3,
      tags: ['sql', 'database']
    },
    {
      text: `rgba(239, 68, 68, 0.85)`,
      app: 'Figma',
      offsetDays: 4,
      tags: ['colors']
    },
    {
      text: `npm i -D @types/react @types/node electron typescript`,
      app: 'Terminal',
      offsetDays: 5,
      tags: ['npm']
    },
    {
      text: `Hey team! Please find the updated architectural roadmap attached in Notion: https://notion.so/workspace/roadmap-2026`,
      app: 'Slack',
      offsetDays: 6,
      tags: ['work']
    },

    // 2 Weeks to 1 Month ago
    {
      text: `docker run -d --name redis-cache -p 6379:6379 -v redis_data:/data redis:7-alpine`,
      app: 'Terminal',
      offsetDays: 12,
      tags: ['docker', 'devops']
    },
    {
      text: `def calculate_clip_retention(items, months_limit=6):\n    cutoff = datetime.now() - timedelta(days=30 * months_limit)\n    return [item for item in items if item.timestamp >= cutoff]`,
      app: 'PyCharm',
      offsetDays: 18,
      tags: ['python']
    },
    {
      text: `sarah.jenkins@techcorp-insights.io`,
      app: 'Mail',
      offsetDays: 22,
    },
    {
      text: `#10B981`,
      app: 'Color Picker',
      offsetDays: 25,
      tags: ['colors']
    },

    // 2 Months ago
    {
      text: `https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API`,
      app: 'Safari',
      offsetDays: 38,
      tags: ['docs']
    },
    {
      text: `{\n  "compilerOptions": {\n    "target": "ES2022",\n    "module": "NodeNext",\n    "strict": true,\n    "jsx": "react-jsx"\n  }\n}`,
      app: 'VS Code',
      offsetDays: 45,
      tags: ['tsconfig']
    },
    {
      text: `ssh -i ~/.ssh/id_ed25519_deploy ubuntu@192.168.1.105`,
      app: 'Terminal',
      offsetDays: 52,
      isPinned: true,
      tags: ['server', 'ssh']
    },

    // 3 Months ago
    {
      text: `Meeting Notes (Product Sync):\n- Finalized UI mockups for Glean clipboard floating bar\n- Target 6-month indexing buffer limit: 50,000 clips\n- Added Fuzzy search + tag filter support`,
      app: 'Notes',
      offsetDays: 75,
      isPinned: true,
      tags: ['meeting']
    },
    {
      text: `hsl(262, 83%, 58%)`,
      app: 'Figma',
      offsetDays: 82,
      tags: ['colors']
    },
    {
      text: `curl -X POST https://api.openai.com/v1/chat/completions \\\n  -H "Authorization: Bearer sk-proj-mock-key" \\\n  -H "Content-Type: application/json" \\\n  -d '{"model": "gpt-4o", "messages": [{"role": "user", "content": "Hello!"}]}'`,
      app: 'Postman',
      offsetDays: 95,
      tags: ['api', 'curl']
    },

    // 4 Months ago
    {
      text: `https://tailwindcss.com/docs/backdrop-blur`,
      app: 'Arc Browser',
      offsetDays: 110,
    },
    {
      text: `const glassmorphismStyle = {\n  background: 'rgba(18, 18, 24, 0.75)',\n  backdropFilter: 'blur(16px)',\n  border: '1px solid rgba(255, 255, 255, 0.12)',\n  boxShadow: '0 20px 50px rgba(0,0,0,0.5)'\n};`,
      app: 'VS Code',
      offsetDays: 125,
      tags: ['css', 'styling']
    },

    // 5 Months ago
    {
      text: `CREATE TABLE IF NOT EXISTS clipboard_history (\n  id TEXT PRIMARY KEY,\n  content TEXT NOT NULL,\n  category TEXT NOT NULL,\n  language TEXT,\n  char_count INTEGER,\n  created_at INTEGER NOT NULL,\n  last_copied_at INTEGER NOT NULL,\n  copy_count INTEGER DEFAULT 1,\n  is_pinned INTEGER DEFAULT 0\n);`,
      app: 'DBeaver',
      offsetDays: 145,
      isPinned: true,
      tags: ['sql', 'schema']
    },
    {
      text: `#8B5CF6`,
      app: 'Photoshop',
      offsetDays: 155,
      tags: ['colors']
    },

    // 6 Months ago (Boundary boundary test)
    {
      text: `Welcome to Glean Clipboard History! Initial setup log initialized on macOS Sequoia.`,
      app: 'Notes',
      offsetDays: 175,
      isPinned: true,
      tags: ['system']
    },
    {
      text: `git checkout -b feature/glean-clipboard-search`,
      app: 'Terminal',
      offsetDays: 178,
      tags: ['git']
    }
  ];

  return mockSamples.map((sample, idx) => {
    const timestamp = now - (sample.offsetDays * DAY_MS);
    const analysis = analyzeClipContent(sample.text);
    return {
      id: `clip-${now - Math.round(sample.offsetDays * 100000)}-${idx}`,
      content: sample.text,
      createdAt: Math.round(timestamp),
      lastCopiedAt: Math.round(timestamp + (Math.random() * 3600000)),
      copyCount: Math.floor(Math.random() * 5) + 1,
      category: analysis.category,
      language: analysis.language,
      previewColor: analysis.previewColor,
      charCount: analysis.charCount,
      wordCount: analysis.wordCount,
      lineCount: analysis.lineCount,
      isPinned: sample.isPinned || false,
      tags: sample.tags || [],
      sourceApp: sample.app
    };
  });
}
