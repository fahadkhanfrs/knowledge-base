'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState, useEffect, useRef } from 'react';
import { useEntities, useEntity, useEntityActions } from '../hooks/useEntity';
import { PropertyEditor } from '../components/primitives/PropertyEditor';
import { RelationViewer } from '../components/primitives/RelationViewer';
import { Quote, Plus, Star, Trash2, Search, BookOpen, Quote as QuoteIcon, Heart } from 'lucide-react';
import { BaseEntity } from '../types/entity';

interface QuoteVaultProps {
  initialEntityId?: string;
}

export const QuoteVault: React.FC<QuoteVaultProps> = ({ initialEntityId }) => {
  const { entities, loading } = useEntities({ type: 'quote' });
  const { createEntity } = useEntityActions();

  const [selectedId, setSelectedId] = useState<string | undefined>(initialEntityId);
  const [activeFilter, setActiveFilter] = useState<'all' | 'verse' | 'hadith' | 'excerpt' | 'advice' | 'favorites'>('all');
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

  const handleCreateQuote = async () => {
    const typeMap: Record<string, string> = {
      verse: 'verse',
      hadith: 'hadith',
      excerpt: 'excerpt',
      advice: 'advice'
    };
    const quoteType = typeMap[activeFilter] || 'quote';
    
    const newQuote = await createEntity(
      'quote',
      `Excerpt ${new Date().toLocaleDateString()}`,
      'Type wise words here...',
      { quoteType, authorName: '', sourceName: '' },
      ['quote']
    );
    setSelectedId(newQuote.id);
  };

  const handleDeleteQuote = async () => {
    if (!selectedId) return;
    if (confirm('Delete this quote log from the vault?')) {
      await deleteDbEntity();
      setSelectedId(undefined);
    }
  };

  const handleToggleFavorite = async () => {
    if (!entity) return;
    await saveDbEntity({
      ...entity,
      favorite: !entity.favorite
    });
  };

  const handlePropertyChange = (updatedEntity: BaseEntity) => {
    triggerAutoSave(content);
    saveDbEntity(updatedEntity);
  };

  // Filter logic
  const filteredQuotes = entities.filter((q) => {
    // 1. Tab filter
    if (activeFilter === 'favorites') {
      if (!q.favorite) return false;
    } else if (activeFilter !== 'all') {
      if (q.metadata.quoteType !== activeFilter) return false;
    }
    // 2. Search query
    const searchLower = searchQuery.toLowerCase();
    return (
      q.content.toLowerCase().includes(searchLower) ||
      q.metadata.authorName?.toLowerCase().includes(searchLower) ||
      q.metadata.sourceName?.toLowerCase().includes(searchLower)
    );
  });

  const getSourceDisplay = (q: BaseEntity) => {
    const author = q.metadata.authorName || '';
    const source = q.metadata.sourceName || '';
    if (author && source) return `${author} — ${source}`;
    return author || source || 'Unknown Source';
  };

  return (
    <div className="flex h-full w-full bg-zinc-950 overflow-hidden relative select-none">
      
      {/* 1. Left Sidebar Filter List */}
      <div className="w-68 border-r border-zinc-900 flex flex-col h-full bg-zinc-950/20 shrink-0">
        
        {/* Header */}
        <div className="p-4 border-b border-zinc-900/60 flex items-center justify-between shrink-0">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Quote Vault</h2>
          <button
            onClick={handleCreateQuote}
            className="p-1 rounded hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200 transition-colors"
            title="Vault Quote"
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
              placeholder="Search vault..."
              className="bg-transparent border-none outline-none p-0 text-zinc-200 focus:ring-0 placeholder-zinc-650 w-full"
            />
          </div>
        </div>

        {/* Quick Tab Filters */}
        <div className="p-2 border-b border-zinc-900/40 grid grid-cols-3 gap-1 shrink-0 text-[10px] font-mono font-bold uppercase text-zinc-500">
          {[
            { id: 'all', label: 'All' },
            { id: 'verse', label: 'Verse' },
            { id: 'hadith', label: 'Hadith' },
            { id: 'excerpt', label: 'Excerpt' },
            { id: 'advice', label: 'Advice' },
            { id: 'favorites', label: 'Favs' }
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

        {/* Quotes List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1.5 scrollbar-thin">
          {loading ? (
            <div className="text-center text-xs text-zinc-600 italic py-4">Loading quotes...</div>
          ) : filteredQuotes.length === 0 ? (
            <div className="text-center text-[11px] text-zinc-650 italic py-4">Vault is empty.</div>
          ) : (
            filteredQuotes.map((q) => (
              <button
                key={q.id}
                onClick={() => setSelectedId(q.id)}
                className={`w-full text-left p-3 border rounded-xl transition-all flex flex-col gap-1.5 ${
                  selectedId === q.id
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-100'
                    : 'bg-zinc-900/10 border-zinc-850 hover:border-zinc-800 text-zinc-400 hover:text-zinc-350'
                }`}
              >
                <span className="text-[11px] leading-relaxed line-clamp-2 italic font-serif select-text">
                  &quot;{q.content}&quot;
                </span>
                <div className="flex items-center justify-between w-full text-[9px] font-mono text-zinc-550 border-t border-zinc-900/40 pt-1.5 mt-0.5">
                  <span className="truncate max-w-[70%]">{q.metadata.authorName || 'Unknown'}</span>
                  {q.favorite && <Heart className="w-2.5 h-2.5 text-rose-500 fill-rose-500/20 shrink-0" />}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* 2. Right Details Workspace */}
      <div className="flex-1 flex overflow-hidden min-w-0">
        {entity ? (
          <div className="flex-1 flex overflow-hidden">
            {/* Editor column */}
            <div className="flex-1 flex flex-col p-6 overflow-hidden min-w-0">
              
              <div className="flex items-center justify-between pb-4 border-b border-zinc-900/60 mb-4 shrink-0">
                <div className="flex items-center gap-2">
                  <QuoteIcon className="w-5 h-5 text-rose-400" />
                  <h3 className="text-sm font-semibold text-zinc-200">Quote Inscription</h3>
                </div>

                <div className="flex items-center gap-1 opacity-60 hover:opacity-100 transition-opacity">
                  <button
                    onClick={handleToggleFavorite}
                    className={`p-1.5 rounded hover:bg-zinc-900 transition-colors ${
                      entity.favorite ? 'text-rose-500' : 'text-zinc-400'
                    }`}
                    title="Toggle Favorite"
                  >
                    <Heart className={`w-4 h-4 ${entity.favorite ? 'fill-rose-500/25' : ''}`} />
                  </button>
                  <button
                    onClick={handleDeleteQuote}
                    className="p-1.5 rounded hover:bg-zinc-900 text-zinc-400 hover:text-rose-450 transition-colors"
                    title="Delete Quote Log"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Text editor box */}
              <div className="flex-1 min-h-0 flex flex-col space-y-4">
                <div className="flex items-center justify-between text-xs text-zinc-550 shrink-0 select-none">
                  <span>Inscription Content</span>
                  {isTyping && <span className="text-[10px] text-zinc-500 animate-pulse italic">Autosaving...</span>}
                </div>
                <textarea
                  value={content}
                  onChange={(e) => handleContentChange(e.target.value)}
                  placeholder="Record quotes, quranic verses, hadith, book excerpts, advice..."
                  className="flex-1 w-full p-5 bg-zinc-900/30 border border-zinc-900 focus:border-violet-550/30 rounded-xl outline-none resize-none font-serif text-base italic leading-relaxed text-zinc-200 placeholder-zinc-650 focus:ring-0 overflow-y-auto selection:bg-rose-500/10"
                />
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
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-zinc-950/20">
            <div className="w-12 h-12 rounded-xl border border-zinc-800 bg-zinc-900/10 flex items-center justify-center text-zinc-650 mb-3 shadow-inner">
              <QuoteIcon className="w-5 h-5 text-rose-400" />
            </div>
            <h4 className="text-sm font-semibold text-zinc-400 mb-1">Quote Inscription Canvas</h4>
            <p className="text-xs text-zinc-650 max-w-xs mb-4">
              Select an excerpt or verse from the sidebar, or click below to register a new quote in the vault.
            </p>
            <button
              onClick={handleCreateQuote}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-zinc-900 hover:bg-zinc-850 text-zinc-350 rounded-lg border border-zinc-800 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Vault Quote</span>
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
