/* eslint-disable @typescript-eslint/no-explicit-any */
import { useLiveQuery } from 'dexie-react-hooks';
import { useServices } from '../services/ServiceProvider';
import { BaseEntity, EntityType } from '../types/entity';
import { generateUUID } from '../utils/uuid';
import { useState } from 'react';

export function useEntities(filter?: {
  type?: EntityType;
  search?: string;
  tag?: string;
  favorite?: boolean;
  pinned?: boolean;
  archived?: boolean;
}) {
  const { entityService } = useServices();
  const filterKey = JSON.stringify(filter);

  const entities = useLiveQuery(
    () => entityService.listEntities(filter),
    [filterKey]
  );

  return {
    entities: entities || [],
    loading: entities === undefined
  };
}

export function useEntity(id?: string) {
  const { entityService } = useServices();
  const [saving, setSaving] = useState(false);

  const entity = useLiveQuery(
    () => (id ? entityService.getEntity(id) : Promise.resolve(undefined)),
    [id]
  );

  const save = async (updatedEntity: BaseEntity) => {
    setSaving(true);
    try {
      await entityService.saveEntity(updatedEntity);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!id) return;
    setSaving(true);
    try {
      await entityService.deleteEntity(id);
    } finally {
      setSaving(false);
    }
  };

  return {
    entity,
    loading: entity === undefined,
    saving,
    save,
    remove
  };
}

export function useTags() {
  const { entityService } = useServices();
  const tags = useLiveQuery(() => entityService.getAllTags(), []);
  
  return {
    tags: tags || [],
    loading: tags === undefined
  };
}

export function useEntityActions() {
  const { entityService } = useServices();

  const createEntity = async (
    type: EntityType,
    title: string,
    content = '',
    metadata: Record<string, any> = {},
    tags: string[] = []
  ): Promise<BaseEntity> => {
    const newEntity: BaseEntity = {
      id: generateUUID(),
      type,
      title,
      content,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      archived: false,
      favorite: false,
      pinned: false,
      tags,
      metadata
    };
    await entityService.saveEntity(newEntity);
    return newEntity;
  };

  return {
    createEntity
  };
}
