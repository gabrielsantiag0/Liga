export interface Rule {
  id: string;
  text: string;
  category?: string;
  tags?: string[];
}

export interface RuleEmbedding {
  rule_id: string;
  rule_text: string;
  embedding: number[];
  created_at?: string;
  updated_at?: string;
}

export interface SearchResult {
  rule_id: string;
  rule_text: string;
  similarity: number;
}

export interface IndexingOptions {
  batchSize?: number;
  force?: boolean;
}

export interface RAGConfig {
  modelName?: string;
  embeddingDimension?: number;
  similarityThreshold?: number;
  maxResults?: number;
}
