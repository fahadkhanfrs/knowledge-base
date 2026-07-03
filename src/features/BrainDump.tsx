'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState, useEffect, useRef } from 'react';
import { useEntities, useEntity, useEntityActions } from '../hooks/useEntity';
import { MarkdownEditor } from '../components/primitives/MarkdownEditor';
import { PropertyEditor } from '../components/primitives/PropertyEditor';
import { RelationViewer } from '../components/primitives/RelationViewer';
import { AttachmentViewer } from '../components/primitives/AttachmentViewer';
import { FileText, Plus, Pin, Star, Trash2, Search, Settings, ChevronRight, BookOpen, ChevronLeft } from 'lucide-react';
import { BaseEntity } from '../types/entity';

interface BrainDumpProps {
  initialEntityId?: string;
}

export const BrainDump: React.FC<BrainDumpProps> = ({ initialEntityId }) => {
  const { entities, loading } = useEntities({ type: 'note' });
  const { createEntity } = useEntityActions();

  const [selectedId, setSelectedId] = useState<string | undefined>(initialEntityId);
  const [searchQuery, setSearchQuery] = useState('');
  const [showRightPanels, setShowRightPanels] = useState(true);

  // Sync selectedId with initialEntityId prop if it changes
  useEffect(() => {
    if (initialEntityId) {
      const handle = setTimeout(() => {
        setSelectedId(initialEntityId);
      }, 0);
      return () => clearTimeout(handle);
    }
  }, [initialEntityId]);

  // Load the active entity details
  const { entity, save: saveDbEntity, remove: deleteDbEntity, saving } = useEntity(selectedId);

  // Local state for debounced editor text to avoid database lag on every keystroke
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [metadata, setMetadata] = useState<Record<string, any>>({});
  const [isTyping, setIsTyping] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Sync local states when entity changes in DB (e.g. initial select)
  useEffect(() => {
    const handle = setTimeout(() => {
      if (entity) {
        setTitle(entity.title);
        setContent(entity.content);
        setTags(entity.tags);
        setMetadata(entity.metadata);
      } else {
        setTitle('');
        setContent('');
        setTags([]);
        setMetadata({});
      }
    }, 0);
    return () => clearTimeout(handle);
  }, [entity, selectedId]);

  // Debounced auto-save handler
  const triggerAutoSave = (newTitle: string, newContent: string, newTags: string[], newMetadata: Record<string, any>) => {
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
        metadata: newMetadata,
        updatedAt: Date.now()
      });
      setIsTyping(false);
    }, 1000); // Save after 1 second of inactivity
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    triggerAutoSave(val, content, tags, metadata);
  };

  const handleContentChange = (val: string) => {
    setContent(val);
    triggerAutoSave(title, val, tags, metadata);
  };

  const handlePropertyChange = (updatedEntity: BaseEntity) => {
    setTitle(updatedEntity.title);
    setTags(updatedEntity.tags);
    setMetadata(updatedEntity.metadata);
    triggerAutoSave(updatedEntity.title, content, updatedEntity.tags, updatedEntity.metadata);
  };

  const handleCreateNote = async () => {
    const newNote = await createEntity(
      'note',
      'Untitled Note',
      '# Untitled Note\n\nStart writing here...',
      { path: 'Drafts' },
      []
    );
    setSelectedId(newNote.id);
  };

  const handleDeleteNote = async () => {
    if (!selectedId) return;
    if (confirm('Are you sure you want to delete this note? This will also remove any relations.')) {
      await deleteDbEntity();
      setSelectedId(undefined);
    }
  };

  const handleTogglePin = async () => {
    if (!entity) return;
    await saveDbEntity({
      ...entity,
      pinned: !entity.pinned
    });
  };

  const handleToggleFavorite = async () => {
    if (!entity) return;
    await saveDbEntity({
      ...entity,
      favorite: !entity.favorite
    });
  };

  // Navigating through wiki-links
  const handleWikiLinkClick = (noteTitle: string) => {
    // Find matching note title
    const match = entities.find(e => e.title.toLowerCase() === noteTitle.toLowerCase());
    if (match) {
      setSelectedId(match.id);
    } else {
      // Create new note with this title!
      if (confirm(`Note "${noteTitle}" does not exist. Would you like to create it?`)) {
        createEntity(
          'note',
          noteTitle,
          `# ${noteTitle}\n\nCreated from double bracket wiki-link.`,
          { path: 'Created Links' }
        ).then(newNote => {
          setSelectedId(newNote.id);
        });
      }
    }
  };

  // Filter notes list
  const filteredNotes = entities.filter(
    n => n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
         n.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pinnedNotes = filteredNotes.filter(n => n.pinned);
  const otherNotes = filteredNotes.filter(n => !n.pinned);

  return (
    <div className="flex h-full w-full bg-zinc-950 overflow-hidden relative select-none">
      
      {/* 1. Left List Panel */}
      <div className="w-64 border-r border-zinc-900 flex flex-col h-full bg-zinc-950/20 shrink-0">
        
        {/* Header */}
        <div className="p-4 border-b border-zinc-900/60 flex items-center justify-between shrink-0">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Observations</h2>
          <button
            onClick={handleCreateNote}
            className="p-1 rounded hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200 transition-colors"
            title="Create Note (Alt+N)"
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
              placeholder="Filter notes..."
              className="bg-transparent border-none outline-none p-0 text-zinc-200 focus:ring-0 placeholder-zinc-600 w-full"
            />
          </div>
        </div>

        {/* List scroll container */}
        <div className="flex-1 overflow-y-auto p-2 space-y-4 scrollbar-thin">
          
          {/* Pinned Notes section */}
          {pinnedNotes.length > 0 && (
            <div className="space-y-0.5">
              <div className="px-2 py-1 text-[9px] font-bold text-zinc-550 uppercase tracking-widest flex items-center gap-1 font-mono">
                <Pin className="w-2.5 h-2.5 text-violet-400" />
                <span>Pinned</span>
              </div>
              {pinnedNotes.map((n) => (
                <button
                  key={n.id}
                  onClick={() => setSelectedId(n.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold truncate transition-all ${
                    selectedId === n.id
                      ? 'bg-zinc-900 text-zinc-100'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/30'
                  }`}
                >
                  {n.title || 'Untitled'}
                </button>
              ))}
            </div>
          )}

          {/* Other Notes section */}
          <div className="space-y-0.5">
            {pinnedNotes.length > 0 && otherNotes.length > 0 && (
              <div className="px-2 py-1 text-[9px] font-bold text-zinc-550 uppercase tracking-widest font-mono">
                Notes
              </div>
            )}
            {loading ? (
              <div className="text-center text-xs text-zinc-600 italic py-4">Loading notes...</div>
            ) : filteredNotes.length === 0 ? (
              <div className="text-center text-[11px] text-zinc-650 italic py-4">No notes found.</div>
            ) : (
              otherNotes.map((n) => (
                <button
                  key={n.id}
                  onClick={() => setSelectedId(n.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold truncate transition-all ${
                    selectedId === n.id
                      ? 'bg-zinc-900 text-zinc-100'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/30'
                  }`}
                >
                  {n.title || 'Untitled'}
                </button>
              ))
            )}
          </div>

        </div>
      </div>

      {/* 2. Right Editor Workspace */}
      <div className="flex-1 flex overflow-hidden min-w-0">
        {entity ? (
          <div className="flex-1 flex overflow-hidden">
            {/* Editor column */}
            <div className="flex-1 flex flex-col p-6 overflow-hidden min-w-0">
              
              {/* Header actions */}
              <div className="flex items-center justify-between pb-4 border-b border-zinc-900/60 mb-4 shrink-0 gap-4">
                <div className="flex items-center gap-2 min-w-0">
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    className="bg-transparent border-none outline-none font-bold text-xl text-zinc-100 focus:ring-0 p-0 truncate max-w-sm md:max-w-md"
                    placeholder="Untitled Note"
                  />
                  {isTyping && (
                    <span className="text-[10px] text-zinc-500 font-mono italic animate-pulse">Autosaving...</span>
                  )}
                </div>

                <div className="flex items-center gap-1 opacity-60 hover:opacity-100 transition-opacity">
                  <button
                    onClick={handleTogglePin}
                    className={`p-1.5 rounded hover:bg-zinc-900 transition-colors ${
                      entity.pinned ? 'text-violet-400' : 'text-zinc-400'
                    }`}
                    title={entity.pinned ? 'Unpin' : 'Pin'}
                  >
                    <Pin className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleToggleFavorite}
                    className={`p-1.5 rounded hover:bg-zinc-900 transition-colors ${
                      entity.favorite ? 'text-amber-400' : 'text-zinc-400'
                    }`}
                    title={entity.favorite ? 'Remove Favorite' : 'Add Favorite'}
                  >
                    <Star className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleDeleteNote}
                    className="p-1.5 rounded hover:bg-zinc-900 text-zinc-400 hover:text-rose-450 transition-colors"
                    title="Delete Note"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="w-px h-5 bg-zinc-900 mx-1" />
                  <button
                    onClick={() => setShowRightPanels(!showRightPanels)}
                    className={`p-1.5 rounded hover:bg-zinc-900 transition-colors ${
                      showRightPanels ? 'text-violet-400' : 'text-zinc-400'
                    }`}
                    title="Toggle Inspector Panels"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Editor Primitive */}
              <div className="flex-1 min-h-0">
                <MarkdownEditor
                  value={content}
                  onChange={handleContentChange}
                  saving={saving || isTyping}
                  onWikiLinkClick={handleWikiLinkClick}
                />
              </div>

            </div>

            {/* Collapsible details inspector (right-most panel) */}
            {showRightPanels && (
              <div className="w-72 border-l border-zinc-900 flex flex-col h-full bg-zinc-950/20 overflow-y-auto p-4 space-y-6 shrink-0 scrollbar-thin">
                <PropertyEditor
                  entity={{ ...entity, title, tags, metadata }}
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
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-zinc-950/20">
            <div className="w-12 h-12 rounded-xl border border-zinc-800 bg-zinc-900/10 flex items-center justify-center text-zinc-600 mb-3 shadow-inner">
              <BookOpen className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-semibold text-zinc-400 mb-1">Observation Workspace</h4>
            <p className="text-xs text-zinc-650 max-w-xs mb-4">
              Select an observation from the sidebar, or click below to launch a new note canvas.
            </p>
            <button
              onClick={handleCreateNote}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-zinc-900 hover:bg-zinc-850 text-zinc-300 rounded-lg border border-zinc-800 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Note</span>
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
