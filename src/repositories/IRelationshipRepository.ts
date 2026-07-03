import { Relation } from '../types/entity';

export interface IRelationshipRepository {
  addRelation(sourceId: string, targetId: string, type: string): Promise<void>;
  removeRelation(sourceId: string, targetId: string): Promise<void>;
  removeRelationsForEntity(entityId: string): Promise<void>;
  getRelationsFrom(sourceId: string): Promise<Relation[]>;
  getRelationsTo(targetId: string): Promise<Relation[]>;
}
