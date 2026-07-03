'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSearch } from '../../hooks/useSearch';
import { useEntityActions } from '../../hooks/useEntity';
import { useHotkey } from '../../hooks/useHotkeys';
import { Search, Command, FileText, Calendar, Quote, BookOpen, Target, Clock, ArrowRight, CornerDownLeft, Sparkles, Database } from 'lucide-react';
import { EntityType } from '../../types/entity';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: string, entityId?: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose, onNavigate }) => {
  const { query, setQuery, results, loading } = useSearch();
  const { createEntity } = useEntityActions();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentVisits, setRecentVisits] = useState<Array<{ id: string; title: string; type: EntityType }>>([]);
  const modalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load recent visits from localStorage on open
  useEffect(() => {
    if (isOpen) {
      const handle = setTimeout(() => {
        const recents = localStorage.getItem('pkos-recent-visits');
        if (recents) {
          try {
            setRecentVisits(JSON.parse(recents));
          } catch {
            // Ignore
          }
        }
        setSelectedIndex(0);
        setQuery('');
        inputRef.current?.focus();
      }, 0);
      
      return () => clearTimeout(handle);
    }
  }, [isOpen, setQuery]);

  // Click outside listener
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen, onClose]);

  // List of static quick actions when query is empty
  const quickActions = [
    { id: 'create-note', label: 'Create New Note', icon: <FileText className="w-4 h-4 text-blue-400" />, action: async () => {
      const entity = await createEntity('note', 'New Note', '# New Note\n\nWrite content here...', { path: 'Unsorted' });
      onNavigate('notes', entity.id);
    }},
    { id: 'today-journal', label: "Open Today's Journal", icon: <Calendar className="w-4 h-4 text-emerald-400" />, action: () => {
      onNavigate('journal');
    }},
    { id: 'add-quote', label: 'Vault a New Quote', icon: <Quote className="w-4 h-4 text-rose-400" />, action: async () => {
      const entity = await createEntity('quote', 'New Excerpt', 'Wise words...', { quoteType: 'quote' });
      onNavigate('quotes', entity.id);
    }},
    { id: 'add-reading', label: 'Log a Book or Paper', icon: <BookOpen className="w-4 h-4 text-amber-400" />, action: async () => {
      const entity = await createEntity('reading', 'New Reading Log', 'Personal review...', { readingType: 'book', status: 'planned', rating: 0 });
      onNavigate('library', entity.id);
    }},
    { id: 'add-project', label: 'Initiate a New Project', icon: <Target className="w-4 h-4 text-indigo-400" />, action: async () => {
      const entity = await createEntity('project', 'New Project', 'Project target and details...', { progress: 0, tasks: [] });
      onNavigate('projects', entity.id);
    }},
    { id: 'go-vision', label: 'Review Vision and Mission', icon: <Sparkles className="w-4 h-4 text-fuchsia-400" />, action: () => {
      onNavigate('vision');
    }},
    { id: 'go-settings', label: 'System Backup and Export settings', icon: <Database className="w-4 h-4 text-zinc-400" />, action: () => {
      onNavigate('settings');
    }}
  ];

  // Combine items depending on whether query is empty
  const isQueryEmpty = query.trim() === '';
  const totalItems = isQueryEmpty 
    ? quickActions.length + recentVisits.length
    : results.length;

  // Keyboard navigation inside the palette
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % totalItems);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + totalItems) % totalItems);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      triggerSelectedAction();
    }
  };

  const triggerSelectedAction = () => {
    if (totalItems === 0) return;

    if (isQueryEmpty) {
      if (selectedIndex < quickActions.length) {
        quickActions[selectedIndex].action();
      } else {
        const visitIndex = selectedIndex - quickActions.length;
        const target = recentVisits[visitIndex];
        // Map target types to views
        const viewMap: Record<EntityType, string> = {
          note: 'notes',
          journal: 'journal',
          quote: 'quotes',
          reading: 'library',
          project: 'projects',
          timeline: 'timeline',
          vision: 'vision',
          attachment: 'notes',
          tag: 'notes',
          person: 'notes',
          source: 'notes'
        };
        onNavigate(viewMap[target.type] || 'dashboard', target.id);
      }
    } else {
      const match = results[selectedIndex];
      const viewMap: Record<EntityType, string> = {
        note: 'notes',
        journal: 'journal',
        quote: 'quotes',
        reading: 'library',
        project: 'projects',
        timeline: 'timeline',
        vision: 'vision',
        attachment: 'notes',
        tag: 'notes',
        person: 'notes',
        source: 'notes'
      };
      onNavigate(viewMap[match.type] || 'dashboard', match.entityId);
    }
    onClose();
  };

  const getEntityIcon = (type: EntityType) => {
    const icons: Record<EntityType, string> = {
      note: '📝',
      journal: '📅',
      quote: '💬',
      reading: '📚',
      project: '🎯',
      timeline: '⏳',
      vision: '👁️',
      attachment: '📎',
      tag: '🏷️',
      person: '👤',
      source: '📖'
    };
    return icons[type] || '📄';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-md z-50 flex items-start justify-center pt-[12vh] p-4 transition-all duration-300">
      {/* Palette Box */}
      <div
        ref={modalRef}
        className="w-full max-w-xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl shadow-black/80 flex flex-col overflow-hidden max-h-[60vh] select-none"
      >
        {/* Search Input wrapper */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-800/80 bg-zinc-950/30">
          <Search className="w-5 h-5 text-zinc-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search notes, books, quotes, or trigger actions..."
            className="w-full bg-transparent outline-none border-none text-zinc-100 text-sm placeholder-zinc-500 focus:ring-0 p-0"
          />
          <div className="flex items-center gap-1 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800 shrink-0 select-none">
            <span className="text-[10px] font-mono text-zinc-500 font-semibold uppercase">ESC</span>
          </div>
        </div>

        {/* Results / List Area */}
        <div className="flex-1 overflow-y-auto p-2 divide-y divide-zinc-800/20 scrollbar-thin scrollbar-thumb-zinc-800">
          {isQueryEmpty ? (
            /* Action Palette + Recents */
            <div className="space-y-4 py-1">
              {/* Quick Actions */}
              <div className="space-y-1">
                <div className="px-3 py-1.5 text-[10px] font-bold text-zinc-500 uppercase tracking-wider font-mono">
                  Quick System Actions
                </div>
                {quickActions.map((item, idx) => {
                  const active = selectedIndex === idx;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        item.action();
                        onClose();
                      }}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                        active
                          ? 'bg-zinc-800 text-zinc-100'
                          : 'text-zinc-400 hover:bg-zinc-850/40'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {item.icon}
                        <span>{item.label}</span>
                      </div>
                      {active && (
                        <CornerDownLeft className="w-3.5 h-3.5 text-zinc-500 animate-pulse" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Recent Visits */}
              {recentVisits.length > 0 && (
                <div className="space-y-1">
                  <div className="px-3 py-1.5 text-[10px] font-bold text-zinc-500 uppercase tracking-wider font-mono">
                    Recently Visited Pages
                  </div>
                  {recentVisits.map((item, idx) => {
                    const actualIdx = quickActions.length + idx;
                    const active = selectedIndex === actualIdx;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          onNavigate(
                            item.type === 'note' ? 'notes' :
                            item.type === 'journal' ? 'journal' :
                            item.type === 'reading' ? 'library' :
                            item.type === 'project' ? 'projects' :
                            item.type === 'quote' ? 'quotes' : 'dashboard',
                            item.id
                          );
                          onClose();
                        }}
                        onMouseEnter={() => setSelectedIndex(actualIdx)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                          active
                            ? 'bg-zinc-800 text-zinc-100'
                            : 'text-zinc-400 hover:bg-zinc-850/40'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-sm shrink-0">{getEntityIcon(item.type)}</span>
                          <span className="truncate">{item.title}</span>
                        </div>
                        {active && (
                          <CornerDownLeft className="w-3.5 h-3.5 text-zinc-500" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* Search Results */
            <div className="space-y-1 py-1">
              <div className="px-3 py-1.5 text-[10px] font-bold text-zinc-500 uppercase tracking-wider font-mono">
                {loading ? 'Re-indexing search index...' : `Search Results (${results.length})`}
              </div>
              {results.length === 0 ? (
                <div className="p-4 text-center text-xs text-zinc-500 italic">
                  No matching entities found in your brain database.
                </div>
              ) : (
                results.map((match, idx) => {
                  const active = selectedIndex === idx;
                  return (
                    <button
                      key={match.entityId}
                      onClick={triggerSelectedAction}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`w-full flex flex-col items-start px-3 py-2 rounded-lg text-left transition-all gap-0.5 ${
                        active
                          ? 'bg-zinc-800 text-zinc-100'
                          : 'text-zinc-400 hover:bg-zinc-850/40'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-2 font-semibold text-xs text-zinc-200 group-hover:text-white">
                          <span>{getEntityIcon(match.type)}</span>
                          <span className="truncate">{match.title}</span>
                        </div>
                        <span className="text-[9px] uppercase px-1.5 bg-zinc-950 text-zinc-500 border border-zinc-800 rounded tracking-wide font-mono">
                          {match.type}
                        </span>
                      </div>
                      {match.snippet && (
                        <p className="text-[10px] text-zinc-500 leading-normal line-clamp-1 ml-6 select-none">
                          {match.snippet}
                        </p>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
