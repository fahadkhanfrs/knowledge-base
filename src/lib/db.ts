import Dexie, { Table } from 'dexie';
import { BaseEntity, Relation } from '../types/entity';

export class PKOSDatabase extends Dexie {
  entities!: Table<BaseEntity, string>;
  relationships!: Table<Relation, [string, string]>;

  constructor() {
    super('PKOSDatabase');
    this.version(1).stores({
      entities: 'id, type, title, createdAt, updatedAt, archived, favorite, pinned, *tags',
      relationships: '[sourceId+targetId], sourceId, targetId, type'
    });
  }
}

export const db = new PKOSDatabase();
