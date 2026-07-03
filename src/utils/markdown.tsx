import React from 'react';

interface RenderOptions {
  onWikiLinkClick?: (title: string) => void;
  onTaskToggle?: (taskId: string, completed: boolean) => void;
}

export function renderMarkdown(text: string, options: RenderOptions = {}): React.ReactNode {
  if (!text) return null;

  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  
  let inCodeBlock = false;
  let codeBlockLanguage = '';
  let codeBlockContent: string[] = [];
  
  let inList = false;
  let listItems: React.ReactNode[] = [];

  const parseInline = (content: string): React.ReactNode[] => {
    // Regular expression to match wiki links [[Title]] or [[Title|Display]]
    // and bold **bold**, italic *italic*, code `code`
    const wikiRegex = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
    const boldRegex = /\*\*([^*]+)\*\*/g;
    const italicRegex = /\*([^*]+)\*/g;
    const codeRegex = /`([^`]+)`/g;

    let parts: React.ReactNode[] = [content];

    // Helper to replace text parts with React elements
    const replacePattern = (
      regex: RegExp,
      replacer: (match: string, p1: string, p2: string, index: number) => React.ReactNode
    ) => {
      const newParts: React.ReactNode[] = [];
      parts.forEach(part => {
        if (typeof part !== 'string') {
          newParts.push(part);
          return;
        }

        let lastIndex = 0;
        let match;
        // Reset regex index
        regex.lastIndex = 0;

        while ((match = regex.exec(part)) !== null) {
          const index = match.index;
          if (index > lastIndex) {
            newParts.push(part.substring(lastIndex, index));
          }
          newParts.push(replacer(match[0], match[1], match[2] || '', index));
          lastIndex = regex.lastIndex;
        }

        if (lastIndex < part.length) {
          newParts.push(part.substring(lastIndex));
        }
      });
      parts = newParts;
    };

    // 1. Parse Wiki Links
    replacePattern(wikiRegex, (match, title, display, idx) => {
      const linkTitle = title.trim();
      const linkText = (display || title).trim();
      return (
        <button
          key={`wiki-${linkTitle}-${idx}`}
          onClick={(e) => {
            e.preventDefault();
            options.onWikiLinkClick?.(linkTitle);
          }}
          className="text-violet-400 hover:text-violet-300 font-medium underline decoration-violet-500/50 hover:decoration-violet-400 decoration-2 underline-offset-2 transition-colors cursor-pointer"
        >
          {linkText}
        </button>
      );
    });

    // 2. Parse Bold
    replacePattern(boldRegex, (match, text, _, idx) => (
      <strong key={`bold-${idx}`} className="font-semibold text-zinc-100">{text}</strong>
    ));

    // 3. Parse Italic
    replacePattern(italicRegex, (match, text, _, idx) => (
      <em key={`italic-${idx}`} className="italic text-zinc-300">{text}</em>
    ));

    // 4. Parse Code
    replacePattern(codeRegex, (match, code, _, idx) => (
      <code key={`code-${idx}`} className="px-1.5 py-0.5 rounded text-xs bg-zinc-800 text-pink-400 font-mono border border-zinc-700/50">
        {code}
      </code>
    ));

    return parts;
  };

  const flushList = (key: number) => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`list-${key}`} className="list-disc pl-6 mb-4 space-y-1.5 text-zinc-300">
          {listItems}
        </ul>
      );
      listItems = [];
      inList = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // 1. Code Block Handling
    if (line.trim().startsWith('```')) {
      if (inCodeBlock) {
        // End of code block
        elements.push(
          <pre key={`code-block-${i}`} className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 font-mono text-sm text-zinc-300 overflow-x-auto mb-4 leading-relaxed">
            <code className={codeBlockLanguage ? `language-${codeBlockLanguage}` : ''}>
              {codeBlockContent.join('\n')}
            </code>
          </pre>
        );
        inCodeBlock = false;
        codeBlockContent = [];
        codeBlockLanguage = '';
      } else {
        // Start of code block
        flushList(i);
        inCodeBlock = true;
        codeBlockLanguage = line.trim().slice(3).trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockContent.push(line);
      continue;
    }

    // 2. Headings
    if (line.startsWith('# ')) {
      flushList(i);
      elements.push(
        <h1 key={`h1-${i}`} className="text-3xl font-bold text-zinc-50 border-b border-zinc-800/80 pb-2 mt-6 mb-4 leading-tight tracking-tight">
          {parseInline(line.slice(2))}
        </h1>
      );
      continue;
    }
    if (line.startsWith('## ')) {
      flushList(i);
      elements.push(
        <h2 key={`h2-${i}`} className="text-2xl font-bold text-zinc-100 mt-5 mb-3 leading-tight tracking-tight">
          {parseInline(line.slice(3))}
        </h2>
      );
      continue;
    }
    if (line.startsWith('### ')) {
      flushList(i);
      elements.push(
        <h3 key={`h3-${i}`} className="text-xl font-semibold text-zinc-200 mt-4 mb-2">
          {parseInline(line.slice(4))}
        </h3>
      );
      continue;
    }
    if (line.startsWith('#### ')) {
      flushList(i);
      elements.push(
        <h4 key={`h4-${i}`} className="text-lg font-semibold text-zinc-300 mt-3 mb-2">
          {parseInline(line.slice(5))}
        </h4>
      );
      continue;
    }

    // 3. Blockquotes
    if (line.trim().startsWith('> ')) {
      flushList(i);
      elements.push(
        <blockquote key={`quote-${i}`} className="pl-4 border-l-4 border-zinc-700 text-zinc-400 italic my-4 py-1 bg-zinc-900/30 rounded-r-md">
          {parseInline(line.trim().slice(2))}
        </blockquote>
      );
      continue;
    }

    // 4. Task Lists / Todo items
    const taskMatch = line.trim().match(/^[-*]\s+\[([ xX])\]\s+(.*)$/);
    if (taskMatch) {
      flushList(i);
      const completed = taskMatch[1].toLowerCase() === 'x';
      const taskText = taskMatch[2];
      
      elements.push(
        <div key={`task-${i}`} className="flex items-start gap-2.5 my-1.5">
          <input
            type="checkbox"
            checked={completed}
            readOnly
            className="w-4 h-4 rounded border-zinc-700 bg-zinc-900 text-violet-500 focus:ring-violet-500/50 mt-1 cursor-pointer"
          />
          <span className={`text-sm text-zinc-300 leading-normal ${completed ? 'line-through text-zinc-500' : ''}`}>
            {parseInline(taskText)}
          </span>
        </div>
      );
      continue;
    }

    // 5. Lists (unordered)
    const listMatch = line.match(/^(\s*)[-*+]\s+(.*)$/);
    if (listMatch) {
      inList = true;
      listItems.push(
        <li key={`li-${i}`} className="leading-relaxed">
          {parseInline(listMatch[2])}
        </li>
      );
      continue;
    }

    // 6. Empty Line
    if (line.trim() === '') {
      flushList(i);
      elements.push(<div key={`br-${i}`} className="h-2" />);
      continue;
    }

    // 7. Regular Paragraphs
    flushList(i);
    elements.push(
      <p key={`p-${i}`} className="text-zinc-300 leading-relaxed mb-3 text-sm md:text-base">
        {parseInline(line)}
      </p>
    );
  }

  // Flush any remaining list items at the end
  flushList(lines.length);

  return <div className="space-y-0.5">{elements}</div>;
}
