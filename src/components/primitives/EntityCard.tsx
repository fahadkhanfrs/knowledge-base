'use client';

import React from 'react';
import { BaseEntity, EntityType } from '../../types/entity';
import { Pin, Star, Trash2, Calendar, Smile, BookOpen, Star as StarIcon, Folder, User, Link, Award, Eye } from 'lucide-react';

interface EntityCardProps {
  entity: BaseEntity;
  onClick?: () => void;
  onToggleFavorite?: (e: React.MouseEvent) => void;
  onTogglePin?: (e: React.MouseEvent) => void;
  onDelete?: (e: React.MouseEvent) => void;
}

export const EntityCard: React.FC<EntityCardProps> = ({
  entity,
  onClick,
  onToggleFavorite,
  onTogglePin,
  onDelete
}) => {
  const getEntityIcon = (type: EntityType) => {
    const icons: Record<EntityType, React.ReactNode> = {
      note: <span className="text-blue-400 font-bold font-mono">📝</span>,
      journal: <span className="text-emerald-400 font-bold font-mono">📅</span>,
      quote: <span className="text-rose-400 font-bold font-mono">💬</span>,
      reading: <span className="text-amber-400 font-bold font-mono">📚</span>,
      project: <span className="text-indigo-400 font-bold font-mono">🎯</span>,
      timeline: <span className="text-sky-400 font-bold font-mono">⏳</span>,
      vision: <span className="text-fuchsia-400 font-bold font-mono">👁️</span>,
      attachment: <span className="text-zinc-400 font-bold font-mono">📎</span>,
      tag: <span className="text-teal-400 font-bold font-mono">🏷️</span>,
      person: <span className="text-orange-400 font-bold font-mono">👤</span>,
      source: <span className="text-violet-400 font-bold font-mono">📖</span>
    };
    return icons[type] || <span>📄</span>;
  };

  const getCardBorder = (type: EntityType) => {
    const borders: Record<EntityType, string> = {
      note: 'hover:border-blue-500/30',
      journal: 'hover:border-emerald-500/30',
      quote: 'hover:border-rose-500/30',
      reading: 'hover:border-amber-500/30',
      project: 'hover:border-indigo-500/30',
      timeline: 'hover:border-sky-500/30',
      vision: 'hover:border-fuchsia-500/30',
      attachment: 'hover:border-zinc-500/30',
      tag: 'hover:border-teal-500/30',
      person: 'hover:border-orange-500/30',
      source: 'hover:border-violet-500/30'
    };
    return borders[type] || 'hover:border-zinc-700';
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Strip Markdown markers to create a clean text snippet
  const getCleanSnippet = (markdown: string) => {
    if (!markdown) return '';
    const clean = markdown
      .replace(/[#*`_\[\]]/g, '') // remove markdown syntax
      .replace(/!\[.*\]\(.*\)/g, '') // remove images
      .trim();
    return clean.slice(0, 140) + (clean.length > 140 ? '...' : '');
  };

  return (
    <div
      onClick={onClick}
      className={`group relative flex flex-col bg-zinc-900/40 backdrop-blur-sm border border-zinc-800/60 rounded-xl p-4 cursor-pointer select-none transition-all duration-300 hover:-translate-y-0.5 hover:bg-zinc-900/70 hover:shadow-lg hover:shadow-black/20 ${getCardBorder(
        entity.type
      )}`}
    >
      {/* Top Section */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="shrink-0 flex items-center justify-center w-7 h-7 rounded-lg bg-zinc-950/60 border border-zinc-800/50">
            {getEntityIcon(entity.type)}
          </div>
          <h4 className="text-sm font-semibold text-zinc-200 group-hover:text-zinc-50 truncate transition-colors leading-tight">
            {entity.title || 'Untitled'}
          </h4>
        </div>

        {/* Favorite & Pin controls */}
        <div className="flex items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity">
          {onTogglePin && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onTogglePin(e);
              }}
              className={`p-1 rounded hover:bg-zinc-800 transition-colors ${
                entity.pinned ? 'text-violet-400 opacity-100' : 'text-zinc-500'
              }`}
              title={entity.pinned ? 'Unpin note' : 'Pin note'}
            >
              <Pin className={`w-3.5 h-3.5 ${entity.pinned ? 'fill-violet-500/20' : ''}`} />
            </button>
          )}
          {onToggleFavorite && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(e);
              }}
              className={`p-1 rounded hover:bg-zinc-800 transition-colors ${
                entity.favorite ? 'text-amber-400 opacity-100' : 'text-zinc-500'
              }`}
              title={entity.favorite ? 'Remove favorite' : 'Add favorite'}
            >
              <Star className={`w-3.5 h-3.5 ${entity.favorite ? 'fill-amber-500/20' : ''}`} />
            </button>
          )}
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(e);
              }}
              className="p-1 rounded hover:bg-zinc-800 text-zinc-500 hover:text-rose-400 transition-colors"
              title="Delete entity"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Dynamic Type-Specific Metadata Previews */}
      <div className="mb-2 shrink-0">
        {/* Project progress bar */}
        {entity.type === 'project' && entity.metadata.progress !== undefined && (
          <div className="space-y-1 my-1.5">
            <div className="flex items-center justify-between text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
              <span>Project Progress</span>
              <span className="text-zinc-300">{entity.metadata.progress}%</span>
            </div>
            <div className="w-full h-1 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800/30">
              <div
                className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                style={{ width: `${entity.metadata.progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Book rating / author */}
        {entity.type === 'reading' && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400 my-1">
            {entity.metadata.author && (
              <span className="flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-amber-500/70" />
                <span className="truncate max-w-[120px]">{entity.metadata.author}</span>
              </span>
            )}
            {entity.metadata.rating > 0 && (
              <span className="flex items-center gap-0.5 text-amber-400">
                <StarIcon className="w-3 h-3 fill-amber-400" />
                <span className="text-[10px] font-bold">{entity.metadata.rating}</span>
              </span>
            )}
            {entity.metadata.status && (
              <span className="text-[10px] px-1.5 py-0.5 bg-zinc-950 border border-zinc-800 rounded font-medium uppercase text-zinc-500">
                {entity.metadata.status}
              </span>
            )}
          </div>
        )}

        {/* Journal entry mood */}
        {entity.type === 'journal' && (
          <div className="flex items-center gap-3 text-xs text-zinc-400 my-1">
            {entity.metadata.date && (
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-500/70" />
                <span>{entity.metadata.date}</span>
              </span>
            )}
            {entity.metadata.mood && (
              <span className="flex items-center gap-1 px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[10px] font-semibold uppercase">
                <Smile className="w-3 h-3" />
                <span>{entity.metadata.mood}</span>
              </span>
            )}
          </div>
        )}

        {/* Quote category and origin */}
        {entity.type === 'quote' && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-zinc-400 my-1.5">
            <span className="px-1.5 py-0.5 rounded border border-rose-500/20 bg-rose-500/10 text-rose-400 font-semibold uppercase">
              {entity.metadata.quoteType || 'quote'}
            </span>
            {entity.metadata.sourceName && (
              <span className="flex items-center gap-1 text-zinc-500 truncate max-w-[150px]">
                <Link className="w-3 h-3 text-zinc-600" />
                <span className="truncate">{entity.metadata.sourceName}</span>
              </span>
            )}
          </div>
        )}

        {/* Note path representation */}
        {entity.type === 'note' && entity.metadata.path && (
          <div className="flex items-center gap-1.5 text-xs text-zinc-500 my-1">
            <Folder className="w-3.5 h-3.5 text-blue-500/60" />
            <span className="font-mono text-[11px] truncate">{entity.metadata.path}</span>
          </div>
        )}

        {/* Timeline Events dates */}
        {entity.type === 'timeline' && (
          <div className="flex items-center gap-2 text-xs text-zinc-400 my-1">
            <span className="text-[10px] px-1.5 py-0.5 rounded border border-sky-500/20 bg-sky-500/10 text-sky-400 font-semibold uppercase">
              {entity.metadata.category || 'milestone'}
            </span>
            {entity.metadata.date && (
              <span className="text-zinc-500 font-mono font-semibold">{entity.metadata.date}</span>
            )}
          </div>
        )}
      </div>

      {/* Content Snippet */}
      {entity.content && (
        <p className="text-xs text-zinc-400 group-hover:text-zinc-300 transition-colors leading-relaxed line-clamp-3 mb-4 select-text">
          {getCleanSnippet(entity.content)}
        </p>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Footer: Tags & Time */}
      <div className="flex items-center justify-between gap-3 border-t border-zinc-800/40 pt-3 mt-auto text-[10px] text-zinc-500">
        {/* Tags */}
        <div className="flex items-center gap-1 overflow-hidden truncate max-w-[70%]">
          {entity.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-[9px] text-zinc-400 hover:text-zinc-200 transition-colors font-medium truncate"
            >
              #{tag}
            </span>
          ))}
          {entity.tags.length > 3 && (
            <span className="text-[9px] text-zinc-600 font-bold shrink-0">+{entity.tags.length - 3}</span>
          )}
        </div>

        {/* Last Modified Time */}
        <span className="shrink-0 font-mono font-medium">{formatDate(entity.updatedAt)}</span>
      </div>
    </div>
  );
};
