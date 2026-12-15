import { SupabaseClient } from '@supabase/supabase-js';
import { EmbeddingService } from './embedding-service';
import { RulesRepository } from './repository';
import { RULES, RULE_KEYWORDS } from './constants';
import { SearchResult } from './types';

export class RAGService {
  private embeddingService: EmbeddingService;
  private repository: RulesRepository;

  constructor(supabase: SupabaseClient) {
    this.embeddingService = EmbeddingService.getInstance();
    this.repository = new RulesRepository(supabase);
  }

  /**
   * Search for applicable rules using semantic search (embeddings)
   */
  async searchRulesBySemanticSimilarity(
    context: string,
    limit?: number
  ): Promise<string[]> {
    try {
      const contextEmbedding = await this.embeddingService.generateEmbedding(
        context
      );
      const results = await this.repository.searchBySimilarity(
        contextEmbedding,
        0.3,
        limit
      );
      return results.map((r: SearchResult) => r.rule_id);
    } catch (error) {
      console.error('Semantic search failed, falling back to keywords:', error);
      return this.searchRulesByKeywords(context);
    }
  }

  /**
   * Search for applicable rules using keyword matching (fallback)
   */
  searchRulesByKeywords(context: string): string[] {
    const keywords = context.toLowerCase().split(/\s+/);
    const applicableRules: string[] = [];

    for (const [rule, keywordsList] of Object.entries(RULE_KEYWORDS)) {
      if (keywordsList.some(kw => keywords.includes(kw))) {
        applicableRules.push(rule);
      }
    }

    return applicableRules;
  }

  /**
   * Index all rules with embeddings to Supabase
   */
  async indexAllRules(force: boolean = false): Promise<void> {
    const ruleEntries = Object.entries(RULES);
    const indexedCount = await this.repository.countIndexedRules();

    if (indexedCount > 0 && !force) {
      console.log(
        `ℹ️  ${indexedCount} rules already indexed. Use force=true to re-index.`
      );
      return;
    }

    if (force) {
      await this.repository.truncateTable();
      console.log('🗑️  Cleared existing embeddings');
    }

    console.log(`📝 Indexing ${ruleEntries.length} rules...`);

    for (let i = 0; i < ruleEntries.length; i++) {
      const [ruleId, rule] = ruleEntries[i];
      try {
        const embedding = await this.embeddingService.generateEmbedding(
          rule.text
        );
        await this.repository.upsertRuleEmbedding({
          rule_id: ruleId,
          rule_text: rule.text,
          embedding,
        });
        console.log(`  ✅ ${ruleId}: ${rule.text}`);
      } catch (error) {
        console.error(`  ❌ Failed to index ${ruleId}:`, error);
      }
    }

    console.log('✨ Indexing complete');
  }

  /**
   * Get rule details by ID
   */
  getRuleDetails(ruleId: string) {
    const rule = RULES[ruleId];
    return rule
      ? {
          id: rule.id,
          text: rule.text,
          category: rule.category,
          tags: rule.tags,
        }
      : null;
  }

  /**
   * Get all indexed rules count
   */
  async getIndexStats(): Promise<{
    indexed: number;
    total: number;
    percentage: number;
  }> {
    const indexed = await this.repository.countIndexedRules();
    const total = Object.keys(RULES).length;
    return {
      indexed,
      total,
      percentage: (indexed / total) * 100,
    };
  }
}
