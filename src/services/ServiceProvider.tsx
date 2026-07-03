'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { DexieEntityRepository } from '../repositories/dexie/DexieEntityRepository';
import { DexieRelationshipRepository } from '../repositories/dexie/DexieRelationshipRepository';
import { BM25SearchService } from './SearchService';
import { EntityService } from './EntityService';

interface ServiceContextProps {
  entityService: EntityService;
  searchService: BM25SearchService;
  isSearchReady: boolean;
}

const ServiceContext = createContext<ServiceContextProps | undefined>(undefined);

export const ServiceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [services] = useState(() => {
    const entityRepo = new DexieEntityRepository();
    const relationRepo = new DexieRelationshipRepository();
    const searchService = new BM25SearchService();
    const entityService = new EntityService(entityRepo, relationRepo, searchService);

    return {
      entityService,
      searchService
    };
  });

  const [isSearchReady, setIsSearchReady] = useState(false);

  useEffect(() => {
    let active = true;
    const initSearch = async () => {
      try {
        // Seed first if database is empty
        const { seedDatabaseIfEmpty } = await import('../lib/seed');
        await seedDatabaseIfEmpty();

        await services.entityService.initializeSearch();
        if (active) {
          setIsSearchReady(true);
        }
      } catch (err) {
        console.error('Failed to initialize search index:', err);
      }
    };
    initSearch();
    return () => {
      active = false;
    };
  }, [services]);

  return (
    <ServiceContext.Provider value={{ ...services, isSearchReady }}>
      {children}
    </ServiceContext.Provider>
  );
};

export const useServices = (): ServiceContextProps => {
  const context = useContext(ServiceContext);
  if (!context) {
    throw new Error('useServices must be used within a ServiceProvider');
  }
  return context;
};
