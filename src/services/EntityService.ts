import { BaseEntity, EntityType } from '../types/entity';
import { IEntityRepository } from '../repositories/IEntityRepository';
import { IRelationshipRepository } from '../repositories/IRelationshipRepository';
import { ISearchService } from './SearchService';

export class EntityService {
  constructor(
    public entityRepo: IEntityRepository,
    public relationRepo: IRelationshipRepository,
    public searchService: ISearchService
  ) {}

  async getEntity(id: string): Promise<BaseEntity | undefined> {
    return await this.entityRepo.getById(id);
  }

  async getEntities(ids: string[]): Promise<BaseEntity[]> {
    return await this.entityRepo.getByIds(ids);
  }

  async listEntities(filter?: {
    type?: EntityType;
    search?: string;
    tag?: string;
    favorite?: boolean;
    pinned?: boolean;
    archived?: boolean;
  }): Promise<BaseEntity[]> {
    return await this.entityRepo.list(filter);
  }

  async saveEntity(entity: BaseEntity): Promise<void> {
    entity.updatedAt = Date.now();
    await this.entityRepo.save(entity);
    this.searchService.indexEntity(entity);
  }

  async deleteEntity(id: string): Promise<void> {
    await this.entityRepo.delete(id);
    await this.relationRepo.removeRelationsForEntity(id);
    this.searchService.removeEntity(id);
  }

  async getAllTags(): Promise<string[]> {
    return await this.entityRepo.getAllTags();
  }

  // Relationships Proxy
  async addRelation(sourceId: string, targetId: string, type: string): Promise<void> {
    await this.relationRepo.addRelation(sourceId, targetId, type);
  }

  async removeRelation(sourceId: string, targetId: string): Promise<void> {
    await this.relationRepo.removeRelation(sourceId, targetId);
  }

  async getRelationsFrom(sourceId: string) {
    return await this.relationRepo.getRelationsFrom(sourceId);
  }

  async getRelationsTo(targetId: string) {
    return await this.relationRepo.getRelationsTo(targetId);
  }

  // Search Initialization
  async initializeSearch(): Promise<void> {
    // List both active and archived entities for comprehensive indexing
    const active = await this.entityRepo.list({});
    const archived = await this.entityRepo.list({ archived: true });
    
    const all = [...active, ...archived];
    const uniqueMap = new Map<string, BaseEntity>();
    all.forEach(e => uniqueMap.set(e.id, e));
    
    this.searchService.indexAll(Array.from(uniqueMap.values()));
  }
}
