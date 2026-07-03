import { BaseEntity, EntityType } from '../types/entity';

export interface SearchResult {
  entityId: string;
  type: EntityType;
  title: string;
  snippet: string;
  score: number;
}

export interface ISearchService {
  indexEntity(entity: BaseEntity): void;
  removeEntity(entityId: string): void;
  clearIndex(): void;
  indexAll(entities: BaseEntity[]): void;
  search(query: string, typeFilter?: EntityType): SearchResult[];
}

const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'arent', 'as', 'at',
  'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'cant', 'cannot', 'could',
  'couldnt', 'did', 'didnt', 'do', 'does', 'doesnt', 'doing', 'dont', 'down', 'during', 'each', 'few', 'for', 'from',
  'further', 'had', 'hadnt', 'has', 'hasnt', 'have', 'havent', 'having', 'he', 'hed', 'hell', 'hes', 'her', 'here',
  'heres', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'hows', 'i', 'id', 'ill', 'im', 'ive', 'if', 'in',
  'into', 'is', 'isnt', 'it', 'its', 'itself', 'lets', 'me', 'more', 'most', 'mustnt', 'my', 'myself', 'no', 'nor',
  'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought', 'our', 'ours', 'ourselves', 'out', 'over', 'own',
  'same', 'shant', 'she', 'shed', 'shell', 'shes', 'should', 'shouldnt', 'so', 'some', 'such', 'than', 'that',
  'thats', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'theres', 'these', 'they', 'theyd',
  'theyll', 'theyre', 'theyve', 'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was',
  'wasnt', 'we', 'wed', 'well', 'were', 'weve', 'werent', 'what', 'whats', 'when', 'whens', 'where', 'wheres',
  'which', 'while', 'who', 'whos', 'whom', 'why', 'whys', 'with', 'wont', 'would', 'wouldnt', 'you', 'youd', 'youll',
  'youre', 'youve', 'your', 'yours', 'yourself', 'yourselves'
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter(token => token.length > 0 && !STOP_WORDS.has(token));
}

interface IndexDocument {
  id: string;
  type: EntityType;
  title: string;
  content: string;
  tokens: string[];
  titleTokens: string[];
  docLength: number;
}

export class BM25SearchService implements ISearchService {
  private documents: Map<string, IndexDocument> = new Map();
  private docFreqs: Map<string, number> = new Map();
  private avgDocLength: number = 0;
  private k1: number = 1.2;
  private b: number = 0.75;

  clearIndex(): void {
    this.documents.clear();
    this.docFreqs.clear();
    this.avgDocLength = 0;
  }

  indexAll(entities: BaseEntity[]): void {
    this.clearIndex();
    entities.forEach(entity => this.indexEntityInternal(entity));
    this.recalculateDFAndAvgLength();
  }

  indexEntity(entity: BaseEntity): void {
    this.indexEntityInternal(entity);
    this.recalculateDFAndAvgLength();
  }

  private indexEntityInternal(entity: BaseEntity): void {
    const titleTokens = tokenize(entity.title);
    const contentTokens = tokenize(entity.content);
    // Combine tokens, giving title matches 3x boost
    const combinedTokens = [...contentTokens, ...titleTokens, ...titleTokens, ...titleTokens];

    this.documents.set(entity.id, {
      id: entity.id,
      type: entity.type,
      title: entity.title,
      content: entity.content,
      tokens: combinedTokens,
      titleTokens,
      docLength: combinedTokens.length
    });
  }

  removeEntity(entityId: string): void {
    this.documents.delete(entityId);
    this.recalculateDFAndAvgLength();
  }

  private recalculateDFAndAvgLength(): void {
    this.docFreqs.clear();
    let totalLength = 0;

    this.documents.forEach(doc => {
      totalLength += doc.docLength;
      const uniqueTerms = new Set(doc.tokens);
      uniqueTerms.forEach(term => {
        this.docFreqs.set(term, (this.docFreqs.get(term) || 0) + 1);
      });
    });

    const N = this.documents.size;
    this.avgDocLength = N > 0 ? totalLength / N : 0;
  }

  search(query: string, typeFilter?: EntityType): SearchResult[] {
    const queryTokens = tokenize(query);
    
    // Substring fallback search for empty/partial query words
    if (queryTokens.length === 0) {
      if (query.trim().length > 0) {
        const qLower = query.toLowerCase().trim();
        const matches: SearchResult[] = [];
        this.documents.forEach(doc => {
          if (typeFilter && doc.type !== typeFilter) return;
          if (doc.title.toLowerCase().includes(qLower) || doc.content.toLowerCase().includes(qLower)) {
            const score = doc.title.toLowerCase().includes(qLower) ? 10 : 2;
            matches.push({
              entityId: doc.id,
              type: doc.type,
              title: doc.title,
              snippet: this.createSnippet(doc.content, qLower),
              score
            });
          }
        });
        return matches.sort((a, b) => b.score - a.score);
      }
      return [];
    }

    const N = this.documents.size;
    const scores: Array<{ doc: IndexDocument; score: number }> = [];

    this.documents.forEach(doc => {
      if (typeFilter && doc.type !== typeFilter) return;

      let score = 0;
      queryTokens.forEach(token => {
        const df = this.docFreqs.get(token) || 0;
        // BM25 IDF formulation
        const idf = Math.log((N - df + 0.5) / (df + 0.5) + 1);
        const tf = doc.tokens.filter(t => t === token).length;

        if (tf > 0) {
          const numerator = tf * (this.k1 + 1);
          const denominator = tf + this.k1 * (1 - this.b + this.b * (doc.docLength / (this.avgDocLength || 1)));
          score += idf * (numerator / denominator);
        }

        // Title match exact token bonus
        if (doc.title.toLowerCase().includes(token)) {
          score += 2.0;
        }
      });

      if (score > 0) {
        scores.push({ doc, score });
      }
    });

    return scores
      .sort((a, b) => b.score - a.score)
      .map(({ doc, score }) => ({
        entityId: doc.id,
        type: doc.type,
        title: doc.title,
        snippet: this.createSnippet(doc.content, queryTokens[0]),
        score
      }));
  }

  private createSnippet(content: string, term: string): string {
    if (!content) return '';
    const index = content.toLowerCase().indexOf(term);
    if (index === -1) {
      return content.slice(0, 120) + (content.length > 120 ? '...' : '');
    }
    const start = Math.max(0, index - 40);
    const end = Math.min(content.length, index + 80);
    let snippet = content.slice(start, end);
    if (start > 0) snippet = '...' + snippet;
    if (end < content.length) snippet = snippet + '...';
    return snippet;
  }
}
