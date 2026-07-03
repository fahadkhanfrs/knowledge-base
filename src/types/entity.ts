/* eslint-disable @typescript-eslint/no-explicit-any */
export type EntityType =
  | 'note'
  | 'journal'
  | 'quote'
  | 'reading'
  | 'project'
  | 'timeline'
  | 'vision'
  | 'attachment'
  | 'tag'
  | 'person'
  | 'source';

export interface BaseEntity {
  id: string; // UUID v4
  type: EntityType;
  title: string;
  content: string; // Markdown or description
  createdAt: number;
  updatedAt: number;
  archived: boolean;
  favorite: boolean;
  pinned: boolean;
  tags: string[];
  metadata: Record<string, any>;
}

export interface Relation {
  sourceId: string;
  targetId: string;
  type: string; // e.g. 'references' | 'mentions' | 'source' | 'author' | 'has-attachment'
  createdAt: number;
}

// Type helpers for casting metadata
export interface NoteMetadata {
  path?: string; // Virtual folder path, e.g. "Tech/React"
}

export interface JournalMetadata {
  date: string; // YYYY-MM-DD
  mood: string; // calm, focused, joyful, tired, anxious, excited
}

export interface QuoteMetadata {
  quoteType: 'quote' | 'verse' | 'hadith' | 'excerpt' | 'advice';
  authorName?: string;
  sourceName?: string;
}

export interface ReadingMetadata {
  author: string;
  readingType: 'book' | 'paper' | 'article';
  status: 'planned' | 'reading' | 'finished';
  rating: number; // 0 to 5
}

export interface ProjectTask {
  id: string;
  text: string;
  completed: boolean;
}

export interface ProjectMetadata {
  progress: number; // 0 to 100
  tasks: ProjectTask[];
  startDate?: string;
  endDate?: string;
}

export interface TimelineMetadata {
  date: string; // YYYY-MM-DD
  category: 'milestone' | 'goal' | 'achievement' | 'life-event';
}

export interface VisionMetadata {
  visionType: 'mission' | 'principle' | 'bucket-list' | 'roadmap';
}

export interface AttachmentMetadata {
  mimeType: string;
  size: number;
  url: string; // Data URL or object URL
}

export interface TagMetadata {
  color?: string;
}

export interface PersonMetadata {
  role?: string;
  avatar?: string;
}

export interface SourceMetadata {
  url?: string;
  sourceType: 'book' | 'web' | 'lecture' | 'other';
}
