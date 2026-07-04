import { ClipCategory } from '../types';

export interface AnalysisResult {
  category: ClipCategory;
  language?: string;
  previewColor?: string;
  charCount: number;
  wordCount: number;
  lineCount: number;
}

export function analyzeClipContent(content: string): AnalysisResult {
  const trimmed = content.trim();
  const charCount = content.length;
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
  const lineCount = content.split('\n').length;

  // 1. Color check
  const hexColorRegex = /^#([A-Fa-f0-9]{3,4}|[A-Fa-f0-9]{6}|[A-Fa-f0-9]{8})$/;
  const rgbColorRegex = /^rgba?\s*\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(?:,\s*[\d.]+\s*)?\)$/i;
  const hslColorRegex = /^hsla?\s*\(\s*\d+\s*,\s*[\d.]%+?\s*,\s*[\d.]%+?\s*(?:,\s*[\d.]+\s*)?\)$/i;

  if (hexColorRegex.test(trimmed) || rgbColorRegex.test(trimmed) || hslColorRegex.test(trimmed)) {
    return {
      category: 'color',
      previewColor: trimmed,
      charCount,
      wordCount,
      lineCount,
    };
  }

  // 2. URL check
  const urlRegex = /^(https?:\/\/|ftp:\/\/|file:\/\/|www\.)[^\s/$.?#].[^\s]*$/i;
  if (urlRegex.test(trimmed)) {
    return {
      category: 'url',
      charCount,
      wordCount,
      lineCount,
    };
  }

  // 3. Email check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (emailRegex.test(trimmed)) {
    return {
      category: 'email',
      charCount,
      wordCount,
      lineCount,
    };
  }

  // 4. JSON check
  if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
    try {
      JSON.parse(trimmed);
      return {
        category: 'json',
        language: 'json',
        charCount,
        wordCount,
        lineCount,
      };
    } catch {
      // Not valid JSON, continue checks
    }
  }

  // 5. Code detection
  const codeKeywords = [
    { kw: /^(import|export|from)\s+['"]/m, lang: 'typescript' },
    { kw: /\b(const|let|var|function|async|await|return|console\.log)\b/, lang: 'javascript' },
    { kw: /<[a-z][\s\S]*>/i, lang: 'html' },
    { kw: /\b(def|self|elif|import numpy|import pandas|print\(|if __name__ ==)\b/, lang: 'python' },
    { kw: /\b(SELECT|INSERT|UPDATE|DELETE|FROM|WHERE|JOIN|GROUP BY|ORDER BY)\b/i, lang: 'sql' },
    { kw: /\b(curl|wget|chmod|grep|docker|git commit|npm install|cd |ls -|yarn add)\b/, lang: 'shell' },
    { kw: /({[\s\S]*;\s*\}|color:|margin:|padding:|display:\s*flex)/, lang: 'css' },
    { kw: /\b(public|private|protected|class|interface|type|struct|fn|pub fn)\b/, lang: 'code' }
  ];

  for (const item of codeKeywords) {
    if (item.kw.test(trimmed)) {
      return {
        category: 'code',
        language: item.lang,
        charCount,
        wordCount,
        lineCount,
      };
    }
  }

  // 6. Markdown check
  const markdownRegex = /^#+\s|^\s*[-*+]\s|^\s*\d+\.\s|```|\[.+\]\(.+\)/m;
  if (markdownRegex.test(trimmed)) {
    return {
      category: 'markdown',
      language: 'markdown',
      charCount,
      wordCount,
      lineCount,
    };
  }

  // Default: Text
  return {
    category: 'text',
    charCount,
    wordCount,
    lineCount,
  };
}
