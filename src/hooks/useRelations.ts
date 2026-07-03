import { useLiveQuery } from 'dexie-react-hooks';
import { useServices } from '../services/ServiceProvider';
import { BaseEntity, Relation } from '../types/entity';
import { useState } from 'react';

export interface HydratedRelation {
  relation: Relation;
  entity: BaseEntity;
}

export function useRelations(entityId?: string) {
  const { entityService } = useServices();
  const [updating, setUpdating] = useState(false);

  // Get raw outgoing relations from database
  const rawOutgoing = useLiveQuery(
    () => (entityId ? entityService.getRelationsFrom(entityId) : Promise.resolve([])),
    [entityId]
  );

  // Get raw incoming relations (backlinks) from database
  const rawIncoming = useLiveQuery(
    () => (entityId ? entityService.getRelationsTo(entityId) : Promise.resolve([])),
    [entityId]
  );

  // Hydrate outgoing relations with full target entity details
  const outgoing = useLiveQuery(async () => {
    if (!rawOutgoing || rawOutgoing.length === 0) return [];
    const targetIds = rawOutgoing.map(r => r.targetId);
    const entities = await entityService.getEntities(targetIds);
    
    return rawOutgoing
      .map(r => ({
        relation: r,
        entity: entities.find(e => e.id === r.targetId)
      }))
      .filter(item => item.entity !== undefined) as HydratedRelation[];
  }, [rawOutgoing]);

  // Hydrate incoming relations with full source entity details (backlinks)
  const incoming = useLiveQuery(async () => {
    if (!rawIncoming || rawIncoming.length === 0) return [];
    const sourceIds = rawIncoming.map(r => r.sourceId);
    const entities = await entityService.getEntities(sourceIds);
    
    return rawIncoming
      .map(r => ({
        relation: r,
        entity: entities.find(e => e.id === r.sourceId)
      }))
      .filter(item => item.entity !== undefined) as HydratedRelation[];
  }, [rawIncoming]);

  const addRelation = async (targetId: string, type: string) => {
    if (!entityId) return;
    setUpdating(true);
    try {
      await entityService.addRelation(entityId, targetId, type);
    } finally {
      setUpdating(false);
    }
  };

  const removeRelation = async (targetId: string) => {
    if (!entityId) return;
    setUpdating(true);
    try {
      await entityService.removeRelation(entityId, targetId);
      // Also remove reciprocal in case it exists
      await entityService.removeRelation(targetId, entityId);
    } catch (e) {
      // Ignore if reciprocal doesn't exist
    } finally {
      setUpdating(false);
    }
  };

  const addBiRelation = async (targetId: string, type: string) => {
    if (!entityId) return;
    setUpdating(true);
    try {
      await entityService.addRelation(entityId, targetId, type);
      // Add reciprocal backlink
      await entityService.addRelation(targetId, entityId, `backlink-${type}`);
    } finally {
      setUpdating(false);
    }
  };

  return {
    outgoing: outgoing || [],
    incoming: incoming || [],
    loading: 
      rawOutgoing === undefined || 
      rawIncoming === undefined || 
      (rawOutgoing.length > 0 && outgoing === undefined) || 
      (rawIncoming.length > 0 && incoming === undefined),
    updating,
    addRelation,
    addBiRelation,
    removeRelation
  };
}
