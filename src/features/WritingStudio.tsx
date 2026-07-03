'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState, useEffect, useRef } from 'react';
import { useEntities, useEntity, useEntityActions } from '../hooks/useEntity';
import { MarkdownEditor } from '../components/primitives/MarkdownEditor';
import { PropertyEditor } from '../components/primitives/PropertyEditor';
import { TagPicker } from '../components/primitives/TagPicker';
import { Plus, Trash2, Search, FileText, Send, Eye, Edit2, Clock } from 'lucide-react';
import { BaseEntity } from '../types/entity';

export const WritingStudio: React.FC = () => {
  const { entities, loading } = useEntities({ type: 'note' }); // studio works on notes
  const { createEntity } = useEntityActions();

  // Filter notes that have 'studio' tag, or we can let all notes be edited in the studio!
  // Actually, let's treat notes with metadata field `studioEntry: true` or tag `studio` as our studio articles.
  // This separates professional drafts from random brain dumps.
  const studioArticles = entities.filter(e => e.tags.includes('studio') || e.metadata.studioEntry === true);

  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'draft' | 'published'>('all');

  // Set first item on load if not selected
  useEffect(() => {
    if (studioArticles.length > 0 && !selectedId) {
      const handle = setTimeout(() => {
        setSelectedId(studioArticles[0].id);
      }, 0);
      return () => clearTimeout(handle);
    }
  }, [studioArticles, selectedId]);

  const { entity, save: saveDbEntity, remove: deleteDbEntity, saving } = useEntity(selectedId);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handle = setTimeout(() => {
      if (entity) {
        setTitle(entity.title);
        setContent(entity.content);
        setTags(entity.tags);
      } else {
        setTitle('');
        setContent('');
        setTags([]);
      }
    }, 0);
    return () => clearTimeout(handle);
  }, [entity, selectedId]);

  // Debounced auto-save
  const triggerAutoSave = (newTitle: string, newContent: string, newTags: string[]) => {
    if (!entity) return;
    setIsTyping(true);

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      await saveDbEntity({
        ...entity,
        title: newTitle,
        content: newContent,
        tags: newTags,
        updatedAt: Date.now()
      });
      setIsTyping(false);
    }, 1000);
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    triggerAutoSave(val, content, tags);
  };

  const handleContentChange = (val: string) => {
    setContent(val);
    triggerAutoSave(title, val, tags);
  };

  const handleTagsChange = (val: string[]) => {
    setTags(val);
    triggerAutoSave(title, content, val);
  };

  const handleCreateArticle = async () => {
    const newArticle = await createEntity(
      'note',
      'New Draft Article',
      '# New Draft Article\n\nOutline your article sections here. Type preview notes...',
      { studioEntry: true, status: 'draft', publishDate: '' },
      ['studio', 'draft']
    );
    setSelectedId(newArticle.id);
  };

  const handleDeleteArticle = async () => {
    if (!selectedId) return;
    if (confirm('Permanently delete this article draft?')) {
      await deleteDbEntity();
      setSelectedId(undefined);
    }
  };

  const handleTogglePublish = async () => {
    if (!entity) return;
    const isDraft = entity.metadata.status === 'draft';
    const nextStatus = isDraft ? 'published' : 'draft';
    
    // Update tags list: swap 'draft' for 'published'
    const nextTags = tags.filter(t => t !== 'draft' && t !== 'published');
    nextTags.push(nextStatus);

    setTags(nextTags);
    await saveDbEntity({
      ...entity,
      tags: nextTags,
      metadata: {
        ...entity.metadata,
        status: nextStatus,
        publishDate: nextStatus === 'published' ? new Date().toISOString().split('T')[0] : ''
      }
    });
  };

  // 1. Calculate reading time (words / 200 WPM index)
  const getReadingTime = (text: string) => {
    if (!text) return 0;
    const words = text.trim().split(/\s+/).filter(w => w.length > 0).length;
    return Math.max(1, Math.ceil(words / 200));
  };

  const wordCount = content.trim().split(/\s+/).filter(w => w.length > 0).length;
  const readingTime = getReadingTime(content);

  // Filters logic
  const filteredArticles = studioArticles.filter(art => {
    if (activeFilter === 'draft') {
      if (art.metadata.status !== 'draft') return false;
    } else if (activeFilter === 'published') {
      if (art.metadata.status !== 'published') return false;
    }
    return (
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.content.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="flex h-full w-full bg-zinc-950 overflow-hidden relative select-none">
      
      {/* 1. Left List panel */}
      <div className="w-68 border-r border-zinc-900 flex flex-col h-full bg-zinc-950/20 shrink-0">
        
        {/* Header */}
        <div className="p-4 border-b border-zinc-900/60 flex items-center justify-between shrink-0">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Writing Studio</h2>
          <button
            onClick={handleCreateArticle}
            className="p-1 rounded hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200 transition-colors"
            title="New Article Canvas"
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
              placeholder="Search studio..."
              className="bg-transparent border-none outline-none p-0 text-zinc-200 focus:ring-0 placeholder-zinc-650 w-full"
            />
          </div>
        </div>

        {/* Tab Filters */}
        <div className="p-2 border-b border-zinc-900/40 grid grid-cols-3 gap-1 shrink-0 text-[10px] font-mono font-bold uppercase text-zinc-500">
          {[
            { id: 'all', label: 'All' },
            { id: 'draft', label: 'Drafts' },
            { id: 'published', label: 'Pubs' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id as any)}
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

        {/* Articles List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1.5 scrollbar-thin">
          {loading ? (
            <div className="text-center text-xs text-zinc-600 italic py-4">Loading database...</div>
          ) : filteredArticles.length === 0 ? (
            <div className="text-center text-[11px] text-zinc-650 italic py-4">No drafts logged.</div>
          ) : (
            filteredArticles.map((art) => {
              const isDraft = art.metadata.status === 'draft';
              return (
                <button
                  key={art.id}
                  onClick={() => setSelectedId(art.id)}
                  className={`w-full text-left p-3 border rounded-xl transition-all flex flex-col gap-2 ${
                    selectedId === art.id
                      ? 'bg-zinc-900 border-zinc-800 text-zinc-100'
                      : 'bg-zinc-900/10 border-zinc-850 hover:border-zinc-800 text-zinc-400 hover:text-zinc-355'
                  }`}
                >
                  <span className="text-xs font-semibold truncate block w-full">{art.title}</span>
                  <div className="flex items-center justify-between w-full text-[9px] font-mono border-t border-zinc-900/40 pt-1.5">
                    <span className={`px-1.5 py-0.5 rounded-full border text-[8px] font-bold uppercase ${
                      isDraft 
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' 
                        : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                      {art.metadata.status || 'draft'}
                    </span>
                    <span className="text-zinc-600">⏱️ {getReadingTime(art.content)} min</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* 2. Right details Workspace */}
      <div className="flex-1 flex overflow-hidden min-w-0">
        {entity ? (
          <div className="flex-1 flex overflow-hidden">
            {/* Editor column */}
            <div className="flex-1 flex flex-col p-6 overflow-hidden min-w-0">
              
              {/* Header Actions */}
              <div className="flex items-center justify-between pb-4 border-b border-zinc-900/60 mb-4 shrink-0 gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    className="bg-transparent border-none outline-none font-bold text-xl text-zinc-100 focus:ring-0 p-0 truncate max-w-sm md:max-w-md"
                    placeholder="Draft title"
                  />
                  {isTyping && (
                    <span className="text-[10px] text-zinc-500 font-mono italic animate-pulse">Autosaving...</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {/* Publish trigger toggle button */}
                  <button
                    onClick={handleTogglePublish}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-md ${
                      entity.metadata.status === 'published'
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-zinc-950 shadow-emerald-950/20'
                        : 'bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 text-zinc-300'
                    }`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{entity.metadata.status === 'published' ? 'Unpublish' : 'Publish'}</span>
                  </button>
                  
                  <button
                    onClick={handleDeleteArticle}
                    className="p-1.5 rounded hover:bg-zinc-900 text-zinc-400 hover:text-rose-450 transition-colors"
                    title="Delete Article"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Metadata toolbar strip (word count, reading time) */}
              <div className="flex items-center gap-4 text-[10px] text-zinc-550 font-mono font-medium pb-2 border-b border-zinc-900/20 mb-3 shrink-0 select-none">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{readingTime} MIN READ</span>
                </span>
                <span>•</span>
                <span>{wordCount} WORDS</span>
                <span>•</span>
                <span className="uppercase">{entity.metadata.status || 'draft'}</span>
                {entity.metadata.publishDate && (
                  <>
                    <span>•</span>
                    <span>PUBLISHED: {entity.metadata.publishDate}</span>
                  </>
                )}
              </div>

              {/* Tag Picker */}
              <div className="mb-4 shrink-0">
                <TagPicker
                  selectedTags={tags}
                  onChange={handleTagsChange}
                />
              </div>

              {/* Editor Workspace */}
              <div className="flex-1 min-h-0">
                <MarkdownEditor
                  value={content}
                  onChange={handleContentChange}
                  saving={saving || isTyping}
                  placeholder="# Article Headline..."
                />
              </div>

            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-zinc-950/20">
            <div className="w-12 h-12 rounded-xl border border-zinc-800 bg-zinc-900/10 flex items-center justify-center text-zinc-650 mb-3 shadow-inner">
              <FileText className="w-5 h-5 text-orange-400" />
            </div>
            <h4 className="text-sm font-semibold text-zinc-400 mb-1">Writing Studio Workspace</h4>
            <p className="text-xs text-zinc-650 max-w-xs mb-4">
              Select an article draft from the sidebar, or click below to launch a new professional writing canvas.
            </p>
            <button
              onClick={handleCreateArticle}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-zinc-900 hover:bg-zinc-850 text-zinc-350 rounded-lg border border-zinc-800 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Draft</span>
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
