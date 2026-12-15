import { SupabaseClient } from '@supabase/supabase-js';
import { RuleEmbedding, SearchResult } from './types';
import { RAG_CONFIG } from './constants';

export class RulesRepository {
  constructor(private supabase: SupabaseClient) {}

  async upsertRuleEmbedding(embedding: RuleEmbedding): Promise<void> {
    const { error } = await this.supabase
      .from(RAG_CONFIG.TABLE_NAME)
      .upsert({
        rule_id: embedding.rule_id,
        rule_text: embedding.rule_text,
        embedding: embedding.embedding,
        updated_at: new Date().toISOString(),
      });

    if (error) {
      throw new Error(`Failed to upsert rule embedding: ${error.message}`);
    }
  }

  async searchBySimilarity(
    queryEmbedding: number[],
    threshold: number = RAG_CONFIG.SIMILARITY_THRESHOLD,
    limit: number = RAG_CONFIG.MAX_RESULTS
  ): Promise<SearchResult[]> {
    const { data, error } = await this.supabase.rpc('match_rules', {
      query_embedding: queryEmbedding,
      match_threshold: threshold,
      match_count: limit,
    });

    if (error) {
      throw new Error(`Failed to search rules: ${error.message}`);
    }

    return data || [];
  }

  async getRuleById(ruleId: string): Promise<RuleEmbedding | null> {
    const { data, error } = await this.supabase
      .from(RAG_CONFIG.TABLE_NAME)
      .select('*')
      .eq('rule_id', ruleId)
      .single();

    if (error) {
      return null;
    }

    return data as RuleEmbedding;
  }

  async getAllRules(): Promise<RuleEmbedding[]> {
    const { data, error } = await this.supabase
      .from(RAG_CONFIG.TABLE_NAME)
      .select('*');

    if (error) {
      throw new Error(`Failed to fetch rules: ${error.message}`);
    }

    return data || [];
  }

  async countIndexedRules(): Promise<number> {
    const { count, error } = await this.supabase
      .from(RAG_CONFIG.TABLE_NAME)
      .select('*', { count: 'exact', head: true });

    if (error) {
      throw new Error(`Failed to count rules: ${error.message}`);
    }

    return count || 0;
  }

  async deleteRuleEmbedding(ruleId: string): Promise<void> {
    const { error } = await this.supabase
      .from(RAG_CONFIG.TABLE_NAME)
      .delete()
      .eq('rule_id', ruleId);

    if (error) {
      throw new Error(`Failed to delete rule: ${error.message}`);
    }
  }

  async truncateTable(): Promise<void> {
    const { error } = await this.supabase
      .from(RAG_CONFIG.TABLE_NAME)
      .delete()
      .neq('rule_id', '');

    if (error) {
      throw new Error(`Failed to truncate table: ${error.message}`);
    }
  }
}
