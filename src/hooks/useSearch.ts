import { useEffect, useState } from 'react';
import { useServices } from '../services/ServiceProvider';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/db';
import { EntityType } from '../types/entity';
import { SearchResult } from '../services/SearchService';

export function useSearch(typeFilter?: EntityType) {
  const { searchService, isSearchReady } = useServices();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);

  // Listen for database edits to trigger search refresh reactively
  const lastUpdated = useLiveQuery(
    async () => {
      const last = await db.entities.orderBy('updatedAt').last();
      return last?.updatedAt || 0;
    },
    []
  );

  useEffect(() => {
    if (!isSearchReady) return;
    
    const searchResults = searchService.search(query, typeFilter);
    const handle = setTimeout(() => {
      setResults(searchResults);
    }, 0);
    return () => clearTimeout(handle);
  }, [query, typeFilter, isSearchReady, lastUpdated, searchService]);

  return {
    query,
    setQuery,
    results,
    loading: !isSearchReady
  };
}
