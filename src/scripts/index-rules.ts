import { createClient } from '@supabase/supabase-js';
import {
  indexRulesToSupabase,
  reindexRulesToSupabase,
  getIndexStats,
} from '../lib/rag/embeddings';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.error(
    '❌ Missing environment variables NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY'
  );
  process.exit(1);
}

async function main() {
  const command = process.argv[2] || 'index';
  const supabase = createClient(supabaseUrl, supabaseKey);

  try {
    switch (command) {
      case 'index':
        console.log('📝 Indexing rules with embeddings...\n');
        await indexRulesToSupabase(supabase);
        console.log('\n✅ Indexing completed successfully!');
        break;

      case 'reindex':
        console.log('🔄 Re-indexing rules (clearing previous embeddings)...\n');
        await reindexRulesToSupabase(supabase);
        console.log('\n✅ Re-indexing completed successfully!');
        break;

      case 'stats':
        console.log('📊 Getting index statistics...\n');
        const stats = await getIndexStats(supabase);
        console.log(`Total rules: ${stats.total}`);
        console.log(`Indexed rules: ${stats.indexed}`);
        console.log(`Coverage: ${stats.percentage.toFixed(1)}%`);
        break;

      default:
        console.error(`Unknown command: ${command}`);
        console.log('Available commands: index, reindex, stats');
        process.exit(1);
    }
  } catch (error) {
    console.error(
      '❌ Error:',
      error instanceof Error ? error.message : String(error)
    );
    process.exit(1);
  }
}

main();
