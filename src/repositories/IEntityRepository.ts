import { BaseEntity, EntityType } from '../types/entity';

export interface IEntityRepository {
  getById(id: string): Promise<BaseEntity | undefined>;
  getByIds(ids: string[]): Promise<BaseEntity[]>;
  list(filter?: {
    type?: EntityType;
    search?: string;
    tag?: string;
    favorite?: boolean;
    pinned?: boolean;
    archived?: boolean;
  }): Promise<BaseEntity[]>;
  save(entity: BaseEntity): Promise<void>;
  delete(id: string): Promise<void>;
  getAllTags(): Promise<string[]>;
}
