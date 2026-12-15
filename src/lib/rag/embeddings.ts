import { RAGService } from './service';
import { SupabaseClient } from '@supabase/supabase-js';

/**
 * Index all rules to Supabase with embeddings
 */
export async function indexRulesToSupabase(
  supabaseClient: SupabaseClient
): Promise<void> {
  const service = new RAGService(supabaseClient);
  await service.indexAllRules(false);
}

/**
 * Force re-index of all rules, clearing previous embeddings
 */
export async function reindexRulesToSupabase(
  supabaseClient: SupabaseClient
): Promise<void> {
  const service = new RAGService(supabaseClient);
  await service.indexAllRules(true);
}

/**
 * Get indexing statistics
 */
export async function getIndexStats(supabaseClient: SupabaseClient) {
  const service = new RAGService(supabaseClient);
  return service.getIndexStats();
}
