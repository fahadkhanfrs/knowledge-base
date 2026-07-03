/* eslint-disable @typescript-eslint/no-explicit-any */
import { db } from '../../lib/db';
import { BaseEntity, EntityType } from '../../types/entity';
import { IEntityRepository } from '../IEntityRepository';

export class DexieEntityRepository implements IEntityRepository {
  async getById(id: string): Promise<BaseEntity | undefined> {
    return await db.entities.get(id);
  }

  async getByIds(ids: string[]): Promise<BaseEntity[]> {
    return await db.entities.where('id').anyOf(ids).toArray();
  }

  async list(filter?: {
    type?: EntityType;
    search?: string;
    tag?: string;
    favorite?: boolean;
    pinned?: boolean;
    archived?: boolean;
  }): Promise<BaseEntity[]> {
    let collection = db.entities.toCollection();

    // Optimize: Use index queries for string identifiers where appropriate
    if (filter) {
      if (filter.type) {
        collection = db.entities.where('type').equals(filter.type);
      } else if (filter.tag) {
        collection = db.entities.where('tags').equals(filter.tag);
      }
    }

    let results = await collection.toArray();

    // Post-query filtering for combined or boolean fields
    if (filter) {
      if (filter.type && filter.tag && results.length > 0) {
        results = results.filter(e => e.tags.includes(filter.tag!));
      }
      if (filter.favorite !== undefined) {
        results = results.filter(e => e.favorite === filter.favorite);
      }
      if (filter.pinned !== undefined) {
        results = results.filter(e => e.pinned === filter.pinned);
      }
      
      // Default to hiding archived unless explicitly requested
      if (filter.archived !== undefined) {
        results = results.filter(e => e.archived === filter.archived);
      } else {
        results = results.filter(e => !e.archived);
      }

      if (filter.search) {
        const query = filter.search.toLowerCase();
        results = results.filter(
          e =>
            e.title.toLowerCase().includes(query) ||
            e.content.toLowerCase().includes(query)
        );
      }
    } else {
      // By default hide archived
      results = results.filter(e => !e.archived);
    }

    // Sort: pinned first, then by updatedAt desc
    return results.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return b.updatedAt - a.updatedAt;
    });
  }

  async save(entity: BaseEntity): Promise<void> {
    await db.entities.put(entity);
  }

  async delete(id: string): Promise<void> {
    await db.entities.delete(id);
  }

  async getAllTags(): Promise<string[]> {
    const entities = await db.entities.toArray();
    const tags = new Set<string>();
    entities.forEach(e => e.tags.forEach(t => tags.add(t)));
    return Array.from(tags).sort();
  }
}
