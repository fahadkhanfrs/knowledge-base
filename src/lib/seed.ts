import { db } from './db';
import { BaseEntity, Relation } from '../types/entity';
import { generateUUID } from '../utils/uuid';

export async function seedDatabaseIfEmpty(): Promise<boolean> {
  const count = await db.entities.count();
  if (count > 0) {
    return false; // Database is already seeded
  }

  console.log('Seeding database with initial premium content...');

  const now = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;

  // 1. Create Persons
  const authorMartinId = generateUUID();
  const authorMartin: BaseEntity = {
    id: authorMartinId,
    type: 'person',
    title: 'Martin Kleppmann',
    content: 'Researcher in distributed systems and security, author of "Designing Data-Intensive Applications".',
    createdAt: now,
    updatedAt: now,
    archived: false,
    favorite: true,
    pinned: false,
    tags: ['researcher', 'distributed-systems'],
    metadata: { role: 'Author / Researcher', avatar: '' }
  };

  const advisorAnwarId = generateUUID();
  const advisorAnwar: BaseEntity = {
    id: advisorAnwarId,
    type: 'person',
    title: 'Professor Anwar',
    content: 'Computer Science Advisor & Systems mentor. Believer in clean interfaces and robust primitives.',
    createdAt: now,
    updatedAt: now,
    archived: false,
    favorite: false,
    pinned: false,
    tags: ['mentor', 'systems'],
    metadata: { role: 'Academic Advisor', avatar: '' }
  };

  // 2. Create Sources
  const sourceQuranId = generateUUID();
  const sourceQuran: BaseEntity = {
    id: sourceQuranId,
    type: 'source',
    title: 'The Noble Quran',
    content: 'The central religious text of Islam.',
    createdAt: now,
    updatedAt: now,
    archived: false,
    favorite: true,
    pinned: false,
    tags: ['sacred', 'wisdom'],
    metadata: { url: '', sourceType: 'book' }
  };

  const sourceBukhariId = generateUUID();
  const sourceBukhari: BaseEntity = {
    id: sourceBukhariId,
    type: 'source',
    title: 'Sahih Al-Bukhari',
    content: 'One of the Kutub al-Sittah (six major hadith collections) of Sunni Islam.',
    createdAt: now,
    updatedAt: now,
    archived: false,
    favorite: false,
    pinned: false,
    tags: ['hadith', 'wisdom'],
    metadata: { url: '', sourceType: 'book' }
  };

  const sourceOReillyId = generateUUID();
  const sourceOReilly: BaseEntity = {
    id: sourceOReillyId,
    type: 'source',
    title: "O'Reilly Media",
    content: 'American learning company established by Tim O\'Reilly.',
    createdAt: now,
    updatedAt: now,
    archived: false,
    favorite: false,
    pinned: false,
    tags: ['publisher', 'tech'],
    metadata: { url: 'https://oreilly.com', sourceType: 'web' }
  };

  // 3. Create Readings
  const readingBookId = generateUUID();
  const readingBook: BaseEntity = {
    id: readingBookId,
    type: 'reading',
    title: 'Designing Data-Intensive Applications',
    content: 'An exceptional book detailing the trade-offs, architecture, and principles of database systems, data models, and distributed structures. Key reading for modern engineers.',
    createdAt: now - 30 * oneDayMs,
    updatedAt: now - 5 * oneDayMs,
    archived: false,
    favorite: true,
    pinned: true,
    tags: ['databases', 'systems-architecture', 'tech'],
    metadata: {
      author: 'Martin Kleppmann',
      readingType: 'book',
      status: 'finished',
      rating: 5
    }
  };

  const readingPaperId = generateUUID();
  const readingPaper: BaseEntity = {
    id: readingPaperId,
    type: 'reading',
    title: 'Attention Is All You Need',
    content: 'The seminal paper by Vaswani et al. that introduced the Transformer architecture, replacing RNNs and CNNs with self-attention mechanisms for sequence modeling.',
    createdAt: now - 10 * oneDayMs,
    updatedAt: now,
    archived: false,
    favorite: false,
    pinned: false,
    tags: ['machine-learning', 'transformers', 'research'],
    metadata: {
      author: 'Vaswani et al.',
      readingType: 'paper',
      status: 'reading',
      rating: 4
    }
  };

  const readingArticleId = generateUUID();
  const readingArticle: BaseEntity = {
    id: readingArticleId,
    type: 'reading',
    title: 'Local-First Software: You Own Your Data',
    content: 'Ink & Switch\'s manifesto outlining local-first guidelines: fast, collaborative, offline-capable, and private document processing systems.',
    createdAt: now,
    updatedAt: now,
    archived: false,
    favorite: true,
    pinned: false,
    tags: ['local-first', 'crdt', 'ink-and-switch'],
    metadata: {
      author: 'Martin Kleppmann et al.',
      readingType: 'article',
      status: 'planned',
      rating: 0
    }
  };

  // 4. Create Quotes
  const quoteQuranId = generateUUID();
  const quoteQuran: BaseEntity = {
    id: quoteQuranId,
    type: 'quote',
    title: 'Quran [94:6]',
    content: 'Indeed, with hardship [will be] ease.',
    createdAt: now,
    updatedAt: now,
    archived: false,
    favorite: true,
    pinned: true,
    tags: ['faith', 'perseverance'],
    metadata: { quoteType: 'verse', authorName: 'Allah', sourceName: 'Quran' }
  };

  const quoteHadithId = generateUUID();
  const quoteHadith: BaseEntity = {
    id: quoteHadithId,
    type: 'quote',
    title: 'Beloved Deeds Hadith',
    content: 'The most beloved of deeds to Allah are those that are most consistent, even if they are small.',
    createdAt: now,
    updatedAt: now,
    archived: false,
    favorite: true,
    pinned: false,
    tags: ['consistency', 'discipline'],
    metadata: { quoteType: 'hadith', authorName: 'Prophet Muhammad (PBUH)', sourceName: 'Sahih Al-Bukhari' }
  };

  const quoteBookExcerptId = generateUUID();
  const quoteBookExcerpt: BaseEntity = {
    id: quoteBookExcerptId,
    type: 'quote',
    title: 'Eventual Consistency trade-off',
    content: 'If you want high availability, you must tolerate eventual consistency. Distributed consensus is expensive.',
    createdAt: now,
    updatedAt: now,
    archived: false,
    favorite: false,
    pinned: false,
    tags: ['distributed-systems', 'tradeoffs'],
    metadata: { quoteType: 'excerpt', authorName: 'Martin Kleppmann', sourceName: 'Designing Data-Intensive Applications' }
  };

  const quoteAdviceId = generateUUID();
  const quoteAdvice: BaseEntity = {
    id: quoteAdviceId,
    type: 'quote',
    title: 'Primitives over Interfaces',
    content: 'Build modular primitives, not just rigid interfaces. A software platform outlasts its specific client layouts.',
    createdAt: now,
    updatedAt: now,
    archived: false,
    favorite: true,
    pinned: false,
    tags: ['software-architecture', 'mentorship'],
    metadata: { quoteType: 'advice', authorName: 'Professor Anwar', sourceName: 'Academic Office Chat' }
  };

  // 5. Create Notes
  const noteGuideId = generateUUID();
  const noteGuide: BaseEntity = {
    id: noteGuideId,
    type: 'note',
    title: 'Antigravity Knowledge OS Guide',
    content: `# Welcome to your Digital Observatory

This is your personal operating system, built for a lifetime of exploration. 

### Core Concepts
1. **Everything is an Entity**: Notes, Journal entries, Quotes, Books, Projects, and People are all polymorphic models with metadata.
2. **Relationships are Dynamic**: Link anything to anything. Look at the **RelationViewer** on the right of cards to trace backlinks.
3. **Local-First**: Everything is stored directly in IndexedDB. Zero network requests mean instant page changes and full offline operation.
4. **Wiki-Style Links**: Link notes by writing double brackets. For example: \`[[Local-first Systems Design]]\`. The graph view updates automatically!

### Keyboard Navigation
* \`Ctrl + K\`: Global command palette and search index.
* \`Esc\`: Close panels and modal screens.
* \`Alt + Shift + D\`: Go to Dashboard.
* \`Alt + Shift + N\`: Open a new quick note.
`,
    createdAt: now - 2 * oneDayMs,
    updatedAt: now,
    archived: false,
    favorite: true,
    pinned: true,
    tags: ['documentation', 'getting-started'],
    metadata: { path: 'System/Guide' }
  };

  const noteLocalFirstId = generateUUID();
  const noteLocalFirst: BaseEntity = {
    id: noteLocalFirstId,
    type: 'note',
    title: 'Local-first Systems Design',
    content: `# Local-first Design Principles

Local-first systems prioritize local storage (IndexedDB on browsers, SQLite on mobile/desktop) as the source of truth, treating the cloud as a secondary backup/replication mechanism.

### Key Pillars
- **No Latency**: Read and write immediately to local state.
- **Offline Capable**: Work during flights, subways, or internet outages.
- **Data Sovereignty**: The user owns the raw database files.
- **Real-time Collaboration**: Synchronize state via CRDTs (Conflict-free Replicated Data Types) or Event Sourcing.

References:
* Read [[Local-First Software: You Own Your Data]] article by Ink & Switch.
* Explore [[Designing Data-Intensive Applications]] book for distributed systems theory.
`,
    createdAt: now - 1 * oneDayMs,
    updatedAt: now,
    archived: false,
    favorite: false,
    pinned: false,
    tags: ['systems-design', 'local-first', 'crdts'],
    metadata: { path: 'Engineering/Systems' }
  };

  // 6. Create Projects
  const projectObservatoryId = generateUUID();
  const projectObservatory: BaseEntity = {
    id: projectObservatoryId,
    type: 'project',
    title: 'Personal Digital Observatory',
    content: 'Building a lifelong knowledge platform composed of reusable primitives, separating content from metadata, with custom graph views and local-first architecture.',
    createdAt: now - 5 * oneDayMs,
    updatedAt: now,
    archived: false,
    favorite: true,
    pinned: true,
    tags: ['personal', 'software', 'observatory'],
    metadata: {
      progress: 35,
      startDate: '2026-07-01',
      endDate: '2026-08-31',
      tasks: [
        { id: generateUUID(), text: 'Configure Next.js and Tailwind skeleton', completed: true },
        { id: generateUUID(), text: 'Set up Dexie IndexedDB schemas and repos', completed: true },
        { id: generateUUID(), text: 'Implement Local BM25 search service', completed: true },
        { id: generateUUID(), text: 'Build Canvas-based interactive Graph View', completed: false },
        { id: generateUUID(), text: 'Add PWA manifest and offline support', completed: false }
      ]
    }
  };

  // 7. Create Journal Entries
  const journalTodayId = generateUUID();
  const dateTodayStr = new Date(now).toISOString().split('T')[0];
  const journalToday: BaseEntity = {
    id: journalTodayId,
    type: 'journal',
    title: `Daily Reflection - ${dateTodayStr}`,
    content: `## Reflection Template
### What went well today?
- Successfully configured the clean architecture repositories for my lifelong Knowledge OS.
- Designed a custom local BM25 Search service that indexing title and content fields.
- Felt extremely productive using standard primitives instead of writing rigid views.

### Gratitude
1. Grateful for elegant systems architecture books like [[Designing Data-Intensive Applications]].
2. Thankful for quiet, focused early morning hours.

### Focus for Tomorrow
- Implement the interactive Canvas Graph View to trace wiki-style node linkages in [[Local-first Systems Design]].
`,
    createdAt: now,
    updatedAt: now,
    archived: false,
    favorite: false,
    pinned: false,
    tags: ['journal', 'daily'],
    metadata: { date: dateTodayStr, mood: 'focused' }
  };

  const dateYesterdayStr = new Date(now - oneDayMs).toISOString().split('T')[0];
  const journalYesterdayId = generateUUID();
  const journalYesterday: BaseEntity = {
    id: journalYesterdayId,
    type: 'journal',
    title: `Daily Reflection - ${dateYesterdayStr}`,
    content: `## Reflection Template
### What went well today?
- Spent 4 hours reading the Transformer paper [[Attention Is All You Need]].
- Drafted the core layouts and Sidebar navigation structure.

### Gratitude
1. Grateful for advice from [[Professor Anwar]] regarding primitives over interfaces.
`,
    createdAt: now - oneDayMs,
    updatedAt: now - oneDayMs,
    archived: false,
    favorite: false,
    pinned: false,
    tags: ['journal', 'daily'],
    metadata: { date: dateYesterdayStr, mood: 'calm' }
  };

  // 8. Create Timeline Events
  const eventV1Id = generateUUID();
  const eventV1: BaseEntity = {
    id: eventV1Id,
    type: 'timeline',
    title: 'OS Architecture Finalized',
    content: 'Successfully finalized the polymorphic BaseEntity architecture, Dexie DB Repositories, and BM25 local indexing.',
    createdAt: now,
    updatedAt: now,
    archived: false,
    favorite: false,
    pinned: false,
    tags: ['milestone', 'software'],
    metadata: { date: dateTodayStr, category: 'milestone' }
  };

  const eventStartId = generateUUID();
  const eventStart: BaseEntity = {
    id: eventStartId,
    type: 'timeline',
    title: 'Conception of Digital Observatory',
    content: 'First conceived the idea of a unified lifelong Digital Observatory to track goals, reading logs, journal reflection, and quotes.',
    createdAt: now - 30 * oneDayMs,
    updatedAt: now - 30 * oneDayMs,
    archived: false,
    favorite: false,
    pinned: false,
    tags: ['achievement', 'ideation'],
    metadata: { date: '2026-06-04', category: 'life-event' }
  };

  // 9. Create Vision Items
  const visionMissionId = generateUUID();
  const visionMission: BaseEntity = {
    id: visionMissionId,
    type: 'vision',
    title: 'Mission Statement',
    content: 'To construct a resilient, beautiful, distraction-free second brain that serves as a life companion, preserving insights, tracking growth, and optimizing focus across decades.',
    createdAt: now,
    updatedAt: now,
    archived: false,
    favorite: true,
    pinned: true,
    tags: ['vision', 'mission'],
    metadata: { visionType: 'mission' }
  };

  const visionPrinciplesId = generateUUID();
  const visionPrinciples: BaseEntity = {
    id: visionPrinciplesId,
    type: 'vision',
    title: 'Core Principles',
    content: `1. **High Agency**: Control your tools, own your data. Avoid lock-ins.
2. **Speed is a Feature**: Software must react instantly. Friction kills thought.
3. **Wisdom over Noise**: Prioritize sacred verses, Hadiths, and deep readings over short-form social feeds.
4. **Primitives over Specificity**: Build reusable primitives that connect. Relate quotes to books, and journals to milestones.`,
    createdAt: now,
    updatedAt: now,
    archived: false,
    favorite: false,
    pinned: false,
    tags: ['vision', 'principles'],
    metadata: { visionType: 'principle' }
  };

  // Compile all entities
  const allEntities = [
    authorMartin, advisorAnwar,
    sourceQuran, sourceBukhari, sourceOReilly,
    readingBook, readingPaper, readingArticle,
    quoteQuran, quoteHadith, quoteBookExcerpt, quoteAdvice,
    noteGuide, noteLocalFirst,
    projectObservatory,
    journalToday, journalYesterday,
    eventV1, eventStart,
    visionMission, visionPrinciples
  ];

  // Bulk add to Dexie entities table
  await db.entities.bulkPut(allEntities);

  // 10. Create Relationships
  const relations: Relation[] = [
    // Quote 1 (Quran Verse) -> Source (Quran)
    { sourceId: quoteQuranId, targetId: sourceQuranId, type: 'source', createdAt: now },
    // Quote 2 (Hadith) -> Source (Sahih Al-Bukhari)
    { sourceId: quoteHadithId, targetId: sourceBukhariId, type: 'source', createdAt: now },
    // Quote 3 (Excerpt) -> Reading (Book)
    { sourceId: quoteBookExcerptId, targetId: readingBookId, type: 'source', createdAt: now },
    // Quote 4 (Advice) -> Person (Professor Anwar)
    { sourceId: quoteAdviceId, targetId: advisorAnwarId, type: 'author', createdAt: now },
    // Reading 1 (Book) -> Person (Martin Kleppmann)
    { sourceId: readingBookId, targetId: authorMartinId, type: 'author', createdAt: now },
    // Reading 1 (Book) -> Source (O'Reilly Media Publisher)
    { sourceId: readingBookId, targetId: sourceOReillyId, type: 'source', createdAt: now },
    // Reading 3 (Article) -> Person (Martin Kleppmann)
    { sourceId: readingArticleId, targetId: authorMartinId, type: 'author', createdAt: now },
    // Reading 1 (Book) -> Project (Observatory)
    { sourceId: readingBookId, targetId: projectObservatoryId, type: 'references', createdAt: now },
    // Note (Local First) -> Reading (Book)
    { sourceId: noteLocalFirstId, targetId: readingBookId, type: 'references', createdAt: now },
    // Note (Local First) -> Reading (Article)
    { sourceId: noteLocalFirstId, targetId: readingArticleId, type: 'references', createdAt: now },
    // Note (Local First) -> Project (Observatory)
    { sourceId: noteLocalFirstId, targetId: projectObservatoryId, type: 'references', createdAt: now }
  ];

  // Bulk add to Dexie relationships table
  await db.relationships.bulkPut(relations);

  console.log(`Database seeded successfully with ${allEntities.length} entities and ${relations.length} relationships.`);
  return true;
}
