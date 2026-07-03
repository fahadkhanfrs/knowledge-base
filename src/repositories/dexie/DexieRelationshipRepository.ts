import { db } from '../../lib/db';
import { Relation } from '../../types/entity';
import { IRelationshipRepository } from '../IRelationshipRepository';

export class DexieRelationshipRepository implements IRelationshipRepository {
  async addRelation(sourceId: string, targetId: string, type: string): Promise<void> {
    await db.relationships.put({
      sourceId,
      targetId,
      type,
      createdAt: Date.now()
    });
  }

  async removeRelation(sourceId: string, targetId: string): Promise<void> {
    await db.relationships.delete([sourceId, targetId]);
  }

  async removeRelationsForEntity(entityId: string): Promise<void> {
    // Delete all relations pointing from or to this entity
    const relationsFrom = await db.relationships.where('sourceId').equals(entityId).toArray();
    const relationsTo = await db.relationships.where('targetId').equals(entityId).toArray();
    
    const keysToDelete = [
      ...relationsFrom.map(r => [r.sourceId, r.targetId] as [string, string]),
      ...relationsTo.map(r => [r.sourceId, r.targetId] as [string, string])
    ];

    if (keysToDelete.length > 0) {
      await db.relationships.bulkDelete(keysToDelete);
    }
  }

  async getRelationsFrom(sourceId: string): Promise<Relation[]> {
    return await db.relationships.where('sourceId').equals(sourceId).toArray();
  }

  async getRelationsTo(targetId: string): Promise<Relation[]> {
    return await db.relationships.where('targetId').equals(targetId).toArray();
  }
}
