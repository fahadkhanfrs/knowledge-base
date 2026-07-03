'use client';

import React, { useState, useRef } from 'react';
import { renderMarkdown } from '../../utils/markdown';
import { Eye, Edit2, Columns, Save, FileText, CheckSquare, Code, Bold, Italic, Link2 } from 'lucide-react';

interface MarkdownEditorProps {
  value: string;
  onChange: (val: string) => void;
  saving?: boolean;
  placeholder?: string;
  onWikiLinkClick?: (title: string) => void;
}

export const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
  value,
  onChange,
  saving = false,
  placeholder = 'Start writing in Markdown...',
  onWikiLinkClick
}) => {
  const [viewMode, setViewMode] = useState<'edit' | 'preview' | 'split'>('split');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Polish: Insert helper template at current cursor position
  const insertTemplate = (before: string, after: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selectedText = text.substring(start, end);
    const replacement = before + selectedText + after;

    const newValue = text.substring(0, start) + replacement + text.substring(end);
    onChange(newValue);

    // Reposition cursor and refocus
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + before.length,
        start + before.length + selectedText.length
      );
    }, 0);
  };

  return (
    <div className="flex flex-col h-full border border-zinc-800/80 rounded-xl bg-zinc-900/40 backdrop-blur-md overflow-hidden transition-all duration-300 hover:border-zinc-800">
      {/* Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between px-4 py-2 border-b border-zinc-800/60 bg-zinc-950/40 gap-2">
        <div className="flex items-center gap-1">
          {/* Formatter Shortcuts */}
          <button
            onClick={() => insertTemplate('**', '**')}
            title="Bold (Ctrl+B)"
            className="p-1.5 rounded hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertTemplate('*', '*')}
            title="Italic (Ctrl+I)"
            className="p-1.5 rounded hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertTemplate('`', '`')}
            title="Inline Code"
            className="p-1.5 rounded hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <Code className="w-4 h-4" />
          </button>
          <div className="w-px h-4 bg-zinc-800 mx-1" />
          <button
            onClick={() => insertTemplate('# ')}
            title="Heading 1"
            className="p-1.5 rounded hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 text-xs font-bold font-mono transition-colors"
          >
            H1
          </button>
          <button
            onClick={() => insertTemplate('## ')}
            title="Heading 2"
            className="p-1.5 rounded hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 text-xs font-bold font-mono transition-colors"
          >
            H2
          </button>
          <button
            onClick={() => insertTemplate('- [ ] ')}
            title="Checklist Item"
            className="p-1.5 rounded hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <CheckSquare className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertTemplate('[[', ']]')}
            title="Wiki Link (Double bracket)"
            className="p-1.5 rounded hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 transition-colors flex items-center gap-0.5"
          >
            <Link2 className="w-4 h-4" />
            <span className="text-[10px] font-bold font-mono">[[ ]]</span>
          </button>
        </div>

        {/* View Mode Switchers & Sync Status */}
        <div className="flex items-center gap-3">
          {/* Saving Status Indicator */}
          <div className="flex items-center gap-1.5 text-xs">
            {saving ? (
              <span className="flex items-center gap-1 text-amber-400/90 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                Saving...
              </span>
            ) : (
              <span className="flex items-center gap-1 text-emerald-500/90 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Saved
              </span>
            )}
          </div>

          <div className="w-px h-4 bg-zinc-800" />

          {/* Toggle buttons */}
          <div className="flex items-center bg-zinc-900 rounded-lg p-0.5 border border-zinc-800/40">
            <button
              onClick={() => setViewMode('edit')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                viewMode === 'edit'
                  ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Write</span>
            </button>
            <button
              onClick={() => setViewMode('split')}
              className={`hidden md:flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                viewMode === 'split'
                  ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Split</span>
            </button>
            <button
              onClick={() => setViewMode('preview')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                viewMode === 'preview'
                  ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Preview</span>
            </button>
          </div>
        </div>
      </div>

      {/* Editor Main Area */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Editor Area */}
        {(viewMode === 'edit' || viewMode === 'split') && (
          <div className="flex-1 h-full min-w-0">
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              className="w-full h-full p-5 bg-transparent border-0 outline-none resize-none font-mono text-sm leading-relaxed text-zinc-200 placeholder-zinc-500 focus:ring-0 overflow-y-auto selection:bg-violet-500/30 scrollbar-thin scrollbar-thumb-zinc-800"
            />
          </div>
        )}

        {/* Vertical Divider in Split View */}
        {viewMode === 'split' && (
          <div className="w-px h-full bg-zinc-800/60 hidden md:block" />
        )}

        {/* Preview Area */}
        {(viewMode === 'preview' || viewMode === 'split') && (
          <div className={`flex-1 h-full p-5 overflow-y-auto bg-zinc-950/20 text-zinc-100 prose prose-invert max-w-none scrollbar-thin scrollbar-thumb-zinc-800 ${
            viewMode === 'split' ? 'hidden md:block' : 'block'
          }`}>
            {value.trim() === '' ? (
              <div className="text-sm italic text-zinc-600 select-none">Nothing to preview.</div>
            ) : (
              renderMarkdown(value, { onWikiLinkClick })
            )}
          </div>
        )}
      </div>
    </div>
  );
};
