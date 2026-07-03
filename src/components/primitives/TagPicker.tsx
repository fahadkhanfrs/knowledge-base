'use client';

import React, { useState } from 'react';
import { useTags } from '../../hooks/useEntity';
import { Plus, X, Tag } from 'lucide-react';

interface TagPickerProps {
  selectedTags: string[];
  onChange: (tags: string[]) => void;
}

export const TagPicker: React.FC<TagPickerProps> = ({ selectedTags, onChange }) => {
  const { tags: allTags } = useTags();
  const [input, setInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const addTag = (tag: string) => {
    const cleanTag = tag.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (cleanTag && !selectedTags.includes(cleanTag)) {
      onChange([...selectedTags, cleanTag]);
    }
    setInput('');
    setShowSuggestions(false);
  };

  const removeTag = (tag: string) => {
    onChange(selectedTags.filter((t) => t !== tag));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag(input);
    } else if (e.key === 'Backspace' && !input && selectedTags.length > 0) {
      removeTag(selectedTags[selectedTags.length - 1]);
    }
  };

  const suggestions = allTags.filter(
    (t) => t.toLowerCase().includes(input.toLowerCase()) && !selectedTags.includes(t)
  );

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5 p-2 bg-zinc-950/60 border border-zinc-800/80 rounded-lg min-h-[38px] relative focus-within:border-violet-500/50 transition-colors">
        <Tag className="w-3.5 h-3.5 text-zinc-500 ml-1 shrink-0" />
        
        {/* Selected Tag Chips */}
        {selectedTags.map((t) => (
          <span
            key={t}
            className="flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700/40 font-medium"
          >
            <span>#{t}</span>
            <button
              type="button"
              onClick={() => removeTag(t)}
              className="hover:text-rose-400 text-zinc-500 transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}

        {/* Text Input */}
        <input
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setShowSuggestions(true);
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          className="flex-1 min-w-[100px] bg-transparent outline-none border-0 p-0 text-xs text-zinc-200 placeholder-zinc-600 focus:ring-0"
          placeholder={selectedTags.length === 0 ? 'Add tag...' : ''}
        />

        {/* Suggestions Dropdown */}
        {showSuggestions && input && suggestions.length > 0 && (
          <div className="absolute top-[102%] left-0 w-full bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl shadow-black/40 z-50 max-h-36 overflow-y-auto divide-y divide-zinc-800/40 scrollbar-thin">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onMouseDown={() => addTag(s)}
                className="w-full text-left p-2 hover:bg-zinc-850 text-xs text-zinc-300 font-medium transition-colors"
              >
                #{s}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
