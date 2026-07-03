'use client';

import React, { useState } from 'react';
import { useRelations } from '../../hooks/useRelations';
import { useEntities } from '../../hooks/useEntity';
import { Link2, Trash2, ArrowUpRight, ArrowDownLeft, Plus, X } from 'lucide-react';
import { BaseEntity, EntityType } from '../../types/entity';

interface RelationViewerProps {
  entityId: string;
  onNavigate: (id: string) => void;
}

export const RelationViewer: React.FC<RelationViewerProps> = ({ entityId, onNavigate }) => {
  const { outgoing, incoming, loading, addRelation, removeRelation } = useRelations(entityId);
  const { entities: allEntities } = useEntities();
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTargetId, setSelectedTargetId] = useState('');
  const [relationType, setRelationType] = useState('references');

  // Filter out the current entity and entities that are already linked
  const currentLinkIds = new Set(outgoing.map((r) => r.relation.targetId));
  const linkableEntities = allEntities.filter(
    (e) => e.id !== entityId && !currentLinkIds.has(e.id) &&
    (e.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
     e.type.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleAddRelation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTargetId) return;

    await addRelation(selectedTargetId, relationType);
    setSelectedTargetId('');
    setSearchQuery('');
    setShowAddForm(false);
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

  const getBadgeStyle = (type: EntityType) => {
    const styles: Record<EntityType, string> = {
      note: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      journal: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      quote: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      reading: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      project: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      timeline: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
      vision: 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20',
      attachment: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
      tag: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
      person: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
      source: 'bg-violet-500/10 text-violet-400 border-violet-500/20'
    };
    return styles[type] || 'bg-zinc-800 text-zinc-400 border-zinc-700';
  };

  return (
    <div className="space-y-6 bg-zinc-900/20 rounded-xl p-4 border border-zinc-800/40">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
        <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
          <Link2 className="w-4 h-4 text-violet-400" />
          <span>Relationships</span>
        </h3>
        {!showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-1 text-[11px] font-semibold text-violet-400 hover:text-violet-300 bg-violet-500/10 hover:bg-violet-500/15 border border-violet-500/20 px-2 py-1 rounded-md transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Link Entity</span>
          </button>
        )}
      </div>

      {/* Add Relation Form */}
      {showAddForm && (
        <form onSubmit={handleAddRelation} className="bg-zinc-950/40 border border-zinc-800 rounded-lg p-3 space-y-3 relative">
          <button
            type="button"
            onClick={() => {
              setShowAddForm(false);
              setSearchQuery('');
              setSelectedTargetId('');
            }}
            className="absolute top-2 right-2 text-zinc-500 hover:text-zinc-300"
          >
            <X className="w-4 h-4" />
          </button>
          <h4 className="text-xs font-semibold text-zinc-400">Create New Connection</h4>
          
          <div className="space-y-1.5">
            <label className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">Search Target</label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title or type..."
              className="w-full bg-zinc-900 border border-zinc-800 focus:border-violet-500/50 rounded px-2.5 py-1 text-xs text-zinc-200 outline-none"
            />
          </div>

          {searchQuery && (
            <div className="max-h-28 overflow-y-auto border border-zinc-800 rounded bg-zinc-900 divide-y divide-zinc-800/40 scrollbar-thin">
              {linkableEntities.length === 0 ? (
                <div className="p-2 text-[11px] text-zinc-500 italic">No linkable entities found.</div>
              ) : (
                linkableEntities.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => {
                      setSelectedTargetId(e.id);
                      setSearchQuery(e.title);
                    }}
                    className={`w-full text-left p-2 hover:bg-zinc-800 text-xs flex items-center justify-between ${
                      selectedTargetId === e.id ? 'bg-zinc-800/80 text-violet-400' : 'text-zinc-300'
                    }`}
                  >
                    <span>{getEntityIcon(e.type)} {e.title}</span>
                    <span className="text-[9px] uppercase px-1 bg-zinc-950 text-zinc-500 rounded border border-zinc-800">{e.type}</span>
                  </button>
                ))
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <label className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">Relation Type</label>
              <select
                value={relationType}
                onChange={(e) => setRelationType(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 focus:border-violet-500/50 rounded px-2 py-1 text-xs text-zinc-200 outline-none"
              >
                <option value="references">References</option>
                <option value="source">Is Source Of</option>
                <option value="author">Is Author Of</option>
                <option value="mentions">Mentions</option>
                <option value="contributes">Contributes To</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={!selectedTargetId}
                className="w-full bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-zinc-950 font-semibold px-2 py-1.5 rounded text-xs transition-colors flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Link
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Outgoing Relations (Outgoing Links) */}
      <div className="space-y-2">
        <h4 className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold flex items-center gap-1.5">
          <ArrowUpRight className="w-3.5 h-3.5 text-blue-400" />
          <span>References ({outgoing.length})</span>
        </h4>
        {outgoing.length === 0 ? (
          <div className="text-xs text-zinc-600 italic pl-5 select-none">No references.</div>
        ) : (
          <div className="space-y-1.5 pl-2 border-l border-zinc-800/40">
            {outgoing.map(({ relation, entity: e }) => (
              <div key={relation.targetId} className="group flex items-center justify-between text-xs hover:bg-zinc-950/40 p-1.5 rounded-lg border border-transparent hover:border-zinc-800/40 transition-all">
                <button
                  onClick={() => onNavigate(e.id)}
                  className="flex items-center gap-2 text-zinc-300 hover:text-violet-400 text-left font-medium transition-colors cursor-pointer truncate mr-2"
                >
                  <span>{getEntityIcon(e.type)}</span>
                  <span className="truncate">{e.title}</span>
                </button>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-[9px] uppercase px-1.5 py-0.5 rounded border ${getBadgeStyle(e.type)}`}>
                    {relation.type}
                  </span>
                  <button
                    onClick={() => removeRelation(relation.targetId)}
                    className="text-zinc-600 group-hover:text-rose-400/80 p-0.5 rounded hover:bg-zinc-800/40 transition-all"
                    title="Remove link"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Incoming Relations (Backlinks) */}
      <div className="space-y-2">
        <h4 className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold flex items-center gap-1.5">
          <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400" />
          <span>Backlinks ({incoming.length})</span>
        </h4>
        {incoming.length === 0 ? (
          <div className="text-xs text-zinc-600 italic pl-5 select-none">No backlinks referencing this item.</div>
        ) : (
          <div className="space-y-1.5 pl-2 border-l border-zinc-800/40">
            {incoming.map(({ relation, entity: e }) => (
              <div key={relation.sourceId} className="flex items-center justify-between text-xs hover:bg-zinc-950/40 p-1.5 rounded-lg border border-transparent hover:border-zinc-800/40 transition-all">
                <button
                  onClick={() => onNavigate(e.id)}
                  className="flex items-center gap-2 text-zinc-300 hover:text-violet-400 text-left font-medium transition-colors cursor-pointer truncate"
                >
                  <span>{getEntityIcon(e.type)}</span>
                  <span className="truncate">{e.title}</span>
                </button>
                <span className={`text-[9px] uppercase px-1.5 py-0.5 rounded border shrink-0 ${getBadgeStyle(e.type)}`}>
                  {relation.type.startsWith('backlink-') ? relation.type.substring(9) : relation.type}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
