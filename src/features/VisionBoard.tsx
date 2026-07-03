'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useEntities, useEntity, useEntityActions } from '../hooks/useEntity';
import { MarkdownEditor } from '../components/primitives/MarkdownEditor';
import { Compass, Sparkles, Plus, X, Heart, Eye, Edit2, ShieldAlert } from 'lucide-react';
import { BaseEntity, VisionMetadata } from '../types/entity';

export const VisionBoard: React.FC = () => {
  const { entities, loading } = useEntities({ type: 'vision' });
  const { createEntity } = useEntityActions();

  // Selected vision type for modal editing
  const [activeEditType, setActiveEditType] = useState<string | null>(null);
  
  // Find matching entities from local database
  const missionEntity = entities.find(e => e.metadata.visionType === 'mission');
  const principlesEntity = entities.find(e => e.metadata.visionType === 'principle');
  const bucketEntity = entities.find(e => e.metadata.visionType === 'bucket-list');
  const roadmapEntity = entities.find(e => e.metadata.visionType === 'roadmap');

  // We load the entity detail based on the type we are editing
  const activeEntityId = 
    activeEditType === 'mission' ? missionEntity?.id :
    activeEditType === 'principle' ? principlesEntity?.id :
    activeEditType === 'bucket-list' ? bucketEntity?.id :
    activeEditType === 'roadmap' ? roadmapEntity?.id : undefined;

  const { entity, save: saveDbEntity, saving } = useEntity(activeEntityId);

  const [content, setContent] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize values when opening editor
  useEffect(() => {
    if (entity) {
      const handle = setTimeout(() => {
        setContent(entity.content);
      }, 0);
      return () => clearTimeout(handle);
    }
  }, [entity, activeEditType]);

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

  const handleInitMissingEntity = async (type: string, defaultTitle: string, defaultContent: string) => {
    await createEntity(
      'vision',
      defaultTitle,
      defaultContent,
      { visionType: type },
      ['vision', type]
    );
  };

  // Fallbacks to render on cards if database items are not loaded yet
  const getCardPreview = (e?: BaseEntity) => {
    if (!e) return 'Click to initialize this card...';
    // Remove headers to get a clean text snippet
    const clean = e.content.replace(/[#*`_\[\]]/g, '').trim();
    return clean.slice(0, 150) + (clean.length > 150 ? '...' : '');
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto select-none">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-fuchsia-400" />
            <span>Vision Board</span>
          </h1>
          <p className="text-xs text-zinc-500 font-mono mt-0.5">
            Mission statements, core principles, roadmap planning, and bucket lists.
          </p>
        </div>
      </div>

      {/* Grid containing the 4 primary Vision Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Card 1: Mission Statement */}
        <div
          onClick={() => {
            if (!missionEntity) {
              handleInitMissingEntity('mission', 'Mission Statement', '# Mission Statement\n\nOutline your primary mission here...');
            } else {
              setActiveEditType('mission');
            }
          }}
          className="group p-6 border border-zinc-900 bg-zinc-900/10 hover:bg-zinc-900/30 rounded-2xl cursor-pointer hover:border-emerald-500/20 transition-all duration-300 flex flex-col justify-between min-h-[220px]"
        >
          <div className="space-y-3">
            <span className="text-[9px] font-bold font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
              Mission Statement
            </span>
            <p className="text-xs text-zinc-400 leading-relaxed italic pr-4 pt-1 font-serif select-text">
              {missionEntity ? `"${getCardPreview(missionEntity)}"` : getCardPreview(undefined)}
            </p>
          </div>
          <div className="text-[10px] text-zinc-650 font-semibold group-hover:text-emerald-400 transition-colors flex items-center gap-1 mt-4">
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit Mission</span>
          </div>
        </div>

        {/* Card 2: Core Principles */}
        <div
          onClick={() => {
            if (!principlesEntity) {
              handleInitMissingEntity('principle', 'Core Principles', '# Core Principles\n\n1. High Agency\n2. Discipline\n3. Wisdom');
            } else {
              setActiveEditType('principle');
            }
          }}
          className="group p-6 border border-zinc-900 bg-zinc-900/10 hover:bg-zinc-900/30 rounded-2xl cursor-pointer hover:border-rose-500/20 transition-all duration-300 flex flex-col justify-between min-h-[220px]"
        >
          <div className="space-y-3">
            <span className="text-[9px] font-bold font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-full border border-rose-500/20 bg-rose-500/10 text-rose-400">
              Core Principles
            </span>
            <p className="text-xs text-zinc-400 leading-relaxed pr-4 pt-1 select-text">
              {getCardPreview(principlesEntity)}
            </p>
          </div>
          <div className="text-[10px] text-zinc-650 group-hover:text-rose-400 transition-colors flex items-center gap-1 mt-4">
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit Principles</span>
          </div>
        </div>

        {/* Card 3: Bucket List */}
        <div
          onClick={() => {
            if (!bucketEntity) {
              handleInitMissingEntity('bucket-list', 'Life Bucket List', '# Bucket List\n\n- [ ] Travel to Makkah\n- [ ] Build decentralized sync engine\n- [ ] Learn Arabic');
            } else {
              setActiveEditType('bucket-list');
            }
          }}
          className="group p-6 border border-zinc-900 bg-zinc-900/10 hover:bg-zinc-900/30 rounded-2xl cursor-pointer hover:border-amber-500/20 transition-all duration-300 flex flex-col justify-between min-h-[220px]"
        >
          <div className="space-y-3">
            <span className="text-[9px] font-bold font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-full border border-amber-500/20 bg-amber-500/10 text-amber-400">
              Life Bucket List
            </span>
            <p className="text-xs text-zinc-400 leading-relaxed pr-4 pt-1 select-text">
              {getCardPreview(bucketEntity)}
            </p>
          </div>
          <div className="text-[10px] text-zinc-650 group-hover:text-amber-400 transition-colors flex items-center gap-1 mt-4">
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit Bucket List</span>
          </div>
        </div>

        {/* Card 4: Future Roadmap */}
        <div
          onClick={() => {
            if (!roadmapEntity) {
              handleInitMissingEntity('roadmap', 'Engineering Roadmap', '# Future Roadmap\n\n- [ ] Phase 1: Local-first IndexedDB\n- [ ] Phase 2: SQLite sync\n- [ ] Phase 3: Git integration');
            } else {
              setActiveEditType('roadmap');
            }
          }}
          className="group p-6 border border-zinc-900 bg-zinc-900/10 hover:bg-zinc-900/30 rounded-2xl cursor-pointer hover:border-sky-500/20 transition-all duration-300 flex flex-col justify-between min-h-[220px]"
        >
          <div className="space-y-3">
            <span className="text-[9px] font-bold font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-full border border-sky-500/20 bg-sky-500/10 text-sky-400">
              Future Roadmap
            </span>
            <p className="text-xs text-zinc-400 leading-relaxed pr-4 pt-1 select-text">
              {getCardPreview(roadmapEntity)}
            </p>
          </div>
          <div className="text-[10px] text-zinc-650 group-hover:text-sky-400 transition-colors flex items-center gap-1 mt-4">
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit Roadmap</span>
          </div>
        </div>

      </div>

      {/* Full-screen edit modal for active selection */}
      {activeEditType && entity && (
        <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-4xl h-[80vh] bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col overflow-hidden relative shadow-2xl">
            
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-zinc-900 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-fuchsia-400" />
                <h3 className="text-sm font-semibold text-zinc-200">{entity.title}</h3>
                {isTyping && (
                  <span className="text-[10px] text-zinc-550 font-mono italic animate-pulse">Autosaving...</span>
                )}
              </div>
              <button
                onClick={() => {
                  setActiveEditType(null);
                  setContent('');
                }}
                className="p-1 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* MarkdownEditor Primitive */}
            <div className="flex-1 p-5 overflow-hidden min-h-0 bg-zinc-950/10">
              <MarkdownEditor
                value={content}
                onChange={handleContentChange}
                saving={saving || isTyping}
                placeholder="Jot down vision objectives, guidelines..."
              />
            </div>
            
          </div>
        </div>
      )}

    </div>
  );
};
