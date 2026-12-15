import { RAGService } from './service';
import { RULES } from './constants';
import { SupabaseClient } from '@supabase/supabase-js';

let ragService: RAGService | null = null;

export function initializeRAGService(supabase: SupabaseClient): void {
  ragService = new RAGService(supabase);
}

export async function findApplicableRules(
  context: string,
  supabaseClient?: SupabaseClient
): Promise<string[]> {
  if (supabaseClient && !ragService) {
    initializeRAGService(supabaseClient);
  }

  if (ragService) {
    return ragService.searchRulesBySemanticSimilarity(context, 5);
  }

  // Fallback to keywords if service not initialized
  if (!ragService && supabaseClient) {
    return new RAGService(supabaseClient).searchRulesByKeywords(context);
  }

  // Last resort: local keyword search
  return findApplicableRulesLocal(context);
}

export function findApplicableRulesLocal(context: string): string[] {
  if (ragService) {
    return ragService.searchRulesByKeywords(context);
  }

  const keywords = context.toLowerCase().split(/\s+/);
  const applicable: string[] = [];

  for (const [ruleId, rule] of Object.entries(RULES)) {
    const ruleTags = (rule.tags || []).join(' ').toLowerCase();
    if (keywords.some(kw => ruleTags.includes(kw))) {
      applicable.push(ruleId);
    }
  }

  return applicable;
}

export function getRule(ruleId: string): string {
  const rule = RULES[ruleId];
  return rule ? rule.text : 'Regra não encontrada';
}

export function getAllRules(): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [id, rule] of Object.entries(RULES)) {
    result[id] = rule.text;
  }
  return result;
}
