'use client';

import React from 'react';
import { BaseEntity } from '../../types/entity';
import { EntityCard } from './EntityCard';
import { Inbox, Loader2, Plus } from 'lucide-react';

interface EntityListProps {
  entities: BaseEntity[];
  loading?: boolean;
  onEntityClick: (id: string) => void;
  onTogglePin?: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
  onDelete?: (id: string) => void;
  emptyMessage?: string;
  onCreateNew?: () => void;
  cols?: '1' | '2' | '3' | 'dynamic';
}

export const EntityList: React.FC<EntityListProps> = ({
  entities,
  loading = false,
  onEntityClick,
  onTogglePin,
  onToggleFavorite,
  onDelete,
  emptyMessage = 'No entities found in this view.',
  onCreateNew,
  cols = 'dynamic'
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="h-44 rounded-xl border border-zinc-800 bg-zinc-900/20 p-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded bg-zinc-800" />
                <div className="h-4 bg-zinc-800 rounded w-2/3" />
              </div>
              <div className="h-3 bg-zinc-800 rounded w-full" />
              <div className="h-3 bg-zinc-800 rounded w-5/6" />
            </div>
            <div className="flex items-center justify-between border-t border-zinc-800/40 pt-3">
              <div className="h-3 bg-zinc-800 rounded w-1/3" />
              <div className="h-3 bg-zinc-800 rounded w-1/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (entities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center p-12 border border-dashed border-zinc-800/80 rounded-2xl bg-zinc-900/10 min-h-[300px]">
        <div className="w-12 h-12 rounded-xl bg-zinc-950/60 border border-zinc-800/60 flex items-center justify-center text-zinc-500 mb-4 shadow-inner">
          <Inbox className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-semibold text-zinc-300 mb-1">Observation Empty</h4>
        <p className="text-xs text-zinc-500 max-w-xs mb-5 leading-relaxed">{emptyMessage}</p>
        {onCreateNew && (
          <button
            onClick={onCreateNew}
            className="flex items-center gap-1.5 text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-zinc-950 px-4 py-2 rounded-lg transition-all duration-200 cursor-pointer shadow-lg shadow-violet-950/20"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Entry</span>
          </button>
        )}
      </div>
    );
  }

  const getGridCols = () => {
    if (cols === '1') return 'grid-cols-1';
    if (cols === '2') return 'grid-cols-1 md:grid-cols-2';
    if (cols === '3') return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
    return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
  };

  return (
    <div className={`grid ${getGridCols()} gap-4`}>
      {entities.map((e) => (
        <EntityCard
          key={e.id}
          entity={e}
          onClick={() => onEntityClick(e.id)}
          onTogglePin={onTogglePin ? () => onTogglePin(e.id) : undefined}
          onToggleFavorite={onToggleFavorite ? () => onToggleFavorite(e.id) : undefined}
          onDelete={onDelete ? () => onDelete(e.id) : undefined}
        />
      ))}
    </div>
  );
};
