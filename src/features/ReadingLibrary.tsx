'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState, useEffect, useRef } from 'react';
import { useEntities, useEntity, useEntityActions } from '../hooks/useEntity';
import { MarkdownEditor } from '../components/primitives/MarkdownEditor';
import { PropertyEditor } from '../components/primitives/PropertyEditor';
import { RelationViewer } from '../components/primitives/RelationViewer';
import { AttachmentViewer } from '../components/primitives/AttachmentViewer';
import { BookOpen, Plus, Star, Trash2, Search, Library, FileText, CheckCircle } from 'lucide-react';
import { BaseEntity } from '../types/entity';

interface ReadingLibraryProps {
  initialEntityId?: string;
}

export const ReadingLibrary: React.FC<ReadingLibraryProps> = ({ initialEntityId }) => {
  const { entities, loading } = useEntities({ type: 'reading' });
  const { createEntity } = useEntityActions();

  const [selectedId, setSelectedId] = useState<string | undefined>(initialEntityId);
  const [activeFilter, setActiveFilter] = useState<'all' | 'reading' | 'finished' | 'planned'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (initialEntityId) {
      const handle = setTimeout(() => {
        setSelectedId(initialEntityId);
      }, 0);
      return () => clearTimeout(handle);
    }
  }, [initialEntityId]);

  const { entity, save: saveDbEntity, remove: deleteDbEntity, saving } = useEntity(selectedId);

  const [content, setContent] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handle = setTimeout(() => {
      if (entity) {
        setContent(entity.content);
      } else {
        setContent('');
      }
    }, 0);
    return () => clearTimeout(handle);
  }, [entity, selectedId]);

  const triggerAutoSave = (newContent: string) => {
    if (!entity) return;
    setIsTyping(true);

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      await saveDbEntity({
        ...entity,
        content: newContent,
        updatedAt: Date.now()
      });
      setIsTyping(false);
    }, 1000);
  };

  const handleContentChange = (val: string) => {
    setContent(val);
    triggerAutoSave(val);
  };

  const handleCreateReading = async () => {
    const statusMap: Record<string, string> = {
      reading: 'reading',
      finished: 'finished',
      planned: 'planned'
    };
    const status = statusMap[activeFilter] || 'planned';

    const newReading = await createEntity(
      'reading',
      'New Reading Entry',
      '# Reading Notes\n\nAdd books summary, personal reviews, key highlights here...',
      { author: '', readingType: 'book', status, rating: 0 },
      ['reading']
    );
    setSelectedId(newReading.id);
  };

  const handleDeleteReading = async () => {
    if (!selectedId) return;
    if (confirm('Delete this reading entry? This will also remove any backlinks.')) {
      await deleteDbEntity();
      setSelectedId(undefined);
    }
  };

  const handlePropertyChange = (updatedEntity: BaseEntity) => {
    triggerAutoSave(content);
    saveDbEntity(updatedEntity);
  };

  // Filters logic
  const filteredReadings = entities.filter((r) => {
    if (activeFilter !== 'all') {
      if (r.metadata.status !== activeFilter) return false;
    }
    const queryLower = searchQuery.toLowerCase();
    return (
      r.title.toLowerCase().includes(queryLower) ||
      r.content.toLowerCase().includes(queryLower) ||
      r.metadata.author?.toLowerCase().includes(queryLower)
    );
  });

  const getFormatBadge = (type?: string) => {
    const badges: Record<string, string> = {
      book: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      paper: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      article: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
    };
    return badges[type || ''] || 'bg-zinc-800 text-zinc-400 border-zinc-700';
  };

  return (
    <div className="flex h-full w-full bg-zinc-950 overflow-hidden relative select-none">
      
      {/* 1. Left List panel */}
      <div className="w-68 border-r border-zinc-900 flex flex-col h-full bg-zinc-950/20 shrink-0">
        
        {/* Header */}
        <div className="p-4 border-b border-zinc-900/60 flex items-center justify-between shrink-0">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Reading Library</h2>
          <button
            onClick={handleCreateReading}
            className="p-1 rounded hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200 transition-colors"
            title="Log Reading"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-zinc-900/40 shrink-0">
          <div className="flex items-center gap-2 px-2.5 py-1.5 bg-zinc-900/50 border border-zinc-850 focus-within:border-zinc-800 rounded-lg text-xs text-zinc-500">
            <Search className="w-3.5 h-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search library..."
              className="bg-transparent border-none outline-none p-0 text-zinc-200 focus:ring-0 placeholder-zinc-650 w-full"
            />
          </div>
        </div>

        {/* Quick Tab Filters */}
        <div className="p-2 border-b border-zinc-900/40 grid grid-cols-4 gap-1 shrink-0 text-[9px] font-mono font-bold uppercase text-zinc-500">
          {[
            { id: 'all', label: 'All' },
            { id: 'reading', label: 'Reading' },
            { id: 'finished', label: 'Finished' },
            { id: 'planned', label: 'Planned' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveFilter(tab.id as any);
              }}
              className={`py-1 rounded border text-center transition-all ${
                activeFilter === tab.id
                  ? 'bg-zinc-850 border-zinc-800 text-zinc-100'
                  : 'bg-transparent border-transparent hover:text-zinc-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Readings List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1.5 scrollbar-thin">
          {loading ? (
            <div className="text-center text-xs text-zinc-600 italic py-4">Loading library...</div>
          ) : filteredReadings.length === 0 ? (
            <div className="text-center text-[11px] text-zinc-650 italic py-4">No readings logged.</div>
          ) : (
            filteredReadings.map((r) => (
              <button
                key={r.id}
                onClick={() => setSelectedId(r.id)}
                className={`w-full text-left p-3 border rounded-xl transition-all flex flex-col gap-1.5 ${
                  selectedId === r.id
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-100'
                    : 'bg-zinc-900/10 border-zinc-850 hover:border-zinc-800 text-zinc-400 hover:text-zinc-350'
                }`}
              >
                <div className="space-y-1 w-full">
                  <div className="flex items-center justify-between text-xs font-semibold text-zinc-250 truncate">
                    <span className="truncate max-w-[80%]">{r.title}</span>
                    {r.metadata.rating > 0 && (
                      <span className="flex items-center gap-0.5 text-amber-400 text-[10px]">
                        ★{r.metadata.rating}
                      </span>
                    )}
                  </div>
                  {r.metadata.author && (
                    <span className="text-[10px] text-zinc-500 truncate block">By {r.metadata.author}</span>
                  )}
                </div>
                <div className="flex items-center justify-between w-full text-[9px] font-mono border-t border-zinc-900/40 pt-1.5 mt-0.5">
                  <span className={`px-1 rounded border uppercase ${getFormatBadge(r.metadata.readingType)}`}>
                    {r.metadata.readingType || 'book'}
                  </span>
                  <span className="text-zinc-550 capitalize">{r.metadata.status}</span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* 2. Right details Workspace */}
      <div className="flex-1 flex overflow-hidden min-w-0">
        {entity ? (
          <div className="flex-1 flex overflow-hidden">
            {/* Editor column */}
            <div className="flex-1 flex flex-col p-6 overflow-hidden min-w-0">
              
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-zinc-900/60 mb-4 shrink-0">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-400" />
                  <h3 className="text-sm font-semibold text-zinc-200">Reading Workspace</h3>
                </div>

                <div className="flex items-center gap-1 opacity-60 hover:opacity-100 transition-opacity">
                  <button
                    onClick={handleDeleteReading}
                    className="p-1.5 rounded hover:bg-zinc-900 text-zinc-400 hover:text-rose-450 transition-colors"
                    title="Delete Entry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Editor Workspace */}
              <div className="flex-1 min-h-0 flex flex-col space-y-4">
                <div className="flex items-center justify-between text-xs text-zinc-550 shrink-0 select-none">
                  <span>Literature Log Notes</span>
                  {isTyping && <span className="text-[10px] text-zinc-500 animate-pulse italic">Autosaving...</span>}
                </div>
                <div className="flex-1 min-h-0">
                  <MarkdownEditor
                    value={content}
                    onChange={handleContentChange}
                    saving={saving || isTyping}
                  />
                </div>
              </div>

            </div>

            {/* Properties inspector */}
            <div className="w-72 border-l border-zinc-900 flex flex-col h-full bg-zinc-950/20 overflow-y-auto p-4 space-y-6 shrink-0 scrollbar-thin">
              <PropertyEditor
                entity={entity}
                onChange={handlePropertyChange}
              />
              <RelationViewer
                entityId={entity.id}
                onNavigate={(id) => setSelectedId(id)}
              />
              <AttachmentViewer
                entityId={entity.id}
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-zinc-950/20">
            <div className="w-12 h-12 rounded-xl border border-zinc-800 bg-zinc-900/10 flex items-center justify-center text-zinc-650 mb-3 shadow-inner">
              <Library className="w-5 h-5 text-amber-400" />
            </div>
            <h4 className="text-sm font-semibold text-zinc-400 mb-1">Literature Log Workspace</h4>
            <p className="text-xs text-zinc-650 max-w-xs mb-4">
              Select a book/paper from the sidebar, or click below to log a new piece of literature.
            </p>
            <button
              onClick={handleCreateReading}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-zinc-900 hover:bg-zinc-850 text-zinc-350 rounded-lg border border-zinc-800 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Log Reading</span>
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
